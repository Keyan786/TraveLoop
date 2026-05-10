/**
 * Itinerary routes — mounted at /api/trips/:tripId/itinerary
 */
const express = require('express');
const router = express.Router({ mergeParams: true });
const db = require('./db');

// Middleware: verify trip ownership
async function verifyTripOwner(req, res, next) {
  const result = await db.query(
    'SELECT id FROM trips WHERE id = $1 AND user_id = $2',
    [req.params.tripId, req.user.id]
  );
  if (result.rows.length === 0) return res.status(404).json({ message: 'Trip not found' });
  next();
}

router.use(verifyTripOwner);

// ==================== GET FULL ITINERARY ====================
router.get('/', async (req, res) => {
  try {
    const days = await db.query(
      `SELECT * FROM itinerary_days WHERE trip_id = $1 ORDER BY sort_order ASC, day_number ASC`,
      [req.params.tripId]
    );

    const dayIds = days.rows.map((d) => d.id);
    let activities = { rows: [] };
    if (dayIds.length > 0) {
      activities = await db.query(
        `SELECT * FROM itinerary_activities WHERE day_id = ANY($1) ORDER BY sort_order ASC, start_time ASC NULLS LAST`,
        [dayIds]
      );
    }

    // Group activities by day
    const activityMap = {};
    activities.rows.forEach((a) => {
      if (!activityMap[a.day_id]) activityMap[a.day_id] = [];
      activityMap[a.day_id].push(formatActivity(a));
    });

    const itinerary = days.rows.map((d) => ({
      ...formatDay(d),
      activities: activityMap[d.id] || [],
    }));

    res.json({ itinerary });
  } catch (err) {
    console.error('Get itinerary error:', err);
    res.status(500).json({ message: 'Failed to fetch itinerary' });
  }
});

