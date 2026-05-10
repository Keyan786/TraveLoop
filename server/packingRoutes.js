const express = require('express');
const router = express.Router({ mergeParams: true });
const db = require('./db');

async function verifyTrip(req, res, next) {
  const r = await db.query('SELECT id FROM trips WHERE id=$1 AND user_id=$2', [req.params.tripId, req.user.id]);
  if (r.rows.length === 0) return res.status(404).json({ message: 'Trip not found' });
  next();
}
router.use(verifyTrip);

// GET — all items for trip, grouped by category
router.get('/', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM packing_items WHERE trip_id=$1 ORDER BY sort_order, created_at', [req.params.tripId]);
    const items = result.rows.map(fmt);
    const total = items.length, packed = items.filter(i => i.isPacked).length;
    res.json({ items, total, packed, progress: total > 0 ? Math.round((packed/total)*100) : 0 });
  } catch (err) { console.error(err); res.status(500).json({ message: 'Failed' }); }
});

// POST — add item
router.post('/', async (req, res) => {
  try {
    const { title, category, quantity } = req.body;
    if (!title) return res.status(400).json({ message: 'Title required' });
    const max = await db.query('SELECT COALESCE(MAX(sort_order),-1)+1 AS s FROM packing_items WHERE trip_id=$1', [req.params.tripId]);
    const r = await db.query(
      'INSERT INTO packing_items (trip_id,user_id,title,category,quantity,sort_order) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *',
      [req.params.tripId, req.user.id, title, category||'general', quantity||1, max.rows[0].s]
    );
    res.status(201).json({ item: fmt(r.rows[0]) });
  } catch (err) { console.error(err); res.status(500).json({ message: 'Failed' }); }
});

// PUT /:id — update item
router.put('/:id', async (req, res) => {
  try {
    const { title, category, isPacked, quantity } = req.body;
    const fields = [], vals = []; let i = 1;
    if (title !== undefined) { fields.push(`title=$${i++}`); vals.push(title); }
    if (category !== undefined) { fields.push(`category=$${i++}`); vals.push(category); }
    if (isPacked !== undefined) { fields.push(`is_packed=$${i++}`); vals.push(isPacked); }
    if (quantity !== undefined) { fields.push(`quantity=$${i++}`); vals.push(quantity); }
    if (fields.length === 0) return res.status(400).json({ message: 'Nothing to update' });
    vals.push(req.params.id, req.params.tripId);
    const r = await db.query(`UPDATE packing_items SET ${fields.join(',')} WHERE id=$${i++} AND trip_id=$${i} RETURNING *`, vals);
    if (r.rows.length === 0) return res.status(404).json({ message: 'Not found' });
    res.json({ item: fmt(r.rows[0]) });
  } catch (err) { console.error(err); res.status(500).json({ message: 'Failed' }); }
});

// PATCH /toggle/:id — quick toggle packed
router.patch('/toggle/:id', async (req, res) => {
  try {
    const r = await db.query('UPDATE packing_items SET is_packed = NOT is_packed WHERE id=$1 AND trip_id=$2 RETURNING *', [req.params.id, req.params.tripId]);
    if (r.rows.length === 0) return res.status(404).json({ message: 'Not found' });
    res.json({ item: fmt(r.rows[0]) });
  } catch (err) { console.error(err); res.status(500).json({ message: 'Failed' }); }
});

// DELETE /:id
router.delete('/:id', async (req, res) => {
  try {
    const r = await db.query('DELETE FROM packing_items WHERE id=$1 AND trip_id=$2 RETURNING id', [req.params.id, req.params.tripId]);
    if (r.rows.length === 0) return res.status(404).json({ message: 'Not found' });
    res.json({ message: 'Deleted' });
  } catch (err) { console.error(err); res.status(500).json({ message: 'Failed' }); }
});

// POST /reset — unpack all
router.post('/reset', async (req, res) => {
  try {
    await db.query('UPDATE packing_items SET is_packed=false WHERE trip_id=$1', [req.params.tripId]);
    res.json({ message: 'All items unpacked' });
  } catch (err) { console.error(err); res.status(500).json({ message: 'Failed' }); }
});

// POST /from-template — apply template
router.post('/from-template', async (req, res) => {
  try {
    const { templateId } = req.body;
    const t = await db.query('SELECT items FROM packing_templates WHERE id=$1 AND (is_default=true OR user_id=$2)', [templateId, req.user.id]);
    if (t.rows.length === 0) return res.status(404).json({ message: 'Template not found' });
    const items = t.rows[0].items;
    const max = await db.query('SELECT COALESCE(MAX(sort_order),-1)+1 AS s FROM packing_items WHERE trip_id=$1', [req.params.tripId]);
    let added = 0;
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      // Skip duplicates
      const exists = await db.query('SELECT id FROM packing_items WHERE trip_id=$1 AND LOWER(title)=LOWER($2)', [req.params.tripId, it.title]);
      if (exists.rows.length > 0) continue;
      await db.query('INSERT INTO packing_items (trip_id,user_id,title,category,sort_order) VALUES ($1,$2,$3,$4,$5)',
        [req.params.tripId, req.user.id, it.title, it.category||'general', max.rows[0].s + i]);
      added++;
    }
    res.json({ message: `${added} items added from template` });
  } catch (err) { console.error(err); res.status(500).json({ message: 'Failed' }); }
});

// GET /templates — list available templates
router.get('/templates', async (req, res) => {
  try {
    const r = await db.query('SELECT * FROM packing_templates WHERE is_default=true OR user_id=$1 ORDER BY is_default DESC, name', [req.user.id]);
    res.json({ templates: r.rows.map(t => ({ id:t.id, name:t.name, description:t.description, itemCount:t.items.length, isDefault:t.is_default })) });
  } catch (err) { console.error(err); res.status(500).json({ message: 'Failed' }); }
});

// POST /save-template — save current list as template
router.post('/save-template', async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: 'Name required' });
    const items = await db.query('SELECT title,category FROM packing_items WHERE trip_id=$1 ORDER BY sort_order', [req.params.tripId]);
    const r = await db.query('INSERT INTO packing_templates (name,items,user_id) VALUES ($1,$2,$3) RETURNING *',
      [name, JSON.stringify(items.rows), req.user.id]);
    res.status(201).json({ message: 'Template saved', template: { id:r.rows[0].id, name:r.rows[0].name, itemCount:items.rows.length } });
  } catch (err) { console.error(err); res.status(500).json({ message: 'Failed' }); }
});

function fmt(r) {
  return { id:r.id, tripId:r.trip_id, title:r.title, category:r.category, isPacked:r.is_packed, quantity:r.quantity, sortOrder:r.sort_order, createdAt:r.created_at };
}
module.exports = router;
