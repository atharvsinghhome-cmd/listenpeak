// Drizzle ORM Schema for ListenPeak
import {
  pgTable,
  serial,
  text,
  varchar,
  integer,
  boolean,
  timestamp,
  jsonb,
  uniqueIndex,
  index,
  foreignKey,
  pgEnum,
  uuid,
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Enums
export const providerEnum = pgEnum('provider', [
  'spotify',
  'apple_music',
  'youtube_music',
  'soundcloud',
  'deezer',
  'tidal',
  'lastfm',
  'listenbrainz',
  'manual',
]);

export const nowPlayingSourceEnum = pgEnum('now_playing_source', [
  'manual_override',
  'automatic',
  'last_known',
  'unavailable',
]);

export const diaryVisibilityEnum = pgEnum('diary_visibility', ['public', 'private']);
export const diaryStatusEnum = pgEnum('diary_status', ['draft', 'published']);
export const syncStatusEnum = pgEnum('sync_status', ['pending', 'running', 'completed', 'failed']);
export const collectionVisibilityEnum = pgEnum('collection_visibility', ['public', 'private']);

// Users table (owner only)
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  username: varchar('username', { length: 100 }).notNull().unique(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  displayName: varchar('display_name', { length: 200 }),
  bio: text('bio'),
  avatarUrl: varchar('avatar_url', { length: 500 }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  lastLoginAt: timestamp('last_login_at', { withTimezone: true }),
}, (table) => ({
  emailIdx: uniqueIndex('users_email_idx').on(table.email),
  usernameIdx: uniqueIndex('users_username_idx').on(table.username),
}));

// Connected music provider accounts
export const connectedAccounts = pgTable('connected_accounts', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  provider: providerEnum('provider').notNull(),
  providerAccountId: varchar('provider_account_id', { length: 255 }).notNull(),
  accessToken: text('access_token').notNull(),
  refreshToken: text('refresh_token'),
  expiresAt: timestamp('expires_at', { withTimezone: true }),
  tokenType: varchar('token_type', { length: 50 }),
  scope: varchar('scope', { length: 500 }),
  isActive: boolean('is_active').default(true).notNull(),
  lastSyncedAt: timestamp('last_synced_at', { withTimezone: true }),
  syncError: text('sync_error'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
}, (table) => ({
  userProviderIdx: uniqueIndex('connected_accounts_user_provider_idx').on(table.userId, table.provider),
  providerAccountIdx: uniqueIndex('connected_accounts_provider_account_idx').on(table.provider, table.providerAccountId),
}));

// Artists (normalized)
export const artists = pgTable('artists', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 300 }).notNull(),
  normalizedName: varchar('normalized_name', { length: 300 }).notNull(),
  artworkUrl: varchar('artwork_url', { length: 500 }),
  genres: text('genres').array(),
  externalIds: jsonb('external_ids'), // { spotify: '...', musicbrainz: '...' }
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
}, (table) => ({
  nameIdx: index('artists_name_idx').on(table.name),
  normalizedNameIdx: uniqueIndex('artists_normalized_name_idx').on(table.normalizedName),
}));

// Albums (normalized)
export const albums = pgTable('albums', {
  id: serial('id').primaryKey(),
  artistId: integer('artist_id').notNull().references(() => artists.id, { onDelete: 'cascade' }),
  title: varchar('title', { length: 300 }).notNull(),
  normalizedTitle: varchar('normalized_title', { length: 300 }).notNull(),
  releaseYear: integer('release_year'),
  artworkUrl: varchar('artwork_url', { length: 500 }),
  externalIds: jsonb('external_ids'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
}, (table) => ({
  artistIdx: index('albums_artist_idx').on(table.artistId),
  titleIdx: index('albums_title_idx').on(table.title),
}));

// Tracks (normalized)
export const tracks = pgTable('tracks', {
  id: serial('id').primaryKey(),
  artistId: integer('artist_id').notNull().references(() => artists.id, { onDelete: 'cascade' }),
  albumId: integer('album_id').references(() => albums.id, { onDelete: 'set null' }),
  title: varchar('title', { length: 300 }).notNull(),
  normalizedTitle: varchar('normalized_title', { length: 300 }).notNull(),
  durationMs: integer('duration_ms'),
  artworkUrl: varchar('artwork_url', { length: 500 }),
  genres: text('genres').array(),
  releaseYear: integer('release_year'),
  externalIds: jsonb('external_ids'), // { spotify: '...', isrc: '...', musicbrainz: '...' }
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
}, (table) => ({
  artistIdx: index('tracks_artist_idx').on(table.artistId),
  albumIdx: index('tracks_album_idx').on(table.albumId),
  titleIdx: index('tracks_title_idx').on(table.title),
  artistTitleIdx: uniqueIndex('tracks_artist_title_idx').on(table.artistId, table.normalizedTitle),
}));

// Listening events (unified history from all providers)
export const listeningEvents = pgTable('listening_events', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  trackId: integer('track_id').notNull().references(() => tracks.id, { onDelete: 'cascade' }),
  provider: providerEnum('provider').notNull(),
  providerEventId: varchar('provider_event_id', { length: 255 }), // unique ID from provider
  playedAt: timestamp('played_at', { withTimezone: true }).notNull(),
  durationMs: integer('duration_ms'), // actual listened duration if available
  source: varchar('source', { length: 50 }).default('integration').notNull(), // 'integration', 'manual', 'import'
  metadata: jsonb('metadata'), // provider-specific metadata
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
}, (table) => ({
  userPlayedAtIdx: index('listening_events_user_played_at_idx').on(table.userId, table.playedAt.desc()),
  trackIdx: index('listening_events_track_idx').on(table.trackId),
  providerEventIdx: uniqueIndex('listening_events_provider_event_idx').on(table.provider, table.providerEventId),
  userTrackPlayedAtIdx: index('listening_events_user_track_played_at_idx').on(table.userId, table.trackId, table.playedAt),
}));

