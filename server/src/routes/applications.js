const router = require('express').Router();
const { ObjectId } = require('mongodb');
const db = require('../db');
const auth = require('../middleware/auth');
const { HttpError, asyncHandler } = require('../middleware/error');
const { STATUSES, validateApplication } = require('../validate');

router.use(auth);

function parseId(id) {
  if (typeof id !== 'string' || !/^[a-f\d]{24}$/i.test(id)) throw new HttpError(400, 'Invalid id');
  return new ObjectId(id);
}

function serializeApplication(application) {
  return {
    id: application._id.toString(),
    user_id: application.userId.toString(),
    company: application.company,
    role: application.role,
    status: application.status,
    applied_date: application.applied_date,
    notes: application.notes,
    created_at: application.createdAt.toISOString(),
    updated_at: application.updatedAt.toISOString(),
  };
}

async function findOwned(req) {
  const application = await db.collection('applications').findOne({
    _id: parseId(req.params.id),
    userId: new ObjectId(req.user.id),
  });
  if (!application) throw new HttpError(404, 'Application not found');
  return application;
}

router.post('/', asyncHandler(async (req, res) => {
  const application = validateApplication(req.body);
  const now = new Date();
  const document = {
    ...application,
    userId: new ObjectId(req.user.id),
    createdAt: now,
    updatedAt: now,
  };
  const result = await db.collection('applications').insertOne(document);
  res.status(201).json(serializeApplication({ ...document, _id: result.insertedId }));
}));

router.get('/', asyncHandler(async (req, res) => {
  const { status, search } = req.query;
  const filter = { userId: new ObjectId(req.user.id) };
  if (status) {
    if (!STATUSES.includes(status)) throw new HttpError(400, 'Invalid status filter');
    filter.status = status;
  }
  if (typeof search === 'string' && search.trim()) {
    const escapedSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.company = { $regex: escapedSearch, $options: 'i' };
  }
  const applications = await db.collection('applications')
    .find(filter)
    .sort({ applied_date: -1, _id: -1 })
    .toArray();
  res.json(applications.map(serializeApplication));
}));

router.get('/stats', asyncHandler(async (req, res) => {
  const counts = Object.fromEntries(STATUSES.map((status) => [status, 0]));
  const grouped = await db.collection('applications').aggregate([
    { $match: { userId: new ObjectId(req.user.id) } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]).toArray();
  grouped.forEach(({ _id, count }) => { counts[_id] = count; });
  res.json({ counts, total: Object.values(counts).reduce((sum, count) => sum + count, 0) });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  res.json(serializeApplication(await findOwned(req)));
}));

router.put('/:id', asyncHandler(async (req, res) => {
  const existing = await findOwned(req);
  const application = validateApplication(req.body);
  const updatedAt = new Date();
  const result = await db.collection('applications').updateOne(
    { _id: existing._id, userId: new ObjectId(req.user.id) },
    { $set: { ...application, updatedAt } },
  );
  if (!result.matchedCount) throw new HttpError(404, 'Application not found');
  const updated = await db.collection('applications').findOne({ _id: existing._id });
  if (!updated) throw new HttpError(404, 'Application not found');
  res.json(serializeApplication(updated));
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  const existing = await findOwned(req);
  const result = await db.collection('applications').deleteOne({
    _id: existing._id,
    userId: new ObjectId(req.user.id),
  });
  if (!result.deletedCount) throw new HttpError(404, 'Application not found');
  res.status(204).end();
}));

module.exports = router;
