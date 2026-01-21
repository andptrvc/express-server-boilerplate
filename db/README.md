# Database Setup

This directory contains database-related files.

## Files

- `database.js` - Database connection configuration
- `schema.sql` - SQL schema file (if using SQL database)
- `migrations/` - Database migration files (if using migrations)

## Setup Instructions

1. Choose your database (PostgreSQL, MongoDB, MySQL, etc.)
2. Update `database.js` with your database connection logic
3. If using SQL, create `schema.sql` with your table definitions
4. Set up environment variables in `.env` file
5. Test the connection by running the server

## Environment Variables

Add these to your `.env` file based on your database choice:

### PostgreSQL (Supabase)
```
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

### PostgreSQL (Direct)
```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=your_database
DB_USER=your_user
DB_PASSWORD=your_password
DB_SSL=false
```

### MongoDB
```
MONGODB_URI=mongodb://localhost:27017/your-database
```

## Migration Strategy

If you need database migrations, consider:
- Manual SQL files in `migrations/` folder
- Migration tools like `node-pg-migrate` for PostgreSQL
- Mongoose migrations for MongoDB
- Custom migration scripts
