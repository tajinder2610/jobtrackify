// Creates the demo user (demo@example.com / Demo1234!) with a few sample applications.
require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('./db');

(async () => {
  await db.init();
  if (db.get('SELECT id FROM users WHERE email = ?', ['demo@example.com'])) return console.log('Demo user already exists');
  const { id } = db.run('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
    ['Demo User', 'demo@example.com', await bcrypt.hash('Demo1234!', 10)]);
  const rows = [
    ['Acme Corp', 'Frontend Developer', 'applied', '2026-11-20', 'Referred by a friend'],
    ['Globex', 'Full-Stack Engineer', 'interview', '2026-11-12', 'Technical round on Friday'],
    ['Initech', 'Node.js Developer', 'rejected', '2026-10-30', ''],
    ['Umbrella Labs', 'React Developer', 'offer', '2026-10-22', 'Negotiating salary'],
    ['Hooli', 'Software Engineer', 'wishlist', '2026-11-28', 'Apply before Friday'],
  ];
  rows.forEach((r) => db.run(
    'INSERT INTO applications (user_id, company, role, status, applied_date, notes) VALUES (?, ?, ?, ?, ?, ?)', [id, ...r]));
  console.log('Seeded demo user: demo@example.com / Demo1234!');
})();
