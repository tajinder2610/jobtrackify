const { MongoClient } = require('mongodb');

let client;
let database;

async function connect(uri = process.env.MONGODB_URI, databaseName = process.env.MONGODB_DB || 'jobtrackify') {
  if (database) return database;
  if (!uri) throw new Error('MONGODB_URI is required to connect to MongoDB');

  const nextClient = new MongoClient(uri, { serverSelectionTimeoutMS: 10000 });
  let connected = false;
  try {
    await nextClient.connect();
    connected = true;
    const nextDatabase = nextClient.db(databaseName);
    await Promise.all([
      nextDatabase.collection('users').createIndex({ email: 1 }, { unique: true }),
      nextDatabase.collection('applications').createIndex({ userId: 1, applied_date: -1, _id: -1 }),
      nextDatabase.collection('applications').createIndex({ userId: 1, status: 1 }),
    ]);
    client = nextClient;
    database = nextDatabase;
    return database;
  } catch (error) {
    if (connected) await nextClient.close();
    throw error;
  }
}

function collection(name) {
  if (!database) throw new Error('MongoDB is not connected');
  return database.collection(name);
}

async function close() {
  if (!client) return;
  const currentClient = client;
  client = null;
  database = null;
  await currentClient.close();
}

module.exports = { connect, collection, close };
