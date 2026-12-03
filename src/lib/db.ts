import Database from "better-sqlite3";

const db = new Database("listenpeak.db", { readonly: false });

// Enable WAL mode for better concurrency
db.pragma("journal_mode = WAL");

// Tables

// Users - admin account
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now')),
    last_login TEXT
  );
`);

// Music providers metadata
db.exec(`
  CREATE TABLE IF NOT EXISTS music_providers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE NOT NULL,
    display_name TEXT NOT NULL,
    description TEXT,
    auth_url TEXT,
    redirect_uri TEXT,
    client_id TEXT,
    scopes TEXT,
    is_active BOOLEAN DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now'))
  );
`);

// Connected accounts
db.exec(`
  CREATE TABLE IF NOT EXISTS connected_accounts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    provider_id INTEGER NOT NULL,
    account_id TEXT NOT NULL,
    access_token TEXT,
    refresh_token TEXT,
    expires_at TEXT,
    token_type TEXT,
    scope TEXT,
    last_checked TEXT,
    is_public BOOLEAN DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (provider_id) REFERENCES music_providers(id),
    UNIQUE(user_id, provider_id)
  );
`);

// Tracks catalogue
db.exec(`
  CREATE TABLE IF NOT EXISTS tracks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    artist TEXT NOT NULL,
    album TEXT,
    artwork_url TEXT,
    platform TEXT,
    platform_track_id TEXT,
    url TEXT,
    genre TEXT,
    release_year INTEGER,
    catalogue_source TEXT DEFAULT 'starter',
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  );
`);

// Listening events - recently played
db.exec(`
  CREATE TABLE IF NOT EXISTS listening_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    track_id INTEGER,
    provider_id INTEGER,
    played_at TEXT NOT NULL,
    source TEXT DEFAULT 'integration',
    FOREIGN KEY (track_id) REFERENCES tracks(id),
    FOREIGN KEY (provider_id) REFERENCES music_providers(id)
  );
`);

// Listened tracks - permanent collection
db.exec(`
  CREATE TABLE IF NOT EXISTS listened_tracks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    track_id INTEGER NOT NULL,
    user_rating INTEGER,
    feedback TEXT,
    is_public BOOLEAN DEFAULT 1,
    favourite BOOLEAN DEFAULT 0,
    listened_at TEXT DEFAULT (datetime('now')),
    notes TEXT,
    FOREIGN KEY (track_id) REFERENCES tracks(id),
    UNIQUE(track_id, user_id)
  );
`);

// Recommendations
db.exec(`
  CREATE TABLE IF NOT EXISTS recommendations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    artist TEXT NOT NULL,
    album TEXT,
    url TEXT,
    platform TEXT,
    recommendation_message TEXT,
    submitter_nickname TEXT,
    submitted_at TEXT DEFAULT (datetime('now')),
    status TEXT DEFAULT 'PENDING',
    admin_notes TEXT,
    listened BOOLEAN DEFAULT 0,
    rating INTEGER,
    public_feedback TEXT,
    platform_track_id TEXT,
    genre TEXT
  );
`);

// Song captions
db.exec(`
  CREATE TABLE IF NOT EXISTS song_captions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    track_id INTEGER NOT NULL,
    caption TEXT NOT NULL,
    is_default BOOLEAN DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (track_id) REFERENCES tracks(id)
  );
`);

// Favourites
db.exec(`
  CREATE TABLE IF NOT EXISTS favourites (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    track_id INTEGER NOT NULL,
    user_rating INTEGER,
    notes TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (track_id) REFERENCES tracks(id)
  );
`);

// Starter catalogue seed
db.exec(`
  CREATE TABLE IF NOT EXISTS starter_catalogue (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    artist TEXT NOT NULL,
    album TEXT,
    artwork_url TEXT,
    platform TEXT,
    platform_track_id TEXT,
    url TEXT,
    genre TEXT,
    release_year INTEGER
  );
`);

export { db };
export default db;