// Now Playing state
export const nowPlaying = pgTable('now_playing', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }).unique(),
  trackId: integer('track_id').references(() => tracks.id, { onDelete: 'set null' }),
  source: nowPlayingSourceEnum('source').default('unavailable').notNull(),
  provider: providerEnum('provider'),
  providerEventId: varchar('provider_event_id', { length: 255 }),
  progressMs: integer('progress_ms'),
  progressPercent: integer('progress_percent'),
  durationMs: integer('duration_ms'),
  isPlaying: boolean('is_playing').default(false),
  lastUpdatedAt: timestamp('last_updated_at', { withTimezone: true }).defaultNow().notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }), // for manual overrides
  metadata: jsonb('metadata'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// Manual overrides for Now Playing
export const manualOverrides = pgTable('manual_overrides', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  trackId: integer('track_id').references(() => tracks.id, { onDelete: 'set null' }),
  // Manual fields (override automatic)
  title: varchar('title', { length: 300 }).notNull(),
  artist: varchar('artist', { length: 300 }).notNull(),
  album: varchar('album', { length: 300 }),
  artworkUrl: varchar('artwork_url', { length: 500 }),
  externalUrl: varchar('external_url', { length: 500 }),
  statusMessage: varchar('status_message', { length: 500 }),
  expiresAt: timestamp('expires_at', { withTimezone: true }), // when override expires
  isActive: boolean('is_active').default(true).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

// Music Diary Entries
export const diaryEntries = pgTable('diary_entries', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  slug: varchar('slug', { length: 200 }).notNull().unique(),
  title: varchar('title', { length: 300 }),
  body: text('body').notNull(), // Markdown content
  bodyHtml: text('body_html'), // Rendered HTML
  imageUrl: varchar('image_url', { length: 500 }),
  imageAlt: varchar('image_alt', { length: 300 }),
  trackId: integer('track_id').references(() => tracks.id, { onDelete: 'set null' }),
  artistId: integer('artist_id').references(() => artists.id, { onDelete: 'set null' }),
  albumId: integer('album_id').references(() => albums.id, { onDelete: 'set null' }),
  mood: varchar('mood', { length: 100 }),
  tags: text('tags').array(),
  status: diaryStatusEnum('status').default('draft').notNull(),
  visibility: diaryVisibilityEnum('visibility').default('public').notNull(),
  publishedAt: timestamp('published_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
}, (table) => ({
  userCreatedIdx: index('diary_entries_user_created_idx').on(table.userId, table.createdAt.desc()),
  userStatusIdx: index('diary_entries_user_status_idx').on(table.userId, table.status),
  slugIdx: uniqueIndex('diary_entries_slug_idx').on(table.slug),
  publishedIdx: index('diary_entries_published_idx').on(table.publishedAt.desc()),
}));

// Collections
export const collections = pgTable('collections', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  title: varchar('title', { length: 200 }).notNull(),
  slug: varchar('slug', { length: 200 }).notNull().unique(),
  description: text('description'),
  artworkUrl: varchar('artwork_url', { length: 500 }),
  visibility: collectionVisibilityEnum('visibility').default('public').notNull(),
  isFeatured: boolean('is_featured').default(false).notNull(),
  sortOrder: integer('sort_order').default(0).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
}, (table) => ({
  userIdx: index('collections_user_idx').on(table.userId),
  slugIdx: uniqueIndex('collections_slug_idx').on(table.slug),
  featuredIdx: index('collections_featured_idx').on(table.isFeatured),
}));

// Collection Tracks (many-to-many with ordering)
export const collectionTracks = pgTable('collection_tracks', {
  id: serial('id').primaryKey(),
  collectionId: integer('collection_id').notNull().references(() => collections.id, { onDelete: 'cascade' }),
  trackId: integer('track_id').notNull().references(() => tracks.id, { onDelete: 'cascade' }),
  position: integer('position').notNull(),
  personalNotes: text('personal_notes'),
  addedAt: timestamp('added_at', { withTimezone: true }).defaultNow().notNull(),
}, (table) => ({
  collectionPositionIdx: uniqueIndex('collection_tracks_collection_position_idx').on(table.collectionId, table.position),
  collectionTrackIdx: uniqueIndex('collection_tracks_collection_track_idx').on(table.collectionId, table.trackId),
}));

// Favourites
export const favourites = pgTable('favourites', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  trackId: integer('track_id').notNull().references(() => tracks.id, { onDelete: 'cascade' }),
  rating: integer('rating'), // 1-5
  notes: text('notes'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
}, (table) => ({
  userTrackIdx: uniqueIndex('favourites_user_track_idx').on(table.userId, table.trackId),
  userIdx: index('favourites_user_idx').on(table.userId),
}));

// Sync Jobs (for provider synchronization tracking)
export const syncJobs = pgTable('sync_jobs', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  provider: providerEnum('provider').notNull(),
  connectedAccountId: integer('connected_account_id').notNull().references(() => connectedAccounts.id, { onDelete: 'cascade' }),
  status: syncStatusEnum('status').default('pending').notNull(),
  type: varchar('type', { length: 50 }).notNull(), // 'full', 'incremental', 'now_playing'
  startedAt: timestamp('started_at', { withTimezone: true }),
  completedAt: timestamp('completed_at', { withTimezone: true }),
  eventsProcessed: integer('events_processed').default(0),
  eventsAdded: integer('events_added').default(0),
  eventsSkipped: integer('events_skipped').default(0),
  error: text('error'),
  metadata: jsonb('metadata'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
}, (table) => ({
  userProviderIdx: index('sync_jobs_user_provider_idx').on(table.userId, table.provider),
  statusIdx: index('sync_jobs_status_idx').on(table.status),
}));

// Site Settings (singleton)
export const siteSettings = pgTable('site_settings', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }).unique(),
  // Profile
  siteTitle: varchar('site_title', { length: 200 }).default('ListenPeak'),
  siteSubtitle: varchar('site_subtitle', { length: 300 }),
  profileBio: text('profile_bio'),
  profileAvatarUrl: varchar('profile_avatar_url', { length: 500 }),
  // Appearance
  backgroundImageUrl: varchar('background_image_url', { length: 500 }),
  backgroundOverlayOpacity: integer('background_overlay_opacity').default(25), // 0-100
  accentColor: varchar('accent_color', { length: 7 }).default('#00d4aa'),
  // Navigation
  navItems: jsonb('nav_items'), // Custom navigation
  // Publishing
  isPublic: boolean('is_public').default(true).notNull(),
  showListeningActivity: boolean('show_listening_activity').default(true).notNull(),
  showStatistics: boolean('show_statistics').default(true).notNull(),
  showDiary: boolean('show_diary').default(true).notNull(),
  showCollections: boolean('show_collections').default(true).notNull(),
  // Now Playing
  nowPlayingMode: varchar('now_playing_mode', { length: 50 }).default('auto'), // 'auto', 'manual', 'hidden'
  manualOverrideExpiryMinutes: integer('manual_override_expiry_minutes').default(60),
  // Provider Settings
  providerVisibility: jsonb('provider_visibility'), // { spotify: true, ... }
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

