const Database = require('better-sqlite3');
process.chdir('C:\\Users\\Microsoft\\listenpeak');

// Open database
const db = new Database('listenpeak.db', { readonly: false });
db.pragma('journal_mode = WAL');
console.log("Database opened");

// Create tables without foreign keys first
db.prepare("CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT UNIQUE NOT NULL, email TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL, created_at TEXT DEFAULT (datetime('now')), last_login TEXT)").run();
console.log("users table created");

db.prepare("CREATE TABLE IF NOT EXISTS music_providers (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT UNIQUE NOT NULL, display_name TEXT NOT NULL, description TEXT, auth_url TEXT, redirect_uri TEXT, client_id TEXT, scopes TEXT, is_active BOOLEAN DEFAULT 1, created_at TEXT DEFAULT (datetime('now')))").run();
console.log("music_providers table created");

// Create connected_accounts without foreign keys, add them later
db.prepare("CREATE TABLE IF NOT EXISTS connected_accounts (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, provider_id INTEGER NOT NULL, account_id TEXT NOT NULL, access_token TEXT, refresh_token TEXT, expires_at TEXT, token_type TEXT, scope TEXT, last_checked TEXT, is_public BOOLEAN DEFAULT 1, created_at TEXT DEFAULT (datetime('now')))").run();
console.log("connected_accounts table created");

// Create tracks table
db.prepare("CREATE TABLE IF NOT EXISTS tracks (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, artist TEXT NOT NULL, album TEXT, artwork_url TEXT, platform TEXT, platform_track_id TEXT, url TEXT, genre TEXT, release_year INTEGER, catalogue_source TEXT DEFAULT 'starter', created_at TEXT DEFAULT (datetime('now')), updated_at TEXT DEFAULT (datetime('now')))").run();
console.log("tracks table created");

// Create listening_events table
db.prepare("CREATE TABLE IF NOT EXISTS listening_events (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, track_id INTEGER, provider_id INTEGER, played_at TEXT NOT NULL, source TEXT DEFAULT 'integration')").run();
console.log("listening_events table created");

// Create listened_tracks table
db.prepare("CREATE TABLE IF NOT EXISTS listened_tracks (id INTEGER PRIMARY KEY AUTOINCREMENT, track_id INTEGER NOT NULL, user_rating INTEGER, feedback TEXT, is_public BOOLEAN DEFAULT 1, favourite BOOLEAN DEFAULT 0, listened_at TEXT DEFAULT (datetime('now')), notes TEXT)").run();
console.log("listened_tracks table created");

// Create recommendations table
db.prepare("CREATE TABLE IF NOT EXISTS recommendations (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, artist TEXT NOT NULL, album TEXT, url TEXT, platform TEXT, recommendation_message TEXT, submitter_nickname TEXT, submitted_at TEXT DEFAULT (datetime('now')), status TEXT DEFAULT 'PENDING')").run();
console.log("recommendations table created");

// Create song_captions table
db.prepare("CREATE TABLE IF NOT EXISTS song_captions (id INTEGER PRIMARY KEY AUTOINCREMENT, track_id INTEGER NOT NULL, caption TEXT NOT NULL, is_default BOOLEAN DEFAULT 0)").run();
console.log("song_captions table created");

// Create favourites table
db.prepare("CREATE TABLE IF NOT EXISTS favourites (id INTEGER PRIMARY KEY AUTOINCREMENT, track_id INTEGER NOT NULL, user_rating INTEGER, notes TEXT)").run();
console.log("favourites table created");

// Create starter_catalogue table
db.prepare("CREATE TABLE IF NOT EXISTS starter_catalogue (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, artist TEXT NOT NULL, album TEXT, artwork_url TEXT, platform TEXT, platform_track_id TEXT, url TEXT, genre TEXT, release_year INTEGER)").run();
console.log("starter_catalogue table created");

// Now add foreign keys using PRAGMA
// Enable foreign keys
try {
  db.pragma('foreign_keys = ON');
  console.log("Foreign keys enabled");
} catch (e) {
  console.log("Note: foreign_keys pragma:", e.message);
}

