# LISTEN PEAK - Security Documentation

## Security Philosophy

LISTEN PEAK is built around one core principle: **Your credentials are yours alone.** No music platform identifiers, OAuth tokens, email addresses, or private account information should ever become visible to public visitors of this website.

## Hard Security Requirements

### 1. Never Expose These Values Publicly

The following must **never** appear anywhere on the public website:

- YouTube User ID or Channel ID
- Google Account ID
- Email address or email hash
- Spotify User ID or Account ID
- Apple Account identifiers (ID, UUID, etc.)
- Amazon Account identifiers
- **OAuth access tokens**
- **OAuth refresh tokens**
- **API keys** for any music platform
- **Passwords** of any kind
- **Internal authentication data** (session secrets, JWT secrets outside env)
- **Private user identifiers** of any type

### 2. Frontend Restrictions

The public-facing React components must **never**:

- Render OAuth tokens in HTML source
- Include private API keys in component props
- Expose user IDs in URL paths or query parameters
- Display email addresses or partial emails
- Show platform-specific user IDs (Spotify ID, YouTube ID, etc.)
- Include debug or logging information

### 3. Server-Side Only

All music provider interactions must occur on the server:

- OAuth flows complete on server
- Token storage and refresh on server
- API calls to music platforms from server only
- Database queries from server only
- Credential comparison on login form submission

### 4. Environment Variables

All secrets must be stored in `.env` files which are:

- **Gitignored** (never committed)
- **Loaded only on server**
- **Never exposed in build outputs**
- **Development only** - production uses different secrets

```env
# .env (development - gitignored)
NEXTAUTH_SECRET=super-secret-development-key
SPOTIFY_CLIENT_ID=your-client-id  # Never commit this

# .env.production (different values, also gitignored)
NEXTAUTH_SECRET=production-secret-key
SPOTIFY_CLIENT_ID=production-client-id
```

### 5. Authentication Security

- **Admin login** uses NextAuth.js credentials provider
- **Password hashing** with bcryptjs (min 10 rounds)
- **Session management** with JWT strategy
- **Session expiry** with maxAge configuration
- **Password reset** flow (to be implemented)
- **Failed login attempts** should be monitored (rate limiting pending)

## Data Protection

### Database Security

- **SQLite database** stored at `listenpeak.db`
- **No sensitive data** in starter catalogue (only metadata)
- **Connected accounts** store minimal info:
  - Provider name
  - Account ID (platform-specific, not personal ID)
  - Token expiration
  - Public visibility flag
  - Never store raw OAuth tokens in production (use encrypted storage)

### Token Management

- **Access tokens** have short lifespans (1-2 hours)
- **Refresh tokens** stored securely, used for automatic renewal
- **Token rotation** on each use where supported
- **Immediate revocation** on user disconnect request

## API Security

### Public Endpoints (Safe)

These endpoints return **no sensitive data**:

- `GET /` - Homepage with public music status
- `GET /now-playing` - Currently playing track (no user IDs)
- `GET /recently-played` - Last 10 songs (no user IDs)
- `GET /recommendations` - Approved recommendations only
- `GET /about` - Static page

### Admin Endpoints (Protected)

These require valid admin authentication:

- `GET/POST /admin` - Dashboard and management
- `POST /admin/login` - Authentication
- `POST /admin/logout` - Session termination
- `GET /admin/recommendations` - Full recommendation management
- `POST /admin/recommendations` - Create/update recommendations
- `POST /admin/tracks` - Track management
- `POST /admin/captions` - Caption management

### Security Headers

All responses should include:

```
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Referrer-Policy: strict-origin-when-cross-origin
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self';
```

## Privacy Controls

### Public/Private Visibility

When "MAKE MY MUSIC ACTIVITY PUBLIC" is **enabled**:
- Visitors can see currently playing song
- Visitors can see recent listening history
- Recommendations visible if approved
- **Cannot** see: credentials, IDs, emails, tokens

When "MAKE MY MUSIC ACTIVITY PUBLIC" is **disabled**:
- Show private/hidden listening status
- Account connections remain private (still accessible to admin)
- No public display of any kind
- Credentials still stored, just not displayed

### Data Minimization

- Collect only what's necessary
- Never store password hashes longer than needed
- Delete unused data regularly
- Backup database before major changes
- Log access to sensitive data

## Incident Response

If a security breach is suspected:

1. **Revoke all tokens** through admin panel
2. **Rotate NEXTAUTH_SECRET**
3. **Change admin passwords**
4. **Review database access logs**
5. **Update this documentation**
6. **Notify affected users if applicable**

## Third-Party Integrations

### Music Platform APIs

Each platform has its own security requirements:

- **Spotify**: Requires redirect URI validation, token rotation
- **Apple Music**: Server-to-server auth, key rotation
- **Google/YouTube**: OAuth 2.0 with state parameter protection
- **SoundCloud**: Token scopes limitation, refresh token handling
- **Deezer**: App ID validation, token expiration
- **TIDAL**: OAuth 2.0 with PKCE where applicable

### Compliance

- **GDPR**: User data is minimal and primarily public-facing
- **CCPA**: No personal data collected beyond what's necessary
- **No tracking cookies** beyond essential session management
- **Opt-out available** via public/private visibility toggle

## Code Review Checklist

Before deploying changes, verify:

- [ ] No secrets in component source code
- [ ] No sensitive data in API responses
- [ ] Environment variables not exposed in build
- [ ] Admin endpoints require authentication
- [ ] Public endpoints don't return private data
- [ ] Database queries use parameterized inputs
- [ ] No SQL injection vulnerabilities
- [ ] Rate limiting implemented where needed
- [ ] CSP headers included in responses
- [ ] No console.log statements leaking data in production
- [ ] Source maps not deployed to production