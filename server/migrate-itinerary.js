/**
 * Migration: Add itinerary_days and itinerary_activities tables
 * Run: node migrate-itinerary.js
 */
const db = require('./db');

async function migrate() {
  console.log('🔄 Running itinerary migrations...\n');

  try {
    // ==================== ITINERARY DAYS ====================
    await db.query(`
      CREATE TABLE IF NOT EXISTS itinerary_days (
        id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        trip_id       UUID NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
        day_number    INTEGER NOT NULL,
        date          DATE,
        city          VARCHAR(255),
        notes         TEXT,
        sort_order    INTEGER NOT NULL DEFAULT 0,
        created_at    TIMESTAMPTZ DEFAULT NOW(),
        updated_at    TIMESTAMPTZ DEFAULT NOW()
      );
    `);
    console.log('✅ itinerary_days table created');

    await db.query(`
      CREATE INDEX IF NOT EXISTS idx_itin_days_trip ON itinerary_days(trip_id);
    `);

    // ==================== ITINERARY ACTIVITIES ====================
    await db.query(`
      CREATE TABLE IF NOT EXISTS itinerary_activities (
        id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        day_id        UUID NOT NULL REFERENCES itinerary_days(id) ON DELETE CASCADE,
        title         VARCHAR(255) NOT NULL,
        description   TEXT,
        start_time    TIME,
        end_time      TIME,
        duration_min  INTEGER,
        cost          NUMERIC(10, 2) DEFAULT 0,
        category      VARCHAR(50) DEFAULT 'general'
                        CHECK (category IN (
                          'transport','food','sightseeing','accommodation',
                          'shopping','entertainment','adventure','general'
                        )),
        location      VARCHAR(255),
        sort_order    INTEGER NOT NULL DEFAULT 0,
        created_at    TIMESTAMPTZ DEFAULT NOW(),
        updated_at    TIMESTAMPTZ DEFAULT NOW()
      );
    `);
    console.log('✅ itinerary_activities table created');

    await db.query(`
      CREATE INDEX IF NOT EXISTS idx_itin_act_day ON itinerary_activities(day_id);
    `);
    console.log('✅ indexes created');

    console.log('\n🎉 Itinerary migrations completed!');
  } catch (err) {
    console.error('❌ Migration failed:', err.message);
    process.exit(1);
  } finally {
    await db.pool.end();
  }
}

migrate();
