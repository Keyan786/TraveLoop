const express = require('express');
const router = express.Router();
const db = require('./db');
const bcrypt = require('bcryptjs');

// GET /api/profile — get profile
router.get('/', async (req, res) => {
  try {
    const r = await db.query('SELECT id,display_name,email,bio,phone,location,language,currency_pref,is_public,photo_url,created_at FROM users WHERE id=$1', [req.user.id]);
    if (r.rows.length === 0) return res.status(404).json({ message: 'User not found' });
    const u = r.rows[0];
    // Stats
    const trips = await db.query('SELECT COUNT(*) FROM trips WHERE user_id=$1', [req.user.id]);
    const saved = await db.query('SELECT COUNT(*) FROM saved_destinations WHERE user_id=$1', [req.user.id]);
    res.json({ profile: { ...fmtProfile(u), tripCount: parseInt(trips.rows[0].count), savedCount: parseInt(saved.rows[0].count) } });
  } catch (err) { console.error(err); res.status(500).json({ message: 'Failed' }); }
});

// PUT /api/profile — update profile
router.put('/', async (req, res) => {
  try {
    const { name, bio, phone, location, language, currencyPref, isPublic, photoUrl } = req.body;
    const fields = [], vals = []; let i = 1;
    if (name !== undefined) { fields.push(`display_name=$${i++}`); vals.push(name); }
    if (bio !== undefined) { fields.push(`bio=$${i++}`); vals.push(bio); }
    if (phone !== undefined) { fields.push(`phone=$${i++}`); vals.push(phone); }
    if (location !== undefined) { fields.push(`location=$${i++}`); vals.push(location); }
    if (language !== undefined) { fields.push(`language=$${i++}`); vals.push(language); }
    if (currencyPref !== undefined) { fields.push(`currency_pref=$${i++}`); vals.push(currencyPref); }
    if (isPublic !== undefined) { fields.push(`is_public=$${i++}`); vals.push(isPublic); }
    if (photoUrl !== undefined) { fields.push(`photo_url=$${i++}`); vals.push(photoUrl); }
    if (fields.length === 0) return res.status(400).json({ message: 'Nothing to update' });
    fields.push('updated_at=NOW()');
    vals.push(req.user.id);
    const r = await db.query(`UPDATE users SET ${fields.join(',')} WHERE id=$${i} RETURNING id,display_name,email,bio,phone,location,language,currency_pref,is_public,photo_url`, vals);
    res.json({ profile: fmtProfile(r.rows[0]) });
  } catch (err) { console.error(err); res.status(500).json({ message: 'Failed' }); }
});

// PUT /api/profile/password — change password
router.put('/password', async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) return res.status(400).json({ message: 'Both passwords required' });
    if (newPassword.length < 6) return res.status(400).json({ message: 'Password must be at least 6 chars' });
    const user = await db.query('SELECT password FROM users WHERE id=$1', [req.user.id]);
    const valid = await bcrypt.compare(currentPassword, user.rows[0].password);
    if (!valid) return res.status(401).json({ message: 'Current password incorrect' });
    const hash = await bcrypt.hash(newPassword, 10);
    await db.query('UPDATE users SET password=$1, updated_at=NOW() WHERE id=$2', [hash, req.user.id]);
    res.json({ message: 'Password updated' });
  } catch (err) { console.error(err); res.status(500).json({ message: 'Failed' }); }
});

// DELETE /api/profile — delete account
router.delete('/', async (req, res) => {
  try {
    await db.query('DELETE FROM users WHERE id=$1', [req.user.id]);
    res.json({ message: 'Account deleted' });
  } catch (err) { console.error(err); res.status(500).json({ message: 'Failed' }); }
});

// ==================== SAVED DESTINATIONS ====================
// GET /api/profile/saved
router.get('/saved', async (req, res) => {
  try {
    const r = await db.query(
      `SELECT sd.*, c.name, c.country, c.region, c.image_url, c.popularity, c.avg_daily_cost, c.tags
       FROM saved_destinations sd JOIN discover_cities c ON sd.city_id=c.id WHERE sd.user_id=$1 ORDER BY sd.created_at DESC`, [req.user.id]);
    res.json({ saved: r.rows.map(s => ({ id:s.id, cityId:s.city_id, notes:s.notes, createdAt:s.created_at,
      city: { name:s.name, country:s.country, region:s.region, imageUrl:s.image_url, popularity:s.popularity, avgDailyCost:parseFloat(s.avg_daily_cost), tags:s.tags||[] }
    }))});
  } catch (err) { console.error(err); res.status(500).json({ message: 'Failed' }); }
});

// POST /api/profile/saved
router.post('/saved', async (req, res) => {
  try {
    const { cityId, notes } = req.body;
    await db.query('INSERT INTO saved_destinations (user_id,city_id,notes) VALUES ($1,$2,$3) ON CONFLICT (user_id,city_id) DO NOTHING', [req.user.id, cityId, notes||null]);
    res.status(201).json({ message: 'Destination saved' });
  } catch (err) { console.error(err); res.status(500).json({ message: 'Failed' }); }
});

// DELETE /api/profile/saved/:id
router.delete('/saved/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM saved_destinations WHERE id=$1 AND user_id=$2', [req.params.id, req.user.id]);
    res.json({ message: 'Removed' });
  } catch (err) { console.error(err); res.status(500).json({ message: 'Failed' }); }
});

function fmtProfile(u) {
  return { id:u.id, name:u.display_name, email:u.email, bio:u.bio, phone:u.phone, location:u.location,
    language:u.language||'en', currencyPref:u.currency_pref||'INR', isPublic:u.is_public||false,
    photoUrl:u.photo_url, createdAt:u.created_at };
}
module.exports = router;
