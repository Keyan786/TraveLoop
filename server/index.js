const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('./db');
const itineraryRoutes = require('./itineraryRoutes');
const discoverRoutes = require('./discoverRoutes');
const budgetRoutes = require('./budgetRoutes');
const packingRoutes = require('./packingRoutes');
const shareRoutes = require('./shareRoutes');
const profileRoutes = require('./profileRoutes');
const notesRoutes = require('./notesRoutes');
const adminRoutes = require('./adminRoutes');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'traveloop-super-secret-key-2026';
const JWT_EXPIRES_IN = '7d';

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

// Multer config for cover image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|webp|gif/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype);
    if (ext && mime) return cb(null, true);
    cb(new Error('Only image files are allowed'));
  },
});

// Middleware
app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:5174'], credentials: true }));
app.use(express.json());
app.use('/uploads', express.static(uploadsDir));

// ==================== HELPERS ====================

function generateToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, displayName: user.display_name },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'No token provided' });
  }
  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

// ==================== AUTH ROUTES ====================

// POST /api/auth/signup
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { email, password, displayName } = req.body;

    if (!email || !password || !displayName) {
      return res.status(400).json({ message: 'All fields are required' });
    }
    if (password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters' });
    }

    // Check existing
    const existing = await db.query('SELECT id FROM users WHERE email = $1', [email.toLowerCase()]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ message: 'This email is already registered. Try logging in!' });
    }

    // Hash & insert
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const result = await db.query(
      `INSERT INTO users (email, password, display_name) VALUES ($1, $2, $3) RETURNING id, email, display_name, created_at`,
      [email.toLowerCase(), hashedPassword, displayName]
    );

    const user = result.rows[0];
    const token = generateToken(user);

    res.status(201).json({
      token,
      user: { id: user.id, email: user.email, displayName: user.display_name, createdAt: user.created_at },
    });
  } catch (err) {
    console.error('Signup error:', err);
    res.status(500).json({ message: 'Server error. Please try again.' });
  }
});

// POST /api/auth/login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const result = await db.query('SELECT * FROM users WHERE email = $1', [email.toLowerCase()]);
    if (result.rows.length === 0) {
      return res.status(401).json({ message: 'No account found with this email' });
    }

    const user = result.rows[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Incorrect password. Try again!' });
    }

    const token = generateToken(user);
    res.json({
      token,
      user: { id: user.id, email: user.email, displayName: user.display_name, createdAt: user.created_at },
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Server error. Please try again.' });
  }
});

