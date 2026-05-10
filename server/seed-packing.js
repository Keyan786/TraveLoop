const db = require('./db');
async function seed() {
  console.log('🌱 Seeding packing templates...\n');
  try {
    await db.query("DELETE FROM packing_templates WHERE is_default=true");
    const templates = [
      { name:'🧳 Essentials', description:'Must-have items for any trip', items:[
        {title:'Passport',category:'documents'},{title:'Travel insurance docs',category:'documents'},{title:'Boarding passes',category:'documents'},{title:'Hotel confirmations',category:'documents'},
        {title:'Phone charger',category:'electronics'},{title:'Power adapter',category:'electronics'},{title:'Headphones',category:'electronics'},
        {title:'Medications',category:'health'},{title:'First aid kit',category:'health'},{title:'Sunscreen',category:'toiletries'},
        {title:'Toothbrush & toothpaste',category:'toiletries'},{title:'Deodorant',category:'toiletries'},
        {title:'Wallet & cards',category:'accessories'},{title:'Day backpack',category:'accessories'},
      ]},
      { name:'🏖️ Beach Vacation', description:'Everything for a beach getaway', items:[
        {title:'Swimsuit',category:'clothing'},{title:'Flip flops',category:'clothing'},{title:'Sunglasses',category:'accessories'},{title:'Beach towel',category:'accessories'},
        {title:'Sunscreen SPF50',category:'toiletries'},{title:'Aloe vera gel',category:'health'},{title:'Waterproof phone pouch',category:'electronics'},
        {title:'Cover-up / sarong',category:'clothing'},{title:'Hat / cap',category:'accessories'},{title:'Snorkel gear',category:'entertainment'},
        {title:'Beach bag',category:'accessories'},{title:'Reef-safe sunscreen',category:'toiletries'},
      ]},
      { name:'🏔️ Adventure Trip', description:'Gear up for outdoor adventures', items:[
        {title:'Hiking boots',category:'clothing'},{title:'Rain jacket',category:'clothing'},{title:'Quick-dry clothing',category:'clothing'},{title:'Warm layers',category:'clothing'},
        {title:'Water bottle',category:'accessories'},{title:'Headlamp',category:'electronics'},{title:'Portable charger',category:'electronics'},
        {title:'Trail snacks',category:'food'},{title:'Bug spray',category:'health'},{title:'Blister plasters',category:'health'},
        {title:'Compass / map',category:'accessories'},{title:'Dry bag',category:'accessories'},
      ]},
      { name:'💼 Business Trip', description:'Professional travel essentials', items:[
        {title:'Laptop & charger',category:'electronics'},{title:'Business cards',category:'documents'},{title:'Dress shoes',category:'clothing'},
        {title:'Formal attire (2 sets)',category:'clothing'},{title:'Tie / accessories',category:'accessories'},{title:'Notebook & pen',category:'accessories'},
        {title:'Portable WiFi',category:'electronics'},{title:'Presentation clicker',category:'electronics'},
        {title:'Iron / steamer',category:'accessories'},{title:'Breath mints',category:'toiletries'},
      ]},
      { name:'❄️ Winter Trip', description:'Stay warm in cold destinations', items:[
        {title:'Thermal underwear',category:'clothing'},{title:'Winter coat',category:'clothing'},{title:'Gloves',category:'clothing'},{title:'Scarf',category:'clothing'},
        {title:'Beanie / winter hat',category:'clothing'},{title:'Warm socks (3 pairs)',category:'clothing'},{title:'Snow boots',category:'clothing'},
        {title:'Hand warmers',category:'accessories'},{title:'Lip balm',category:'toiletries'},{title:'Moisturizer',category:'toiletries'},
      ]},
    ];
    for (const t of templates) {
      await db.query('INSERT INTO packing_templates (name,description,items,is_default) VALUES ($1,$2,$3,true)', [t.name, t.description, JSON.stringify(t.items)]);
      console.log(`  📦 ${t.name} (${t.items.length} items)`);
    }
    // Seed packing items for Tokyo trip
    const user = await db.query("SELECT id FROM users WHERE email='demo@traveloop.com'");
    const tokyo = await db.query("SELECT id FROM trips WHERE user_id=$1 AND name LIKE '%Tokyo%'", [user.rows[0].id]);
    if (tokyo.rows.length > 0) {
      await db.query('DELETE FROM packing_items WHERE trip_id=$1', [tokyo.rows[0].id]);
      const items = [
        {title:'Passport',category:'documents',packed:true},{title:'JR Pass',category:'documents',packed:true},{title:'Travel insurance',category:'documents',packed:true},
        {title:'Phone charger',category:'electronics',packed:true},{title:'Camera + batteries',category:'electronics',packed:true},{title:'Power adapter (Type A)',category:'electronics',packed:false},
        {title:'T-shirts (5)',category:'clothing',packed:true,qty:5},{title:'Comfortable walking shoes',category:'clothing',packed:true},
        {title:'Rain jacket',category:'clothing',packed:false},{title:'Medications',category:'health',packed:true},{title:'Sunscreen',category:'toiletries',packed:true},
        {title:'Toothbrush kit',category:'toiletries',packed:true},{title:'Yen cash',category:'accessories',packed:false},{title:'Day backpack',category:'accessories',packed:true},
      ];
      for (let i = 0; i < items.length; i++) {
        await db.query('INSERT INTO packing_items (trip_id,user_id,title,category,is_packed,quantity,sort_order) VALUES ($1,$2,$3,$4,$5,$6,$7)',
          [tokyo.rows[0].id, user.rows[0].id, items[i].title, items[i].category, items[i].packed, items[i].qty||1, i]);
      }
      console.log(`\n  🗾 Tokyo trip: ${items.length} packing items seeded`);
    }
    console.log('\n🎉 Done!');
  } catch (err) { console.error('❌', err.message); process.exit(1); }
  finally { await db.pool.end(); }
}
seed();
