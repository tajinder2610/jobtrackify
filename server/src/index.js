require('dotenv').config();
const db = require('./db');
const createApp = require('./app');

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET missing. Copy server/.env.example to server/.env');
  process.exit(1);
}
db.connect().then(() => {
  const port = process.env.PORT || 4000;
  createApp().listen(port, () => console.log(`API running on http://localhost:${port}`));
}).catch((error) => {
  console.error('Failed to connect to MongoDB:', error);
  process.exitCode = 1;
});
