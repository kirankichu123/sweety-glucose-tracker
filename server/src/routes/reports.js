const express = require('express');
const pool = require('../db/pool');
const requireAuth = require('../middleware/auth');
const {
  getTodayString,
  isValidDateString,
  getMonthToDateRange,
  getPreviousMonthRange,
} = require('../utils/dates');
const { getSlotLabel } = require('../utils/slots');

const router = express.Router();

const SLOT_ORDER_SQL = `
  CASE slot
    WHEN 'morning_fasting' THEN 1
    WHEN 'after_breakfast' THEN 2
    WHEN 'after_lunch' THEN 3
    WHEN 'after_dinner' THEN 4
    ELSE 5
  END
`;

function resolveSelectedDate(req, res) {
  const rawDate = req.query.date;
  if (rawDate === undefined || rawDate === '') {
    return getTodayString();
  }
  if (!isValidDateString(rawDate)) {
    res.status(400).json({ error: 'Please enter a valid date (YYYY-MM-DD).' });
    return null;
  }
  return rawDate;
}

async function getRangeSummary(userId, startDate, endDate) {
  const result = await pool.query(
    `SELECT
       COUNT(*)::int AS count,
       MAX(value)::int AS highest,
       MIN(value)::int AS lowest,
       ROUND(AVG(value), 1)::float AS average
     FROM readings
     WHERE user_id = $1
       AND reading_date BETWEEN $2 AND $3`,
    [userId, startDate, endDate]
  );

  const row = result.rows[0];
  return {
    count: row.count,
    highest: row.highest,
    lowest: row.lowest,
    average: row.average,
  };
}

async function getDailyTrendPoints(userId, startDate, endDate) {
  const result = await pool.query(
    `SELECT
       reading_date,
       ROUND(AVG(value), 1)::float AS average,
       MIN(value)::int AS lowest,
       MAX(value)::int AS highest,
       COUNT(*)::int AS count
     FROM readings
     WHERE user_id = $1
       AND reading_date BETWEEN $2 AND $3
     GROUP BY reading_date
     ORDER BY reading_date ASC`,
    [userId, startDate, endDate]
  );

  return result.rows;
}

router.use(requireAuth);

// GET /reports/daily?date=YYYY-MM-DD
router.get('/daily', async (req, res, next) => {
  try {
    const selectedDate = resolveSelectedDate(req, res);
    if (!selectedDate) return;

    const [summary, readingsResult] = await Promise.all([
      getRangeSummary(req.user.id, selectedDate, selectedDate),
      pool.query(
        `SELECT id, user_id, reading_date, slot, value, created_at
         FROM readings
         WHERE user_id = $1 AND reading_date = $2
         ORDER BY ${SLOT_ORDER_SQL}`,
        [req.user.id, selectedDate]
      ),
    ]);

    return res.json({
      report: 'daily',
      selectedDate,
      startDate: selectedDate,
      endDate: selectedDate,
      ...summary,
      readings: readingsResult.rows.map((row) => ({
        ...row,
        slot_label: getSlotLabel(row.slot),
      })),
    });
  } catch (err) {
    return next(err);
  }
});

// GET /reports/month-to-date?date=YYYY-MM-DD
router.get('/month-to-date', async (req, res, next) => {
  try {
    const selectedDate = resolveSelectedDate(req, res);
    if (!selectedDate) return;

    const { startDate, endDate } = getMonthToDateRange(selectedDate);
    const [summary, dailyPoints] = await Promise.all([
      getRangeSummary(req.user.id, startDate, endDate),
      getDailyTrendPoints(req.user.id, startDate, endDate),
    ]);

    return res.json({
      report: 'month-to-date',
      selectedDate,
      startDate,
      endDate,
      ...summary,
      dailyPoints,
    });
  } catch (err) {
    return next(err);
  }
});

// GET /reports/monthly?date=YYYY-MM-DD
router.get('/monthly', async (req, res, next) => {
  try {
    const selectedDate = resolveSelectedDate(req, res);
    if (!selectedDate) return;

    const { startDate, endDate } = getPreviousMonthRange(selectedDate);
    const [summary, dailyPoints] = await Promise.all([
      getRangeSummary(req.user.id, startDate, endDate),
      getDailyTrendPoints(req.user.id, startDate, endDate),
    ]);

    return res.json({
      report: 'monthly',
      selectedDate,
      startDate,
      endDate,
      ...summary,
      dailyPoints,
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
