const db = require('./db');

async function migrate() {
  console.log('🔄 Running discover migrations...\n');
  try {
    await db.query(`
      CREATE TABLE IF NOT EXISTS discover_cities (
        id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name          VARCHAR(255) NOT NULL,
        country       VARCHAR(255) NOT NULL,
        region        VARCHAR(100),
        description   TEXT,
        image_url     TEXT,
        popularity    INTEGER DEFAULT 0,
        avg_daily_cost NUMERIC(10,2) DEFAULT 0,
        best_season   VARCHAR(100),
        language      VARCHAR(100),
        currency      VARCHAR(50),
        tags          TEXT[] DEFAULT '{}',
        created_at    TIMESTAMPTZ DEFAULT NOW()
      );
    `);
    console.log('✅ discover_cities table created');

    await db.query(`
      CREATE TABLE IF NOT EXISTS discover_activities (
        id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        city_id       UUID NOT NULL REFERENCES discover_cities(id) ON DELETE CASCADE,
        title         VARCHAR(255) NOT NULL,
        description   TEXT,
        category      VARCHAR(50) DEFAULT 'general',
        cost          NUMERIC(10,2) DEFAULT 0,
        duration_min  INTEGER DEFAULT 60,
        image_url     TEXT,
        rating        NUMERIC(3,2) DEFAULT 0,
        location      VARCHAR(255),
        tags          TEXT[] DEFAULT '{}',
        created_at    TIMESTAMPTZ DEFAULT NOW()
      );
    `);
    console.log('✅ discover_activities table created');

    await db.query('CREATE INDEX IF NOT EXISTS idx_disc_act_city ON discover_activities(city_id);');
    await db.query('CREATE INDEX IF NOT EXISTS idx_disc_city_pop ON discover_cities(popularity DESC);');
    console.log('✅ indexes created');
    console.log('\n🎉 Discover migrations completed!');
  } catch (err) {
    console.error('❌ Migration failed:', err.message);
    process.exit(1);
  } finally {
    await db.pool.end();
  }
}
migrate();
