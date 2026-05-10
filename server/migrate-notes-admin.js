const db = require('./db');
async function migrate() {
  console.log('🔄 Running notes + admin migrations...\n');
  try {
    await db.query(`
      CREATE TABLE IF NOT EXISTS trip_notes (
        id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        trip_id     UUID NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
        user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        title       VARCHAR(255),
        content     TEXT NOT NULL,
        note_type   VARCHAR(30) DEFAULT 'general'
                      CHECK (note_type IN ('general','reminder','hotel','transport','experience','food','tip','emergency')),
        day_number  INTEGER,
        is_pinned   BOOLEAN DEFAULT false,
        created_at  TIMESTAMPTZ DEFAULT NOW(),
        updated_at  TIMESTAMPTZ DEFAULT NOW()
      );
    `);
    console.log('✅ trip_notes table');
    await db.query('CREATE INDEX IF NOT EXISTS idx_notes_trip ON trip_notes(trip_id);');

    // Add admin flag to users
    await db.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS is_admin BOOLEAN DEFAULT false').catch(() => {});
    // Make demo user admin
    await db.query("UPDATE users SET is_admin=true WHERE email='demo@traveloop.com'");
    console.log('✅ admin column + demo user set as admin');
    console.log('🎉 Done!');
  } catch (err) { console.error('❌', err.message); process.exit(1); }
  finally { await db.pool.end(); }
}
migrate();
