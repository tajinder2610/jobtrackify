const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');
const { MongoMemoryServer } = require('mongodb-memory-server');
const createApp = require('../src/app');
const db = require('../src/db');
const seed = require('../src/seed');

let mongo;
let server;
let baseUrl;

before(async () => {
  process.env.JWT_SECRET = 'test-secret-with-enough-length';
  mongo = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongo.getUri();
  process.env.MONGODB_DB = 'jobtrackify_test';
  await db.connect();
  await seed();

  server = createApp().listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}/api`;
});

after(async () => {
  if (server) await new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  });
  await db.close();
  if (mongo) await mongo.stop();
});

async function request(path, { method = 'GET', token, body } = {}) {
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  return fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
}

test('MongoDB-backed auth and application routes preserve ownership and API behavior', async () => {
  const signupBody = { name: 'Test User', email: 'test@example.com', password: 'password123' };
  const signupResponse = await request('/auth/signup', { method: 'POST', body: signupBody });
  assert.equal(signupResponse.status, 201);
  const { token, user } = await signupResponse.json();
  assert.equal(user.email, signupBody.email);
  assert.match(user.id, /^[a-f\d]{24}$/i);
  assert.ok(token);

  const meResponse = await request('/auth/me', { token });
  assert.equal(meResponse.status, 200);
  assert.equal((await meResponse.json()).user.id, user.id);

  const duplicateResponse = await request('/auth/signup', { method: 'POST', body: signupBody });
  assert.equal(duplicateResponse.status, 409);

  const unauthenticatedResponse = await request('/applications');
  assert.equal(unauthenticatedResponse.status, 401);

  const applicationBody = {
    company: 'Mongo [Labs]',
    role: 'Backend Engineer',
    status: 'interview',
    applied_date: '2026-12-01',
    notes: 'Mongo-backed record',
  };
  const createResponse = await request('/applications', { method: 'POST', token, body: applicationBody });
  assert.equal(createResponse.status, 201);
  const created = await createResponse.json();
  assert.match(created.id, /^[a-f\d]{24}$/i);
  assert.equal(created.user_id, user.id);
  assert.equal(created.company, applicationBody.company);

  const listResponse = await request('/applications', { token });
  assert.equal(listResponse.status, 200);
  assert.deepEqual((await listResponse.json()).map((application) => application.id), [created.id]);

  const filter = new URLSearchParams({ status: 'interview', search: 'mongo [labs]' });
  const filteredResponse = await request(`/applications?${filter}`, { token });
  assert.equal(filteredResponse.status, 200);
  assert.equal((await filteredResponse.json())[0].id, created.id);

  const statsResponse = await request('/applications/stats', { token });
  const stats = await statsResponse.json();
  assert.equal(stats.total, 1);
  assert.equal(stats.counts.interview, 1);

  const updateResponse = await request(`/applications/${created.id}`, {
    method: 'PUT',
    token,
    body: { ...applicationBody, role: 'Senior Backend Engineer', status: 'offer' },
  });
  assert.equal(updateResponse.status, 200);
  const updated = await updateResponse.json();
  assert.equal(updated.role, 'Senior Backend Engineer');
  assert.equal(updated.status, 'offer');
  assert.ok(updated.updated_at);

  const otherSignupResponse = await request('/auth/signup', {
    method: 'POST',
    body: { name: 'Other User', email: 'other@example.com', password: 'password123' },
  });
  const otherUser = await otherSignupResponse.json();
  const inaccessibleResponse = await request(`/applications/${created.id}`, { token: otherUser.token });
  assert.equal(inaccessibleResponse.status, 404);
  const invalidIdResponse = await request('/applications/not-an-object-id', { token });
  assert.equal(invalidIdResponse.status, 400);

  const deleteResponse = await request(`/applications/${created.id}`, { method: 'DELETE', token });
  assert.equal(deleteResponse.status, 204);
  const emptyListResponse = await request('/applications', { token });
  assert.deepEqual(await emptyListResponse.json(), []);

  await seed();
  const demoUser = await db.collection('users').findOne({ email: 'demo@example.com' });
  assert.equal(await db.collection('applications').countDocuments({ userId: demoUser._id }), 5);
});
