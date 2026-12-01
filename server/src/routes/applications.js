const router = require('express').Router();
const db = require('../db');
const auth = require('../middleware/auth');
const { validateApplication } = require('../validate');

router.use(auth);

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

module.exports = router;
