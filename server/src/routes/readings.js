const express = require('express');
const pool = require('../db/pool');
const requireAuth = require('../middleware/auth');
const { isValidDateString } = require('../utils/dates');
const { getSlotLabel, getDuplicateSlotMessage } = require('../utils/slots');
const { validateReadingInput } = require('../utils/validation');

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

function formatReading(row) {
  return {
    id: row.id,
    user_id: row.user_id,
    reading_date: row.reading_date,
    slot: row.slot,
    slot_label: getSlotLabel(row.slot),
    value: row.value,
    created_at: row.created_at,
  };
}

function parseReadingId(rawId) {
  if (!/^\d+$/.test(String(rawId))) {
    return null;
  }
  const id = Number(rawId);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

router.use(requireAuth);

// GET /readings?date=YYYY-MM-DD
// Bonus: omit date and pass ?page=1&limit=20 for paginated history.
router.get('/', async (req, res, next) => {
  try {
    const { date } = req.query;

    if (date !== undefined && date !== '') {
      if (!isValidDateString(date)) {
        return res.status(400).json({ error: 'Please enter a valid date (YYYY-MM-DD).' });
      }

      const result = await pool.query(
        `SELECT id, user_id, reading_date, slot, value, created_at
         FROM readings
         WHERE user_id = $1 AND reading_date = $2
         ORDER BY ${SLOT_ORDER_SQL}`,
        [req.user.id, date]
      );

      return res.json({
        date,
        readings: result.rows.map(formatReading),
      });
    }

    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
    const offset = (page - 1) * limit;

    const [countResult, listResult] = await Promise.all([
      pool.query('SELECT COUNT(*)::int AS total FROM readings WHERE user_id = $1', [
        req.user.id,
      ]),
      pool.query(
        `SELECT id, user_id, reading_date, slot, value, created_at
         FROM readings
         WHERE user_id = $1
         ORDER BY reading_date DESC, ${SLOT_ORDER_SQL}
         LIMIT $2 OFFSET $3`,
        [req.user.id, limit, offset]
      ),
    ]);

    const total = countResult.rows[0].total;
    const totalPages = total === 0 ? 1 : Math.ceil(total / limit);

    return res.json({
      readings: listResult.rows.map(formatReading),
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    });
  } catch (err) {
    return next(err);
  }
});

// POST /readings
router.post('/', async (req, res, next) => {
  try {
    const { error, data } = validateReadingInput(req.body);
    if (error) {
      return res.status(400).json({ error });
    }

    const existingResult = await pool.query(
      'SELECT id, slot FROM readings WHERE user_id = $1 AND reading_date = $2',
      [req.user.id, data.reading_date]
    );

    if (existingResult.rows.length >= 4) {
      return res.status(400).json({ error: 'You can add only 4 readings per day.' });
    }

    if (existingResult.rows.some((row) => row.slot === data.slot)) {
      return res.status(409).json({ error: getDuplicateSlotMessage(data.slot) });
    }

    const insertResult = await pool.query(
      `INSERT INTO readings (user_id, reading_date, slot, value)
       VALUES ($1, $2, $3, $4)
       RETURNING id, user_id, reading_date, slot, value, created_at`,
      [req.user.id, data.reading_date, data.slot, data.value]
    );

    return res.status(201).json({ reading: formatReading(insertResult.rows[0]) });
  } catch (err) {
    if (err.code === '23505') {
      const slot = typeof req.body?.slot === 'string' ? req.body.slot.trim() : '';
      return res.status(409).json({ error: getDuplicateSlotMessage(slot) });
    }
    return next(err);
  }
});

// PUT /readings/:id
router.put('/:id', async (req, res, next) => {
  try {
    const readingId = parseReadingId(req.params.id);
    if (!readingId) {
      return res.status(404).json({ error: 'Reading not found.' });
    }

    // Verify ownership first so we never reveal another user's reading IDs.
    const existingOwn = await pool.query(
      'SELECT id, reading_date, slot, value FROM readings WHERE id = $1 AND user_id = $2',
      [readingId, req.user.id]
    );

    if (existingOwn.rows.length === 0) {
      return res.status(404).json({ error: 'Reading not found.' });
    }

    const current = existingOwn.rows[0];
    const mergedBody = {
      reading_date: req.body?.reading_date ?? req.body?.date ?? current.reading_date,
      slot: req.body?.slot ?? current.slot,
      value: req.body?.value,
    };

    const { error, data } = validateReadingInput(mergedBody);
    if (error) {
      return res.status(400).json({ error });
    }

    const sameDayOthers = await pool.query(
      'SELECT id, slot FROM readings WHERE user_id = $1 AND reading_date = $2 AND id <> $3',
      [req.user.id, data.reading_date, readingId]
    );

    if (sameDayOthers.rows.length >= 4) {
      return res.status(400).json({ error: 'You can add only 4 readings per day.' });
    }

    if (sameDayOthers.rows.some((row) => row.slot === data.slot)) {
      return res.status(409).json({ error: getDuplicateSlotMessage(data.slot) });
    }

    const updateResult = await pool.query(
      `UPDATE readings
       SET reading_date = $1, slot = $2, value = $3
       WHERE id = $4 AND user_id = $5
       RETURNING id, user_id, reading_date, slot, value, created_at`,
      [data.reading_date, data.slot, data.value, readingId, req.user.id]
    );

    return res.json({ reading: formatReading(updateResult.rows[0]) });
  } catch (err) {
    if (err.code === '23505') {
      const slot = typeof req.body?.slot === 'string' ? req.body.slot.trim() : '';
      return res.status(409).json({ error: getDuplicateSlotMessage(slot) });
    }
    return next(err);
  }
});

// DELETE /readings/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const readingId = parseReadingId(req.params.id);
    if (!readingId) {
      return res.status(404).json({ error: 'Reading not found.' });
    }

    const result = await pool.query(
      'DELETE FROM readings WHERE id = $1 AND user_id = $2 RETURNING id',
      [readingId, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Reading not found.' });
    }

    return res.json({ message: 'Reading deleted.', id: result.rows[0].id });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
