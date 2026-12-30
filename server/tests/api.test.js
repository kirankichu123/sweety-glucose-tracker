process.env.NODE_ENV = 'test';

const request = require('supertest');
const app = require('../src/app');
const pool = require('../src/db/pool');
const config = require('../src/config/env');
const { initDatabase } = require('../src/db/init');
const { getTodayString } = require('../src/utils/dates');

function addDays(dateStr, delta) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + delta));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

const isSafeTestDb =
  /test/i.test(config.databaseUrl || '') || process.env.ALLOW_TEST_RESET === 'true';

beforeAll(async () => {
  if (!config.databaseUrl) {
    throw new Error('Set TEST_DATABASE_URL (or DATABASE_URL pointing to a test database) to run API tests.');
  }
  if (!isSafeTestDb) {
    throw new Error(
      `Refusing to truncate non-test database (${config.databaseUrl}). Use a database name containing "test" (e.g. sweety_test).`
    );
  }
  await initDatabase();
});

beforeEach(async () => {
  await pool.query('TRUNCATE TABLE readings, users RESTART IDENTITY CASCADE');
});

afterAll(async () => {
  await pool.end();
});

async function registerAndGetToken(overrides = {}) {
  const user = {
    name: overrides.name || 'Alice Patient',
    email: overrides.email || 'alice@example.com',
    password: overrides.password || 'secret123',
  };
  const res = await request(app).post('/auth/register').send(user);
  expect(res.status).toBe(201);
  return { token: res.body.token, user: res.body.user, raw: user };
}

describe('Health endpoint', () => {
  test('GET /health returns ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ status: 'ok' });
  });
});

describe('Auth endpoints', () => {
  test('register and login succeed, wrong password is rejected', async () => {
    const registerRes = await request(app).post('/auth/register').send({
      name: 'Kiran Test',
      email: 'kiran@example.com',
      password: 'password123',
    });
    expect(registerRes.status).toBe(201);
    expect(registerRes.body.token).toBeTruthy();
    expect(registerRes.body.user.email).toBe('kiran@example.com');
    expect(registerRes.body.user.password_hash).toBeUndefined();

    // Duplicate email rejected
    const dupRes = await request(app).post('/auth/register').send({
      name: 'Kiran Duplicate',
      email: 'kiran@example.com',
      password: 'password123',
    });
    expect(dupRes.status).toBe(409);

    // Valid login
    const loginRes = await request(app).post('/auth/login').send({
      email: 'kiran@example.com',
      password: 'password123',
    });
    expect(loginRes.status).toBe(200);
    expect(loginRes.body.token).toBeTruthy();

    // Wrong password rejected
    const badRes = await request(app).post('/auth/login').send({
      email: 'kiran@example.com',
      password: 'wrong-password',
    });
    expect(badRes.status).toBe(401);
    expect(badRes.body.error).toBe('Invalid email or password.');
  });

  test('protected routes reject missing JWT', async () => {
    const res = await request(app).get('/readings');
    expect(res.status).toBe(401);
  });
});

