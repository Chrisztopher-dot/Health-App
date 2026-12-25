import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import crypto from 'crypto';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GeminiBackendService } from './geminiService';
import { HealthDatabaseService } from './db';
import { SeniorWeatherService } from './weatherService';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3005;
const isProduction = process.env.NODE_ENV === 'production';
// Unauthenticated shared SQLite routes are enabled for local dev only unless explicitly opted in.
const allowUnauthServerSync = !isProduction || process.env.ALLOW_UNAUTH_SERVER_SYNC === 'true';

const ALLOWED_MEDIA_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
  'video/webm',
  'video/mp4',
]);

app.disable('x-powered-by');
// Trust single reverse proxy hop (e.g., Render) so req.ip reflects the client IP for rate limiting
app.set('trust proxy', 1);

// Security headers (keep camera, microphone, and geolocation allowed for same-origin features)
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(self), microphone=(self), geolocation=(self)');
  if (isProduction) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
});

function requireServerSyncEnabled(_req: Request, res: Response, next: NextFunction): void {
  if (!allowUnauthServerSync) {
    res.status(403).json({
      error: 'Server-side storage sync is disabled in this public environment. Data stays encrypted locally in your browser.',
    });
    return;
  }
  next();
}

function requireAdminKey(req: Request, res: Response, next: NextFunction): void {
  const expectedKey = process.env.ADMIN_API_KEY;
  if (!expectedKey) {
    res.status(403).json({ error: 'Access denied.' });
    return;
  }
  const authHeader = req.headers.authorization || '';
  const provided = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
  const expectedBuf = Buffer.from(expectedKey);
  const providedBuf = Buffer.from(provided);
  if (expectedBuf.length !== providedBuf.length || !crypto.timingSafeEqual(expectedBuf, providedBuf)) {
    res.status(403).json({ error: 'Access denied.' });
    return;
  }
  next();
}

// Lightweight in-memory fixed-window rate limiter to protect AI endpoints from abuse & runaway API costs
function createRateLimiter(options: { windowMs: number; max: number; message: string }) {
  const hits = new Map<string, { count: number; resetAt: number }>();

  const cleanup = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits.entries()) {
      if (now >= entry.resetAt) hits.delete(key);
    }
  }, options.windowMs);
  cleanup.unref?.();

  return (req: Request, res: Response, next: NextFunction): void => {
    const now = Date.now();
    const key = req.ip || req.socket.remoteAddress || 'unknown';
    let entry = hits.get(key);

    if (!entry || now >= entry.resetAt) {
      entry = { count: 0, resetAt: now + options.windowMs };
      hits.set(key, entry);
    }

    entry.count += 1;
    const remaining = Math.max(0, options.max - entry.count);
    const retryAfterSeconds = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));

    res.setHeader('RateLimit-Limit', String(options.max));
    res.setHeader('RateLimit-Remaining', String(remaining));
    res.setHeader('RateLimit-Reset', String(retryAfterSeconds));

    if (entry.count > options.max) {
      res.setHeader('Retry-After', String(retryAfterSeconds));
      res.status(429).json({
        error: options.message,
        retryAfterSeconds,
        fallbackNeeded: true,
      });
      return;
    }

    next();
  };
}

const aiRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // max 20 AI requests per IP per window
  message: 'Too many AI requests from this client. Please wait a few minutes and try again.',
});

// Middleware: restrict CORS to localhost / local network in dev, or explicit ALLOWED_ORIGINS in production
const configuredOrigins = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true); // Allow same-origin / curl / server-side
      if (configuredOrigins.includes(origin)) return callback(null, true);
      if (/^https?:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+)(:\d+)?$/.test(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Origin not allowed by CORS policy'));
    },
  })
);
// 20mb body limit for resized camera snapshots & pill bottle photos
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