// Add foreign keys to connected_accounts
try {
  db.prepare("CREATE INDEX IF NOT EXISTS idx_connected_accounts_user_id ON connected_accounts(user_id)").run();
  db.prepare("CREATE INDEX IF NOT EXISTS idx_connected_accounts_provider_id ON connected_accounts(provider_id)").run();
  console.log("connected_accounts indexes created");
} catch (e) {
  console.log("Index creation note:", e.message);
}

// Insert starter tracks
const starterTracks = [
  { title: "Bohemian Rhapsody", artist: "Queen", album: "A Night at the Opera", platform: "Spotify", genre: "Classic Rock", release_year: 1975 },
  { title: "Don't Stop Me Now", artist: "Queen", album: "A Day at the Races", platform: "Spotify", genre: "Classic Rock", release_year: 1976 },
  { title: "Stairway to Heaven", artist: "Led Zeppelin", album: "Led Zeppelin IV", platform: "Spotify", genre: "Classic Rock", release_year: 1971 },
  { title: "Smells Like Teen Spirit", artist: "Nirvana", album: "Nevermind", platform: "Spotify", genre: "Grunge", release_year: 1991 },
  { title: "Master of Puppets", artist: "Metallica", album: "Master of Puppets", platform: "Spotify", genre: "Metal", release_year: 1986 },
  { title: "Enter Sandman", artist: "Metallica", album: "...And Justice for All", platform: "Spotify", genre: "Metal", release_year: 1988 },
  { title: "Sweet Child O' Mine", artist: "Guns N' Roses", album: "Appetite for Destruction", platform: "Spotify", genre: "Classic Rock", release_year: 1987 },
  { title: "Comfortably Numb", artist: "Pink Floyd", album: "The Wall", platform: "Spotify", genre: "Classic Rock", release_year: 1979 },
  { title: "Highway to Hell", artist: "AC/DC", album: "Highway to Hell", platform: "Spotify", genre: "Classic Rock", release_year: 1979 },
  { title: "Hotel California", artist: "Eagles", album: "Hotel California", platform: "Spotify", genre: "Classic Rock", release_year: 1976 }
];

const insertStmt = db.prepare("INSERT OR IGNORE INTO starter_catalogue (title, artist, album, artwork_url, platform, platform_track_id, url, genre, release_year) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");

for (const track of starterTracks) {
  const artworkUrl = `https://via.placeholder.com/300x300/1a1a24/ffffff?text=${encodeURIComponent(track.title + " " + track.artist)}`;
  insertStmt.run(track.title, track.artist, track.album, artworkUrl, track.platform, "", "", track.genre, track.release_year);
  console.log(`Inserted: ${track.title}`);
}

const count = db.prepare("SELECT COUNT(*) as count FROM starter_catalogue").get();
console.log(`Total tracks in starter_catalogue: ${count.count}`);

// Insert music providers
const insertProviderStmt = db.prepare("INSERT OR IGNORE INTO music_providers (name, display_name, description, auth_url, redirect_uri, client_id, scopes, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");

const providers = [
  { name: "spotify", display_name: "Spotify", description: "Streaming platform", is_active: 1 },
  { name: "apple-music", display_name: "Apple Music", description: "Streaming platform", is_active: 1 },
  { name: "youtube-music", display_name: "YouTube Music", description: "Streaming platform", is_active: 1 },
  { name: "soundcloud", display_name: "SoundCloud", description: "Audio platform", is_active: 1 },
  { name: "deezer", display_name: "Deezer", description: "Streaming platform", is_active: 1 },
  { name: "tidial", display_name: "TIDAL", description: "High-fidelity streaming", is_active: 1 }
];

for (const provider of providers) {
  insertProviderStmt.run(provider.name, provider.display_name, provider.description, "", "", "", "", provider.is_active);
  console.log(`Inserted provider: ${provider.display_name}`);
}

// Create default admin user
const bcrypt = require('bcryptjs');
const passwordHash = bcrypt.hashSync('admin123', 10);
const insertUser = db.prepare("INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)");
insertUser.run('admin', 'admin@listenpeak.com', passwordHash);
console.log('Inserted default admin user');

console.log('Database setup complete!');
db.close();