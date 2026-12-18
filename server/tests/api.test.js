process.env.JWT_SECRET = 'test-secret';
process.env.NODE_ENV = 'test';

const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');

let mongod;
beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
});
afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

const register = (email = 'a@test.com') =>
  request(app).post('/api/auth/register').send({ name: 'Alice', email, password: 'secret123' });

describe('Auth', () => {
  test('registers a user and returns a token', async () => {
    const res = await register();
    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.password).toBeUndefined();
  });

  test('rejects duplicate email with 409', async () => {
    const res = await register();
    expect(res.status).toBe(409);
  });

  test('rejects invalid registration input with field errors', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: 'A', email: 'bad', password: '1' });
    expect(res.status).toBe(400);
    expect(res.body.errors.length).toBe(3);
  });

  test('login succeeds with correct password, fails with wrong one', async () => {
    const ok = await request(app).post('/api/auth/login').send({ email: 'a@test.com', password: 'secret123' });
    expect(ok.status).toBe(200);
    const bad = await request(app).post('/api/auth/login').send({ email: 'a@test.com', password: 'nope' });
    expect(bad.status).toBe(401);
  });

  test('protected route requires a token', async () => {
    const res = await request(app).get('/api/applications');
    expect(res.status).toBe(401);
  });
});

describe('Applications', () => {
  let token, otherToken, id;
  beforeAll(async () => {
    token = (await register('owner@test.com')).body.token;
    otherToken = (await register('other@test.com')).body.token;
  });
  const authed = (t) => ({ Authorization: `Bearer ${t}` });

  test('creates an application', async () => {
    const res = await request(app).post('/api/applications').set(authed(token))
      .send({ company: 'Frigga Cloud', role: 'Software Developer Intern', status: 'Applied' });
    expect(res.status).toBe(201);
    expect(res.body.company).toBe('Frigga Cloud');
    id = res.body._id;
  });

  test('rejects an application with missing fields / bad status', async () => {
    const res = await request(app).post('/api/applications').set(authed(token))
      .send({ company: '', role: 'x', status: 'Bogus' });
    expect(res.status).toBe(400);
  });

  test('lists and filters by status and search', async () => {
    await request(app).post('/api/applications').set(authed(token)).send({ company: 'Acme', role: 'QA', status: 'Rejected' });
    const all = await request(app).get('/api/applications').set(authed(token));
    expect(all.body.count).toBe(2);
    const filtered = await request(app).get('/api/applications?status=Rejected').set(authed(token));
    expect(filtered.body.count).toBe(1);
    const search = await request(app).get('/api/applications?q=frigga').set(authed(token));
    expect(search.body.items[0].company).toBe('Frigga Cloud');
  });

  test('updates status', async () => {
    const res = await request(app).put(`/api/applications/${id}`).set(authed(token)).send({ status: 'Interview' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('Interview');
  });

  test('returns stats grouped by status', async () => {
    const res = await request(app).get('/api/applications/stats').set(authed(token));
    expect(res.body.total).toBe(2);
    expect(res.body.byStatus.Interview).toBe(1);
  });

  test("another user cannot read, edit or delete someone else's record", async () => {
    expect((await request(app).get(`/api/applications/${id}`).set(authed(otherToken))).status).toBe(404);
    expect((await request(app).put(`/api/applications/${id}`).set(authed(otherToken)).send({ status: 'Offer' })).status).toBe(404);
    expect((await request(app).delete(`/api/applications/${id}`).set(authed(otherToken))).status).toBe(404);
  });

  test('invalid ObjectId returns 400', async () => {
    const res = await request(app).get('/api/applications/not-an-id').set(authed(token));
    expect(res.status).toBe(400);
  });

  test('deletes an application', async () => {
    const res = await request(app).delete(`/api/applications/${id}`).set(authed(token));
    expect(res.status).toBe(200);
    expect((await request(app).get(`/api/applications/${id}`).set(authed(token))).status).toBe(404);
  });
});