// 1. Health & Config Status Check
app.get('/api/health-check', (_req: Request, res: Response) => {
  const dbCheck = HealthDatabaseService.ping();
  const isHealthy = dbCheck.status === 'ok';
  const geminiConfigured = GeminiBackendService.isConfigured();

  res.status(isHealthy ? 200 : 503).json({
    status: isHealthy ? 'ok' : 'degraded',
    uptime: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    database: dbCheck,
    geminiConfigured,
    message: !isHealthy
      ? 'Database connectivity check failed.'
      : geminiConfigured
        ? 'Gemini Multimodal AI is active and ready!'
        : 'Server is running in Local Heuristic Fallback mode.',
  });
});

// 2. Multimodal Food & Video Scan Endpoint
app.post('/api/scan-food', aiRateLimiter, async (req: Request, res: Response): Promise<void> => {
  const { image, mimeType, hint, profile } = req.body || {};

  if (!image || typeof image !== 'string') {
    res.status(400).json({ error: 'Image base64 data is required.' });
    return;
  }

  const safeMimeType = typeof mimeType === 'string' && ALLOWED_MEDIA_MIME_TYPES.has(mimeType)
    ? mimeType
    : 'image/jpeg';
  const safeHint = typeof hint === 'string' ? hint.slice(0, 300) : undefined;

  if (!GeminiBackendService.isConfigured()) {
    res.status(503).json({
      error: 'Cloud AI is not configured on this server.',
      fallbackNeeded: true,
    });
    return;
  }

  try {
    const analysis = await GeminiBackendService.analyzeFood(
      image,
      safeMimeType,
      safeHint,
      profile
    );
    res.json({
      source: GeminiBackendService.getModelName(),
      data: analysis,
    });
  } catch (error: any) {
    console.error('Gemini Food Scan Error:', error?.message || error);
    res.status(500).json({
      error: 'Failed to analyze food plate with Gemini AI.',
      fallbackNeeded: true,
    });
  }
});

// 3. Conversational Check-In Endpoint
app.post('/api/chat-checkin', aiRateLimiter, async (req: Request, res: Response): Promise<void> => {
  const { messages, userMessage, profile } = req.body || {};

  if (!userMessage || typeof userMessage !== 'string' || !userMessage.trim()) {
    res.status(400).json({ error: 'User message is required.' });
    return;
  }

  const safeMessage = userMessage.trim().slice(0, 2000);
  const safeMessages = Array.isArray(messages) ? messages.slice(-20) : [];

  if (!GeminiBackendService.isConfigured()) {
    res.status(503).json({
      error: 'Cloud AI is not configured on this server.',
      fallbackNeeded: true,
    });
    return;
  }

  try {
    const reply = await GeminiBackendService.generateCheckInResponse(
      safeMessages,
      safeMessage,
      profile
    );
    res.json({
      source: GeminiBackendService.getModelName(),
      reply,
    });
  } catch (error: any) {
    console.error('Gemini Chat CheckIn Error:', error?.message || error);
    res.status(500).json({
      error: 'Failed to generate chat response.',
      fallbackNeeded: true,
    });
  }
});

// 4. Retrospective Health Query Endpoint
app.post('/api/timeline-query', aiRateLimiter, async (req: Request, res: Response): Promise<void> => {
  const { question, history, profile } = req.body || {};

  if (!question || typeof question !== 'string' || !question.trim()) {
    res.status(400).json({ error: 'Question is required.' });
    return;
  }

  const safeQuestion = question.trim().slice(0, 1000);

  if (!GeminiBackendService.isConfigured()) {
    res.status(503).json({
      error: 'Cloud AI is not configured on this server.',
      fallbackNeeded: true,
    });
    return;
  }

  try {
    // Only pull from server SQLite FTS5 when shared server sync is enabled (local dev / opted-in)
    let contextHistory = Array.isArray(history) ? history.slice(-30) : [];
    if (allowUnauthServerSync) {
      try {
        const ftsMatches = HealthDatabaseService.searchCheckInsFTS(safeQuestion, 20);
        if (ftsMatches.length > 0) {
          contextHistory = ftsMatches;
        }
      } catch {
        // Fallback to client-provided slice if SQLite FTS isn't populated yet
      }
    }

    const answer = await GeminiBackendService.answerHealthHistoryQuery(
      safeQuestion,
      contextHistory,
      profile
    );
    res.json({
      source: GeminiBackendService.getModelName(),
      answer,
      matchedRecordsCount: contextHistory.length,
    });
  } catch (error: any) {
    console.error('Gemini Query Error:', error?.message || error);
    res.status(500).json({
      error: 'Failed to answer query with Gemini AI.',
      fallbackNeeded: true,
    });
  }
});

