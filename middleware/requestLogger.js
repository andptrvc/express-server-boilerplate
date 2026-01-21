import pinoHttp from 'pino-http';
import { v4 as uuidv4 } from 'uuid';
import logger, { sanitizeForLogging } from '../lib/logger.js';

/**
 * Request logging middleware using pino-http
 * Automatically logs all HTTP requests and responses with correlation IDs
 */
export const requestLogger = pinoHttp({
  logger,
  genReqId: (req) => {
    // Use existing correlation ID from header if present, otherwise generate new one
    return req.headers['x-correlation-id'] || uuidv4();
  },
  customLogLevel: (req, res, err) => {
    if (res.statusCode >= 500) {
      return 'error';
    } else if (res.statusCode >= 400) {
      return 'warn';
    }
    return 'info';
  },
  customSuccessMessage: (req, res) => {
    return `${req.method} ${req.url} completed`;
  },
  customErrorMessage: (req, res, err) => {
    return `${req.method} ${req.url} failed`;
  },
  customAttributeKeys: {
    req: 'request',
    res: 'response',
    err: 'error',
    responseTime: 'duration',
  },
  serializers: {
    req: (req) => {
      // Sanitize sensitive headers
      const sanitizedHeaders = sanitizeForLogging(req.headers);
      return {
        id: req.id,
        method: req.method,
        url: req.url,
        path: req.path,
        query: req.query,
        headers: sanitizedHeaders,
        remoteAddress: req.ip,
        remotePort: req.socket?.remotePort,
      };
    },
    res: (res) => {
      // Get response headers safely
      let headers = {};
      if (typeof res.getHeaders === 'function') {
        headers = res.getHeaders();
      } else if (res._headers) {
        // Fallback for Express response headers
        headers = res._headers;
      }
      
      return {
        statusCode: res.statusCode,
        headers: sanitizeForLogging(headers),
      };
    },
    err: (err) => {
      return {
        type: err.constructor.name,
        message: err.message,
        stack: err.stack,
      };
    },
  },
  // Don't log health check endpoint to reduce noise
  autoLogging: {
    ignore: (req) => {
      return req.url === '/api/health';
    },
  },
});

/**
 * Middleware to attach correlation ID to response headers
 * This allows clients to track requests across services
 */
export const correlationIdMiddleware = (req, res, next) => {
  const correlationId = req.id || req.headers['x-correlation-id'] || uuidv4();
  req.id = correlationId;
  res.setHeader('X-Correlation-ID', correlationId);
  next();
};