// Relations
export const usersRelations = relations(users, ({ many, one }) => ({
  connectedAccounts: many(connectedAccounts),
  listeningEvents: many(listeningEvents),
  nowPlaying: one(nowPlaying),
  manualOverrides: many(manualOverrides),
  diaryEntries: many(diaryEntries),
  collections: many(collections),
  favourites: many(favourites),
  syncJobs: many(syncJobs),
  siteSettings: one(siteSettings),
}));

export const connectedAccountsRelations = relations(connectedAccounts, ({ one, many }) => ({
  user: one(users, { fields: [connectedAccounts.userId], references: [users.id] }),
  syncJobs: many(syncJobs),
}));

export const artistsRelations = relations(artists, ({ many }) => ({
  albums: many(albums),
  tracks: many(tracks),
}));

export const albumsRelations = relations(albums, ({ one, many }) => ({
  artist: one(artists, { fields: [albums.artistId], references: [artists.id] }),
  tracks: many(tracks),
  diaryEntries: many(diaryEntries),
}));

export const tracksRelations = relations(tracks, ({ one, many }) => ({
  artist: one(artists, { fields: [tracks.artistId], references: [artists.id] }),
  album: one(albums, { fields: [tracks.albumId], references: [albums.id] }),
  listeningEvents: many(listeningEvents),
  nowPlaying: one(nowPlaying),
  manualOverrides: many(manualOverrides),
  diaryEntries: many(diaryEntries),
  collectionTracks: many(collectionTracks),
  favourites: many(favourites),
}));

