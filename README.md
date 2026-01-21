# Server Template

Express.js server template with structured logging, middleware, and routing.

## Features

- ✅ Express.js web framework
- ✅ Structured logging with Pino
- ✅ Request/response logging with correlation IDs
- ✅ CORS support
- ✅ Environment-based configuration
- ✅ Error handling middleware
- ✅ Health check endpoint
- ✅ Modular route structure
- ✅ Authentication middleware template
- ✅ Database connection template

## Tech Stack

- **Express.js** - Web framework
- **Pino** - Structured JSON logging
- **CORS** - Cross-origin resource sharing
- **dotenv** - Environment variable management

## Prerequisites

- Node.js 18+ 
- npm or yarn

## Installation

```bash
# Install dependencies
npm install
```

## Configuration

1. Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

2. Update `.env` with your configuration:
```env
PORT=3001
NODE_ENV=development
# Add your database and other configuration
```

## Running the Server

```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

The server will run on `http://localhost:3001` by default.

## Project Structure

```
server-base/
├── index.js              # Main server entry point
├── package.json          # Dependencies and scripts
├── .env.example         # Environment variables template
├── .gitignore           # Git ignore patterns
├── .dockerignore        # Docker ignore patterns
├── lib/                 # Utility libraries
│   └── logger.js        # Pino logger configuration
├── middleware/          # Express middleware
│   ├── requestLogger.js # Request/response logging
│   └── auth.js          # Authentication middleware template
├── routes/              # API routes
│   └── example.js       # Example route file
└── db/                  # Database configuration
    ├── database.js      # Database connection template
    └── README.md        # Database setup guide
```

## Logging

The server uses **Pino** for structured JSON logging.

### Development Mode
- Logs errors to console with pretty formatting
- No file logging

### Production Mode
- Structured JSON logs written to files
- Logs organized by date: `logs/YYYY-MM-DD/app.log`
- Error logs: `logs/YYYY-MM-DD/error.log`
- Falls back to stdout/stderr if file writing fails (Docker-friendly)

### Log Levels
- `error` - Errors that need immediate attention
- `warn` - Warnings and potential issues
- `info` - General informational messages (default for production)
- `debug` - Detailed debugging information
- `trace` - Very detailed tracing

### Features
- **Request Correlation IDs**: Each request gets a unique ID
- **Automatic Request/Response Logging**: All HTTP requests logged
- **Sensitive Data Sanitization**: Passwords, tokens automatically redacted

## API Endpoints

### Health Check
```
GET /api/health
```

### Root
```
GET /
```

## Adding Routes

1. Create a new route file in `routes/`:
```javascript
// routes/users.js
import express from 'express';
const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    res.json({ message: 'Users route' });
  } catch (error) {
    next(error);
  }
});

export default router;
```

2. Register the route in `index.js`:
```javascript
import usersRoutes from './routes/users.js';
app.use('/api/users', usersRoutes);
```

## Database Setup

1. Choose your database (PostgreSQL, MongoDB, MySQL, etc.)
2. Update `db/database.js` with your connection logic
3. Uncomment the database initialization in `index.js`
4. Set up environment variables in `.env`
5. See `db/README.md` for detailed instructions

## Authentication

The `middleware/auth.js` file contains authentication middleware templates. Implement your authentication strategy:

- JWT tokens
- Session-based auth
- OAuth providers
- API keys

## Error Handling

Errors are automatically caught and logged. The error handler:
- Logs errors with full context
- Returns appropriate HTTP status codes
- Hides stack traces in production
- Includes correlation IDs for debugging

## Docker Support

The server is Docker-ready:
- Logs to stdout/stderr (Docker-friendly)
- Environment variables via `env_file` in docker-compose
- `.dockerignore` configured

## Next Steps

1. ✅ Set up your database connection in `db/database.js`
2. ✅ Implement authentication in `middleware/auth.js`
3. ✅ Create your routes in `routes/`
4. ✅ Add project-specific environment variables
5. ✅ Customize logging configuration if needed
6. ✅ Add API documentation (Swagger/OpenAPI)

## License

MIT
