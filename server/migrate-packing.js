const db = require('./db');
async function migrate() {
  console.log('🔄 Running packing migrations...\n');
  try {
    await db.query(`
      CREATE TABLE IF NOT EXISTS packing_items (
        id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        trip_id     UUID NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
        user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        title       VARCHAR(255) NOT NULL,
        category    VARCHAR(50) DEFAULT 'general'
                      CHECK (category IN ('clothing','toiletries','electronics','documents','health','accessories','food','entertainment','general')),
        is_packed   BOOLEAN DEFAULT false,
        quantity    INTEGER DEFAULT 1,
        sort_order  INTEGER DEFAULT 0,
        created_at  TIMESTAMPTZ DEFAULT NOW()
      );
    `);
    console.log('✅ packing_items table created');

    await db.query(`
      CREATE TABLE IF NOT EXISTS packing_templates (
        id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name        VARCHAR(255) NOT NULL,
        description TEXT,
        items       JSONB NOT NULL DEFAULT '[]',
        is_default  BOOLEAN DEFAULT false,
        user_id     UUID REFERENCES users(id) ON DELETE CASCADE,
        created_at  TIMESTAMPTZ DEFAULT NOW()
      );
    `);
    console.log('✅ packing_templates table created');
    await db.query('CREATE INDEX IF NOT EXISTS idx_pack_trip ON packing_items(trip_id);');
    console.log('✅ indexes created\n🎉 Done!');
  } catch (err) { console.error('❌', err.message); process.exit(1); }
  finally { await db.pool.end(); }
}
migrate();
