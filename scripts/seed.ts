// Seed script for ListenPeak - THE ROCK ARCHIVE collection
import { db } from './index';
import {
  users,
  artists,
  albums,
  tracks,
  collections,
  collectionTracks,
  siteSettings,
} from './schema';
import { eq, and } from 'drizzle-orm';

// THE ROCK ARCHIVE - Exactly 100 tracks
const rockArchiveTracks = [
  { title: "Bohemian Rhapsody", artist: "Queen", album: "A Night at the Opera", year: 1975, genre: "Classic Rock" },
  { title: "Don't Stop Me Now", artist: "Queen", album: "A Day at the Races", year: 1976, genre: "Classic Rock" },
  { title: "Another One Bites the Dust", artist: "Queen", album: "The Game", year: 1980, genre: "Classic Rock" },
  { title: "Under Pressure", artist: "Queen & David Bowie", album: "Hot Space", year: 1981, genre: "Classic Rock" },
  { title: "Heroes", artist: "David Bowie", album: "Heroes", year: 1977, genre: "Classic Rock" },
  { title: "Life on Mars?", artist: "David Bowie", album: "Hunky Dory", year: 1971, genre: "Classic Rock" },
  { title: "Stairway to Heaven", artist: "Led Zeppelin", album: "Led Zeppelin IV", year: 1971, genre: "Classic Rock" },
  { title: "Kashmir", artist: "Led Zeppelin", album: "Physical Graffiti", year: 1975, genre: "Classic Rock" },
  { title: "Whole Lotta Love", artist: "Led Zeppelin", album: "Led Zeppelin II", year: 1969, genre: "Classic Rock" },
  { title: "Back in Black", artist: "AC/DC", album: "Back in Black", year: 1980, genre: "Classic Rock" },
  { title: "Highway to Hell", artist: "AC/DC", album: "Highway to Hell", year: 1979, genre: "Classic Rock" },
  { title: "Thunderstruck", artist: "AC/DC", album: "The Razors Edge", year: 1990, genre: "Classic Rock" },
  { title: "Hotel California", artist: "Eagles", album: "Hotel California", year: 1976, genre: "Classic Rock" },
  { title: "Comfortably Numb", artist: "Pink Floyd", album: "The Wall", year: 1979, genre: "Classic Rock" },
  { title: "Time", artist: "Pink Floyd", album: "The Dark Side of the Moon", year: 1973, genre: "Classic Rock" },
  { title: "Wish You Were Here", artist: "Pink Floyd", album: "Wish You Were Here", year: 1975, genre: "Classic Rock" },
  { title: "Money", artist: "Pink Floyd", album: "The Dark Side of the Moon", year: 1973, genre: "Classic Rock" },
  { title: "Sweet Child O' Mine", artist: "Guns N' Roses", album: "Appetite for Destruction", year: 1987, genre: "Classic Rock" },
  { title: "November Rain", artist: "Guns N' Roses", album: "Use Your Illusion I", year: 1991, genre: "Classic Rock" },
  { title: "Paradise City", artist: "Guns N' Roses", album: "Appetite for Destruction", year: 1987, genre: "Classic Rock" },
  { title: "Master of Puppets", artist: "Metallica", album: "Master of Puppets", year: 1986, genre: "Metal" },
  { title: "One", artist: "Metallica", album: "...And Justice for All", year: 1988, genre: "Metal" },
  { title: "Enter Sandman", artist: "Metallica", album: "Metallica (The Black Album)", year: 1991, genre: "Metal" },
  { title: "The Unforgiven", artist: "Metallica", album: "Metallica (The Black Album)", year: 1991, genre: "Metal" },
  { title: "Fade to Black", artist: "Metallica", album: "Garage Inc.", year: 1991, genre: "Metal" },
  { title: "Nothing Else Matters", artist: "Metallica", album: "Metallica (The Black Album)", year: 1991, genre: "Metal" },
  { title: "For Whom the Bell Tolls", artist: "Metallica", album: "Ride the Lightning", year: 1984, genre: "Metal" },
  { title: "Ride the Lightning", artist: "Metallica", album: "Ride the Lightning", year: 1984, genre: "Metal" },
  { title: "Creeping Death", artist: "Metallica", album: "Ride the Lightning", year: 1984, genre: "Metal" },
  { title: "Seek & Destroy", artist: "Metallica", album: "Live Shit: Binge & Purge", year: 1993, genre: "Metal" },
  { title: "Holy Wars... The Punishment Due", artist: "Megadeth", album: "Rust in Peace", year: 1990, genre: "Metal" },
  { title: "Symphony of Destruction", artist: "Megadeth", album: "Countdown to Extinction", year: 1992, genre: "Metal" },
  { title: "Tornado of Souls", artist: "Megadeth", album: "So Far, So Good, So What!", year: 1992, genre: "Metal" },
  { title: "Peace Sells", artist: "Megadeth", album: "Peace Sells... Who's Buying?", year: 1986, genre: "Metal" },
  { title: "Raining Blood", artist: "Slayer", album: "Reign in Blood", year: 1986, genre: "Metal" },
  { title: "South of Heaven", artist: "Slayer", album: "South of Heaven", year: 1988, genre: "Metal" },
  { title: "Walk", artist: "Pantera", album: "Cowboys from Hell", year: 1990, genre: "Metal" },
  { title: "Cowboys from Hell", artist: "Pantera", album: "Cowboys from Hell", year: 1990, genre: "Metal" },
  { title: "Cemetery Gates", artist: "Pantera", album: "Far Beyond Driven", year: 1994, genre: "Metal" },
  { title: "The Trooper", artist: "Iron Maiden", album: "Piece of Mind", year: 1983, genre: "Metal" },
  { title: "Smells Like Teen Spirit", artist: "Nirvana", album: "Nevermind", year: 1991, genre: "Grunge" },
  { title: "Come as You Are", artist: "Nirvana", album: "Nevermind", year: 1991, genre: "Grunge" },
  { title: "Heart-Shaped Box", artist: "Nirvana", album: "In Utero", year: 1993, genre: "Grunge" },
  { title: "Lithium", artist: "Nirvana", album: "Nevermind", year: 1991, genre: "Grunge" },
  { title: "Black Hole Sun", artist: "Soundgarden", album: "Superunknown", year: 1994, genre: "Grunge" },
  { title: "Fell on Black Days", artist: "Soundgarden", album: "Badmotorfinger", year: 1992, genre: "Grunge" },
  { title: "Would?", artist: "Alice in Chains", album: "Alice in Chains", year: 1995, genre: "Grunge" },
  { title: "Man in the Box", artist: "Alice in Chains", album: "Facelift", year: 1990, genre: "Grunge" },
  { title: "Nutshell", artist: "Alice in Chains", album: "Jar of Flies", year: 1994, genre: "Grunge" },
  { title: "Everlong", artist: "Foo Fighters", album: "The Colour and the Shape", year: 1997, genre: "Alternative" },
  { title: "The Pretender", artist: "Foo Fighters", album: "Echoes, Silence, Patience & Grace", year: 2007, genre: "Alternative" },
  { title: "Creep", artist: "Radiohead", album: "Pablo Honey", year: 1992, genre: "Alternative" },
  { title: "Paranoid Android", artist: "Radiohead", album: "OK Computer", year: 1997, genre: "Alternative" },
  { title: "Karma Police", artist: "Radiohead", album: "OK Computer", year: 1997, genre: "Alternative" },
  { title: "Chop Suey!", artist: "System of a Down", album: "Toxicity", year: 2001, genre: "Nu Metal" },
  { title: "Toxicity", artist: "System of a Down", album: "Toxicity", year: 2001, genre: "Nu Metal" },
  { title: "Aerials", artist: "System of a Down", album: "Mezmerize/Hypnotize", year: 2005, genre: "Nu Metal" },
  { title: "Numb", artist: "Linkin Park", album: "Minutes to Midnight", year: 2003, genre: "Nu Metal" },
  { title: "In the End", artist: "Linkin Park", album: "Hybrid Theory", year: 2000, genre: "Nu Metal" },
  { title: "Given Up", artist: "Linkin Park", album: "Minutes to Midnight", year: 2007, genre: "Nu Metal" },
  { title: "Roundabout", artist: "Yes", album: "Fragile", year: 1971, genre: "Progressive Rock" },
  { title: "Owner of a Lonely Heart", artist: "Yes", album: "90125", year: 1983, genre: "Progressive Rock" },
  { title: "Tom Sawyer", artist: "Rush", album: "Moving Pictures", year: 1981, genre: "Progressive Rock" },
  { title: "Limelight", artist: "Rush", album: "Permanent Waves", year: 1980, genre: "Progressive Rock" },
  { title: "2112", artist: "Rush", album: "2112", year: 1976, genre: "Progressive Rock" },
  { title: "Schism", artist: "Tool", album: "Lateralus", year: 2001, genre: "Progressive Metal" },
  { title: "Forty Six & 2", artist: "Tool", album: "Aenima", year: 1996, genre: "Progressive Metal" },
  { title: "Lateralus", artist: "Tool", album: "Lateralus", year: 2001, genre: "Progressive Metal" },
  { title: "The Pot", artist: "Tool", album: "10,000 Days", year: 2006, genre: "Progressive Metal" },
  { title: "The Spirit of Radio", artist: "Rush", album: "Permanent Waves", year: 1980, genre: "Progressive Rock" },
  { title: "Money for Nothing", artist: "Dire Straits", album: "Money for Nothing", year: 1985, genre: "Classic Rock" },
  { title: "Sultans of Swing", artist: "Dire Straits", album: "Dire Straits", year: 1979, genre: "Classic Rock" },
  { title: "Brothers in Arms", artist: "Dire Straits", album: "Brothers in Arms", year: 1985, genre: "Classic Rock" },
  { title: "The Chain", artist: "Fleetwood Mac", album: "Rumours", year: 1977, genre: "Classic Rock" },
  { title: "Rhiannon", artist: "Fleetwood Mac", album: "Fleetwood Mac (Self-Titled)", year: 1975, genre: "Classic Rock" },
  { title: "Gimme Shelter", artist: "The Rolling Stones", album: "Let It Bleed", year: 1969, genre: "Classic Rock" },
  { title: "Paint It, Black", artist: "The Rolling Stones", album: "Aftermath", year: 1966, genre: "Classic Rock" },
  { title: "Sympathy for the Devil", artist: "The Rolling Stones", album: "Sticky Fingers", year: 1968, genre: "Classic Rock" },
  { title: "Black Dog", artist: "Led Zeppelin", album: "Led Zeppelin II", year: 1969, genre: "Classic Rock" },
  { title: "Immigrant Song", artist: "Led Zeppelin", album: "Led Zeppelin III", year: 1970, genre: "Classic Rock" },
  { title: "The Final Countdown", artist: "Europe", album: "The Final Countdown", year: 1986, genre: "Symphonic Rock" },
  { title: "Fear of the Dark", artist: "Iron Maiden", album: "Fear of the Dark", year: 1992, genre: "Metal" },
  { title: "Hallowed Be Thy Name", artist: "Iron Maiden", album: "The Number of the Beast", year: 1982, genre: "Metal" },
  { title: "Run to the Hills", artist: "Iron Maiden", album: "The Number of the Beast", year: 1982, genre: "Metal" },
  { title: "The Phantom of the Opera", artist: "Iron Maiden", album: "A Real Live Dead One", year: 1993, genre: "Metal" },
  { title: "Bring Me to Life", artist: "Evanescence", album: "Fallen", year: 2003, genre: "Gothic Metal" },
  { title: "My Immortal", artist: "Evanescence", album: "The Open Door", year: 2006, genre: "Gothic Metal" },
  { title: "Duality", artist: "Slipknot", album: "Vol. 3: (The Subliminal Verses)", year: 2004, genre: "Modern Metal" },
  { title: "Psychosocial", artist: "Slipknot", album: "All Hope Is Gone", year: 2008, genre: "Modern Metal" },
  { title: "Snuff", artist: "Slipknot", album: ".5: The Gray Album", year: 2008, genre: "Modern Metal" },
  { title: "Enjoy the Silence", artist: "Depeche Mode", album: "Violator", year: 1990, genre: "Synth-pop" },
  { title: "Personal Jesus", artist: "Depeche Mode", album: "Violator", year: 1990, genre: "Synth-pop" },
  { title: "Seven Nation Army", artist: "The White Stripes", album: "Elephant", year: 2003, genre: "Garage Rock" },
  { title: "Do I Wanna Know?", artist: "Arctic Monkeys", album: "AM", year: 2013, genre: "Indie Rock" },
  { title: "R U Mine?", artist: "Arctic Monkeys", album: "AM", year: 2013, genre: "Indie Rock" },
  { title: "Fluorescent Adolescent", artist: "Arctic Monkeys", album: "Favourite Worst Nightmare", year: 2007, genre: "Indie Rock" },
  { title: "The Man Who Sold the World", artist: "David Bowie", album: "Hunky Dory", year: 1971, genre: "Classic Rock" },
  { title: "Space Oddity", artist: "David Bowie", album: "Space Oddity", year: 1969, genre: "Classic Rock" },
  { title: "Sweet Dreams (Are Made of This)", artist: "Eurythmics", album: "Sweet Dreams", year: 1983, genre: "New Wave" },
  { title: "House of the Rising Sun", artist: "The Animals", album: "The Animals", year: 1964, genre: "Folk Rock" },
];

