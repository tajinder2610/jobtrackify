require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('./db');

async function seed() {
  await db.connect();
  const users = db.collection('users');
  let user = await users.findOne({ email: 'demo@example.com' });
  if (!user) {
    const newUser = {
      name: 'Demo User',
      email: 'demo@example.com',
      password_hash: await bcrypt.hash('Demo1234!', 10),
      createdAt: new Date(),
    };
    const result = await users.insertOne(newUser);
    user = { ...newUser, _id: result.insertedId };
  }

  const applications = db.collection('applications');
  if (await applications.countDocuments({ userId: user._id }) === 0) {
    const rows = [
      ['Acme Corp', 'Frontend Developer', 'applied', '2026-11-20', 'Referred by a friend'],
      ['Globex', 'Full-Stack Engineer', 'interview', '2026-11-12', 'Technical round on Friday'],
      ['Initech', 'Node.js Developer', 'rejected', '2026-10-30', ''],
      ['Umbrella Labs', 'React Developer', 'offer', '2026-10-22', 'Negotiating salary'],
      ['Hooli', 'Software Engineer', 'wishlist', '2026-11-28', 'Apply before Friday'],
    ];
    const now = new Date();
    await applications.insertMany(rows.map(([company, role, status, applied_date, notes]) => ({
      userId: user._id,
      company,
      role,
      status,
      applied_date,
      notes,
      createdAt: now,
      updatedAt: now,
    })));
  }
  console.log('Demo user ready: demo@example.com / Demo1234!');
}

if (require.main === module) {
  (async () => {
    try {
      await seed();
    } finally {
      await db.close();
    }
  })().catch((error) => {
    console.error('Failed to seed MongoDB:', error);
    process.exitCode = 1;
  });
}

module.exports = seed;
