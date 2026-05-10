const express = require('express');
const router = express.Router({ mergeParams: true });
const db = require('./db');

async function verifyTrip(req, res, next) {
  const r = await db.query('SELECT id FROM trips WHERE id=$1 AND user_id=$2', [req.params.tripId, req.user.id]);
  if (r.rows.length === 0) return res.status(404).json({ message: 'Trip not found' });
  next();
}
router.use(verifyTrip);

// GET — all notes for trip
router.get('/', async (req, res) => {
  try {
    const { type, day } = req.query;
    let where = ['trip_id=$1'], vals = [req.params.tripId], i = 2;
    if (type && type !== 'all') { where.push(`note_type=$${i++}`); vals.push(type); }
    if (day) { where.push(`day_number=$${i++}`); vals.push(day); }
    const r = await db.query(`SELECT * FROM trip_notes WHERE ${where.join(' AND ')} ORDER BY is_pinned DESC, updated_at DESC`, vals);
    res.json({ notes: r.rows.map(fmt) });
  } catch (err) { console.error(err); res.status(500).json({ message: 'Failed' }); }
});

// POST — add note
router.post('/', async (req, res) => {
  try {
    const { title, content, noteType, dayNumber, isPinned } = req.body;
    if (!content) return res.status(400).json({ message: 'Content required' });
    const r = await db.query(
      'INSERT INTO trip_notes (trip_id,user_id,title,content,note_type,day_number,is_pinned) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *',
      [req.params.tripId, req.user.id, title||null, content, noteType||'general', dayNumber||null, isPinned||false]
    );
    res.status(201).json({ note: fmt(r.rows[0]) });
  } catch (err) { console.error(err); res.status(500).json({ message: 'Failed' }); }
});

// PUT /:id
router.put('/:id', async (req, res) => {
  try {
    const { title, content, noteType, dayNumber, isPinned } = req.body;
    const fields = [], vals = []; let i = 1;
    if (title !== undefined) { fields.push(`title=$${i++}`); vals.push(title); }
    if (content !== undefined) { fields.push(`content=$${i++}`); vals.push(content); }
    if (noteType !== undefined) { fields.push(`note_type=$${i++}`); vals.push(noteType); }
    if (dayNumber !== undefined) { fields.push(`day_number=$${i++}`); vals.push(dayNumber); }
    if (isPinned !== undefined) { fields.push(`is_pinned=$${i++}`); vals.push(isPinned); }
    fields.push('updated_at=NOW()');
    if (fields.length === 1) return res.status(400).json({ message: 'Nothing to update' });
    vals.push(req.params.id, req.params.tripId);
    const r = await db.query(`UPDATE trip_notes SET ${fields.join(',')} WHERE id=$${i++} AND trip_id=$${i} RETURNING *`, vals);
    if (r.rows.length === 0) return res.status(404).json({ message: 'Not found' });
    res.json({ note: fmt(r.rows[0]) });
  } catch (err) { console.error(err); res.status(500).json({ message: 'Failed' }); }
});

// PATCH /pin/:id — toggle pin
router.patch('/pin/:id', async (req, res) => {
  try {
    const r = await db.query('UPDATE trip_notes SET is_pinned=NOT is_pinned, updated_at=NOW() WHERE id=$1 AND trip_id=$2 RETURNING *', [req.params.id, req.params.tripId]);
    if (r.rows.length === 0) return res.status(404).json({ message: 'Not found' });
    res.json({ note: fmt(r.rows[0]) });
  } catch (err) { console.error(err); res.status(500).json({ message: 'Failed' }); }
});

// DELETE /:id
router.delete('/:id', async (req, res) => {
  try {
    const r = await db.query('DELETE FROM trip_notes WHERE id=$1 AND trip_id=$2 RETURNING id', [req.params.id, req.params.tripId]);
    if (r.rows.length === 0) return res.status(404).json({ message: 'Not found' });
    res.json({ message: 'Deleted' });
  } catch (err) { console.error(err); res.status(500).json({ message: 'Failed' }); }
});

function fmt(r) {
  return { id:r.id, tripId:r.trip_id, title:r.title, content:r.content, noteType:r.note_type, dayNumber:r.day_number, isPinned:r.is_pinned, createdAt:r.created_at, updatedAt:r.updated_at };
}
module.exports = router;
