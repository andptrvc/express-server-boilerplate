import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import logger from './lib/logger.js';
import { requestLogger, correlationIdMiddleware } from './middleware/requestLogger.js';

// Load environment variables based on NODE_ENV
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

// Load .env file based on environment
// In production Docker, env vars are loaded from docker-compose env_file
// Only load .env files if variables are not already set (to avoid overriding Docker-loaded vars)
if (process.env.NODE_ENV === 'production') {
  // In Docker, env vars come from docker-compose via env_file
  // Only load from file if critical variables are missing (fallback)
  if (!process.env.PORT) {
    dotenv.config({ path: path.join(rootDir, '.env') });
  }
} else {
  // Try .env.local first, then .env
  dotenv.config({ path: path.join(rootDir, '.env.local') });
  dotenv.config({ path: path.join(rootDir, '.env') });
}

// Set NODE_ENV to development if not explicitly set
if (!process.env.NODE_ENV) {
  process.env.NODE_ENV = 'development';
}

const app = express();
const PORT = process.env.PORT || 3001;

// Trust proxy (required when behind Cloudflare or other reverse proxy)
// This allows Express to correctly identify client IPs from X-Forwarded-* headers
app.set('trust proxy', true);

// Request logging middleware (must be early in the middleware chain)
app.use(correlationIdMiddleware);
app.use(requestLogger);

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// TODO: Initialize database connection if needed
// import { testConnection } from './db/database.js';
// testConnection();

// Routes
// TODO: Import and register your routes here
// import exampleRoutes from './routes/example.js';
// app.use('/api/example', exampleRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'Server is running',
    timestamp: new Date().toISOString()
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({ 
    message: 'Welcome to the API',
    version: '1.0.0'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ 
    error: 'Not Found',
    message: `Route ${req.method} ${req.path} not found`
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  logger.error({ err, req: { method: req.method, url: req.url } }, 'Unhandled error');
  
  res.status(err.status || 500).json({ 
    error: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

app.listen(PORT, () => {
  logger.info(
    {
      port: PORT,
      env: process.env.NODE_ENV || 'development',
      nodeVersion: process.version,
    },
    `Server is running on http://localhost:${PORT}`
  );
});
