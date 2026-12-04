'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  User,
  Shield,
  Palette,
  Globe,
  Lock,
  Bell,
  Database,
  Cloud,
  Music,
  Headphones,
  BookOpen,
  FolderKanban,
  BarChart3,
  Settings2,
  Save,
  RefreshCw,
  Eye,
  EyeOff,
  Copy,
  Check,
  X,
  Trash2,
  Plus,
  Edit,
  Image,
  Upload,
  Download,
  Key,
  Wifi,
  WifiOff,
  Moon,
  Sun,
  Monitor,
  Smartphone,
  Tablet,
  Printer,
  Mail,
  Link2,
  Hash,
  Star,
  Heart,
  Zap,
  Volume2,
  VolumeX,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Mic,
  Guitar,
  Drum,
  Piano,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface SettingsTabs {
  profile: 'Profile';
  appearance: 'Appearance';
  navigation: 'Navigation';
  publishing: 'Publishing';
  providers: 'Providers';
  nowPlaying: 'Now Playing';
  privacy: 'Privacy';
  advanced: 'Advanced';
}

const tabs: SettingsTabs = {
  profile: 'Profile',
  appearance: 'Appearance',
  navigation: 'Navigation',
  publishing: 'Publishing',
  providers: 'Providers',
  nowPlaying: 'Now Playing',
  privacy: 'Privacy',
  advanced: 'Advanced',
};

