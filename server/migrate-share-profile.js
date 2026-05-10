const db = require('./db');
async function migrate() {
  console.log('🔄 Running share + profile migrations...\n');
  try {
    // Share tokens for public itinerary links
    await db.query(`
      CREATE TABLE IF NOT EXISTS shared_trips (
        id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        trip_id     UUID NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
        user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        share_token VARCHAR(32) UNIQUE NOT NULL,
        is_active   BOOLEAN DEFAULT true,
        allow_copy  BOOLEAN DEFAULT true,
        view_count  INTEGER DEFAULT 0,
        created_at  TIMESTAMPTZ DEFAULT NOW()
      );
    `);
    console.log('✅ shared_trips table');

    // Saved destinations (bookmarks)
    await db.query(`
      CREATE TABLE IF NOT EXISTS saved_destinations (
        id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        city_id     UUID NOT NULL REFERENCES discover_cities(id) ON DELETE CASCADE,
        notes       TEXT,
        created_at  TIMESTAMPTZ DEFAULT NOW(),
        UNIQUE(user_id, city_id)
      );
    `);
    console.log('✅ saved_destinations table');

    // Add profile columns to users if not exist
    const cols = [
      { name:'bio', type:'TEXT' },
      { name:'phone', type:'VARCHAR(30)' },
      { name:'location', type:'VARCHAR(255)' },
      { name:'language', type:"VARCHAR(20) DEFAULT 'en'" },
      { name:'currency_pref', type:"VARCHAR(10) DEFAULT 'USD'" },
      { name:'is_public', type:'BOOLEAN DEFAULT false' },
      { name:'photo_url', type:'TEXT' },
    ];
    for (const c of cols) {
      await db.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS ${c.name} ${c.type}`).catch(() => {});
    }
    console.log('✅ users profile columns added');

    await db.query('CREATE INDEX IF NOT EXISTS idx_share_token ON shared_trips(share_token);');
    await db.query('CREATE INDEX IF NOT EXISTS idx_saved_dest ON saved_destinations(user_id);');
    console.log('✅ indexes\n🎉 Done!');
  } catch (err) { console.error('❌', err.message); process.exit(1); }
  finally { await db.pool.end(); }
}
migrate();
