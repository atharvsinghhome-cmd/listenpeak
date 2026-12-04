const Database = require('better-sqlite3');
process.chdir('C:\\Users\\Microsoft\\listenpeak');

const db = new Database('listenpeak.db', { readonly: false });
db.pragma('journal_mode = WAL');

// Get current count
const currentCount = db.prepare("SELECT COUNT(*) as c FROM starter_catalogue").get();
console.log(`Current tracks in database: ${currentCount.c}`);

// All 100 tracks from the project specification
// (30 already imported, need 70 more)
const allTracks = [
  // Classic Rock additional
  { title: "Back in Black", artist: "AC/DC", album: "Back in Black", platform: "Spotify", genre: "Classic Rock", release_year: 1980 },
  { title: "Whole Lotta Love", artist: "Led Zeppelin", album: "Led Zeppelin II", platform: "Spotify", genre: "Classic Rock", release_year: 1969 },
  { title: "Kashmir", artist: "Led Zeppelin", album: "Physical Graffiti", platform: "Spotify", genre: "Classic Rock", release_year: 1975 },
  { title: "Under Pressure", artist: "Queen & David Bowie", album: "Hot Space", platform: "Spotify", genre: "Classic Rock", release_year: 1981 },
  { title: "Heroes", artist: "David Bowie", album: "Heroes", platform: "Spotify", genre: "Classic Rock", release_year: 1977 },
  { title: "Life on Mars?", artist: "David Bowie", album: "Hunky Dory", platform: "Spotify", genre: "Classic Rock", release_year: 1971 },
  { title: "Sweet Emotion", artist: "Aerosmith", album: "Toys in the Attic", platform: "Spotify", genre: "Classic Rock", release_year: 1975 },
  { title: "Dream On", artist: "Aerosmith", album: "Draw the Line", platform: "Spotify", genre: "Classic Rock", release_year: 1977 },
  { title: "Sweet Home Alabama", artist: "Lynyrd Skynyrd", album: "Pronounced 'Lĕh-'nérd 'Skin-'nérd'", platform: "Spotify", genre: "Classic Rock", release_year: 1974 },
  { title: "Radar Love", artist: "Golden Earring", album: "Moontan", platform: "Spotify", genre: "Classic Rock", release_year: 1973 },

  // Metal additional
  { title: "The Unforgiven", artist: "Metallica", album: "Metallica (The Black Album)", platform: "Spotify", genre: "Metal", release_year: 1991 },
  { title: "Fade to Black", artist: "Metallica", album: "Garage Inc.", platform: "Spotify", genre: "Metal", release_year: 1991 },
  { title: "Nothing Else Matters", artist: "Metallica", album: "Metallica (The Black Album)", platform: "Spotify", genre: "Metal", release_year: 1991 },
  { title: "For Whom the Bell Tolls", artist: "Metallica", album: "Ride the Lightning", platform: "Spotify", genre: "Metal", release_year: 1984 },
  { title: "Ride the Lightning", artist: "Metallica", album: "Ride the Lightning", platform: "Spotify", genre: "Metal", release_year: 1984 },
  { title: "Creeping Death", artist: "Metallica", album: "Ride the Lightning", platform: "Spotify", genre: "Metal", release_year: 1984 },
  { title: "Seek & Destroy", artist: "Metallica", album: "Live Shit: Binge & Purge", platform: "Spotify", genre: "Metal", release_year: 1993 },
  { title: "Holy Wars... The Punishment Due", artist: "Megadeth", album: "Rust in Peace", platform: "Spotify", genre: "Metal", release_year: 1990 },
  { title: "Symphony of Destruction", artist: "Megadeth", album: "Countdown to Extinction", platform: "Spotify", genre: "Metal", release_year: 1992 },
  { title: "Tornado of Souls", artist: "Megadeth", album: "So Far, So Good, So What!", platform: "Spotify", genre: "Metal", release_year: 1992 },
  { title: "Peace Sells", artist: "Megadeth", album: "Peace Sells... Who's Buying?", platform: "Spotify", genre: "Metal", release_year: 1986 },
  { title: "Raining Blood", artist: "Slayer", album: "Reign in Blood", platform: "Spotify", genre: "Metal", release_year: 1986 },
  { title: "South of Heaven", artist: "Slayer", album: "South of Heaven", platform: "Spotify", genre: "Metal", release_year: 1988 },
  { title: "Walk", artist: "Pantera", album: "Cowboys from Hell", platform: "Spotify", genre: "Metal", release_year: 1990 },
  { title: "Cowboys from Hell", artist: "Pantera", album: "Cowboys from Hell", platform: "Spotify", genre: "Metal", release_year: 1990 },
  { title: "Cemetery Gates", artist: "Pantera", album: "Far Beyond Driven", platform: "Spotify", genre: "Metal", release_year: 1994 },
  { title: "The Trooper", artist: "Iron Maiden", album: "Piece of Mind", platform: "Spotify", genre: "Metal", release_year: 1983 },

  // Alternative/Grunge additional
  { title: "Come as You Are", artist: "Nirvana", album: "Nevermind", platform: "Spotify", genre: "Grunge", release_year: 1991 },
  { title: "Heart-Shaped Box", artist: "Nirvana", album: "In Utero", platform: "Spotify", genre: "Grunge", release_year: 1993 },
  { title: "Lithium", artist: "Nirvana", album: "Nevermind", platform: "Spotify", genre: "Grunge", release_year: 1991 },
  { title: "Black Hole Sun", artist: "Soundgarden", album: "Superunknown", platform: "Spotify", genre: "Grunge", release_year: 1994 },
  { title: "Fell on Black Days", artist: "Soundgarden", album: "Badmotorfinger", platform: "Spotify", genre: "Grunge", release_year: 1992 },
  { title: "Would?", artist: "Alice in Chains", album: "Alice in Chains", platform: "Spotify", genre: "Grunge", release_year: 1995 },
  { title: "Man in the Box", artist: "Alice in Chains", album: "Facelift", platform: "Spotify", genre: "Grunge", release_year: 1990 },
  { title: "Nutshell", artist: "Alice in Chains", album: "Jar of Flies", platform: "Spotify", genre: "Grunge", release_year: 1994 },
  { title: "Everlong", artist: "Foo Fighters", album: "The Colour and the Shape", platform: "Spotify", genre: "Alternative", release_year: 1997 },
  { title: "The Pretender", artist: "Foo Fighters", album: "Echoes, Silence, Patience & Grace", platform: "Spotify", genre: "Alternative", release_year: 2007 },
  { title: "Creep", artist: "Radiohead", album: "Pablo Honey", platform: "Spotify", genre: "Alternative", release_year: 1992 },
  { title: "Paranoid Android", artist: "Radiohead", album: "OK Computer", platform: "Spotify", genre: "Alternative", release_year: 1997 },
  { title: "Karma Police", artist: "Radiohead", album: "OK Computer", platform: "Spotify", genre: "Alternative", release_year: 1997 },
  { title: "Chop Suey!", artist: "System of a Down", album: "Toxicity", platform: "Spotify", genre: "Nu Metal", release_year: 2001 },
  { title: "Toxicity", artist: "System of a Down", album: "Toxicity", platform: "Spotify", genre: "Nu Metal", release_year: 2001 },
  { title: "Aerials", artist: "System of a Down", album: "Mezmerize/Hypnotize", platform: "Spotify", genre: "Nu Metal", release_year: 2005 },
  { title: "Numb", artist: "Linkin Park", album: "Minutes to Midnight", platform: "Spotify", genre: "Nu Metal", release_year: 2003 },
  { title: "In the End", artist: "Linkin Park", album: "Hybrid Theory", platform: "Spotify", genre: "Nu Metal", release_year: 2000 },
  { title: "Given Up", artist: "Linkin Park", album: "Minutes to Midnight", platform: "Spotify", genre: "Nu Metal", release_year: 2007 },

  // Progressive Rock additional
  { title: "Roundabout", artist: "Yes", album: "Fragile", platform: "Spotify", genre: "Progressive Rock", release_year: 1971 },
  { title: "Owner of a Lonely Heart", artist: "Yes", album: "90125", platform: "Spotify", genre: "Progressive Rock", release_year: 1983 },
  { title: "Tom Sawyer", artist: "Rush", album: "Moving Pictures", platform: "Spotify", genre: "Progressive Rock", release_year: 1981 },
  { title: "Limelight", artist: "Rush", album: "Permanent Waves", platform: "Spotify", genre: "Progressive Rock", release_year: 1980 },
  { title: "2112", artist: "Rush", album: "2112", platform: "Spotify", genre: "Progressive Rock", release_year: 1976 },
  { title: "Schism", artist: "Tool", album: "Lateralus", platform: "Spotify", genre: "Progressive Metal", release_year: 2001 },
  { title: "Forty Six & 2", artist: "Tool", album: "Aenima", platform: "Spotify", genre: "Progressive Metal", release_year: 1996 },
  { title: "Lateralus", artist: "Tool", album: "Lateralus", platform: "Spotify", genre: "Progressive Metal", release_year: 2001 },
  { title: "The Pot", artist: "Tool", album: "10,000 Days", platform: "Spotify", genre: "Progressive Metal", release_year: 2006 },
  { title: "The Spirit of Radio", artist: "Rush", album: "Permanent Waves", platform: "Spotify", genre: "Progressive Rock", release_year: 1980 },
  { title: "Money for Nothing", artist: "Dire Straits", album: "Money for Nothing", platform: "Spotify", genre: "Classic Rock", release_year: 1985 },
  { title: "Sultans of Swing", artist: "Dire Straits", album: "Dire Straits", platform: "Spotify", genre: "Classic Rock", release_year: 1979 },
  { title: "Brothers in Arms", artist: "Dire Straits", album: "Brothers in Arms", platform: "Spotify", genre: "Classic Rock", release_year: 1985 },
  { title: "The Chain", artist: "Fleetwood Mac", album: "Rumours", platform: "Spotify", genre: "Classic Rock", release_year: 1977 },
  { title: "Rhiannon", artist: "Fleetwood Mac", album: "Fleetwood Mac (Self-Titled)", platform: "Spotify", genre: "Classic Rock", release_year: 1975 },
  { title: "Gimme Shelter", artist: "The Rolling Stones", album: "Let It Bleed", platform: "Spotify", genre: "Classic Rock", release_year: 1969 },
  { title: "Paint It, Black", artist: "The Rolling Stones", album: "Aftermath", platform: "Spotify", genre: "Classic Rock", release_year: 1966 },
  { title: "Sympathy for the Devil", artist: "The Rolling Stones", album: "Sticky Fingers", platform: "Spotify", genre: "Classic Rock", release_year: 1968 },
  { title: "Black Dog", artist: "Led Zeppelin", album: "Led Zeppelin II", platform: "Spotify", genre: "Classic Rock", release_year: 1969 },
  { title: "Immigrant Song", artist: "Led Zeppelin", album: "Led Zeppelin III", platform: "Spotify", genre: "Classic Rock", release_year: 1970 },

  // Gothic/Modern Metal additional
  { title: "The Final Countdown", artist: "Europe", album: "The Final Countdown", platform: "Spotify", genre: "Symphonic Rock", release_year: 1986 },
  { title: "Fear of the Dark", artist: "Iron Maiden", album: "Fear of the Dark", platform: "Spotify", genre: "Metal", release_year: 1992 },
  { title: "Hallowed Be Thy Name", artist: "Iron Maiden", album: "The Number of the Beast", platform: "Spotify", genre: "Metal", release_year: 1982 },
  { title: "Run to the Hills", artist: "Iron Maiden", album: "The Trooper", platform: "Spotify", genre: "Metal", release_year: 1982 },
  { title: "The Phantom of the Opera", artist: "Iron Maiden", album: "A Real Live Dead One", platform: "Spotify", genre: "Metal", release_year: 1993 },
  { title: "Bring Me to Life", artist: "Evanescence", album: "Fallen", platform: "Spotify", genre: "Gothic Metal", release_year: 2003 },
  { title: "My Immortal", artist: "Evanescence", album: "The Open Door", platform: "Spotify", genre: "Gothic Metal", release_year: 2006 },
  { title: "Duality", artist: "Slipknot", album: "Vol. 3: (The Subliminal Verses)", platform: "Spotify", genre: "Modern Metal", release_year: 2004 },
  { title: "Psychosocial", artist: "Slipknot", album: "All Hope Is Gone", platform: "Spotify", genre: "Modern Metal", release_year: 2008 },
  { title: "Snuff", artist: "Slipknot", album: ".5: The Gray Album", platform: "Spotify", genre: "Modern Metal", release_year: 2008 },

  // Dark/Cult additional
  { title: "Enjoy the Silence", artist: "Depeche Mode", album: "Violator", platform: "Spotify", genre: "Synth-pop", release_year: 1990 },
  { title: "Personal Jesus", artist: "Depeche Mode", album: "Violator", platform: "Spotify", genre: "Synth-pop", release_year: 1990 },
  { title: "Seven Nation Army", artist: "The White Stripes", album: "Elephant", platform: "Spotify", genre: "Garage Rock", release_year: 2003 },
  { title: "Do I Wanna Know?", artist: "Arctic Monkeys", album: "AM", platform: "Spotify", genre: "Indie Rock", release_year: 2013 },
  { title: "R U Mine?", artist: "Arctic Monkeys", album: "AM", platform: "Spotify", genre: "Indie Rock", release_year: 2013 },
  { title: "Fluorescent Adolescent", artist: "Arctic Monkeys", album: "Favourite Worst Nightmare", platform: "Spotify", genre: "Indie Rock", release_year: 2007 },
  { title: "The Man Who Sold the World", artist: "David Bowie", album: "Hunky Dory", platform: "Spotify", genre: "Classic Rock", release_year: 1971 },
  { title: "Space Oddity", artist: "David Bowie", album: "Space Oddity", platform: "Spotify", genre: "Classic Rock", release_year: 1969 },
  { title: "Sweet Dreams (Are Made of This)", artist: "Eurythmics", album: "Sweet Dreams", platform: "Spotify", genre: "New Wave", release_year: 1983 },
  { title: "House of the Rising Sun", artist: "The Animals", album: "The Animals", platform: "Spotify", genre: "Folk Rock", release_year: 1964 },
];

// Insert all 70 remaining tracks (INSERT OR IGNORE will skip duplicates)
const insertStmt = db.prepare("INSERT OR IGNORE INTO starter_catalogue (title, artist, album, artwork_url, platform, platform_track_id, url, genre, release_year) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");

let inserted = 0;
const artworkTemplate = `https://via.placeholder.com/300x300/1a1a24/ffffff?text=`;

for (const track of allTracks) {
  const artworkUrl = artworkTemplate + encodeURIComponent(track.title + " " + track.artist);
  try {
    insertStmt.run(track.title, track.artist, track.album, artworkUrl, track.platform, "", "", track.genre, track.release_year);
    inserted++;
  } catch (e) {
    console.log(`Skipped: ${track.title} - ${track.artist} (already exists)`);
  }
}

const newCount = db.prepare("SELECT COUNT(*) as c FROM starter_catalogue").get();
console.log(`\nTotal tracks in database: ${newCount.c}/100`);
console.log(`Successfully inserted: ${inserted} tracks`);
console.log(`Already existed: ${newCount.c - 30 - inserted} tracks`);

db.close();
console.log("Import complete!");