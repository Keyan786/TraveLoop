/**
 * Database migration script — creates tables for Traveloop
 * Run: node migrate.js
 */
const db = require('./db');

async function migrate() {
  console.log('🔄 Running migrations...\n');

  try {
    // Enable UUID extension
    await db.query(`CREATE EXTENSION IF NOT EXISTS "pgcrypto";`);
    console.log('✅ pgcrypto extension enabled');

    // ==================== USERS TABLE ====================
    await db.query(`
      CREATE TABLE IF NOT EXISTS users (
        id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email         VARCHAR(255) UNIQUE NOT NULL,
        password      VARCHAR(255) NOT NULL,
        display_name  VARCHAR(100) NOT NULL,
        avatar_url    TEXT,
        created_at    TIMESTAMPTZ DEFAULT NOW(),
        updated_at    TIMESTAMPTZ DEFAULT NOW()
      );
    `);
    console.log('✅ users table created');

    // ==================== TRIPS TABLE ====================
    await db.query(`
      CREATE TABLE IF NOT EXISTS trips (
        id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        name          VARCHAR(255) NOT NULL,
        destination   VARCHAR(255),
        description   TEXT,
        start_date    DATE,
        end_date      DATE,
        cover_image   TEXT,
        budget        NUMERIC(10, 2) DEFAULT 0,
        spent         NUMERIC(10, 2) DEFAULT 0,
        progress      INTEGER DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
        status        VARCHAR(20) DEFAULT 'planning' CHECK (status IN ('planning', 'upcoming', 'ongoing', 'completed', 'cancelled')),
        created_at    TIMESTAMPTZ DEFAULT NOW(),
        updated_at    TIMESTAMPTZ DEFAULT NOW()
      );
    `);
    console.log('✅ trips table created');

    // Index for fast user trip lookups
    await db.query(`
      CREATE INDEX IF NOT EXISTS idx_trips_user_id ON trips(user_id);
    `);
    console.log('✅ trips index created');

    console.log('\n🎉 All migrations completed successfully!');
  } catch (err) {
    console.error('❌ Migration failed:', err.message);
    process.exit(1);
  } finally {
    await db.pool.end();
  }
}

migrate();
