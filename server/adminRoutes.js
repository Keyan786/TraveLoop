const express = require('express');
const router = express.Router();
const db = require('./db');

// Admin check middleware
async function isAdmin(req, res, next) {
  const r = await db.query('SELECT is_admin FROM users WHERE id=$1', [req.user.id]);
  if (r.rows.length === 0 || !r.rows[0].is_admin) return res.status(403).json({ message: 'Admin only' });
  next();
}
router.use(isAdmin);

// GET /api/admin/stats — platform overview
router.get('/stats', async (req, res) => {
  try {
    const users = await db.query('SELECT COUNT(*) FROM users');
    const trips = await db.query('SELECT COUNT(*) FROM trips');
    const expenses = await db.query('SELECT COALESCE(SUM(amount),0) AS total FROM expenses WHERE is_planned=false');
    const notes = await db.query('SELECT COUNT(*) FROM trip_notes');
    const shared = await db.query('SELECT COUNT(*) FROM shared_trips WHERE is_active=true');
    const views = await db.query('SELECT COALESCE(SUM(view_count),0) AS total FROM shared_trips');
    // Trip status breakdown
    const statusBreak = await db.query("SELECT status, COUNT(*) FROM trips GROUP BY status ORDER BY count DESC");
    // Trips per month (last 6 months)
    const monthly = await db.query(`SELECT DATE_TRUNC('month', created_at) AS month, COUNT(*) FROM trips WHERE created_at > NOW() - INTERVAL '6 months' GROUP BY month ORDER BY month`);
    // Top destinations
    const topDest = await db.query("SELECT destination, COUNT(*) FROM trips GROUP BY destination ORDER BY count DESC LIMIT 10");
    // Activity category distribution
    const actCats = await db.query("SELECT category, COUNT(*) FROM itinerary_activities GROUP BY category ORDER BY count DESC");
    // Recent users
    const recentUsers = await db.query("SELECT id, display_name, email, created_at FROM users ORDER BY created_at DESC LIMIT 10");
    // Top shared trips
    const topShared = await db.query(`SELECT t.name, t.destination, s.view_count, u.display_name AS owner FROM shared_trips s JOIN trips t ON s.trip_id=t.id JOIN users u ON s.user_id=u.id WHERE s.is_active=true ORDER BY s.view_count DESC LIMIT 5`);
    // Average budget
    const avgBudget = await db.query("SELECT COALESCE(AVG(budget),0) AS avg FROM trips WHERE budget > 0");
    // Cities popularity
    const citiesPop = await db.query("SELECT name, country, popularity FROM discover_cities ORDER BY popularity DESC LIMIT 10");

    res.json({
      overview: {
        totalUsers: parseInt(users.rows[0].count),
        totalTrips: parseInt(trips.rows[0].count),
        totalExpenses: parseFloat(expenses.rows[0].total),
        totalNotes: parseInt(notes.rows[0].count),
        activeShares: parseInt(shared.rows[0].count),
        totalShareViews: parseInt(views.rows[0].total),
        avgBudget: Math.round(parseFloat(avgBudget.rows[0].avg)),
      },
      tripsByStatus: statusBreak.rows.map(r => ({ status: r.status, count: parseInt(r.count) })),
      tripsPerMonth: monthly.rows.map(r => ({ month: r.month, count: parseInt(r.count) })),
      topDestinations: topDest.rows.map(r => ({ destination: r.destination, count: parseInt(r.count) })),
      activityCategories: actCats.rows.map(r => ({ category: r.category, count: parseInt(r.count) })),
      recentUsers: recentUsers.rows.map(r => ({ id: r.id, name: r.display_name, email: r.email, createdAt: r.created_at })),
      topSharedTrips: topShared.rows.map(r => ({ name: r.name, destination: r.destination, views: r.view_count, owner: r.owner })),
      popularCities: citiesPop.rows.map(r => ({ name: r.name, country: r.country, popularity: r.popularity })),
    });
  } catch (err) { console.error(err); res.status(500).json({ message: 'Failed' }); }
});

// GET /api/admin/users — user list
router.get('/users', async (req, res) => {
  try {
    const r = await db.query(`
      SELECT u.id, u.display_name, u.email, u.is_admin, u.created_at,
        (SELECT COUNT(*) FROM trips WHERE user_id=u.id) AS trip_count,
        (SELECT COALESCE(SUM(amount),0) FROM expenses WHERE user_id=u.id AND is_planned=false) AS total_spent
      FROM users u ORDER BY u.created_at DESC
    `);
    res.json({ users: r.rows.map(u => ({ id:u.id, name:u.display_name, email:u.email, isAdmin:u.is_admin, createdAt:u.created_at, tripCount:parseInt(u.trip_count), totalSpent:parseFloat(u.total_spent) })) });
  } catch (err) { console.error(err); res.status(500).json({ message: 'Failed' }); }
});

module.exports = router;
