const db = require('./db');
async function seed() {
  console.log('🌱 Seeding budget data...\n');
  try {
    const user = await db.query("SELECT id FROM users WHERE email='demo@traveloop.com'");
    const userId = user.rows[0].id;
    // Get Tokyo trip (completed)
    const tokyo = await db.query("SELECT id FROM trips WHERE user_id=$1 AND name LIKE '%Tokyo%'", [userId]);
    // Get Paris trip
    const paris = await db.query("SELECT id FROM trips WHERE user_id=$1 AND name LIKE '%Paris%'", [userId]);
    if (tokyo.rows.length === 0 || paris.rows.length === 0) { console.log('No trips found, run seed-demo.js first'); process.exit(1); }
    const tokyoId = tokyo.rows[0].id, parisId = paris.rows[0].id;
    await db.query('DELETE FROM expenses WHERE trip_id=$1 OR trip_id=$2', [tokyoId, parisId]);

    const expenses = [
      // Tokyo (actual expenses — completed trip)
      { trip: tokyoId, title: 'Round-trip flights', amount: 850, category: 'transport', date: '2026-03-25', isPlanned: false },
      { trip: tokyoId, title: 'Narita Express pass', amount: 64, category: 'transport', date: '2026-04-01', isPlanned: false },
      { trip: tokyoId, title: 'Shibuya Hotel (7 nights)', amount: 980, category: 'accommodation', date: '2026-04-01', isPlanned: false },
      { trip: tokyoId, title: 'Ichiran Ramen dinner', amount: 12, category: 'food', date: '2026-04-01', isPlanned: false },
      { trip: tokyoId, title: 'Harajuku shopping', amount: 45, category: 'shopping', date: '2026-04-02', isPlanned: false },
      { trip: tokyoId, title: 'Tsukiji sushi lunch', amount: 28, category: 'food', date: '2026-04-02', isPlanned: false },
      { trip: tokyoId, title: 'Sumida River cruise', amount: 18, category: 'entertainment', date: '2026-04-02', isPlanned: false },
      { trip: tokyoId, title: 'TeamLab tickets', amount: 64, category: 'entertainment', date: '2026-04-03', isPlanned: false },
      { trip: tokyoId, title: 'Akihabara electronics', amount: 120, category: 'shopping', date: '2026-04-03', isPlanned: false },
      { trip: tokyoId, title: 'Conveyor belt sushi', amount: 20, category: 'food', date: '2026-04-03', isPlanned: false },
      { trip: tokyoId, title: 'Tokyo Tower', amount: 12, category: 'sightseeing', date: '2026-04-03', isPlanned: false },
      { trip: tokyoId, title: 'Hakone day pass', amount: 44, category: 'transport', date: '2026-04-04', isPlanned: false },
      { trip: tokyoId, title: 'Hakone Museum', amount: 16, category: 'sightseeing', date: '2026-04-04', isPlanned: false },
      { trip: tokyoId, title: 'Lake Ashi cruise', amount: 15, category: 'adventure', date: '2026-04-04', isPlanned: false },
      { trip: tokyoId, title: 'Onsen experience', amount: 25, category: 'entertainment', date: '2026-04-04', isPlanned: false },
      { trip: tokyoId, title: 'Convenience store snacks', amount: 35, category: 'food', date: '2026-04-04', isPlanned: false },
      { trip: tokyoId, title: 'Travel insurance', amount: 45, category: 'insurance', date: '2026-03-20', isPlanned: false },
      { trip: tokyoId, title: 'Pocket WiFi rental', amount: 30, category: 'communication', date: '2026-04-01', isPlanned: false },
      // Paris (planned + some actual)
      { trip: parisId, title: 'Round-trip flights', amount: 650, category: 'transport', date: '2026-06-28', isPlanned: true },
      { trip: parisId, title: 'Hotel Le Marais (6 nights)', amount: 1200, category: 'accommodation', date: '2026-07-01', isPlanned: true },
      { trip: parisId, title: 'Eiffel Tower tickets', amount: 52, category: 'sightseeing', date: '2026-07-02', isPlanned: true },
      { trip: parisId, title: 'Louvre Museum', amount: 34, category: 'sightseeing', date: '2026-07-02', isPlanned: true },
      { trip: parisId, title: 'Seine cruise', amount: 70, category: 'entertainment', date: '2026-07-02', isPlanned: true },
      { trip: parisId, title: 'Versailles day trip', amount: 58, category: 'sightseeing', date: '2026-07-04', isPlanned: true },
      { trip: parisId, title: 'Cooking class', amount: 170, category: 'entertainment', date: '2026-07-03', isPlanned: true },
      { trip: parisId, title: 'Food budget (6 days)', amount: 360, category: 'food', date: null, isPlanned: true },
      { trip: parisId, title: 'Shopping budget', amount: 200, category: 'shopping', date: null, isPlanned: true },
      { trip: parisId, title: 'Travel insurance', amount: 55, category: 'insurance', date: '2026-06-25', isPlanned: false },
      { trip: parisId, title: 'Booked flights (deposit)', amount: 200, category: 'transport', date: '2026-05-01', isPlanned: false },
    ];

    for (const e of expenses) {
      await db.query(
        'INSERT INTO expenses (trip_id,user_id,title,amount,category,date,is_planned) VALUES ($1,$2,$3,$4,$5,$6,$7)',
        [e.trip, userId, e.title, e.amount, e.category, e.date, e.isPlanned]
      );
    }
    // Update trip spent
    for (const tid of [tokyoId, parisId]) {
      const r = await db.query('SELECT COALESCE(SUM(amount),0) as t FROM expenses WHERE trip_id=$1 AND is_planned=false', [tid]);
      await db.query('UPDATE trips SET spent=$1 WHERE id=$2', [r.rows[0].t, tid]);
    }
    console.log(`🎉 Seeded ${expenses.length} expenses!`);
  } catch (err) { console.error('❌', err.message); process.exit(1); }
  finally { await db.pool.end(); }
}
seed();
