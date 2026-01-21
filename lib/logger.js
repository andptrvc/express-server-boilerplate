import pino from 'pino';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const serverDir = path.resolve(__dirname, '..');

// Determine environment
const isDevelopment = process.env.NODE_ENV !== 'production';
const logLevel = process.env.LOG_LEVEL || (isDevelopment ? 'error' : 'info');

// Helper function to safely create directory
function ensureDirectoryExists(dirPath) {
  try {
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true, mode: 0o755 });
    }
    return true;
  } catch (err) {
    return false;
  }
}

// Base logger configuration
const baseConfig = {
  level: logLevel,
  base: {
    env: process.env.NODE_ENV || 'development',
    pid: process.pid,
  },
  timestamp: pino.stdTimeFunctions.isoTime,
  formatters: {
    level: (label) => {
      return { level: label };
    },
  },
  // Redact sensitive information automatically
  redact: {
    paths: [
      'password',
      'token',
      'secret',
      'authorization',
      'auth',
      'jwt',
      'apiKey',
      'api_key',
      'accessToken',
      'refreshToken',
      'serviceRoleKey',
      'service_role_key',
      'req.headers.authorization',
      'req.headers.cookie',
      '*.password',
      '*.token',
      '*.secret',
    ],
    censor: '***REDACTED***',
    remove: false, // Keep the key but censor the value
  },
};

// Create logger based on environment
let logger;

if (isDevelopment) {
  // Development: Only errors to console with pretty printing
  baseConfig.transport = {
    target: 'pino-pretty',
    options: {
      colorize: true,
      translateTime: 'SYS:standard',
      ignore: 'pid,hostname',
      singleLine: false,
    },
  };
  logger = pino(baseConfig);
} else {
  // Production: Try to write to files with fallback strategy
  const today = new Date();
  const dateFolder = today.toISOString().split('T')[0]; // Format: YYYY-MM-DD
  
  // Try primary logs directory first
  let logsDir = path.join(serverDir, 'logs');
  let dateLogsDir = path.join(logsDir, dateFolder);
  let canWriteFiles = ensureDirectoryExists(logsDir) && ensureDirectoryExists(dateLogsDir);
  
  // If primary location fails, try /tmp/logs as fallback (usually writable in Docker)
  if (!canWriteFiles) {
    logsDir = '/tmp/logs';
    dateLogsDir = path.join(logsDir, dateFolder);
    canWriteFiles = ensureDirectoryExists(logsDir) && ensureDirectoryExists(dateLogsDir);
    if (canWriteFiles) {
      console.warn(`Primary logs directory not writable, using fallback location: ${logsDir}`);
    }
  }
  
  if (canWriteFiles) {
    try {
      // If LOG_FILE_PATH is explicitly set, use it; otherwise use date-based folders
      const logFilePath = process.env.LOG_FILE_PATH || path.join(dateLogsDir, 'app.log');
      const errorLogFilePath = process.env.LOG_ERROR_FILE_PATH || path.join(dateLogsDir, 'error.log');

      // Create file destinations with error handling
      const mainLogDest = pino.destination({
        dest: logFilePath,
        sync: false, // Async for better performance
      });

      const errorLogDest = pino.destination({
        dest: errorLogFilePath,
        sync: false,
      });

      // Add error handlers for log destinations
      mainLogDest.on('error', (err) => {
        console.error('Main log destination error:', err);
      });

      errorLogDest.on('error', (err) => {
        console.error('Error log destination error:', err);
      });

      // Create streams for different log levels using multistream
      const streams = [
        // All logs to main file
        {
          level: logLevel,
          stream: mainLogDest,
        },
        // Errors only to error file
        {
          level: 'error',
          stream: errorLogDest,
        },
      ];

      // Create logger with multistream (files only in production)
      logger = pino(baseConfig, pino.multistream(streams));
    } catch (err) {
      console.warn(`Failed to create log file destinations (${err.message}), falling back to console logging.`);
      logger = pino(baseConfig);
    }
  } else {
    // If all file logging attempts failed, fall back to console logging
    console.warn(`Cannot write log files (permission denied), falling back to console logging. Logs will be sent to stdout/stderr.`);
    logger = pino(baseConfig);
  }
}

// Helper function to sanitize sensitive data from logs
export function sanitizeForLogging(obj) {
  if (!obj || typeof obj !== 'object') {
    return obj;
  }

  const sensitiveKeys = [
    'password',
    'token',
    'secret',
    'authorization',
    'auth',
    'jwt',
    'apiKey',
    'api_key',
    'accessToken',
    'refreshToken',
    'serviceRoleKey',
    'service_role_key',
  ];

  const sanitized = { ...obj };

  for (const key in sanitized) {
    const lowerKey = key.toLowerCase();
    if (sensitiveKeys.some((sensitive) => lowerKey.includes(sensitive))) {
      sanitized[key] = '***REDACTED***';
    } else if (typeof sanitized[key] === 'object' && sanitized[key] !== null) {
      sanitized[key] = sanitizeForLogging(sanitized[key]);
    }
  }

  return sanitized;
}

// Export logger instance
export default logger;