// Helper to normalize names for matching
function normalizeName(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]/g, '');
}

async function seed() {
  console.log('🌱 Starting ListenPeak database seed...');
  
  // Check if already seeded
  const existingUser = await db.query.users.findFirst();
  if (existingUser) {
    console.log('✅ Database already seeded, skipping...');
    return;
  }

  // Create owner user
  const [user] = await db.insert(users).values({
    email: 'owner@listenpeak.local',
    username: 'owner',
    passwordHash: '$2b$10$placeholder_hash_replace_with_real_bcrypt',
    displayName: 'ListenPeak Owner',
    bio: 'Music enthusiast. Curator of THE ROCK ARCHIVE.',
  }).returning({ id: users.id });
  
  console.log(`✅ Created owner user (ID: ${user.id})`);

  // Create site settings
  await db.insert(siteSettings).values({
    userId: user.id,
    siteTitle: 'ListenPeak',
    siteSubtitle: 'Your personal music identity',
    profileBio: 'Music enthusiast. Curator of THE ROCK ARCHIVE. 100 tracks. Decades of noise.',
    backgroundOverlayOpacity: 25,
    accentColor: '#00d4aa',
    isPublic: true,
    showListeningActivity: true,
    showStatistics: true,
    showDiary: true,
    showCollections: true,
    nowPlayingMode: 'auto',
    manualOverrideExpiryMinutes: 60,
  });
  console.log('✅ Created site settings');

  // Build artist, album, track maps to avoid duplicates
  const artistMap = new Map<string, number>();
  const albumMap = new Map<string, number>();
  const trackMap = new Map<string, number>();

  // First pass: Create all unique artists
  const uniqueArtists = new Map<string, { name: string; genres: string[] }>();
  
  for (const track of rockArchiveTracks) {
    // Handle multiple artists (e.g., "Queen & David Bowie")
    const artistNames = track.artist.split(' & ').map(a => a.trim());
    
    for (const artistName of artistNames) {
      const normName = normalizeName(artistName);
      if (!uniqueArtists.has(normName)) {
        uniqueArtists.set(normName, { name: artistName, genres: [track.genre] });
      } else {
        const existing = uniqueArtists.get(normName)!;
        if (!existing.genres.includes(track.genre)) {
          existing.genres.push(track.genre);
        }
      }
    }
  }

  // Insert artists
  for (const [normName, data] of uniqueArtists) {
    const [artist] = await db.insert(artists).values({
      name: data.name,
      normalizedName: normName,
      genres: data.genres,
    }).returning({ id: artists.id });
    artistMap.set(normName, artist.id);
  }
  console.log(`✅ Created ${artistMap.size} unique artists`);

  // Second pass: Create albums
  const uniqueAlbums = new Map<string, { title: string; artistNormName: string; year: number }>();
  
  for (const track of rockArchiveTracks) {
    const artistNames = track.artist.split(' & ').map(a => a.trim());
    const primaryArtist = artistNames[0];
    const normArtist = normalizeName(primaryArtist);
    const normAlbum = normalizeName(track.album);
    const key = `${normArtist}|${normAlbum}`;
    
    if (!uniqueAlbums.has(key)) {
      uniqueAlbums.set(key, { 
        title: track.album, 
        artistNormName: normArtist, 
        year: track.year 
      });
    }
  }

  for (const [key, data] of uniqueAlbums) {
    const artistId = artistMap.get(data.artistNormName);
    if (!artistId) continue;
    
    const [album] = await db.insert(albums).values({
      artistId,
      title: data.title,
      normalizedTitle: normalizeName(data.title),
      releaseYear: data.year,
    }).returning({ id: albums.id });
    albumMap.set(key, album.id);
  }
  console.log(`✅ Created ${albumMap.size} unique albums`);

  // Third pass: Create tracks
  for (const track of rockArchiveTracks) {
    const artistNames = track.artist.split(' & ').map(a => a.trim());
    const primaryArtist = artistNames[0];
    const normArtist = normalizeName(primaryArtist);
    const normAlbum = normalizeName(track.album);
    const albumKey = `${normArtist}|${normAlbum}`;
    const albumId = albumMap.get(albumKey);
    const artistId = artistMap.get(normArtist);
    
    if (!artistId) continue;

    const [newTrack] = await db.insert(tracks).values({
      artistId,
      albumId: albumId || null,
      title: track.title,
      normalizedTitle: normalizeName(track.title),
      releaseYear: track.year,
      genres: [track.genre],
      externalIds: {},
    }).returning({ id: tracks.id });
    
    trackMap.set(`${normArtist}|${normalizeName(track.title)}`, newTrack.id);
  }
  console.log(`✅ Created ${trackMap.size} tracks`);

  // Create THE ROCK ARCHIVE collection
  const [collection] = await db.insert(collections).values({
    userId: user.id,
    title: 'THE ROCK ARCHIVE',
    slug: 'the-rock-archive',
    description: '100 tracks. Decades of noise. A curated collection spanning classic rock, metal, grunge, alternative, progressive, and more.',
    visibility: 'public',
    isFeatured: true,
    sortOrder: 0,
  }).returning({ id: collections.id });
  
  console.log(`✅ Created collection: THE ROCK ARCHIVE (ID: ${collection.id})`);

  // Add tracks to collection in order
  for (let i = 0; i < rockArchiveTracks.length; i++) {
    const track = rockArchiveTracks[i];
    const artistNames = track.artist.split(' & ').map(a => a.trim());
    const primaryArtist = artistNames[0];
    const trackId = trackMap.get(`${normalizeName(primaryArtist)}|${normalizeName(track.title)}`);
    
    if (trackId) {
      await db.insert(collectionTracks).values({
        collectionId: collection.id,
        trackId,
        position: i + 1,
      });
    }
  }
  console.log(`✅ Added ${rockArchiveTracks.length} tracks to THE ROCK ARCHIVE collection`);

  // Verify count
  const countResult = await db.select({ count: collectionTracks.collectionId })
    .from(collectionTracks)
    .where(eq(collectionTracks.collectionId, collection.id));
  
  console.log(`✅ Verified: ${countResult.length} tracks in collection`);
  
  if (countResult.length !== 100) {
    throw new Error(`Expected 100 tracks, got ${countResult.length}`);
  }

  console.log('🎉 Seed complete! THE ROCK ARCHIVE (100 tracks) is ready.');
  console.log('');
  console.log('Next steps:');
  console.log('1. Set up Supabase project and get DATABASE_URL');
  console.log('2. Run: npm run db:push (to create tables)');
  console.log('3. Run: npm run db:seed (to seed data)');
  console.log('3. Run: npm run dev (to start development server)');
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('❌ Seed failed:', err);
    process.exit(1);
  });