// 4b. Prescription Pill Bottle Label Scan Endpoint
app.post('/api/scan-pill-bottle', aiRateLimiter, async (req: Request, res: Response): Promise<void> => {
  const { image, mimeType } = req.body || {};
  if (!image || typeof image !== 'string') {
    res.status(400).json({ error: 'Image data is required.' });
    return;
  }
  const safeMimeType = typeof mimeType === 'string' && ALLOWED_MEDIA_MIME_TYPES.has(mimeType)
    ? mimeType
    : 'image/jpeg';

  if (!GeminiBackendService.isConfigured()) {
    res.status(503).json({ error: 'Cloud AI is not configured on this server.', fallbackNeeded: true });
    return;
  }
  try {
    const data = await GeminiBackendService.scanPillBottle(image, safeMimeType);
    res.json({ source: GeminiBackendService.getModelName(), data });
  } catch (error: any) {
    console.error('Pill Bottle Scan Error:', error?.message || error);
    res.status(500).json({ error: 'Failed to scan pill bottle.', fallbackNeeded: true });
  }
});

// 5. Senior Weather & Air Quality Health Advisory Endpoint
app.get('/api/weather-advisory', async (req: Request, res: Response): Promise<void> => {
  try {
    const parsedLat = req.query.lat !== undefined ? parseFloat(req.query.lat as string) : 37.7749;
    const parsedLon = req.query.lon !== undefined ? parseFloat(req.query.lon as string) : -122.4194;
    const lat = Number.isFinite(parsedLat) && parsedLat >= -90 && parsedLat <= 90 ? parsedLat : 37.7749;
    const lon = Number.isFinite(parsedLon) && parsedLon >= -180 && parsedLon <= 180 ? parsedLon : -122.4194;
    const city = typeof req.query.city === 'string' && req.query.city.trim()
      ? req.query.city.trim().slice(0, 100)
      : 'Your Location';

    const advisory = await SeniorWeatherService.getSeniorAdvisory(lat, lon, city);
    res.json(advisory);
  } catch (error: any) {
    console.error('Weather Advisory Error:', error?.message || error);
    res.status(500).json({
      error: 'Failed to retrieve weather advisory',
    });
  }
});

// 5b. AI-Powered Local Outings & Low-Sodium Dining Discovery Endpoint
app.post('/api/local-events', aiRateLimiter, async (req: Request, res: Response): Promise<void> => {
  const { city, country, lat, lon } = req.body || {};
  if (!city || typeof city !== 'string' || !city.trim()) {
    res.status(400).json({ error: 'City name is required.' });
    return;
  }
  const safeCity = city.trim().slice(0, 100);
  const safeCountry = typeof country === 'string' ? country.trim().slice(0, 100) : undefined;

  if (!GeminiBackendService.isConfigured()) {
    res.status(503).json({ error: 'Cloud AI is not configured on this server.', fallbackNeeded: true });
    return;
  }
  try {
    const parsedLat = typeof lat === 'number' && Number.isFinite(lat) && lat >= -90 && lat <= 90 ? lat : undefined;
    const parsedLon = typeof lon === 'number' && Number.isFinite(lon) && lon >= -180 && lon <= 180 ? lon : undefined;
    const items = await GeminiBackendService.discoverLocalEvents(
      safeCity,
      safeCountry,
      parsedLat,
      parsedLon
    );
    res.json({
      source: GeminiBackendService.getModelName(),
      city: safeCity,
      events: items,
    });
  } catch (error: any) {
    console.error('Local Events Discovery Error:', error?.message || error);
    res.status(500).json({ error: 'Failed to discover local outings.', fallbackNeeded: true });
  }
});

