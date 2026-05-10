const db = require('./db');
async function seed() {
  console.log('🌱 Seeding notes...\n');
  try {
    const user = await db.query("SELECT id FROM users WHERE email='demo@traveloop.com'");
    const userId = user.rows[0].id;
    const tokyo = await db.query("SELECT id FROM trips WHERE user_id=$1 AND name LIKE '%Tokyo%' LIMIT 1", [userId]);
    if (tokyo.rows.length === 0) { console.log('No Tokyo trip'); process.exit(1); }
    const tripId = tokyo.rows[0].id;
    await db.query('DELETE FROM trip_notes WHERE trip_id=$1', [tripId]);
    const notes = [
      { title:'Hotel check-in info', content:'Hotel Sunroute Shibuya\nCheck-in: 3:00 PM\nRoom 1204\nWiFi: sunroute-guest / pass1234', type:'hotel', day:1, pinned:true },
      { title:'JR Pass activation', content:'Activate at Narita airport JR counter. Bring passport. 7-day pass covers Shinkansen to Kyoto if we decide to extend.', type:'transport', day:1, pinned:true },
      { title:'Amazing ramen spot!', content:'Fuunji near Shinjuku station — tsukemen (dipping ramen) is incredible. ~15 min wait but worth it. Cash only!', type:'food', day:1, pinned:false },
      { title:'Shibuya crossing tips', content:'Best viewing spot: Starbucks 2F at the crossing. Go during sunset for incredible photos. Cross at least once at night too!', type:'tip', day:2, pinned:false },
      { title:'Emergency contacts', content:'Embassy: 03-3224-5000\nTravel insurance claim #: TRV-98712\nLocal SIM support: 0120-100-100', type:'emergency', day:null, pinned:true },
      { title:'Akihabara memories', content:'Found an amazing retro gaming shop on the 4th floor of the Radio Kaikan building. Got a rare Gameboy cart for ¥800!', type:'experience', day:3, pinned:false },
      { title:'Day trip to Hakone', content:'The Hakone Free Pass is absolutely worth it. Covers ropeway, cruise, and bus. Start early to avoid crowds at the open-air museum.', type:'tip', day:4, pinned:false },
      { title:'Reminder: Souvenirs', content:'Buy: Kit-Kats (matcha & sake), Tokyo Banana for mom, chopsticks set, tenugui towels', type:'reminder', day:null, pinned:false },
    ];
    for (const n of notes) {
      await db.query('INSERT INTO trip_notes (trip_id,user_id,title,content,note_type,day_number,is_pinned) VALUES ($1,$2,$3,$4,$5,$6,$7)',
        [tripId, userId, n.title, n.content, n.type, n.day, n.pinned]);
    }
    console.log(`🎉 Seeded ${notes.length} notes!`);
  } catch (err) { console.error('❌', err.message); process.exit(1); }
  finally { await db.pool.end(); }
}
seed();