export const listeningEventsRelations = relations(listeningEvents, ({ one }) => ({
  user: one(users, { fields: [listeningEvents.userId], references: [users.id] }),
  track: one(tracks, { fields: [listeningEvents.trackId], references: [tracks.id] }),
}));

export const nowPlayingRelations = relations(nowPlaying, ({ one }) => ({
  user: one(users, { fields: [nowPlaying.userId], references: [users.id] }),
  track: one(tracks, { fields: [nowPlaying.trackId], references: [tracks.id] }),
}));

export const manualOverridesRelations = relations(manualOverrides, ({ one }) => ({
  user: one(users, { fields: [manualOverrides.userId], references: [users.id] }),
  track: one(tracks, { fields: [manualOverrides.trackId], references: [tracks.id] }),
}));

export const diaryEntriesRelations = relations(diaryEntries, ({ one }) => ({
  user: one(users, { fields: [diaryEntries.userId], references: [users.id] }),
  track: one(tracks, { fields: [diaryEntries.trackId], references: [tracks.id] }),
  artist: one(artists, { fields: [diaryEntries.artistId], references: [artists.id] }),
  album: one(albums, { fields: [diaryEntries.albumId], references: [albums.id] }),
}));

export const collectionsRelations = relations(collections, ({ one, many }) => ({
  user: one(users, { fields: [collections.userId], references: [users.id] }),
  collectionTracks: many(collectionTracks),
}));

export const collectionTracksRelations = relations(collectionTracks, ({ one }) => ({
  collection: one(collections, { fields: [collectionTracks.collectionId], references: [collections.id] }),
  track: one(tracks, { fields: [collectionTracks.trackId], references: [tracks.id] }),
}));

export const favouritesRelations = relations(favourites, ({ one }) => ({
  user: one(users, { fields: [favourites.userId], references: [users.id] }),
  track: one(tracks, { fields: [favourites.trackId], references: [tracks.id] }),
}));

export const syncJobsRelations = relations(syncJobs, ({ one }) => ({
  user: one(users, { fields: [syncJobs.userId], references: [users.id] }),
  connectedAccount: one(connectedAccounts, { fields: [syncJobs.connectedAccountId], references: [connectedAccounts.id] }),
}));

export const siteSettingsRelations = relations(siteSettings, ({ one }) => ({
  user: one(users, { fields: [siteSettings.userId], references: [users.id] }),
}));

// Type exports
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type ConnectedAccount = typeof connectedAccounts.$inferSelect;
export type NewConnectedAccount = typeof connectedAccounts.$inferInsert;
export type Artist = typeof artists.$inferSelect;
export type NewArtist = typeof artists.$inferInsert;
export type Album = typeof albums.$inferSelect;
export type NewAlbum = typeof albums.$inferInsert;
export type Track = typeof tracks.$inferSelect;
export type NewTrack = typeof tracks.$inferInsert;
export type ListeningEvent = typeof listeningEvents.$inferSelect;
export type NewListeningEvent = typeof listeningEvents.$inferInsert;
export type NowPlaying = typeof nowPlaying.$inferSelect;
export type NewNowPlaying = typeof nowPlaying.$inferInsert;
export type ManualOverride = typeof manualOverrides.$inferSelect;
export type NewManualOverride = typeof manualOverrides.$inferInsert;
export type DiaryEntry = typeof diaryEntries.$inferSelect;
export type NewDiaryEntry = typeof diaryEntries.$inferInsert;
export type Collection = typeof collections.$inferSelect;
export type NewCollection = typeof collections.$inferInsert;
export type CollectionTrack = typeof collectionTracks.$inferSelect;
export type NewCollectionTrack = typeof collectionTracks.$inferInsert;
export type Favourite = typeof favourites.$inferSelect;
export type NewFavourite = typeof favourites.$inferInsert;
export type SyncJob = typeof syncJobs.$inferSelect;
export type NewSyncJob = typeof syncJobs.$inferInsert;
export type SiteSettings = typeof siteSettings.$inferSelect;
export type NewSiteSettings = typeof siteSettings.$inferInsert;