// ==================== ADD DAY ====================
router.post('/days', async (req, res) => {
  try {
    const { dayNumber, date, city, notes } = req.body;

    // Auto-calculate sort_order
    const maxOrder = await db.query(
      'SELECT COALESCE(MAX(sort_order), -1) + 1 AS next_order FROM itinerary_days WHERE trip_id = $1',
      [req.params.tripId]
    );

    // Auto-calculate day_number if not provided
    let finalDayNumber = dayNumber;
    if (!finalDayNumber) {
      const maxDay = await db.query(
        'SELECT COALESCE(MAX(day_number), 0) + 1 AS next_day FROM itinerary_days WHERE trip_id = $1',
        [req.params.tripId]
      );
      finalDayNumber = maxDay.rows[0].next_day;
    }

    const result = await db.query(
      `INSERT INTO itinerary_days (trip_id, day_number, date, city, notes, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [req.params.tripId, finalDayNumber, date || null, city || null, notes || null, maxOrder.rows[0].next_order]
    );

    res.status(201).json({ day: { ...formatDay(result.rows[0]), activities: [] } });
  } catch (err) {
    console.error('Add day error:', err);
    if (err.code === '23505') {
      return res.status(409).json({ message: 'This day number already exists' });
    }
    res.status(500).json({ message: 'Failed to add day' });
  }
});

// ==================== UPDATE DAY ====================
router.put('/days/:dayId', async (req, res) => {
  try {
    const { dayNumber, date, city, notes } = req.body;
    const fields = [];
    const values = [];
    let i = 1;

    if (dayNumber !== undefined) { fields.push(`day_number = $${i++}`); values.push(dayNumber); }
    if (date !== undefined) { fields.push(`date = $${i++}`); values.push(date); }
    if (city !== undefined) { fields.push(`city = $${i++}`); values.push(city); }
    if (notes !== undefined) { fields.push(`notes = $${i++}`); values.push(notes); }
    fields.push('updated_at = NOW()');

    if (fields.length === 1) return res.status(400).json({ message: 'No fields to update' });

    values.push(req.params.dayId, req.params.tripId);
    const result = await db.query(
      `UPDATE itinerary_days SET ${fields.join(', ')} WHERE id = $${i++} AND trip_id = $${i} RETURNING *`,
      values
    );

    if (result.rows.length === 0) return res.status(404).json({ message: 'Day not found' });
    res.json({ day: formatDay(result.rows[0]) });
  } catch (err) {
    console.error('Update day error:', err);
    res.status(500).json({ message: 'Failed to update day' });
  }
});

// ==================== DELETE DAY ====================
router.delete('/days/:dayId', async (req, res) => {
  try {
    const result = await db.query(
      'DELETE FROM itinerary_days WHERE id = $1 AND trip_id = $2 RETURNING id',
      [req.params.dayId, req.params.tripId]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: 'Day not found' });
    res.json({ message: 'Day deleted' });
  } catch (err) {
    console.error('Delete day error:', err);
    res.status(500).json({ message: 'Failed to delete day' });
  }
});

// ==================== ADD ACTIVITY ====================
router.post('/days/:dayId/activities', async (req, res) => {
  try {
    const { title, description, startTime, endTime, durationMin, cost, category, location } = req.body;

    if (!title) return res.status(400).json({ message: 'Activity title is required' });

    // Verify day belongs to trip
    const dayCheck = await db.query(
      'SELECT id FROM itinerary_days WHERE id = $1 AND trip_id = $2',
      [req.params.dayId, req.params.tripId]
    );
    if (dayCheck.rows.length === 0) return res.status(404).json({ message: 'Day not found' });

    const maxOrder = await db.query(
      'SELECT COALESCE(MAX(sort_order), -1) + 1 AS next_order FROM itinerary_activities WHERE day_id = $1',
      [req.params.dayId]
    );

    const result = await db.query(
      `INSERT INTO itinerary_activities (day_id, title, description, start_time, end_time, duration_min, cost, category, location, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *`,
      [req.params.dayId, title, description || null, startTime || null, endTime || null,
       durationMin || null, cost || 0, category || 'general', location || null, maxOrder.rows[0].next_order]
    );

    res.status(201).json({ activity: formatActivity(result.rows[0]) });
  } catch (err) {
    console.error('Add activity error:', err);
    res.status(500).json({ message: 'Failed to add activity' });
  }
});

// ==================== UPDATE ACTIVITY ====================
router.put('/activities/:activityId', async (req, res) => {
  try {
    const { title, description, startTime, endTime, durationMin, cost, category, location } = req.body;
    const fields = [];
    const values = [];
    let i = 1;

    if (title !== undefined) { fields.push(`title = $${i++}`); values.push(title); }
    if (description !== undefined) { fields.push(`description = $${i++}`); values.push(description); }
    if (startTime !== undefined) { fields.push(`start_time = $${i++}`); values.push(startTime); }
    if (endTime !== undefined) { fields.push(`end_time = $${i++}`); values.push(endTime); }
    if (durationMin !== undefined) { fields.push(`duration_min = $${i++}`); values.push(durationMin); }
    if (cost !== undefined) { fields.push(`cost = $${i++}`); values.push(cost); }
    if (category !== undefined) { fields.push(`category = $${i++}`); values.push(category); }
    if (location !== undefined) { fields.push(`location = $${i++}`); values.push(location); }
    fields.push('updated_at = NOW()');

    if (fields.length === 1) return res.status(400).json({ message: 'No fields to update' });

    values.push(req.params.activityId);
    const result = await db.query(
      `UPDATE itinerary_activities SET ${fields.join(', ')} WHERE id = $${i} RETURNING *`,
      values
    );

    if (result.rows.length === 0) return res.status(404).json({ message: 'Activity not found' });
    res.json({ activity: formatActivity(result.rows[0]) });
  } catch (err) {
    console.error('Update activity error:', err);
    res.status(500).json({ message: 'Failed to update activity' });
  }
});

// ==================== DELETE ACTIVITY ====================
router.delete('/activities/:activityId', async (req, res) => {
  try {
    const result = await db.query(
      'DELETE FROM itinerary_activities WHERE id = $1 RETURNING id',
      [req.params.activityId]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: 'Activity not found' });
    res.json({ message: 'Activity deleted' });
  } catch (err) {
    console.error('Delete activity error:', err);
    res.status(500).json({ message: 'Failed to delete activity' });
  }
});

// ==================== REORDER DAYS ====================
router.put('/reorder-days', async (req, res) => {
  try {
    const { dayIds } = req.body; // array of day IDs in new order
    if (!dayIds || !Array.isArray(dayIds)) return res.status(400).json({ message: 'dayIds array required' });

    const client = await db.pool.connect();
    try {
      await client.query('BEGIN');
      for (let idx = 0; idx < dayIds.length; idx++) {
        await client.query(
          'UPDATE itinerary_days SET sort_order = $1, day_number = $2, updated_at = NOW() WHERE id = $3 AND trip_id = $4',
          [idx, idx + 1, dayIds[idx], req.params.tripId]
        );
      }
      await client.query('COMMIT');
    } catch (e) {
      await client.query('ROLLBACK');
      throw e;
    } finally {
      client.release();
    }
    res.json({ message: 'Days reordered' });
  } catch (err) {
    console.error('Reorder days error:', err);
    res.status(500).json({ message: 'Failed to reorder days' });
  }
});

// ==================== REORDER ACTIVITIES ====================
router.put('/reorder-activities', async (req, res) => {
  try {
    const { activityIds, targetDayId } = req.body;
    if (!activityIds || !Array.isArray(activityIds)) return res.status(400).json({ message: 'activityIds array required' });

    const client = await db.pool.connect();
    try {
      await client.query('BEGIN');
      for (let idx = 0; idx < activityIds.length; idx++) {
        const update = targetDayId
          ? 'UPDATE itinerary_activities SET sort_order = $1, day_id = $2, updated_at = NOW() WHERE id = $3'
          : 'UPDATE itinerary_activities SET sort_order = $1, updated_at = NOW() WHERE id = $2';
        const params = targetDayId
          ? [idx, targetDayId, activityIds[idx]]
          : [idx, activityIds[idx]];
        await client.query(update, params);
      }
      await client.query('COMMIT');
    } catch (e) {
      await client.query('ROLLBACK');
      throw e;
    } finally {
      client.release();
    }
    res.json({ message: 'Activities reordered' });
  } catch (err) {
    console.error('Reorder activities error:', err);
    res.status(500).json({ message: 'Failed to reorder activities' });
  }
});

// ==================== HELPERS ====================
function formatDay(row) {
  return {
    id: row.id,
    tripId: row.trip_id,
    dayNumber: row.day_number,
    date: row.date,
    city: row.city,
    notes: row.notes,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function formatActivity(row) {
  return {
    id: row.id,
    dayId: row.day_id,
    title: row.title,
    description: row.description,
    startTime: row.start_time,
    endTime: row.end_time,
    durationMin: row.duration_min,
    cost: parseFloat(row.cost),
    category: row.category,
    location: row.location,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

module.exports = router;
