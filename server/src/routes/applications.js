const router = require('express').Router();
const db = require('../db');
const auth = require('../middleware/auth');
const { HttpError } = require('../middleware/error');
const { validateApplication } = require('../validate');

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
  res.json(db.all('SELECT * FROM applications WHERE user_id = ? ORDER BY applied_date DESC, id DESC', [req.user.id]));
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