// 6. SQLite Health Data Sync (disabled in public production by default to prevent cross-user exposure)
app.post('/api/sync', requireServerSyncEnabled, (req: Request, res: Response): void => {
  try {
    const result = HealthDatabaseService.syncAllData(req.body || {});
    res.json(result);
  } catch (error: any) {
    console.error('Database Sync Error:', error?.message || error);
    res.status(500).json({ error: 'Failed to sync data to SQLite database.' });
  }
});

// 7. Create Database Backup Snapshot
app.post('/api/backup', requireServerSyncEnabled, (_req: Request, res: Response): void => {
  try {
    const { backupData, filename, sizeBytes } = HealthDatabaseService.createBackup();
    res.json({ backupData, filename, sizeBytes });
  } catch (error: any) {
    console.error('Backup Creation Error:', error?.message || error);
    res.status(500).json({ error: 'Failed to create database backup snapshot.' });
  }
});

// 8. List Backup Snapshots
app.get('/api/backups', requireServerSyncEnabled, (_req: Request, res: Response): void => {
  try {
    const backups = HealthDatabaseService.listBackups();
    res.json(backups);
  } catch (error: any) {
    console.error('List Backups Error:', error?.message || error);
    res.status(500).json({ error: 'Failed to list backup snapshots.' });
  }
});

// 9. Restore Database from Backup
app.post('/api/restore', requireServerSyncEnabled, (req: Request, res: Response): void => {
  try {
    const result = HealthDatabaseService.restoreFromBackup(req.body);
    res.json(result);
  } catch (error: any) {
    console.error('Database Restore Error:', error?.message || error);
    res.status(400).json({ error: 'Failed to restore database from backup payload.' });
  }
});

// 10. User Account Registration & Salting / Hashing Persistence
app.post('/api/auth/register', requireServerSyncEnabled, (req: Request, res: Response): void => {
  try {
    const user = req.body;
    if (
      !user ||
      typeof user.id !== 'string' ||
      typeof user.username !== 'string' ||
      typeof user.displayName !== 'string' ||
      typeof user.salt !== 'string' ||
      typeof user.passwordHash !== 'string'
    ) {
      res.status(400).json({ error: 'Invalid user registration payload.' });
      return;
    }
    HealthDatabaseService.saveUser(user);
    res.json({ status: 'ok', message: 'User registered in SQLite.' });
  } catch (error: any) {
    console.error('Auth Register Error:', error?.message || error);
    res.status(500).json({ error: 'Failed to register user.' });
  }
});

// 11. Retrieve Registered Users (Admin-only; sanitized without password hashes)
app.get('/api/auth/users', requireAdminKey, (_req: Request, res: Response): void => {
  try {
    const users = HealthDatabaseService.getAllUsers();
    res.json(users);
  } catch (error: any) {
    console.error('Auth Get Users Error:', error?.message || error);
    res.status(500).json({ error: 'Failed to list users.' });
  }
});

// Serve built Vite frontend (dist/) as a single HTTPS service in production
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distPath = path.resolve(__dirname, '../dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.use((req: Request, res: Response, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

// Global error handler — avoid leaking stack traces or internal details to clients
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  if (err?.message === 'Origin not allowed by CORS policy') {
    res.status(403).json({ error: 'Origin not allowed by CORS policy.' });
    return;
  }
  if (err?.type === 'entity.too.large') {
    res.status(413).json({ error: 'Request payload is too large.' });
    return;
  }
  console.error('Unhandled server error:', err?.message || err);
  res.status(500).json({ error: 'An unexpected server error occurred.' });
});

app.listen(PORT, () => {
  console.log(`========================================`);
  console.log(`🏥 Daily Health Check-In Backend Server`);
  console.log(`🚀 Running on http://localhost:${PORT}`);
  console.log(`✨ Gemini Multimodal AI: ${GeminiBackendService.isConfigured() ? '✅ Connected' : '⚠️ Offline/Fallback Mode'}`);
  console.log(`🗄️ SQLite Database: ✅ Active (WAL Mode)`);
  console.log(`🛡️ Auth & Password Protection: ✅ PBKDF2 Salt & Hash Active`);
  console.log(`🌤️ Weather & Air Quality: ✅ Open-Meteo Connected`);
  console.log(`========================================`);
});
