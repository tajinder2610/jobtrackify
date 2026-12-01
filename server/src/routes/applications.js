const router = require('express').Router();
const db = require('../db');
const auth = require('../middleware/auth');
const { HttpError } = require('../middleware/error');
const { STATUSES, validateApplication } = require('../validate');

router.use(auth);

function findOwned(req) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) throw new HttpError(400, 'Invalid id');
  const row = db.get('SELECT * FROM applications WHERE id = ? AND user_id = ?', [id, req.user.id]);
  if (!row) throw new HttpError(404, 'Application not found');
  return row;
}

router.post('/', (req, res) => {
  const a = validateApplication(req.body);
  const { id } = db.run(
    'INSERT INTO applications (user_id, company, role, status, applied_date, notes) VALUES (?, ?, ?, ?, ?, ?)',
    [req.user.id, a.company, a.role, a.status, a.applied_date, a.notes]);
  res.status(201).json(db.get('SELECT * FROM applications WHERE id = ?', [id]));
});

router.get('/', (req, res) => {
  const { status, search } = req.query;
  let sql = 'SELECT * FROM applications WHERE user_id = ?';
  const params = [req.user.id];
  if (status) {
    if (!STATUSES.includes(status)) throw new HttpError(400, 'Invalid status filter');
    sql += ' AND status = ?'; params.push(status);
  }
  if (typeof search === 'string' && search.trim()) {
    sql += ' AND company LIKE ?'; params.push(`%${search.trim()}%`);
  }
  sql += ' ORDER BY applied_date DESC, id DESC';
  res.json(db.all(sql, params));
});

router.get('/stats', (req, res) => {
  const counts = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  db.all('SELECT status, COUNT(*) AS c FROM applications WHERE user_id = ? GROUP BY status', [req.user.id])
    .forEach((r) => { counts[r.status] = r.c; });
  res.json({ counts, total: Object.values(counts).reduce((a, b) => a + b, 0) });
});

router.get('/:id', (req, res) => res.json(findOwned(req)));

router.put('/:id', (req, res) => {
  const existing = findOwned(req);
  const a = validateApplication(req.body);
  db.run(
    'UPDATE applications SET company=?, role=?, status=?, applied_date=?, notes=?, updated_at=CURRENT_TIMESTAMP WHERE id=? AND user_id=?',
    [a.company, a.role, a.status, a.applied_date, a.notes, existing.id, req.user.id]);
  res.json(db.get('SELECT * FROM applications WHERE id = ?', [existing.id]));
});

router.delete('/:id', (req, res) => {
  const existing = findOwned(req);
  db.run('DELETE FROM applications WHERE id = ? AND user_id = ?', [existing.id, req.user.id]);
  res.status(204).end();
});

module.exports = router;
