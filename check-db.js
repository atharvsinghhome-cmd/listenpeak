const Database = require('better-sqlite3');
const db = new Database('C:/Users/Microsoft/listenpeak/listenpeak.db');
const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
console.log(tables.map(t => t.name).join(', '));

// Also check starter_catalogue count
const count = db.prepare("SELECT COUNT(*) as count FROM starter_catalogue").get();
console.log(`Starter catalogue count: ${count.count}`);

// Check tracks table
const tracksCount = db.prepare("SELECT COUNT(*) as count FROM tracks").get();
console.log(`Tracks table count: ${tracksCount.count}`);

// Check listening_events
const eventsCount = db.prepare("SELECT COUNT(*) as count FROM listening_events").get();
console.log(`Listening events count: ${eventsCount.count}`);