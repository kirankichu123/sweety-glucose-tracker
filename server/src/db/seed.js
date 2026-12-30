const bcrypt = require('bcryptjs');
const pool = require('./pool');
const { initDatabase } = require('./init');

const DEMO_USER = {
  name: 'Aarav Sharma',
  email: 'demo@sweety.app',
  password: 'demo1234',
};

function pad2(n) {
  return String(n).padStart(2, '0');
}

function toDateStr(year, month, day) {
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

// Deterministic pseudo-random offset so repeated seed runs look consistent.
function offset(dayIndex, slotIndex, spread) {
  const hash = (dayIndex * 37 + slotIndex * 17) % (spread * 2 + 1);
  return hash - spread;
}

function buildSampleReadings() {
  const now = new Date();
  const curYear = now.getFullYear();
  const curMonth = now.getMonth() + 1; // 1..12
  const curDay = now.getDate();

  const prevYear = curMonth === 1 ? curYear - 1 : curYear;
  const prevMonth = curMonth === 1 ? 12 : curMonth - 1;
  const prevMonthLastDay = new Date(Date.UTC(prevYear, prevMonth, 0)).getUTCDate();

  const slots = [
    { key: 'morning_fasting', base: 98, spread: 14 },
    { key: 'after_breakfast', base: 138, spread: 24 },
    { key: 'after_lunch', base: 148, spread: 28 },
    { key: 'after_dinner', base: 132, spread: 22 },
  ];

  const readings = [];

  // Previous month: add 2–4 readings on most days so monthly report & chart are rich.
  for (let d = 1; d <= prevMonthLastDay; d++) {
    // Leave occasional days empty or partial for realistic patient logs.
    if (d % 9 === 0) continue;
    const dateStr = toDateStr(prevYear, prevMonth, d);
    slots.forEach((slot, idx) => {
      if (d % 5 === 0 && idx === 3) return;
      if (d % 7 === 0 && idx === 1) return;
      readings.push({
        reading_date: dateStr,
        slot: slot.key,
        value: Math.min(600, Math.max(40, slot.base + offset(d, idx, slot.spread))),
      });
    });
  }

  // Current month: fill from day 1 through yesterday, and 3 slots today
  // so evaluators can immediately add the 4th reading (After dinner) or test duplicate slot.
  for (let d = 1; d <= curDay; d++) {
    const dateStr = toDateStr(curYear, curMonth, d);
    slots.forEach((slot, idx) => {
      if (d === curDay && slot.key === 'after_dinner') return;
      if (d < curDay && d % 6 === 0 && idx === 3) return;
      readings.push({
        reading_date: dateStr,
        slot: slot.key,
        value: Math.min(600, Math.max(40, slot.base - 3 + offset(d + 31, idx, slot.spread))),
      });
    });
  }

  return readings;
}

async function seed() {
  await initDatabase();

  const passwordHash = await bcrypt.hash(DEMO_USER.password, 10);

  const userResult = await pool.query(
    `INSERT INTO users (name, email, password_hash)
     VALUES ($1, $2, $3)
     ON CONFLICT (email) DO UPDATE
       SET name = EXCLUDED.name,
           password_hash = EXCLUDED.password_hash
     RETURNING id, name, email`,
    [DEMO_USER.name, DEMO_USER.email, passwordHash]
  );

  const user = userResult.rows[0];
  const sampleReadings = buildSampleReadings();

  let insertedCount = 0;
  for (const reading of sampleReadings) {
    const result = await pool.query(
      `INSERT INTO readings (user_id, reading_date, slot, value)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (user_id, reading_date, slot) DO NOTHING`,
      [user.id, reading.reading_date, reading.slot, reading.value]
    );
    insertedCount += result.rowCount;
  }

  console.log(`Seed complete for demo user: ${user.email} / ${DEMO_USER.password}`);
  console.log(`Readings inserted: ${insertedCount} (skipped existing: ${sampleReadings.length - insertedCount})`);
}

if (require.main === module) {
  seed()
    .catch((err) => {
      console.error('Seed failed:', err.message);
      process.exitCode = 1;
    })
    .finally(() => pool.end());
}

module.exports = { seed, DEMO_USER };
