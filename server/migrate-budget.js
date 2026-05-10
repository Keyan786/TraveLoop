const db = require('./db');
async function migrate() {
  console.log('🔄 Running budget migrations...\n');
  try {
    await db.query(`
      CREATE TABLE IF NOT EXISTS expenses (
        id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        trip_id       UUID NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
        user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        title         VARCHAR(255) NOT NULL,
        amount        NUMERIC(10,2) NOT NULL DEFAULT 0,
        category      VARCHAR(50) DEFAULT 'general'
                        CHECK (category IN ('transport','food','accommodation','sightseeing','shopping','entertainment','adventure','insurance','visa','communication','general')),
        date          DATE,
        notes         TEXT,
        is_planned    BOOLEAN DEFAULT false,
        created_at    TIMESTAMPTZ DEFAULT NOW(),
        updated_at    TIMESTAMPTZ DEFAULT NOW()
      );
    `);
    console.log('✅ expenses table created');
    await db.query('CREATE INDEX IF NOT EXISTS idx_expenses_trip ON expenses(trip_id);');
    await db.query('CREATE INDEX IF NOT EXISTS idx_expenses_user ON expenses(user_id);');
    console.log('✅ indexes created\n🎉 Budget migrations completed!');
  } catch (err) {
    console.error('❌', err.message); process.exit(1);
  } finally { await db.pool.end(); }
}
migrate();
