const db = require('./db');
async function seed() {
  console.log('🌱 Seeding discover data...\n');
  try {
    await db.query('DELETE FROM discover_activities');
    await db.query('DELETE FROM discover_cities');

    const cities = [
      { name:'Paris',country:'France',region:'Europe',description:'The City of Light — world-class museums, iconic landmarks, and incredible cuisine.',image_url:'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=600&h=400&fit=crop',popularity:98,avg_daily_cost:150,best_season:'Apr–Jun, Sep–Oct',language:'French',currency:'EUR',tags:['romantic','culture','food','history'] },
      { name:'Tokyo',country:'Japan',region:'Asia',description:'Where ancient temples meet futuristic technology — a city of endless discovery.',image_url:'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=600&h=400&fit=crop',popularity:96,avg_daily_cost:120,best_season:'Mar–May, Oct–Nov',language:'Japanese',currency:'JPY',tags:['culture','food','technology','temples'] },
      { name:'New York',country:'USA',region:'North America',description:'The Big Apple — Broadway, Central Park, and the world\'s best pizza.',image_url:'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=600&h=400&fit=crop',popularity:97,avg_daily_cost:200,best_season:'Apr–Jun, Sep–Nov',language:'English',currency:'USD',tags:['urban','food','culture','nightlife'] },
      { name:'Bali',country:'Indonesia',region:'Asia',description:'Island of Gods — rice terraces, temples, yoga retreats, and pristine beaches.',image_url:'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=600&h=400&fit=crop',popularity:92,avg_daily_cost:50,best_season:'Apr–Oct',language:'Indonesian',currency:'IDR',tags:['beaches','spiritual','nature','budget'] },
      { name:'Rome',country:'Italy',region:'Europe',description:'The Eternal City — ancient ruins, Renaissance art, and world-famous pasta.',image_url:'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=600&h=400&fit=crop',popularity:95,avg_daily_cost:130,best_season:'Apr–Jun, Sep–Oct',language:'Italian',currency:'EUR',tags:['history','food','culture','art'] },
      { name:'Barcelona',country:'Spain',region:'Europe',description:'Gaudí architecture, tapas bars, and Mediterranean beaches.',image_url:'https://images.unsplash.com/photo-1583422409516-2895a77efded?w=600&h=400&fit=crop',popularity:91,avg_daily_cost:110,best_season:'May–Jun, Sep–Oct',language:'Spanish',currency:'EUR',tags:['architecture','beaches','food','nightlife'] },
      { name:'Bangkok',country:'Thailand',region:'Asia',description:'Temples, street food, floating markets, and vibrant nightlife.',image_url:'https://images.unsplash.com/photo-1508009603885-50cf7c579365?w=600&h=400&fit=crop',popularity:90,avg_daily_cost:35,best_season:'Nov–Feb',language:'Thai',currency:'THB',tags:['food','temples','budget','nightlife'] },
      { name:'London',country:'UK',region:'Europe',description:'Royal palaces, world-class theatre, and iconic double-decker buses.',image_url:'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=600&h=400&fit=crop',popularity:94,avg_daily_cost:180,best_season:'Jun–Aug',language:'English',currency:'GBP',tags:['culture','history','theatre','urban'] },
      { name:'Dubai',country:'UAE',region:'Middle East',description:'Ultramodern skyscrapers, luxury shopping, and desert adventures.',image_url:'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=600&h=400&fit=crop',popularity:88,avg_daily_cost:160,best_season:'Nov–Mar',language:'Arabic',currency:'AED',tags:['luxury','shopping','adventure','modern'] },
      { name:'Sydney',country:'Australia',region:'Oceania',description:'Opera House, harbour bridge, surfing, and stunning coastal walks.',image_url:'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?w=600&h=400&fit=crop',popularity:89,avg_daily_cost:140,best_season:'Sep–Nov, Mar–May',language:'English',currency:'AUD',tags:['beaches','adventure','nature','urban'] },
      { name:'Istanbul',country:'Turkey',region:'Europe/Asia',description:'Where East meets West — bazaars, mosques, and Bosphorus cruises.',image_url:'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?w=600&h=400&fit=crop',popularity:87,avg_daily_cost:60,best_season:'Apr–May, Sep–Nov',language:'Turkish',currency:'TRY',tags:['history','food','culture','budget'] },
      { name:'Cape Town',country:'South Africa',region:'Africa',description:'Table Mountain, penguins, wine country, and breathtaking coastline.',image_url:'https://images.unsplash.com/photo-1580060839134-75a5edca2e99?w=600&h=400&fit=crop',popularity:85,avg_daily_cost:70,best_season:'Oct–Mar',language:'English',currency:'ZAR',tags:['nature','adventure','wine','beaches'] },
      { name:'Kyoto',country:'Japan',region:'Asia',description:'Bamboo forests, geisha district, and 2000+ temples and shrines.',image_url:'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=600&h=400&fit=crop',popularity:93,avg_daily_cost:100,best_season:'Mar–May, Oct–Nov',language:'Japanese',currency:'JPY',tags:['temples','nature','culture','zen'] },
      { name:'Marrakech',country:'Morocco',region:'Africa',description:'Vibrant souks, riads, desert tours, and enchanting medinas.',image_url:'https://images.unsplash.com/photo-1597212618440-806262de4f6b?w=600&h=400&fit=crop',popularity:83,avg_daily_cost:45,best_season:'Mar–May, Sep–Nov',language:'Arabic',currency:'MAD',tags:['culture','budget','adventure','food'] },
      { name:'Santorini',country:'Greece',region:'Europe',description:'Blue-domed churches, volcanic beaches, and magical sunsets.',image_url:'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=600&h=400&fit=crop',popularity:90,avg_daily_cost:120,best_season:'Jun–Sep',language:'Greek',currency:'EUR',tags:['romantic','beaches','views','food'] },
    ];

    const cityIds = {};
    for (const c of cities) {
      const r = await db.query(
        `INSERT INTO discover_cities (name,country,region,description,image_url,popularity,avg_daily_cost,best_season,language,currency,tags)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING id`,
        [c.name,c.country,c.region,c.description,c.image_url,c.popularity,c.avg_daily_cost,c.best_season,c.language,c.currency,c.tags]
      );
      cityIds[c.name] = r.rows[0].id;
      console.log(`🏙️  ${c.name}, ${c.country}`);
    }

    const activities = {
      Paris: [
        { title:'Eiffel Tower Visit',description:'Ascend the iconic iron lattice tower for panoramic city views.',category:'sightseeing',cost:26,duration_min:180,rating:4.8,location:'Champ de Mars',tags:['iconic','views','landmark'] },
        { title:'Louvre Museum',description:'Home to the Mona Lisa and 35,000+ artworks spanning millennia.',category:'sightseeing',cost:17,duration_min:240,rating:4.9,location:'Rue de Rivoli',tags:['art','museum','culture'] },
        { title:'Seine River Cruise',description:'Romantic evening cruise past illuminated Parisian landmarks.',category:'entertainment',cost:35,duration_min:90,rating:4.7,location:'Pont de l\'Alma',tags:['romantic','views','evening'] },
        { title:'French Cooking Class',description:'Learn to make croissants and macarons from a French chef.',category:'food',cost:85,duration_min:150,rating:4.9,location:'Le Cordon Bleu',tags:['cooking','pastry','hands-on'] },
        { title:'Montmartre Walking Tour',description:'Explore the artistic hilltop village and Sacré-Cœur basilica.',category:'sightseeing',cost:0,duration_min:120,rating:4.6,location:'Montmartre',tags:['free','art','walking'] },
        { title:'Palace of Versailles',description:'Day trip to the opulent royal palace and gardens.',category:'sightseeing',cost:21,duration_min:300,rating:4.8,location:'Versailles',tags:['palace','history','gardens'] },
      ],
      Tokyo: [
        { title:'Senso-ji Temple',description:'Tokyo\'s oldest Buddhist temple in historic Asakusa.',category:'sightseeing',cost:0,duration_min:90,rating:4.7,location:'Asakusa',tags:['free','temple','historic'] },
        { title:'TeamLab Borderless',description:'Immersive digital art museum with interactive installations.',category:'entertainment',cost:32,duration_min:150,rating:4.9,location:'Odaiba',tags:['art','interactive','modern'] },
        { title:'Tsukiji Market Food Tour',description:'Sample the freshest sushi, wagyu, and street food.',category:'food',cost:45,duration_min:180,rating:4.8,location:'Tsukiji',tags:['sushi','market','authentic'] },
        { title:'Meiji Shrine',description:'Serene Shinto shrine surrounded by a lush forest in Shibuya.',category:'sightseeing',cost:0,duration_min:60,rating:4.6,location:'Harajuku',tags:['free','shrine','nature'] },
        { title:'Akihabara Electronics',description:'Shop for gadgets, anime, and manga in Electric Town.',category:'shopping',cost:50,duration_min:120,rating:4.5,location:'Akihabara',tags:['tech','anime','shopping'] },
        { title:'Onsen Experience',description:'Traditional Japanese hot spring bathing ritual.',category:'adventure',cost:25,duration_min:120,rating:4.8,location:'Various',tags:['relaxation','traditional','spa'] },
      ],
      'New York': [
        { title:'Broadway Show',description:'See a world-class musical on the Great White Way.',category:'entertainment',cost:150,duration_min:180,rating:4.9,location:'Times Square',tags:['theatre','musical','evening'] },
        { title:'Central Park Walk',description:'Explore 843 acres of urban oasis in the heart of Manhattan.',category:'sightseeing',cost:0,duration_min:120,rating:4.7,location:'Central Park',tags:['free','nature','walking'] },
        { title:'Statue of Liberty',description:'Ferry to Liberty Island for close-up views of Lady Liberty.',category:'sightseeing',cost:24,duration_min:180,rating:4.8,location:'Battery Park',tags:['iconic','history','views'] },
        { title:'Brooklyn Pizza Tour',description:'Taste the best New York-style and artisan pizzas.',category:'food',cost:40,duration_min:150,rating:4.7,location:'Brooklyn',tags:['pizza','food tour','local'] },
        { title:'Top of the Rock',description:'Observation deck with unobstructed views including the Empire State.',category:'sightseeing',cost:40,duration_min:60,rating:4.6,location:'Rockefeller Center',tags:['views','skyline','photos'] },
      ],
      Bali: [
        { title:'Tegalalang Rice Terraces',description:'Walk through stunning emerald-green rice paddies.',category:'sightseeing',cost:5,duration_min:120,rating:4.7,location:'Tegalalang',tags:['nature','photography','free'] },
        { title:'Yoga Retreat Session',description:'Morning yoga and meditation in a tropical garden setting.',category:'adventure',cost:15,duration_min:90,rating:4.8,location:'Ubud',tags:['wellness','meditation','morning'] },
        { title:'Tanah Lot Temple Sunset',description:'Watch the sunset from this iconic sea temple.',category:'sightseeing',cost:8,duration_min:120,rating:4.7,location:'Tanah Lot',tags:['sunset','temple','photography'] },
        { title:'Bali Cooking Class',description:'Learn to prepare traditional Balinese dishes.',category:'food',cost:25,duration_min:180,rating:4.9,location:'Ubud',tags:['cooking','hands-on','local'] },
        { title:'White Water Rafting',description:'Thrilling rapids through Bali\'s river gorges.',category:'adventure',cost:35,duration_min:180,rating:4.6,location:'Ayung River',tags:['adrenaline','nature','group'] },
        { title:'Seminyak Beach Club',description:'Lounge by the pool with ocean views and cocktails.',category:'entertainment',cost:40,duration_min:240,rating:4.5,location:'Seminyak',tags:['beach','relaxation','nightlife'] },
      ],
      Rome: [
        { title:'Colosseum Tour',description:'Guided tour of the ancient gladiatorial arena.',category:'sightseeing',cost:18,duration_min:120,rating:4.9,location:'Via dei Fori Imperiali',tags:['history','iconic','guided'] },
        { title:'Vatican Museums',description:'Explore the Sistine Chapel and Renaissance masterpieces.',category:'sightseeing',cost:17,duration_min:180,rating:4.8,location:'Vatican City',tags:['art','religion','museum'] },
        { title:'Trastevere Food Tour',description:'Taste authentic Roman cuisine in the charming Trastevere quarter.',category:'food',cost:55,duration_min:180,rating:4.8,location:'Trastevere',tags:['pasta','wine','local'] },
        { title:'Trevi Fountain Visit',description:'Toss a coin and admire Baroque masterpiece.',category:'sightseeing',cost:0,duration_min:30,rating:4.5,location:'Trevi',tags:['free','iconic','romantic'] },
      ],
      Barcelona: [
        { title:'Sagrada Familia',description:'Gaudí\'s unfinished masterpiece of modernist architecture.',category:'sightseeing',cost:26,duration_min:120,rating:4.9,location:'Eixample',tags:['architecture','Gaudí','iconic'] },
        { title:'La Boqueria Market',description:'Vibrant food market on Las Ramblas with fresh tapas.',category:'food',cost:20,duration_min:90,rating:4.7,location:'Las Ramblas',tags:['market','tapas','fresh'] },
        { title:'Park Güell',description:'Colorful mosaic park designed by Antoni Gaudí.',category:'sightseeing',cost:10,duration_min:120,rating:4.7,location:'Gràcia',tags:['Gaudí','mosaics','views'] },
        { title:'Barceloneta Beach',description:'Relax on Barcelona\'s most popular city beach.',category:'adventure',cost:0,duration_min:180,rating:4.4,location:'Barceloneta',tags:['free','beach','sun'] },
      ],
      Bangkok: [
        { title:'Grand Palace',description:'Dazzling royal palace complex and Emerald Buddha.',category:'sightseeing',cost:15,duration_min:120,rating:4.8,location:'Phra Nakhon',tags:['palace','temple','iconic'] },
        { title:'Street Food Night Tour',description:'Sample pad thai, mango sticky rice, and more.',category:'food',cost:20,duration_min:180,rating:4.9,location:'Chinatown',tags:['street food','night','authentic'] },
        { title:'Floating Market Trip',description:'Boat through colorful floating markets.',category:'shopping',cost:25,duration_min:240,rating:4.6,location:'Damnoen Saduak',tags:['unique','market','boat'] },
        { title:'Thai Massage',description:'Traditional Thai massage for total relaxation.',category:'adventure',cost:10,duration_min:60,rating:4.7,location:'Various',tags:['spa','relaxation','budget'] },
      ],
      London: [
        { title:'British Museum',description:'Free world-class museum with Egyptian mummies and the Rosetta Stone.',category:'sightseeing',cost:0,duration_min:180,rating:4.8,location:'Bloomsbury',tags:['free','museum','history'] },
        { title:'West End Show',description:'World-class theatre in London\'s famous West End.',category:'entertainment',cost:60,duration_min:180,rating:4.8,location:'West End',tags:['theatre','musical','evening'] },
        { title:'Tower of London',description:'Medieval castle housing the Crown Jewels.',category:'sightseeing',cost:30,duration_min:150,rating:4.7,location:'Tower Hill',tags:['history','castle','crown jewels'] },
        { title:'Borough Market Food Walk',description:'London\'s oldest food market with artisan produce.',category:'food',cost:30,duration_min:120,rating:4.7,location:'Southwark',tags:['market','gourmet','local'] },
      ],
      Dubai: [
        { title:'Burj Khalifa Observation',description:'Views from the top of the world\'s tallest building.',category:'sightseeing',cost:40,duration_min:90,rating:4.8,location:'Downtown Dubai',tags:['iconic','views','modern'] },
        { title:'Desert Safari',description:'Dune bashing, camel riding, and BBQ dinner under the stars.',category:'adventure',cost:65,duration_min:360,rating:4.7,location:'Dubai Desert',tags:['desert','adrenaline','dinner'] },
        { title:'Dubai Mall Shopping',description:'Shop at 1,200+ stores in the world\'s largest mall.',category:'shopping',cost:0,duration_min:240,rating:4.5,location:'Downtown Dubai',tags:['luxury','shopping','indoor'] },
      ],
      Santorini: [
        { title:'Oia Sunset Viewing',description:'Watch the world-famous sunset from Oia village.',category:'sightseeing',cost:0,duration_min:90,rating:4.9,location:'Oia',tags:['free','sunset','romantic'] },
        { title:'Volcanic Hot Springs',description:'Swim in natural volcanic hot springs by boat.',category:'adventure',cost:25,duration_min:120,rating:4.6,location:'Nea Kameni',tags:['volcanic','swimming','unique'] },
        { title:'Wine Tasting Tour',description:'Sample volcanic wines from Assyrtiko grapes.',category:'food',cost:45,duration_min:150,rating:4.8,location:'Various wineries',tags:['wine','tasting','local'] },
      ],
      Kyoto: [
        { title:'Fushimi Inari Shrine',description:'Walk through thousands of vermillion torii gates.',category:'sightseeing',cost:0,duration_min:120,rating:4.9,location:'Fushimi',tags:['free','iconic','shrine'] },
        { title:'Bamboo Grove Walk',description:'Stroll through the enchanting Arashiyama bamboo forest.',category:'sightseeing',cost:0,duration_min:60,rating:4.7,location:'Arashiyama',tags:['free','nature','photography'] },
        { title:'Tea Ceremony',description:'Traditional Japanese tea ceremony in a historic tea house.',category:'entertainment',cost:30,duration_min:60,rating:4.8,location:'Gion',tags:['traditional','tea','cultural'] },
      ],
    };

    let totalActs = 0;
    for (const [cityName, acts] of Object.entries(activities)) {
      const cid = cityIds[cityName];
      if (!cid) continue;
      for (const a of acts) {
        await db.query(
          `INSERT INTO discover_activities (city_id,title,description,category,cost,duration_min,rating,location,tags)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
          [cid,a.title,a.description,a.category,a.cost,a.duration_min,a.rating,a.location,a.tags]
        );
        totalActs++;
      }
      console.log(`   🎯 ${cityName}: ${acts.length} activities`);
    }

    console.log(`\n🎉 Seeded ${cities.length} cities, ${totalActs} activities!`);
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  } finally { await db.pool.end(); }
}
seed();
