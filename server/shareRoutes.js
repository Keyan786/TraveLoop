const express = require('express');
const crypto = require('crypto');
const router = express.Router();
const db = require('./db');

// POST /api/share/create — generate share link (auth required, passed via middleware)
router.post('/create', async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Auth required' });
    const { tripId, allowCopy } = req.body;
    const trip = await db.query('SELECT id FROM trips WHERE id=$1 AND user_id=$2', [tripId, req.user.id]);
    if (trip.rows.length === 0) return res.status(404).json({ message: 'Trip not found' });
    // Check if already shared
    const existing = await db.query('SELECT * FROM shared_trips WHERE trip_id=$1 AND user_id=$2', [tripId, req.user.id]);
    if (existing.rows.length > 0) {
      const s = existing.rows[0];
      if (!s.is_active) await db.query('UPDATE shared_trips SET is_active=true WHERE id=$1', [s.id]);
      return res.json({ shareToken: s.share_token, shareUrl: `/shared/${s.share_token}` });
    }
    const token = crypto.randomBytes(16).toString('hex');
    await db.query('INSERT INTO shared_trips (trip_id,user_id,share_token,allow_copy) VALUES ($1,$2,$3,$4)',
      [tripId, req.user.id, token, allowCopy !== false]);
    res.status(201).json({ shareToken: token, shareUrl: `/shared/${token}` });
  } catch (err) { console.error(err); res.status(500).json({ message: 'Failed' }); }
});

// DELETE /api/share/:token — revoke share
router.delete('/:token', async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Auth required' });
    await db.query('UPDATE shared_trips SET is_active=false WHERE share_token=$1 AND user_id=$2', [req.params.token, req.user.id]);
    res.json({ message: 'Share link revoked' });
  } catch (err) { console.error(err); res.status(500).json({ message: 'Failed' }); }
});

// GET /api/share/:token — public view (no auth)
router.get('/:token', async (req, res) => {
  try {
    const share = await db.query('SELECT * FROM shared_trips WHERE share_token=$1 AND is_active=true', [req.params.token]);
    if (share.rows.length === 0) return res.status(404).json({ message: 'Shared trip not found or link expired' });
    const s = share.rows[0];
    await db.query('UPDATE shared_trips SET view_count=view_count+1 WHERE id=$1', [s.id]);
    // Fetch trip + itinerary
    const trip = await db.query('SELECT t.*, u.display_name AS owner_name FROM trips t JOIN users u ON t.user_id=u.id WHERE t.id=$1', [s.trip_id]);
    if (trip.rows.length === 0) return res.status(404).json({ message: 'Trip not found' });
    const days = await db.query('SELECT * FROM itinerary_days WHERE trip_id=$1 ORDER BY sort_order', [s.trip_id]);
    const dayIds = days.rows.map(d => d.id);
    let acts = { rows: [] };
    if (dayIds.length > 0) acts = await db.query('SELECT * FROM itinerary_activities WHERE day_id=ANY($1) ORDER BY sort_order, start_time', [dayIds]);
    const actMap = {};
    acts.rows.forEach(a => { if (!actMap[a.day_id]) actMap[a.day_id] = []; actMap[a.day_id].push(fmtAct(a)); });
    const t = trip.rows[0];
    res.json({
      trip: { name:t.name, destination:t.destination, description:t.description, startDate:t.start_date, endDate:t.end_date, coverImage:t.cover_image, ownerName:t.owner_name },
      itinerary: days.rows.map(d => ({ dayNumber:d.day_number, date:d.date, city:d.city, notes:d.notes, activities:actMap[d.id]||[] })),
      allowCopy: s.allow_copy, viewCount: s.view_count + 1
    });
  } catch (err) { console.error(err); res.status(500).json({ message: 'Failed' }); }
});

// POST /api/share/:token/copy — duplicate trip to own account (auth required)
router.post('/:token/copy', async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Auth required' });
    const share = await db.query('SELECT * FROM shared_trips WHERE share_token=$1 AND is_active=true AND allow_copy=true', [req.params.token]);
    if (share.rows.length === 0) return res.status(404).json({ message: 'Not found or copy disabled' });
    const srcTrip = await db.query('SELECT * FROM trips WHERE id=$1', [share.rows[0].trip_id]);
    if (srcTrip.rows.length === 0) return res.status(404).json({ message: 'Source trip not found' });
    const src = srcTrip.rows[0];
    // Copy trip
    const newTrip = await db.query(
      `INSERT INTO trips (user_id,name,destination,description,start_date,end_date,budget,status,progress) VALUES ($1,$2,$3,$4,$5,$6,$7,'planning',0) RETURNING *`,
      [req.user.id, `${src.name} (Copy)`, src.destination, src.description, src.start_date, src.end_date, src.budget]
    );
    const newTripId = newTrip.rows[0].id;
    // Copy days + activities
    const days = await db.query('SELECT * FROM itinerary_days WHERE trip_id=$1 ORDER BY sort_order', [src.id]);
    for (const d of days.rows) {
      const newDay = await db.query('INSERT INTO itinerary_days (trip_id,day_number,date,city,notes,sort_order) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id',
        [newTripId, d.day_number, d.date, d.city, d.notes, d.sort_order]);
      const acts = await db.query('SELECT * FROM itinerary_activities WHERE day_id=$1 ORDER BY sort_order', [d.id]);
      for (const a of acts.rows) {
        await db.query('INSERT INTO itinerary_activities (day_id,title,description,start_time,end_time,cost,category,location,sort_order) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)',
          [newDay.rows[0].id, a.title, a.description, a.start_time, a.end_time, a.cost, a.category, a.location, a.sort_order]);
      }
    }
    res.status(201).json({ message: 'Trip copied!', tripId: newTripId });
  } catch (err) { console.error(err); res.status(500).json({ message: 'Failed' }); }
});

// GET /api/share/inspiration/popular — public inspiration feed
router.get('/inspiration/popular', async (req, res) => {
  try {
    const result = await db.query(
      `SELECT s.share_token, s.view_count, t.name, t.destination, t.description, t.start_date, t.end_date, u.display_name AS owner_name
       FROM shared_trips s JOIN trips t ON s.trip_id=t.id JOIN users u ON s.user_id=u.id
       WHERE s.is_active=true ORDER BY s.view_count DESC LIMIT 20`
    );
    res.json({ trips: result.rows.map(r => ({
      shareToken:r.share_token, viewCount:r.view_count, name:r.name, destination:r.destination,
      description:r.description, startDate:r.start_date, endDate:r.end_date, ownerName:r.owner_name
    }))});
  } catch (err) { console.error(err); res.status(500).json({ message: 'Failed' }); }
});

function fmtAct(r) {
  return { title:r.title, startTime:r.start_time, endTime:r.end_time, cost:parseFloat(r.cost), category:r.category, location:r.location };
}
module.exports = router;