// GET /api/auth/me
app.get('/api/auth/me', authenticate, async (req, res) => {
  try {
    const result = await db.query(
      'SELECT id, email, display_name, avatar_url, is_admin, created_at FROM users WHERE id = $1',
      [req.user.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: 'User not found' });
    const u = result.rows[0];
    res.json({ user: { id: u.id, email: u.email, displayName: u.display_name, isAdmin: u.is_admin || false, createdAt: u.created_at } });
  } catch (err) {
    console.error('Me error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/auth/forgot-password
app.post('/api/auth/forgot-password', (req, res) => {
  res.json({ message: 'If an account exists with this email, a reset link has been sent.' });
});

// ==================== TRIP ROUTES ====================

// POST /api/trips — Create a new trip
app.post('/api/trips', authenticate, upload.single('coverImage'), async (req, res) => {
  try {
    const { name, destination, description, startDate, endDate, budget } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Trip name is required' });
    }

    const coverImage = req.file ? `/uploads/${req.file.filename}` : null;

    const result = await db.query(
      `INSERT INTO trips (user_id, name, destination, description, start_date, end_date, cover_image, budget)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [req.user.id, name, destination || null, description || null, startDate || null, endDate || null, coverImage, budget || 0]
    );

    const trip = result.rows[0];
    res.status(201).json({ trip: formatTrip(trip) });
  } catch (err) {
    console.error('Create trip error:', err);
    res.status(500).json({ message: 'Failed to create trip. Please try again.' });
  }
});

// GET /api/trips — Get all trips for current user (with optional filters)
app.get('/api/trips', authenticate, async (req, res) => {
  try {
    const { status, search, sort } = req.query;
    let query = 'SELECT * FROM trips WHERE user_id = $1';
    const values = [req.user.id];
    let paramIndex = 2;

    // Filter by status
    if (status && status !== 'all') {
      query += ` AND status = $${paramIndex++}`;
      values.push(status);
    }

    // Search by name or destination
    if (search) {
      query += ` AND (LOWER(name) LIKE $${paramIndex} OR LOWER(destination) LIKE $${paramIndex})`;
      values.push(`%${search.toLowerCase()}%`);
      paramIndex++;
    }

    // Sort
    const sortOptions = {
      newest: 'created_at DESC',
      oldest: 'created_at ASC',
      name: 'name ASC',
      'date-asc': 'start_date ASC NULLS LAST',
      'date-desc': 'start_date DESC NULLS LAST',
    };
    query += ` ORDER BY ${sortOptions[sort] || 'created_at DESC'}`;

    const result = await db.query(query, values);
    res.json({ trips: result.rows.map(formatTrip) });
  } catch (err) {
    console.error('Get trips error:', err);
    res.status(500).json({ message: 'Failed to fetch trips' });
  }
});

// GET /api/trips/:id — Get a single trip
app.get('/api/trips/:id', authenticate, async (req, res) => {
  try {
    const result = await db.query(
      'SELECT * FROM trips WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: 'Trip not found' });
    res.json({ trip: formatTrip(result.rows[0]) });
  } catch (err) {
    console.error('Get trip error:', err);
    res.status(500).json({ message: 'Failed to fetch trip' });
  }
});

// PUT /api/trips/:id — Update a trip
app.put('/api/trips/:id', authenticate, upload.single('coverImage'), async (req, res) => {
  try {
    const { name, destination, description, startDate, endDate, budget, progress, status } = req.body;
    const coverImage = req.file ? `/uploads/${req.file.filename}` : undefined;

    // Build dynamic update
    const fields = [];
    const values = [];
    let i = 1;

    if (name !== undefined) { fields.push(`name = $${i++}`); values.push(name); }
    if (destination !== undefined) { fields.push(`destination = $${i++}`); values.push(destination); }
    if (description !== undefined) { fields.push(`description = $${i++}`); values.push(description); }
    if (startDate !== undefined) { fields.push(`start_date = $${i++}`); values.push(startDate); }
    if (endDate !== undefined) { fields.push(`end_date = $${i++}`); values.push(endDate); }
    if (budget !== undefined) { fields.push(`budget = $${i++}`); values.push(budget); }
    if (progress !== undefined) { fields.push(`progress = $${i++}`); values.push(progress); }
    if (status !== undefined) { fields.push(`status = $${i++}`); values.push(status); }
    if (coverImage !== undefined) { fields.push(`cover_image = $${i++}`); values.push(coverImage); }
    fields.push(`updated_at = NOW()`);

    if (fields.length === 1) {
      return res.status(400).json({ message: 'No fields to update' });
    }

    values.push(req.params.id, req.user.id);
    const result = await db.query(
      `UPDATE trips SET ${fields.join(', ')} WHERE id = $${i++} AND user_id = $${i} RETURNING *`,
      values
    );

    if (result.rows.length === 0) return res.status(404).json({ message: 'Trip not found' });
    res.json({ trip: formatTrip(result.rows[0]) });
  } catch (err) {
    console.error('Update trip error:', err);
    res.status(500).json({ message: 'Failed to update trip' });
  }
});

// DELETE /api/trips/:id
app.delete('/api/trips/:id', authenticate, async (req, res) => {
  try {
    const result = await db.query(
      'DELETE FROM trips WHERE id = $1 AND user_id = $2 RETURNING id',
      [req.params.id, req.user.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: 'Trip not found' });
    res.json({ message: 'Trip deleted successfully' });
  } catch (err) {
    console.error('Delete trip error:', err);
    res.status(500).json({ message: 'Failed to delete trip' });
  }
});

// GET /api/trips/stats/overview — Dashboard stats
app.get('/api/stats/overview', authenticate, async (req, res) => {
  try {
    const tripsResult = await db.query(
      `SELECT
         COUNT(*) FILTER (WHERE status IN ('planning', 'upcoming')) AS upcoming_trips,
         COUNT(*) FILTER (WHERE status = 'completed') AS completed_trips,
         COUNT(*) AS total_trips,
         COALESCE(SUM(budget), 0) AS total_budget,
         COALESCE(SUM(spent), 0) AS total_spent
       FROM trips WHERE user_id = $1`,
      [req.user.id]
    );
    const stats = tripsResult.rows[0];
    res.json({
      stats: {
        upcomingTrips: parseInt(stats.upcoming_trips),
        completedTrips: parseInt(stats.completed_trips),
        totalTrips: parseInt(stats.total_trips),
        totalBudget: parseFloat(stats.total_budget),
        totalSpent: parseFloat(stats.total_spent),
        budgetRemaining: parseFloat(stats.total_budget) - parseFloat(stats.total_spent),
      },
    });
  } catch (err) {
    console.error('Stats error:', err);
    res.status(500).json({ message: 'Failed to fetch stats' });
  }
});

// Helper: format trip row to camelCase
function formatTrip(row) {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    destination: row.destination,
    description: row.description,
    startDate: row.start_date,
    endDate: row.end_date,
    coverImage: row.cover_image,
    budget: parseFloat(row.budget),
    spent: parseFloat(row.spent),
    progress: row.progress,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// ==================== ITINERARY ROUTES ====================
app.use('/api/trips/:tripId/itinerary', authenticate, itineraryRoutes);

// ==================== BUDGET ROUTES ====================
app.use('/api/trips/:tripId/budget', authenticate, budgetRoutes);

// ==================== PACKING ROUTES ====================
app.use('/api/trips/:tripId/packing', authenticate, packingRoutes);

// ==================== SHARE ROUTES ====================
app.use('/api/share', (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    try { req.user = jwt.verify(authHeader.split(' ')[1], JWT_SECRET); } catch {}
  }
  next();
}, shareRoutes);

// ==================== PROFILE ROUTES ====================
app.use('/api/profile', authenticate, profileRoutes);

// ==================== NOTES ROUTES ====================
app.use('/api/trips/:tripId/notes', authenticate, notesRoutes);

// ==================== ADMIN ROUTES ====================
app.use('/api/admin', authenticate, adminRoutes);

// ==================== DISCOVER ROUTES ====================
// Public: city/activity browsing. Add-to-trip endpoints check auth internally.
app.use('/api/discover', (req, res, next) => {
  // Attach user if token present (optional auth)
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    try { req.user = jwt.verify(authHeader.split(' ')[1], JWT_SECRET); } catch {}
  }
  next();
}, discoverRoutes);

// ==================== START ====================
app.listen(PORT, () => {
  console.log(`🌍 Traveloop API running on http://localhost:${PORT}`);
});
