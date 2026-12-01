require('dotenv').config();
const db = require('./db');
const createApp = require('./app');

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET missing. Copy server/.env.example to server/.env');
  process.exit(1);
}
db.init().then(() => {
  const port = process.env.PORT || 4000;
  createApp().listen(port, () => console.log(`API running on http://localhost:${port}`));
});