export function AdminSettingsClient() {
  const [activeTab, setActiveTab] = useState<keyof SettingsTabs>('profile');
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // Form state
  const [profile, setProfile] = useState({
    displayName: 'ListenPeak Owner',
    username: 'owner',
    email: 'owner@listenpeak.local',
    bio: 'Music enthusiast. Curator of THE ROCK ARCHIVE. 100 tracks. Decades of noise.',
    avatarUrl: '',
    website: 'https://listenpeak.com',
    location: 'Earth',
  });

  const [appearance, setAppearance] = useState({
    siteTitle: 'ListenPeak',
    siteSubtitle: 'Your personal music identity',
    accentColor: '#00d4aa',
    backgroundImageUrl: '',
    backgroundOverlayOpacity: 25,
    darkMode: true,
    compactMode: false,
    showAnimations: true,
    customCSS: '',
  });

  const [navigation, setNavigation] = useState({
    showHome: true,
    showNowPlaying: true,
    showHistory: true,
    showStatistics: true,
    showDiary: true,
    showCollections: true,
    showAbout: true,
    customNavItems: [],
  });

  const [publishing, setPublishing] = useState({
    isPublic: true,
    showListeningActivity: true,
    showStatistics: true,
    showDiary: true,
    showCollections: true,
    defaultDiaryVisibility: 'public',
    defaultCollectionVisibility: 'public',
    allowSearchIndexing: true,
    generateSitemap: true,
    rssFeed: true,
  });

  const [nowPlaying, setNowPlaying] = useState({
    mode: 'auto',
    manualOverrideExpiryMinutes: 60,
    showProgress: true,
    showProvider: true,
    showArtwork: true,
    fallbackToLastKnown: true,
    updateInterval: 10,
  });

  const [privacy, setPrivacy] = useState({
    trackIpAddresses: false,
    storeUserAgents: false,
    analyticsEnabled: false,
    cookieConsent: false,
    dataRetentionDays: 365,
    allowDataExport: true,
    allowDataDeletion: true,
  });

  const [advanced, setAdvanced] = useState({
    debugMode: false,
    apiRateLimit: 100,
    cacheTimeout: 300,
    webhookUrls: '',
    customDomain: '',
    forceHttps: true,
    cspEnabled: true,
  });

  const handleSave = async () => {
    setIsSaving(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleReset = (section: keyof SettingsTabs) => {
    // Reset to defaults
    switch (section) {
      case 'profile':
        setProfile({
          displayName: 'ListenPeak Owner',
          username: 'owner',
          email: 'owner@listenpeak.local',
          bio: 'Music enthusiast. Curator of THE ROCK ARCHIVE. 100 tracks. Decades of noise.',
          avatarUrl: '',
          website: 'https://listenpeak.com',
          location: 'Earth',
        });
        break;
      case 'appearance':
        setAppearance({
          siteTitle: 'ListenPeak',
          siteSubtitle: 'Your personal music identity',
          accentColor: '#00d4aa',
          backgroundImageUrl: '',
          backgroundOverlayOpacity: 25,
          darkMode: true,
          compactMode: false,
          showAnimations: true,
          customCSS: '',
        });
        break;
      // ... other sections
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'profile':
        return (
          <div className="space-y-6 max-w-2xl">
            <SettingsSection title="Profile Information" description="Your public profile details">
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-accent to-artist flex items-center justify-center overflow-hidden">
                      {profile.avatarUrl ? (
                        <img src={profile.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                      ) : (
                        <User className="w-10 h-10 text-black" />
                      )}
                    </div>
                    <label className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-accent text-black flex items-center justify-center cursor-pointer hover:bg-accent/90 transition-colors">
                      <Upload className="w-4 h-4" />
                      <input type="file" accept="image/*" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                    </label>
                  </div>
                  <div className="flex-1 space-y-2">
                    <p className="text-body-sm text-muted">Click to upload a new avatar (max 2MB)</p>
                    <button className="btn btn-ghost btn-sm" onClick={() => setProfile({ ...profile, avatarUrl: '' })}>
                      <Trash2 className="w-4 h-4" />
                      Remove Avatar
                    </button>
                  </div>
                </div>

                <FormField label="Display Name" required>
                  <input
                    type="text"
                    value={profile.displayName}
                    onChange={(e) => setProfile({ ...profile, displayName: e.target.value })}
                    className="input"
                    placeholder="Your display name"
                  />
                </FormField>

                <FormField label="Username" required>
                  <div className="flex items-center gap-2">
                    <span className="text-muted">@</span>
                    <input
                      type="text"
                      value={profile.username}
                      onChange={(e) => setProfile({ ...profile, username: e.target.value })}
                      className="input flex-1"
                      placeholder="username"
                    />
                  </div>
                  <p className="text-caption text-muted">This will be your profile URL: listenpeak.com/@username</p>
                </FormField>

                <FormField label="Email" required>
                  <input
                    type="email"
                    value={profile.email}
                    onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                    className="input"
                    placeholder="your@email.com"
                  />
                </FormField>

                <FormField label="Bio">
                  <textarea
                    value={profile.bio}
                    onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                    className="input min-h-[100px] resize-y"
                    placeholder="Tell visitors about yourself and your music taste..."
                    rows={4}
                  />
                </FormField>

                <FormField label="Website">
                  <input
                    type="url"
                    value={profile.website}
                    onChange={(e) => setProfile({ ...profile, website: e.target.value })}
                    className="input"
                    placeholder="https://yourwebsite.com"
                  />
                </FormField>

                <FormField label="Location">
                  <input
                    type="text"
                    value={profile.location}
                    onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                    className="input"
                    placeholder="Your city, country"
                  />
                </FormField>
              </div>
            </SettingsSection>

            <SettingsSection title="Change Password" description="Update your admin password">
              <div className="space-y-4">
                <FormField label="Current Password">
                  <input type="password" className="input" placeholder="Enter current password" />
                </FormField>
                <FormField label="New Password">
                  <input type="password" className="input" placeholder="Enter new password" />
                </FormField>
                <FormField label="Confirm New Password">
                  <input type="password" className="input" placeholder="Confirm new password" />
                </FormField>
                <p className="text-body-sm text-muted">Password must be at least 8 characters with uppercase, lowercase, number, and symbol.</p>
              </div>
            </SettingsSection>
          </div>
        );

      case 'appearance':
        return (
          <div className="space-y-6 max-w-2xl">
            <SettingsSection title="Site Identity" description="Basic site branding">
              <div className="space-y-4">
                <FormField label="Site Title">
                  <input
                    type="text"
                    value={appearance.siteTitle}
                    onChange={(e) => setAppearance({ ...appearance, siteTitle: e.target.value })}
                    className="input"
                    placeholder="ListenPeak"
                  />
                </FormField>

                <FormField label="Site Subtitle">
                  <input
                    type="text"
                    value={appearance.siteSubtitle}
                    onChange={(e) => setAppearance({ ...appearance, siteSubtitle: e.target.value })}
                    className="input"
                    placeholder="Your personal music identity"
                  />
                </FormField>

                <FormField label="Accent Color">
                  <div className="flex items-center gap-4">
                    <input
                      type="color"
                      value={appearance.accentColor}
                      onChange={(e) => setAppearance({ ...appearance, accentColor: e.target.value })}
                      className="w-12 h-12 rounded-xl border border-border bg-card cursor-pointer"
                    />
                    <input
                      type="text"
                      value={appearance.accentColor}
                      onChange={(e) => setAppearance({ ...appearance, accentColor: e.target.value })}
                      className="input flex-1 font-mono"
                      placeholder="#00d4aa"
                    />
                    <div className="w-8 h-8 rounded-xl" style={{ backgroundColor: appearance.accentColor }} />
                  </div>
                </FormField>
              </div>
            </SettingsSection>

            <SettingsSection title="Background" description="Customize your site background">
              <div className="space-y-4">
                <FormField label="Background Image URL">
                  <input
                    type="url"
                    value={appearance.backgroundImageUrl}
                    onChange={(e) => setAppearance({ ...appearance, backgroundImageUrl: e.target.value })}
                    className="input"
                    placeholder="https://example.com/background.jpg"
                  />
                  <p className="text-caption text-muted">Leave empty for solid background. Recommended: 1920x1080 or higher.</p>
                </FormField>

                <FormField label="Overlay Opacity">
                  <div className="flex items-center gap-4">
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={appearance.backgroundOverlayOpacity}
                      onChange={(e) => setAppearance({ ...appearance, backgroundOverlayOpacity: parseInt(e.target.value) })}
                      className="flex-1 accent-accent"
                    />
                    <span className="text-body-sm font-mono w-12 text-right">{appearance.backgroundOverlayOpacity}%</span>
                  </div>
                  <p className="text-caption text-muted">Higher values make text more readable over busy backgrounds.</p>
                </FormField>

                {appearance.backgroundImageUrl && (
                  <div className="aspect-video rounded-xl overflow-hidden bg-card-hover">
                    <img
                      src={appearance.backgroundImageUrl}
                      alt="Background preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>
            </SettingsSection>

            <SettingsSection title="Display Options" description="Customize the look and feel">
              <div className="space-y-4">
                <ToggleSetting
                  label="Dark Mode"
                  description="Enable dark theme (light mode coming soon)"
                  checked={appearance.darkMode}
                  onChange={(checked) => setAppearance({ ...appearance, darkMode: checked })}
                  disabled
                />
                <ToggleSetting
                  label="Compact Mode"
                  description="Reduce spacing for denser layouts"
                  checked={appearance.compactMode}
                  onChange={(checked) => setAppearance({ ...appearance, compactMode: checked })}
                />
                <ToggleSetting
                  label="Animations"
                  description="Enable smooth transitions and micro-animations"
                  checked={appearance.showAnimations}
                  onChange={(checked) => setAppearance({ ...appearance, showAnimations: checked })}
                />
                <ToggleSetting
                  label="Reduced Motion"
                  description="Respect user's prefers-reduced-motion setting"
                  checked={true}
                  onChange={() => {}}
                  disabled
                />
              </div>
            </SettingsSection>

            <SettingsSection title="Custom CSS" description="Add your own styles (advanced)">
              <div className="space-y-4">
                <textarea
                  value={appearance.customCSS}
                  onChange={(e) => setAppearance({ ...appearance, customCSS: e.target.value })}
                  className="input min-h-[200px] resize-y font-mono text-body-sm"
                  placeholder="/* Custom CSS goes here */\n:root {\n  --custom-color: #ff6b6b;\n}"
                  rows={10}
                  spellCheck={false}
                />
                <p className="text-caption text-muted">This CSS will be injected into the page. Use with caution.</p>
              </div>
            </SettingsSection>
          </div>
        );

      case 'navigation':
        return (
          <div className="space-y-6 max-w-2xl">
            <SettingsSection title="Public Navigation" description="Choose which pages appear in the public navigation">
              <div className="space-y-3">
                {[
                  { key: 'showHome', label: 'Home', icon: Home },
                  { key: 'showNowPlaying', label: 'Now Playing', icon: Headphones },
                  { key: 'showHistory', label: 'History', icon: History },
                  { key: 'showStatistics', label: 'Statistics', icon: BarChart3 },
                  { key: 'showDiary', label: 'Diary', icon: BookOpen },
                  { key: 'showCollections', label: 'Collections', icon: FolderKanban },
                  { key: 'showAbout', label: 'About', icon: User },
                ].map(({ key, label, icon: Icon }) => (
                  <ToggleSetting
                    key={key}
                    label={label}
                    icon={<Icon className="w-4 h-4" />}
                    checked={navigation[key as keyof typeof navigation]}
                    onChange={(checked) => setNavigation({ ...navigation, [key]: checked })}
                  />
                ))}
              </div>
            </SettingsSection>

            <SettingsSection title="Custom Navigation Items" description="Add custom links to your navigation">
              <div className="space-y-4">
                <p className="text-body-sm text-muted">Custom navigation items feature coming soon.</p>
              </div>
            </SettingsSection>
          </div>
        );

      case 'publishing':
        return (
          <div className="space-y-6 max-w-2xl">
            <SettingsSection title="Site Visibility" description="Control what visitors can see">
              <div className="space-y-4">
                <ToggleSetting
                  label="Public Site"
                  description="Allow public access to your site"
                  checked={publishing.isPublic}
                  onChange={(checked) => setPublishing({ ...publishing, isPublic: checked })}
                />
                <ToggleSetting
                  label="Show Listening Activity"
                  description="Display now playing and recent history"
                  checked={publishing.showListeningActivity}
                  onChange={(checked) => setPublishing({ ...publishing, showListeningActivity: checked })}
                  disabled={!publishing.isPublic}
                />
                <ToggleSetting
                  label="Show Statistics"
                  description="Display listening statistics and charts"
                  checked={publishing.showStatistics}
                  onChange={(checked) => setPublishing({ ...publishing, showStatistics: checked })}
                  disabled={!publishing.isPublic}
                />
                <ToggleSetting
                  label="Show Diary"
                  description="Display music diary entries"
                  checked={publishing.showDiary}
                  onChange={(checked) => setPublishing({ ...publishing, showDiary: checked })}
                  disabled={!publishing.isPublic}
                />
                <ToggleSetting
                  label="Show Collections"
                  description="Display music collections"
                  checked={publishing.showCollections}
                  onChange={(checked) => setPublishing({ ...publishing, showCollections: checked })}
                  disabled={!publishing.isPublic}
                />
              </div>
            </SettingsSection>

            <SettingsSection title="Default Visibility" description="Default settings for new content">
              <div className="space-y-4">
                <SelectSetting
                  label="Default Diary Visibility"
                  value={publishing.defaultDiaryVisibility}
                  options={[
                    { value: 'public', label: 'Public' },
                    { value: 'private', label: 'Private' },
                  ]}
                  onChange={(value) => setPublishing({ ...publishing, defaultDiaryVisibility: value })}
                />
                <SelectSetting
                  label="Default Collection Visibility"
                  value={publishing.defaultCollectionVisibility}
                  options={[
                    { value: 'public', label: 'Public' },
                    { value: 'private', label: 'Private' },
                  ]}
                  onChange={(value) => setPublishing({ ...publishing, defaultCollectionVisibility: value })}
                />
              </div>
            </SettingsSection>

            <SettingsSection title="SEO & Discovery" description="Search engine and feed settings">
              <div className="space-y-4">
                <ToggleSetting
                  label="Allow Search Indexing"
                  description="Allow search engines to index your site"
                  checked={publishing.allowSearchIndexing}
                  onChange={(checked) => setPublishing({ ...publishing, allowSearchIndexing: checked })}
                />
                <ToggleSetting
                  label="Generate Sitemap"
                  description="Automatically generate sitemap.xml"
                  checked={publishing.generateSitemap}
                  onChange={(checked) => setPublishing({ ...publishing, generateSitemap: checked })}
                />
                <ToggleSetting
                  label="RSS Feed"
                  description="Generate RSS feed for diary entries"
                  checked={publishing.rssFeed}
                  onChange={(checked) => setPublishing({ ...publishing, rssFeed: checked })}
                />
              </div>
            </SettingsSection>
          </div>
        );

      case 'providers':
        return (
          <div className="space-y-6 max-w-2xl">
            <SettingsSection title="Music Provider Visibility" description="Choose which connected platforms to display publicly">
              <div className="space-y-3">
                {[
                  { id: 'spotify', name: 'Spotify', color: '#1DB954' },
                  { id: 'apple_music', name: 'Apple Music', color: '#FA233B' },
                  { id: 'youtube_music', name: 'YouTube Music', color: '#FF0000' },
                  { id: 'soundcloud', name: 'SoundCloud', color: '#FF5500' },
                  { id: 'deezer', name: 'Deezer', color: '#FF549E' },
                  { id: 'tidal', name: 'TIDAL', color: '#0078E8' },
                  { id: 'lastfm', name: 'Last.fm', color: '#D51007' },
                  { id: 'listenbrainz', name: 'ListenBrainz', color: '#0066CC' },
                ].map(provider => (
                  <ToggleSetting
                    key={provider.id}
                    label={provider.name}
                    checked={true}
                    onChange={() => {}}
                  />
                ))}
              </div>
            </SettingsSection>

            <SettingsSection title="Provider Priority" description="Order of preference for automatic now playing detection">
              <div className="space-y-3">
                <p className="text-body-sm text-muted">Drag to reorder (feature coming soon). Current order: Spotify → Apple Music → Last.fm → YouTube Music → SoundCloud → Deezer → TIDAL → ListenBrainz</p>
              </div>
            </SettingsSection>
          </div>
        );

      case 'nowPlaying':
        return (
          <div className="space-y-6 max-w-2xl">
            <SettingsSection title="Now Playing Mode" description="How now playing is determined">
              <div className="space-y-4">
                <SelectSetting
                  label="Mode"
                  value={nowPlaying.mode}
                  options={[
                    { value: 'auto', label: 'Automatic (from connected platforms)' },
                    { value: 'manual', label: 'Manual only' },
                    { value: 'hidden', label: 'Hidden (disable now playing)' },
                  ]}
                  onChange={(value) => setNowPlaying({ ...nowPlaying, mode: value })}
                />

                <FormField label="Manual Override Expiry (minutes)">
                  <input
                    type="number"
                    min="5"
                    max="10080"
                    value={nowPlaying.manualOverrideExpiryMinutes}
                    onChange={(e) => setNowPlaying({ ...nowPlaying, manualOverrideExpiryMinutes: parseInt(e.target.value) || 60 })}
                    className="input w-32"
                  />
                  <p className="text-caption text-muted">How long manual overrides last before reverting to automatic (5 min - 1 week)</p>
                </FormField>
              </div>
            </SettingsSection>

            <SettingsSection title="Display Options" description="What to show in the now playing widget">
              <div className="space-y-3">
                <ToggleSetting
                  label="Show Progress Bar"
                  description="Display playback progress"
                  checked={nowPlaying.showProgress}
                  onChange={(checked) => setNowPlaying({ ...nowPlaying, showProgress: checked })}
                />
                <ToggleSetting
                  label="Show Provider Badge"
                  description="Display source platform (Spotify, Apple Music, etc.)"
                  checked={nowPlaying.showProvider}
                  onChange={(checked) => setNowPlaying({ ...nowPlaying, showProvider: checked })}
                />
                <ToggleSetting
                  label="Show Album Artwork"
                  description="Display track artwork"
                  checked={nowPlaying.showArtwork}
                  onChange={(checked) => setNowPlaying({ ...nowPlaying, showArtwork: checked })}
                />
                <ToggleSetting
                  label="Fallback to Last Known"
                  description="Show last played track when nothing is currently playing"
                  checked={nowPlaying.fallbackToLastKnown}
                  onChange={(checked) => setNowPlaying({ ...nowPlaying, fallbackToLastKnown: checked })}
                />
              </div>
            </SettingsSection>

            <SettingsSection title="Update Interval" description="How often to check for updates">
              <FormField label="Polling Interval (seconds)">
                <input
                  type="number"
                  min="5"
                  max="300"
                  value={nowPlaying.updateInterval}
                  onChange={(e) => setNowPlaying({ ...nowPlaying, updateInterval: parseInt(e.target.value) || 10 })}
                  className="input w-32"
                />
                <p className="text-caption text-muted">Lower values = more real-time but more API calls (5-300 seconds)</p>
              </FormField>
            </SettingsSection>
          </div>
        );

      case 'privacy':
        return (
          <div className="space-y-6 max-w-2xl">
            <SettingsSection title="Data Collection" description="What data we collect and store">
              <div className="space-y-4">
                <ToggleSetting
                  label="Track IP Addresses"
                  description="Store visitor IP addresses for analytics"
                  checked={privacy.trackIpAddresses}
                  onChange={(checked) => setPrivacy({ ...privacy, trackIpAddresses: checked })}
                />
                <ToggleSetting
                  label="Store User Agents"
                  description="Store browser/device information"
                  checked={privacy.storeUserAgents}
                  onChange={(checked) => setPrivacy({ ...privacy, storeUserAgents: checked })}
                />
                <ToggleSetting
                  label="Enable Analytics"
                  description="Collect anonymous usage statistics"
                  checked={privacy.analyticsEnabled}
                  onChange={(checked) => setPrivacy({ ...privacy, analyticsEnabled: checked })}
                />
                <ToggleSetting
                  label="Cookie Consent Banner"
                  description="Show cookie consent banner to visitors"
                  checked={privacy.cookieConsent}
                  onChange={(checked) => setPrivacy({ ...privacy, cookieConsent: checked })}
                />
              </div>
            </SettingsSection>

            <SettingsSection title="Data Retention" description="How long to keep data">
              <FormField label="Retention Period (days)">
                <input
                  type="number"
                  min="30"
                  max="2555"
                  value={privacy.dataRetentionDays}
                  onChange={(e) => setPrivacy({ ...privacy, dataRetentionDays: parseInt(e.target.value) || 365 })}
                  className="input w-32"
                />
                <p className="text-caption text-muted">Automatically delete old listening events and logs (30 days - 7 years)</p>
              </FormField>
            </SettingsSection>

            <SettingsSection title="User Rights" description="GDPR/CCPA compliance">
              <div className="space-y-4">
                <ToggleSetting
                  label="Allow Data Export"
                  description="Users can download their data"
                  checked={privacy.allowDataExport}
                  onChange={(checked) => setPrivacy({ ...privacy, allowDataExport: checked })}
                />
                <ToggleSetting
                  label="Allow Data Deletion"
                  description="Users can request account/data deletion"
                  checked={privacy.allowDataDeletion}
                  onChange={(checked) => setPrivacy({ ...privacy, allowDataDeletion: checked })}
                />
              </div>
            </SettingsSection>
          </div>
        );

      case 'advanced':
        return (
          <div className="space-y-6 max-w-2xl">
            <SettingsSection title="Developer Options" description="Advanced configuration for developers">
              <div className="space-y-4">
                <ToggleSetting
                  label="Debug Mode"
                  description="Enable verbose logging and debug endpoints"
                  checked={advanced.debugMode}
                  onChange={(checked) => setAdvanced({ ...advanced, debugMode: checked })}
                />
                <ToggleSetting
                  label="Force HTTPS"
                  description="Redirect all HTTP traffic to HTTPS"
                  checked={advanced.forceHttps}
                  onChange={(checked) => setAdvanced({ ...advanced, forceHttps: checked })}
                />
                <ToggleSetting
                  label="Content Security Policy"
                  description="Enable strict CSP headers"
                  checked={advanced.cspEnabled}
                  onChange={(checked) => setAdvanced({ ...advanced, cspEnabled: checked })}
                />
              </div>
            </SettingsSection>

            <SettingsSection title="Performance" description="Caching and rate limiting">
              <div className="space-y-4">
                <FormField label="API Rate Limit (requests/minute)">
                  <input
                    type="number"
                    min="10"
                    max="1000"
                    value={advanced.apiRateLimit}
                    onChange={(e) => setAdvanced({ ...advanced, apiRateLimit: parseInt(e.target.value) || 100 })}
                    className="input w-32"
                  />
                </FormField>

                <FormField label="Cache Timeout (seconds)">
                  <input
                    type="number"
                    min="60"
                    max="3600"
                    value={advanced.cacheTimeout}
                    onChange={(e) => setAdvanced({ ...advanced, cacheTimeout: parseInt(e.target.value) || 300 })}
                    className="input w-32"
                  />
                </FormField>
              </div>
            </SettingsSection>

            <SettingsSection title="Webhooks" description="External integrations">
              <FormField label="Webhook URLs (one per line)">
                <textarea
                  value={advanced.webhookUrls}
                  onChange={(e) => setAdvanced({ ...advanced, webhookUrls: e.target.value })}
                  className="input min-h-[100px] resize-y font-mono text-body-sm"
                  placeholder="https://example.com/webhook\nhttps://another.com/hook"
                  rows={4}
                />
              </FormField>
            </SettingsSection>

            <SettingsSection title="Custom Domain" description="Use your own domain">
              <FormField label="Custom Domain">
                <input
                  type="text"
                  value={advanced.customDomain}
                  onChange={(e) => setAdvanced({ ...advanced, customDomain: e.target.value })}
                  className="input"
                  placeholder="music.yourdomain.com"
                />
                <p className="text-caption text-muted">Configure DNS CNAME to point to your deployment. SSL will be provisioned automatically.</p>
              </FormField>
            </SettingsSection>

            <SettingsSection title="Danger Zone" description="Irreversible actions" variant="danger">
              <div className="space-y-4">
                <button className="btn btn-danger">
                  <Trash2 className="w-4 h-4" />
                  Delete All Listening History
                </button>
                <button className="btn btn-danger">
                  <Trash2 className="w-4 h-4" />
                  Delete All Diary Entries
                </button>
                <button className="btn btn-danger">
                  <Trash2 className="w-4 h-4" />
                  Delete All Collections
                </button>
                <button className="btn btn-danger">
                  <Trash2 className="w-4 h-4" />
                  Reset Entire Site
                </button>
              </div>
            </SettingsSection>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-display-sm font-display font-bold gradient-text">Settings</h1>
          <p className="text-body text-muted mt-1">Configure your ListenPeak experience</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleReset}
            className="btn btn-ghost"
            disabled={isSaving}
          >
            <RefreshCw className="w-4 h-4" />
            Reset Tab
          </button>
          <button
            onClick={handleSave}
            className="btn btn-primary"
            disabled={isSaving}
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Saving...
              </>
            ) : saved ? (
              <>
                <Check className="w-4 h-4" />
                Saved!
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Save Changes
              </>
            )}
          </button>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="glass-card overflow-hidden">
        <nav className="flex overflow-x-auto pb-1" role="tablist" aria-label="Settings sections">
          {Object.entries(tabs).map(([key, label]) => (
            <button
              key={key}
              role="tab"
              aria-selected={activeTab === key}
              onClick={() => setActiveTab(key as keyof SettingsTabs)}
              className={cn(
                'px-4 py-3 text-body-sm font-medium whitespace-nowrap rounded-xl transition-all duration-300 flex-shrink-0',
                activeTab === key
                  ? 'bg-accent text-black shadow-glass'
                  : 'text-muted hover:text-foreground hover:bg-card-hover'
              )}
            >
              {label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {renderTabContent()}
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

// Helper Components
function SettingsSection({
  title,
  description,
  children,
  variant = 'default',
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  variant?: 'default' | 'danger';
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn('glass-card p-6', variant === 'danger' && 'border-red-500/20')}
    >
      <div className="mb-6">
        <h2 className="text-heading-md font-display font-bold gradient-text mb-1">{title}</h2>
        {description && <p className="text-body text-muted">{description}</p>}
      </div>
      {children}
    </motion.div>
  );
}

function FormField({ label, required, children, error }: { label: string; required?: boolean; children: React.ReactNode; error?: string }) {
  return (
    <div className="space-y-2">
      <label className="label flex items-center gap-1">
        {label}
        {required && <span className="text-accent">*</span>}
      </label>
      {children}
      {error && <p className="text-caption text-red-400">{error}</p>}
    </div>
  );
}

function ToggleSetting({
  label,
  description,
  checked,
  onChange,
  disabled = false,
  icon,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  icon?: React.ReactNode;
}) {
  return (
    <label className={cn('flex items-center justify-between p-4 rounded-xl bg-card-hover/50 hover:bg-card-hover/100 transition-colors cursor-pointer', disabled && 'opacity-50 cursor-not-allowed')}>
      <div className="flex items-center gap-3">
        {icon && <span className="w-8 h-8 rounded-xl bg-card border border-border flex items-center justify-center text-muted">{icon}</span>}
        <div>
          <p className="font-medium">{label}</p>
          {description && <p className="text-body-sm text-muted">{description}</p>}
        </div>
      </div>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => !disabled && onChange(e.target.checked)}
        disabled={disabled}
        className="w-5 h-5 rounded border-border bg-card text-accent focus:ring-accent"
      />
    </label>
  );
}

function SelectSetting({
  label,
  value,
  options,
  onChange,
  description,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
  description?: string;
}) {
  return (
    <div className="space-y-2">
      <label className="label">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="input"
      >
        {options.map(opt => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
      {description && <p className="text-caption text-muted">{description}</p>}
    </div>
  );
}

// Missing imports
import { Home, History, Loader2 } from 'lucide-react';