describe('Readings CRUD & validation', () => {
  test('creates reading and enforces value, duplicate slot, max 4/day, and future date rules', async () => {
    const { token } = await registerAndGetToken();
    const today = getTodayString();
    const tomorrow = addDays(today, 1);

    // Missing value
    const missingRes = await request(app)
      .post('/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({ date: today, slot: 'morning_fasting' });
    expect(missingRes.status).toBe(400);
    expect(missingRes.body.error).toBe('Please enter a glucose value.');

    // Out-of-range values
    const lowRes = await request(app)
      .post('/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({ date: today, slot: 'morning_fasting', value: 39 });
    expect(lowRes.status).toBe(400);
    expect(lowRes.body.error).toBe('Value must be between 40 and 600 mg/dl.');

    const highRes = await request(app)
      .post('/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({ date: today, slot: 'morning_fasting', value: 601 });
    expect(highRes.status).toBe(400);
    expect(highRes.body.error).toBe('Value must be between 40 and 600 mg/dl.');

    // Non-whole number
    const decimalRes = await request(app)
      .post('/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({ date: today, slot: 'morning_fasting', value: 112.5 });
    expect(decimalRes.status).toBe(400);
    expect(decimalRes.body.error).toBe('Value must be between 40 and 600 mg/dl.');

    // Future date
    const futureRes = await request(app)
      .post('/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({ date: tomorrow, slot: 'morning_fasting', value: 100 });
    expect(futureRes.status).toBe(400);
    expect(futureRes.body.error).toBe('Date cannot be in the future.');

    // Valid reading
    const okRes = await request(app)
      .post('/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({ date: today, slot: 'after_lunch', value: 145 });
    expect(okRes.status).toBe(201);
    expect(okRes.body.reading.value).toBe(145);
    expect(okRes.body.reading.reading_date).toBe(today);

    // Duplicate slot on same day
    const dupSlotRes = await request(app)
      .post('/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({ date: today, slot: 'after_lunch', value: 150 });
    expect(dupSlotRes.status).toBe(409);
    expect(dupSlotRes.body.error).toBe('You already have an After lunch reading for this date.');

    // Fill remaining 3 slots to reach 4 readings
    for (const [slot, value] of [
      ['morning_fasting', 98],
      ['after_breakfast', 132],
      ['after_dinner', 128],
    ]) {
      const r = await request(app)
        .post('/readings')
        .set('Authorization', `Bearer ${token}`)
        .send({ date: today, slot, value });
      expect(r.status).toBe(201);
    }

    // 5th reading on same day rejected
    const fifthRes = await request(app)
      .post('/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({ date: today, slot: 'after_lunch', value: 160 });
    expect(fifthRes.status).toBe(400);
    expect(fifthRes.body.error).toBe('You can add only 4 readings per day.');
  });

  test('User B cannot see, edit, or delete User A reading', async () => {
    const alice = await registerAndGetToken({ email: 'alice@example.com' });
    const bob = await registerAndGetToken({ name: 'Bob', email: 'bob@example.com' });
    const today = getTodayString();

    const createRes = await request(app)
      .post('/readings')
      .set('Authorization', `Bearer ${alice.token}`)
      .send({ date: today, slot: 'morning_fasting', value: 105 });
    expect(createRes.status).toBe(201);
    const readingId = createRes.body.reading.id;

    // Bob sees empty readings list
    const listRes = await request(app)
      .get(`/readings?date=${today}`)
      .set('Authorization', `Bearer ${bob.token}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.readings).toHaveLength(0);

    // Bob cannot edit Alice's reading
    const editRes = await request(app)
      .put(`/readings/${readingId}`)
      .set('Authorization', `Bearer ${bob.token}`)
      .send({ date: today, slot: 'morning_fasting', value: 200 });
    expect(editRes.status).toBe(404);

    // Bob cannot delete Alice's reading
    const deleteRes = await request(app)
      .delete(`/readings/${readingId}`)
      .set('Authorization', `Bearer ${bob.token}`);
    expect(deleteRes.status).toBe(404);

    // Alice can still edit and delete her own reading
    const aliceEdit = await request(app)
      .put(`/readings/${readingId}`)
      .set('Authorization', `Bearer ${alice.token}`)
      .send({ date: today, slot: 'morning_fasting', value: 110 });
    expect(aliceEdit.status).toBe(200);
    expect(aliceEdit.body.reading.value).toBe(110);

    const aliceDelete = await request(app)
      .delete(`/readings/${readingId}`)
      .set('Authorization', `Bearer ${alice.token}`);
    expect(aliceDelete.status).toBe(200);
  });

  test('supports pagination on GET /readings without date filter', async () => {
    const { token } = await registerAndGetToken();
    const dates = ['2026-10-01', '2026-10-02', '2026-10-03'];

    for (const d of dates) {
      await request(app)
        .post('/readings')
        .set('Authorization', `Bearer ${token}`)
        .send({ date: d, slot: 'morning_fasting', value: 100 });
    }

    const res = await request(app)
      .get('/readings?page=1&limit=2')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.readings).toHaveLength(2);
    expect(res.body.pagination).toEqual({
      page: 1,
      limit: 2,
      total: 3,
      totalPages: 2,
    });
  });
});

describe('Reports endpoints', () => {
  test('daily, month-to-date, and monthly reports return accurate stats', async () => {
    const { token } = await registerAndGetToken();

    // Seed previous month (September 2026) and current month (October 2026)
    const fixtures = [
      { date: '2026-09-10', slot: 'morning_fasting', value: 90 },
      { date: '2026-09-20', slot: 'after_lunch', value: 150 },
      { date: '2026-10-05', slot: 'morning_fasting', value: 100 },
      { date: '2026-10-15', slot: 'morning_fasting', value: 102 },
      { date: '2026-10-15', slot: 'after_breakfast', value: 140 },
      { date: '2026-10-15', slot: 'after_lunch', value: 155 },
      // After selected date — must NOT be included in MTD for 2026-10-15
      { date: '2026-10-20', slot: 'morning_fasting', value: 250 },
    ];

    for (const item of fixtures) {
      const r = await request(app)
        .post('/readings')
        .set('Authorization', `Bearer ${token}`)
        .send(item);
      expect(r.status).toBe(201);
    }

    // Daily report for 2026-10-15: values [102, 140, 155] => avg 132.3 (rounded to 1 decimal)
    const dailyRes = await request(app)
      .get('/reports/daily?date=2026-10-15')
      .set('Authorization', `Bearer ${token}`);
    expect(dailyRes.status).toBe(200);
    expect(dailyRes.body).toMatchObject({
      startDate: '2026-10-15',
      endDate: '2026-10-15',
      count: 3,
      highest: 155,
      lowest: 102,
      average: 132.3,
    });
    expect(dailyRes.body.readings).toHaveLength(3);

    // Month-to-date for 2026-10-15: [100, 102, 140, 155] => avg 124.3
    const mtdRes = await request(app)
      .get('/reports/month-to-date?date=2026-10-15')
      .set('Authorization', `Bearer ${token}`);
    expect(mtdRes.status).toBe(200);
    expect(mtdRes.body).toMatchObject({
      startDate: '2026-10-01',
      endDate: '2026-10-15',
      count: 4,
      highest: 155,
      lowest: 100,
      average: 124.3,
    });

    // Monthly (previous month = Sept 2026): [90, 150] => avg 120.0
    const monthlyRes = await request(app)
      .get('/reports/monthly?date=2026-10-15')
      .set('Authorization', `Bearer ${token}`);
    expect(monthlyRes.status).toBe(200);
    expect(monthlyRes.body).toMatchObject({
      startDate: '2026-09-01',
      endDate: '2026-09-30',
      count: 2,
      highest: 150,
      lowest: 90,
      average: 120,
    });

    // Empty date returns count 0 and nulls
    const emptyRes = await request(app)
      .get('/reports/daily?date=2026-08-01')
      .set('Authorization', `Bearer ${token}`);
    expect(emptyRes.status).toBe(200);
    expect(emptyRes.body).toMatchObject({
      count: 0,
      highest: null,
      lowest: null,
      average: null,
      readings: [],
    });
  });
});
