/**
 * Seed script — creates demo trips with full itineraries
 * Run: node seed-demo.js
 */
const db = require('./db');
const bcrypt = require('bcryptjs');

async function seed() {
  console.log('🌱 Seeding demo data...\n');

  try {
    // ===== 1. Ensure demo user exists =====
    let userId;
    const existing = await db.query('SELECT id FROM users WHERE email = $1', ['demo@traveloop.com']);
    if (existing.rows.length > 0) {
      userId = existing.rows[0].id;
      console.log('👤 Using existing demo user');
    } else {
      const hash = await bcrypt.hash('Demo1234!', 10);
      const u = await db.query(
        `INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING id`,
        ['Traveller', 'demo@traveloop.com', hash]
      );
      userId = u.rows[0].id;
      console.log('👤 Created demo user');
    }

    // ===== 2. Clean old demo data =====
    await db.query('DELETE FROM trips WHERE user_id = $1', [userId]);
    console.log('🧹 Cleared old trips\n');

    // ===== 3. Create Trips =====
    const trips = [
      {
        name: 'Summer in Paris 🗼',
        destination: 'Paris, France',
        description: 'Exploring the City of Light — museums, cafés, and the iconic Eiffel Tower. A romantic week in the heart of France.',
        startDate: '2026-07-01',
        endDate: '2026-07-07',
        budget: 3500,
        spent: 1200,
        status: 'upcoming',
        progress: 65,
        days: [
          {
            city: 'Paris', date: '2026-07-01', notes: 'Arrival day — settle in and explore the neighborhood',
            activities: [
              { title: 'Check in at Hotel Le Marais', startTime: '14:00', endTime: '15:00', cost: 0, category: 'accommodation', location: 'Le Marais District' },
              { title: 'Walk along Seine River', startTime: '16:00', endTime: '17:30', cost: 0, category: 'sightseeing', location: 'Seine Riverbank' },
              { title: 'Dinner at Le Petit Cler', startTime: '19:00', endTime: '21:00', cost: 55, category: 'food', location: 'Rue Cler' },
            ],
          },
          {
            city: 'Paris', date: '2026-07-02', notes: 'Iconic landmarks day',
            activities: [
              { title: 'Visit Eiffel Tower', startTime: '09:00', endTime: '12:00', cost: 26, category: 'sightseeing', location: 'Champ de Mars' },
              { title: 'Lunch at Café de Flore', startTime: '12:30', endTime: '14:00', cost: 40, category: 'food', location: 'Saint-Germain-des-Prés' },
              { title: 'Louvre Museum', startTime: '14:30', endTime: '18:00', cost: 17, category: 'sightseeing', location: 'Rue de Rivoli' },
              { title: 'Seine River Cruise', startTime: '19:00', endTime: '20:30', cost: 35, category: 'entertainment', location: 'Pont de l\'Alma' },
            ],
          },
          {
            city: 'Paris', date: '2026-07-03', notes: 'Art and culture',
            activities: [
              { title: 'Musée d\'Orsay', startTime: '09:30', endTime: '12:30', cost: 16, category: 'sightseeing', location: 'Rue de la Légion d\'Honneur' },
              { title: 'Picnic in Luxembourg Gardens', startTime: '13:00', endTime: '14:30', cost: 15, category: 'food', location: 'Jardin du Luxembourg' },
              { title: 'Shopping at Le Bon Marché', startTime: '15:00', endTime: '17:00', cost: 120, category: 'shopping', location: 'Rue de Sèvres' },
              { title: 'Cooking class — French pastry', startTime: '18:00', endTime: '20:30', cost: 85, category: 'entertainment', location: 'Le Cordon Bleu' },
            ],
          },
          {
            city: 'Versailles', date: '2026-07-04', notes: 'Day trip to Versailles',
            activities: [
              { title: 'Train to Versailles', startTime: '08:00', endTime: '09:00', cost: 8, category: 'transport', location: 'Gare Montparnasse' },
              { title: 'Palace of Versailles tour', startTime: '09:30', endTime: '13:00', cost: 21, category: 'sightseeing', location: 'Palace of Versailles' },
              { title: 'Lunch at La Petite Venise', startTime: '13:15', endTime: '14:30', cost: 35, category: 'food', location: 'Versailles Gardens' },
              { title: 'Explore the Gardens', startTime: '14:45', endTime: '17:00', cost: 0, category: 'sightseeing', location: 'Gardens of Versailles' },
              { title: 'Return to Paris', startTime: '17:30', endTime: '18:30', cost: 8, category: 'transport', location: 'Versailles Station' },
            ],
          },
          {
            city: 'Paris', date: '2026-07-05', notes: 'Montmartre and local vibes',
            activities: [
              { title: 'Sacré-Cœur Basilica', startTime: '09:00', endTime: '10:30', cost: 0, category: 'sightseeing', location: 'Montmartre' },
              { title: 'Street art walk in Montmartre', startTime: '10:45', endTime: '12:00', cost: 0, category: 'sightseeing', location: 'Place du Tertre' },
              { title: 'Brunch at Pink Mamma', startTime: '12:30', endTime: '14:00', cost: 32, category: 'food', location: '20bis Rue de Douai' },
              { title: 'Canal Saint-Martin walk', startTime: '15:00', endTime: '17:00', cost: 0, category: 'sightseeing', location: 'Canal Saint-Martin' },
            ],
          },
        ],
      },
      {
        name: 'Tokyo Adventure 🗾',
        destination: 'Tokyo, Japan',
        description: 'Cherry blossoms, street food, temples, and technology — the ultimate Japan experience.',
        startDate: '2026-04-01',
        endDate: '2026-04-08',
        budget: 4500,
        spent: 3200,
        status: 'completed',
        progress: 100,
        days: [
          {
            city: 'Tokyo', date: '2026-04-01', notes: 'Arrival and Shibuya exploration',
            activities: [
              { title: 'Arrive at Narita Airport', startTime: '10:00', endTime: '11:00', cost: 0, category: 'transport', location: 'Narita International Airport' },
              { title: 'Narita Express to Shibuya', startTime: '11:30', endTime: '12:30', cost: 32, category: 'transport', location: 'Narita Express' },
              { title: 'Check in at Shibuya Hotel', startTime: '13:00', endTime: '14:00', cost: 0, category: 'accommodation', location: 'Shibuya' },
              { title: 'Shibuya Crossing & Hachiko', startTime: '15:00', endTime: '16:00', cost: 0, category: 'sightseeing', location: 'Shibuya Crossing' },
              { title: 'Ramen at Ichiran', startTime: '18:00', endTime: '19:00', cost: 12, category: 'food', location: 'Shibuya' },
            ],
          },
          {
            city: 'Tokyo', date: '2026-04-02', notes: 'Temples and tradition',
            activities: [
              { title: 'Meiji Shrine visit', startTime: '08:00', endTime: '10:00', cost: 0, category: 'sightseeing', location: 'Harajuku' },
              { title: 'Harajuku & Takeshita Street', startTime: '10:15', endTime: '12:00', cost: 45, category: 'shopping', location: 'Harajuku' },
              { title: 'Sushi lunch at Tsukiji Outer Market', startTime: '12:30', endTime: '14:00', cost: 28, category: 'food', location: 'Tsukiji Market' },
              { title: 'Senso-ji Temple', startTime: '15:00', endTime: '17:00', cost: 0, category: 'sightseeing', location: 'Asakusa' },
              { title: 'Sumida River evening cruise', startTime: '17:30', endTime: '19:00', cost: 18, category: 'entertainment', location: 'Sumida River' },
            ],
          },
          {
            city: 'Tokyo', date: '2026-04-03', notes: 'Tech and pop culture',
            activities: [
              { title: 'TeamLab Borderless', startTime: '09:00', endTime: '11:30', cost: 32, category: 'entertainment', location: 'Odaiba' },
              { title: 'Akihabara electronics shopping', startTime: '12:00', endTime: '14:30', cost: 60, category: 'shopping', location: 'Akihabara' },
              { title: 'Conveyor belt sushi', startTime: '14:45', endTime: '15:45', cost: 20, category: 'food', location: 'Akihabara' },
              { title: 'Tokyo Tower at sunset', startTime: '17:00', endTime: '19:00', cost: 12, category: 'sightseeing', location: 'Tokyo Tower' },
            ],
          },
          {
            city: 'Hakone', date: '2026-04-04', notes: 'Day trip — hot springs and Mt Fuji views',
            activities: [
              { title: 'Romancecar to Hakone', startTime: '07:30', endTime: '09:00', cost: 22, category: 'transport', location: 'Shinjuku Station' },
              { title: 'Hakone Open-Air Museum', startTime: '09:30', endTime: '11:30', cost: 16, category: 'sightseeing', location: 'Hakone' },
              { title: 'Lake Ashi cruise', startTime: '12:00', endTime: '13:00', cost: 15, category: 'adventure', location: 'Lake Ashi' },
              { title: 'Onsen experience', startTime: '14:00', endTime: '16:00', cost: 25, category: 'entertainment', location: 'Hakone Onsen' },
              { title: 'Return to Tokyo', startTime: '17:00', endTime: '18:30', cost: 22, category: 'transport', location: 'Hakone Station' },
            ],
          },
        ],
      },
      {
        name: 'Bali Bliss 🏝️',
        destination: 'Bali, Indonesia',
        description: 'Temples, rice terraces, yoga retreats, and stunning sunsets in the Island of Gods.',
        startDate: '2026-08-15',
        endDate: '2026-08-22',
        budget: 2500,
        spent: 0,
        status: 'planning',
        progress: 30,
        days: [
          {
            city: 'Ubud', date: '2026-08-15', notes: 'Cultural immersion in Ubud',
            activities: [
              { title: 'Tegalalang Rice Terraces', startTime: '07:00', endTime: '09:30', cost: 5, category: 'sightseeing', location: 'Tegalalang' },
              { title: 'Morning yoga session', startTime: '10:00', endTime: '11:30', cost: 15, category: 'adventure', location: 'Yoga Barn Ubud' },
              { title: 'Lunch at Locavore', startTime: '12:00', endTime: '13:30', cost: 25, category: 'food', location: 'Ubud Center' },
              { title: 'Monkey Forest walk', startTime: '14:30', endTime: '16:30', cost: 5, category: 'sightseeing', location: 'Sacred Monkey Forest' },
              { title: 'Balinese dance performance', startTime: '19:00', endTime: '20:30', cost: 10, category: 'entertainment', location: 'Ubud Palace' },
            ],
          },
          {
            city: 'Ubud', date: '2026-08-16', notes: 'Waterfalls and temples',
            activities: [
              { title: 'Tegenungan Waterfall', startTime: '08:00', endTime: '10:00', cost: 3, category: 'adventure', location: 'Tegenungan' },
              { title: 'Tirta Empul Temple', startTime: '10:30', endTime: '12:30', cost: 5, category: 'sightseeing', location: 'Tampaksiring' },
              { title: 'Traditional Balinese lunch', startTime: '13:00', endTime: '14:00', cost: 8, category: 'food', location: 'Local warung' },
              { title: 'Campuhan Ridge Walk', startTime: '16:00', endTime: '17:30', cost: 0, category: 'adventure', location: 'Campuhan' },
            ],
          },
          {
            city: 'Seminyak', date: '2026-08-17', notes: 'Beach vibes',
            activities: [
              { title: 'Transfer to Seminyak', startTime: '09:00', endTime: '10:30', cost: 15, category: 'transport', location: 'Private driver' },
              { title: 'Beach club at Potato Head', startTime: '11:00', endTime: '15:00', cost: 40, category: 'entertainment', location: 'Potato Head Beach Club' },
              { title: 'Sunset at Tanah Lot Temple', startTime: '16:30', endTime: '18:30', cost: 8, category: 'sightseeing', location: 'Tanah Lot' },
              { title: 'Seafood dinner on the beach', startTime: '19:00', endTime: '21:00', cost: 30, category: 'food', location: 'Jimbaran Bay' },
            ],
          },
        ],
      },
      {
        name: 'NYC Weekend 🗽',
        destination: 'New York City, USA',
        description: 'A packed weekend exploring Manhattan — Broadway, Central Park, and the best pizza in town.',
        startDate: '2026-06-20',
        endDate: '2026-06-22',
        budget: 2000,
        spent: 450,
        status: 'upcoming',
        progress: 45,
        days: [
          {
            city: 'Manhattan', date: '2026-06-20', notes: 'Iconic Manhattan',
            activities: [
              { title: 'Central Park morning walk', startTime: '07:30', endTime: '09:30', cost: 0, category: 'sightseeing', location: 'Central Park' },
              { title: 'MoMA visit', startTime: '10:00', endTime: '12:30', cost: 25, category: 'sightseeing', location: 'Museum of Modern Art' },
              { title: 'Pizza at Joe\'s', startTime: '13:00', endTime: '13:45', cost: 8, category: 'food', location: 'Carmine Street' },
              { title: 'High Line walk', startTime: '14:30', endTime: '16:00', cost: 0, category: 'sightseeing', location: 'The High Line' },
              { title: 'Broadway — Hamilton', startTime: '19:00', endTime: '22:00', cost: 180, category: 'entertainment', location: 'Richard Rodgers Theatre' },
            ],
          },
          {
            city: 'Manhattan', date: '2026-06-21', notes: 'Brooklyn Bridge and food tour',
            activities: [
              { title: 'Brooklyn Bridge sunrise walk', startTime: '06:00', endTime: '07:30', cost: 0, category: 'adventure', location: 'Brooklyn Bridge' },
              { title: 'Bagels at Russ & Daughters', startTime: '08:00', endTime: '09:00', cost: 14, category: 'food', location: 'Lower East Side' },
              { title: 'Statue of Liberty ferry', startTime: '10:00', endTime: '13:00', cost: 24, category: 'sightseeing', location: 'Battery Park' },
              { title: 'Chinatown food tour', startTime: '14:00', endTime: '16:00', cost: 35, category: 'food', location: 'Chinatown' },
              { title: 'Top of the Rock sunset', startTime: '17:30', endTime: '19:00', cost: 40, category: 'sightseeing', location: 'Rockefeller Center' },
            ],
          },
        ],
      },
      {
        name: 'Swiss Alps Trek 🏔️',
        destination: 'Interlaken, Switzerland',
        description: 'Adventure in the Swiss Alps — hiking, paragliding, and chocolate!',
        startDate: '2026-09-10',
        endDate: '2026-09-15',
        budget: 5000,
        spent: 0,
        status: 'planning',
        progress: 15,
        days: [
          {
            city: 'Interlaken', date: '2026-09-10', notes: 'Arrival and orientation',
            activities: [
              { title: 'Train from Zurich to Interlaken', startTime: '10:00', endTime: '12:00', cost: 65, category: 'transport', location: 'Swiss Rail' },
              { title: 'Check in at Victoria-Jungfrau', startTime: '13:00', endTime: '14:00', cost: 0, category: 'accommodation', location: 'Interlaken' },
              { title: 'Paragliding over Interlaken', startTime: '15:00', endTime: '16:30', cost: 180, category: 'adventure', location: 'Interlaken Paragliding' },
              { title: 'Swiss fondue dinner', startTime: '19:00', endTime: '21:00', cost: 55, category: 'food', location: 'Restaurant Bebbis' },
            ],
          },
          {
            city: 'Jungfraujoch', date: '2026-09-11', notes: 'Top of Europe!',
            activities: [
              { title: 'Jungfraujoch railway', startTime: '07:00', endTime: '09:30', cost: 210, category: 'transport', location: 'Jungfrau Railway' },
              { title: 'Ice Palace & Sphinx Observatory', startTime: '10:00', endTime: '12:30', cost: 0, category: 'sightseeing', location: 'Jungfraujoch' },
              { title: 'Snow hiking', startTime: '13:00', endTime: '15:00', cost: 0, category: 'adventure', location: 'Aletsch Glacier viewpoint' },
              { title: 'Return to Interlaken', startTime: '16:00', endTime: '18:00', cost: 0, category: 'transport', location: 'Jungfrau Railway' },
            ],
          },
          {
            city: 'Lauterbrunnen', date: '2026-09-12', notes: 'Valley of 72 waterfalls',
            activities: [
              { title: 'Train to Lauterbrunnen', startTime: '08:00', endTime: '08:30', cost: 12, category: 'transport', location: 'Interlaken Ost' },
              { title: 'Staubbach Falls', startTime: '09:00', endTime: '10:30', cost: 0, category: 'sightseeing', location: 'Lauterbrunnen' },
              { title: 'Trümmelbach Falls (inside glacier)', startTime: '11:00', endTime: '12:30', cost: 11, category: 'adventure', location: 'Trümmelbach' },
              { title: 'Lunch with valley view', startTime: '13:00', endTime: '14:00', cost: 30, category: 'food', location: 'Hotel Staubbach' },
              { title: 'Grindelwald hike', startTime: '14:30', endTime: '17:30', cost: 0, category: 'adventure', location: 'First Cliff Walk' },
            ],
          },
        ],
      },
    ];

    // ===== 4. Insert all trips + itineraries =====
    for (const tripData of trips) {
      const { days, ...tripFields } = tripData;

      // Insert trip
      const tripResult = await db.query(
        `INSERT INTO trips (user_id, name, destination, description, start_date, end_date, budget, spent, status, progress)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING id`,
        [userId, tripFields.name, tripFields.destination, tripFields.description,
         tripFields.startDate, tripFields.endDate, tripFields.budget, tripFields.spent,
         tripFields.status, tripFields.progress]
      );
      const tripId = tripResult.rows[0].id;
      console.log(`✈️  ${tripFields.name}`);

      // Insert days + activities
      for (let d = 0; d < days.length; d++) {
        const day = days[d];
        const dayResult = await db.query(
          `INSERT INTO itinerary_days (trip_id, day_number, date, city, notes, sort_order)
           VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
          [tripId, d + 1, day.date, day.city, day.notes || null, d]
        );
        const dayId = dayResult.rows[0].id;

        for (let a = 0; a < day.activities.length; a++) {
          const act = day.activities[a];
          await db.query(
            `INSERT INTO itinerary_activities (day_id, title, start_time, end_time, cost, category, location, sort_order)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
            [dayId, act.title, act.startTime, act.endTime || null, act.cost, act.category, act.location || null, a]
          );
        }
        console.log(`   📅 Day ${d + 1}: ${day.city} — ${day.activities.length} activities`);
      }
      console.log('');
    }

    // ===== Summary =====
    const tripCount = await db.query('SELECT COUNT(*) FROM trips WHERE user_id = $1', [userId]);
    const dayCount = await db.query(`SELECT COUNT(*) FROM itinerary_days d JOIN trips t ON d.trip_id = t.id WHERE t.user_id = $1`, [userId]);
    const actCount = await db.query(`SELECT COUNT(*) FROM itinerary_activities a JOIN itinerary_days d ON a.day_id = d.id JOIN trips t ON d.trip_id = t.id WHERE t.user_id = $1`, [userId]);

    console.log('════════════════════════════════════');
    console.log(`🎉 Seeded successfully!`);
    console.log(`   ${tripCount.rows[0].count} trips`);
    console.log(`   ${dayCount.rows[0].count} days`);
    console.log(`   ${actCount.rows[0].count} activities`);
    console.log('════════════════════════════════════');

  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  } finally {
    await db.pool.end();
  }
}

seed();
