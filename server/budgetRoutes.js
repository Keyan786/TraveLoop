const express = require('express');
const router = express.Router({ mergeParams: true });
const db = require('./db');

// Middleware: verify trip ownership
async function verifyTrip(req, res, next) {
  const r = await db.query('SELECT id,budget,spent FROM trips WHERE id=$1 AND user_id=$2', [req.params.tripId, req.user.id]);
  if (r.rows.length === 0) return res.status(404).json({ message: 'Trip not found' });
  req.trip = r.rows[0];
  next();
}
router.use(verifyTrip);

// GET /expenses — list all expenses for trip
router.get('/expenses', async (req, res) => {
  try {
    const { category, sort = 'date' } = req.query;
    let where = ['trip_id = $1'], vals = [req.params.tripId], i = 2;
    if (category && category !== 'all') { where.push(`category = $${i}`); vals.push(category); i++; }
    const orderMap = { date: 'date DESC NULLS LAST, created_at DESC', amount_high: 'amount DESC', amount_low: 'amount ASC', category: 'category ASC' };
    const result = await db.query(`SELECT * FROM expenses WHERE ${where.join(' AND ')} ORDER BY ${orderMap[sort] || orderMap.date}`, vals);
    res.json({ expenses: result.rows.map(fmtExp) });
  } catch (err) { console.error(err); res.status(500).json({ message: 'Failed' }); }
});

// POST /expenses — add expense
router.post('/expenses', async (req, res) => {
  try {
    const { title, amount, category, date, notes, isPlanned } = req.body;
    if (!title || amount === undefined) return res.status(400).json({ message: 'title and amount required' });
    const result = await db.query(
      `INSERT INTO expenses (trip_id,user_id,title,amount,category,date,notes,is_planned) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [req.params.tripId, req.user.id, title, amount, category || 'general', date || null, notes || null, isPlanned || false]
    );
    // Update trip spent
    await updateTripSpent(req.params.tripId);
    res.status(201).json({ expense: fmtExp(result.rows[0]) });
  } catch (err) { console.error(err); res.status(500).json({ message: 'Failed' }); }
});

// PUT /expenses/:expenseId
router.put('/expenses/:expenseId', async (req, res) => {
  try {
    const { title, amount, category, date, notes, isPlanned } = req.body;
    const fields = [], vals = []; let i = 1;
    if (title !== undefined) { fields.push(`title=$${i++}`); vals.push(title); }
    if (amount !== undefined) { fields.push(`amount=$${i++}`); vals.push(amount); }
    if (category !== undefined) { fields.push(`category=$${i++}`); vals.push(category); }
    if (date !== undefined) { fields.push(`date=$${i++}`); vals.push(date); }
    if (notes !== undefined) { fields.push(`notes=$${i++}`); vals.push(notes); }
    if (isPlanned !== undefined) { fields.push(`is_planned=$${i++}`); vals.push(isPlanned); }
    fields.push('updated_at=NOW()');
    if (fields.length === 1) return res.status(400).json({ message: 'Nothing to update' });
    vals.push(req.params.expenseId, req.params.tripId);
    const result = await db.query(`UPDATE expenses SET ${fields.join(',')} WHERE id=$${i++} AND trip_id=$${i} RETURNING *`, vals);
    if (result.rows.length === 0) return res.status(404).json({ message: 'Not found' });
    await updateTripSpent(req.params.tripId);
    res.json({ expense: fmtExp(result.rows[0]) });
  } catch (err) { console.error(err); res.status(500).json({ message: 'Failed' }); }
});

// DELETE /expenses/:expenseId
router.delete('/expenses/:expenseId', async (req, res) => {
  try {
    const result = await db.query('DELETE FROM expenses WHERE id=$1 AND trip_id=$2 RETURNING id', [req.params.expenseId, req.params.tripId]);
    if (result.rows.length === 0) return res.status(404).json({ message: 'Not found' });
    await updateTripSpent(req.params.tripId);
    res.json({ message: 'Expense deleted' });
  } catch (err) { console.error(err); res.status(500).json({ message: 'Failed' }); }
});

// GET /analytics — budget breakdown
router.get('/analytics', async (req, res) => {
  try {
    const tripId = req.params.tripId;
    // Category breakdown
    const catBreakdown = await db.query(
      `SELECT category, SUM(amount) as total, COUNT(*) as count FROM expenses WHERE trip_id=$1 AND is_planned=false GROUP BY category ORDER BY total DESC`, [tripId]
    );
    // Planned vs actual
    const planned = await db.query('SELECT COALESCE(SUM(amount),0) as total FROM expenses WHERE trip_id=$1 AND is_planned=true', [tripId]);
    const actual = await db.query('SELECT COALESCE(SUM(amount),0) as total FROM expenses WHERE trip_id=$1 AND is_planned=false', [tripId]);
    // Daily spending
    const daily = await db.query(
      `SELECT date, SUM(amount) as total FROM expenses WHERE trip_id=$1 AND date IS NOT NULL AND is_planned=false GROUP BY date ORDER BY date`, [tripId]
    );
    // Itinerary estimated costs
    const itinCost = await db.query(
      `SELECT COALESCE(SUM(a.cost),0) as total FROM itinerary_activities a JOIN itinerary_days d ON a.day_id=d.id WHERE d.trip_id=$1`, [tripId]
    );
    // Trip info
    const trip = await db.query('SELECT budget,spent,start_date,end_date FROM trips WHERE id=$1', [tripId]);
    const t = trip.rows[0];
    const budget = parseFloat(t.budget || 0);
    const totalSpent = parseFloat(actual.rows[0].total);
    const totalPlanned = parseFloat(planned.rows[0].total);
    const itinEstimate = parseFloat(itinCost.rows[0].total);
    const remaining = budget - totalSpent;
    let tripDays = 1;
    if (t.start_date && t.end_date) tripDays = Math.max(1, Math.ceil((new Date(t.end_date) - new Date(t.start_date)) / 86400000));
    const dailyAvg = totalSpent > 0 ? totalSpent / Math.max(1, daily.rows.length) : 0;

    res.json({
      budget, totalSpent, totalPlanned, itinEstimate, remaining,
      percentUsed: budget > 0 ? Math.round((totalSpent / budget) * 100) : 0,
      tripDays, dailyAvg: Math.round(dailyAvg * 100) / 100,
      dailyBudget: Math.round((budget / tripDays) * 100) / 100,
      categoryBreakdown: catBreakdown.rows.map(r => ({ category: r.category, total: parseFloat(r.total), count: parseInt(r.count) })),
      dailySpending: daily.rows.map(r => ({ date: r.date, total: parseFloat(r.total) })),
      alert: remaining < 0 ? 'over_budget' : remaining < budget * 0.1 ? 'near_limit' : 'on_track'
    });
  } catch (err) { console.error(err); res.status(500).json({ message: 'Failed' }); }
});

async function updateTripSpent(tripId) {
  const r = await db.query('SELECT COALESCE(SUM(amount),0) as total FROM expenses WHERE trip_id=$1 AND is_planned=false', [tripId]);
  await db.query('UPDATE trips SET spent=$1, updated_at=NOW() WHERE id=$2', [r.rows[0].total, tripId]);
}

function fmtExp(r) {
  return { id:r.id, tripId:r.trip_id, title:r.title, amount:parseFloat(r.amount), category:r.category, date:r.date, notes:r.notes, isPlanned:r.is_planned, createdAt:r.created_at };
}

module.exports = router;
