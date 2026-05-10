const express = require('express');
const router = express.Router();
const db = require('./db');

// ==================== CITIES ====================
// GET /api/discover/cities?search=&region=&tag=&sort=&limit=
router.get('/cities', async (req, res) => {
  try {
    const { search, region, tag, sort = 'popularity', limit = 50 } = req.query;
    let where = [], vals = [], i = 1;

    if (search) { where.push(`(name ILIKE $${i} OR country ILIKE $${i})`); vals.push(`%${search}%`); i++; }
    if (region) { where.push(`region = $${i}`); vals.push(region); i++; }
    if (tag) { where.push(`$${i} = ANY(tags)`); vals.push(tag); i++; }

    const clause = where.length > 0 ? 'WHERE ' + where.join(' AND ') : '';
    const orderMap = { popularity: 'popularity DESC', cost_low: 'avg_daily_cost ASC', cost_high: 'avg_daily_cost DESC', name: 'name ASC' };
    const order = orderMap[sort] || 'popularity DESC';

    vals.push(Math.min(parseInt(limit) || 50, 100));
    const result = await db.query(
      `SELECT c.*, (SELECT COUNT(*) FROM discover_activities WHERE city_id = c.id) AS activity_count
       FROM discover_cities c ${clause} ORDER BY ${order} LIMIT $${i}`, vals
    );

    res.json({ cities: result.rows.map(formatCity) });
  } catch (err) { console.error(err); res.status(500).json({ message: 'Failed to fetch cities' }); }
});

// GET /api/discover/cities/:id
router.get('/cities/:id', async (req, res) => {
  try {
    const city = await db.query('SELECT * FROM discover_cities WHERE id = $1', [req.params.id]);
    if (city.rows.length === 0) return res.status(404).json({ message: 'City not found' });
    const acts = await db.query('SELECT * FROM discover_activities WHERE city_id = $1 ORDER BY rating DESC', [req.params.id]);
    res.json({ city: formatCity(city.rows[0]), activities: acts.rows.map(formatAct) });
  } catch (err) { console.error(err); res.status(500).json({ message: 'Failed to fetch city' }); }
});

// GET /api/discover/regions
router.get('/regions', async (req, res) => {
  try {
    const result = await db.query('SELECT DISTINCT region FROM discover_cities ORDER BY region');
    res.json({ regions: result.rows.map(r => r.region) });
  } catch (err) { console.error(err); res.status(500).json({ message: 'Failed' }); }
});

// ==================== ACTIVITIES ====================
// GET /api/discover/activities?search=&category=&cost_max=&duration_max=&city_id=&sort=
router.get('/activities', async (req, res) => {
  try {
    const { search, category, cost_max, duration_max, city_id, sort = 'rating', limit = 50 } = req.query;
    let where = [], vals = [], i = 1;

    if (search) { where.push(`(a.title ILIKE $${i} OR a.description ILIKE $${i})`); vals.push(`%${search}%`); i++; }
    if (category) { where.push(`a.category = $${i}`); vals.push(category); i++; }
    if (cost_max) { where.push(`a.cost <= $${i}`); vals.push(parseFloat(cost_max)); i++; }
    if (duration_max) { where.push(`a.duration_min <= $${i}`); vals.push(parseInt(duration_max)); i++; }
    if (city_id) { where.push(`a.city_id = $${i}`); vals.push(city_id); i++; }

    const clause = where.length > 0 ? 'WHERE ' + where.join(' AND ') : '';
    const orderMap = { rating: 'a.rating DESC', cost_low: 'a.cost ASC', cost_high: 'a.cost DESC', duration: 'a.duration_min ASC' };
    const order = orderMap[sort] || 'a.rating DESC';

    vals.push(Math.min(parseInt(limit) || 50, 100));
    const result = await db.query(
      `SELECT a.*, c.name AS city_name, c.country AS city_country
       FROM discover_activities a JOIN discover_cities c ON a.city_id = c.id ${clause} ORDER BY ${order} LIMIT $${i}`, vals
    );

    res.json({ activities: result.rows.map(r => ({ ...formatAct(r), cityName: r.city_name, cityCountry: r.city_country })) });
  } catch (err) { console.error(err); res.status(500).json({ message: 'Failed to fetch activities' }); }
});

// ==================== ADD TO TRIP ====================
// POST /api/discover/add-city-to-trip (auth required)
router.post('/add-city-to-trip', async (req, res) => {
  try {
    const { cityId, tripId, date } = req.body;
    // verify trip ownership
    const trip = await db.query('SELECT id FROM trips WHERE id = $1 AND user_id = $2', [tripId, req.user.id]);
    if (trip.rows.length === 0) return res.status(404).json({ message: 'Trip not found' });
    const city = await db.query('SELECT name FROM discover_cities WHERE id = $1', [cityId]);
    if (city.rows.length === 0) return res.status(404).json({ message: 'City not found' });

    const maxDay = await db.query('SELECT COALESCE(MAX(day_number),0)+1 AS n, COALESCE(MAX(sort_order),-1)+1 AS s FROM itinerary_days WHERE trip_id=$1', [tripId]);
    const result = await db.query(
      'INSERT INTO itinerary_days (trip_id,day_number,date,city,sort_order) VALUES ($1,$2,$3,$4,$5) RETURNING *',
      [tripId, maxDay.rows[0].n, date || null, city.rows[0].name, maxDay.rows[0].s]
    );
    res.status(201).json({ message: `${city.rows[0].name} added to trip`, day: result.rows[0] });
  } catch (err) { console.error(err); res.status(500).json({ message: 'Failed to add city' }); }
});

// POST /api/discover/add-activity-to-trip (auth required)
router.post('/add-activity-to-trip', async (req, res) => {
  try {
    const { activityId, tripId, dayId } = req.body;
    const trip = await db.query('SELECT id FROM trips WHERE id=$1 AND user_id=$2', [tripId, req.user.id]);
    if (trip.rows.length === 0) return res.status(404).json({ message: 'Trip not found' });
    const act = await db.query('SELECT * FROM discover_activities WHERE id=$1', [activityId]);
    if (act.rows.length === 0) return res.status(404).json({ message: 'Activity not found' });
    const a = act.rows[0];

    const maxOrd = await db.query('SELECT COALESCE(MAX(sort_order),-1)+1 AS s FROM itinerary_activities WHERE day_id=$1', [dayId]);
    const result = await db.query(
      `INSERT INTO itinerary_activities (day_id,title,description,cost,category,location,duration_min,sort_order)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [dayId, a.title, a.description, a.cost, a.category, a.location, a.duration_min, maxOrd.rows[0].s]
    );
    res.status(201).json({ message: `${a.title} added`, activity: result.rows[0] });
  } catch (err) { console.error(err); res.status(500).json({ message: 'Failed to add activity' }); }
});

function formatCity(r) {
  return { id:r.id, name:r.name, country:r.country, region:r.region, description:r.description,
    imageUrl:r.image_url, popularity:r.popularity, avgDailyCost:parseFloat(r.avg_daily_cost),
    bestSeason:r.best_season, language:r.language, currency:r.currency, tags:r.tags||[],
    activityCount:parseInt(r.activity_count||0) };
}
function formatAct(r) {
  return { id:r.id, cityId:r.city_id, title:r.title, description:r.description, category:r.category,
    cost:parseFloat(r.cost), durationMin:r.duration_min, imageUrl:r.image_url, rating:parseFloat(r.rating),
    location:r.location, tags:r.tags||[] };
}

module.exports = router;
