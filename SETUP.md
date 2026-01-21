# Setup Guide

Step-by-step guide to set up a new project using this server template.

## Step 1: Copy the Template

Copy the `server-base` folder to your new project:

```bash
cp -r server-base my-new-project-server
cd my-new-project-server
```

## Step 2: Update package.json

Update the `name` and `description` fields in `package.json`:

```json
{
  "name": "my-new-project-server",
  "description": "Description of your project"
}
```

## Step 3: Install Dependencies

```bash
npm install
```

## Step 4: Configure Environment Variables

1. Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

2. Update `.env` with your configuration:
   - Set `PORT` if different from 3001
   - Add database connection details
   - Add authentication secrets (JWT, OAuth, etc.)
   - Add any project-specific variables

## Step 5: Set Up Database

1. Choose your database:
   - PostgreSQL (Supabase recommended)
   - MongoDB
   - MySQL
   - SQLite
   - Other

2. Update `db/database.js`:
   - Uncomment the relevant database connection code
   - Install required packages (e.g., `@supabase/supabase-js`, `mongoose`, `pg`)
   - Configure connection parameters

3. Create database schema:
   - For SQL: Create `db/schema.sql` with your table definitions
   - For MongoDB: Define models/schemas

4. Test connection:
   - Uncomment `testConnection()` call in `index.js`
   - Run `npm run dev` and verify connection

## Step 6: Implement Authentication

1. Update `middleware/auth.js`:
   - Implement token verification
   - Add user extraction logic
   - Configure role-based access if needed

2. Install auth dependencies:
   ```bash
   # For JWT
   npm install jsonwebtoken bcryptjs
   
   # For OAuth
   npm install passport passport-google-oauth20
   ```

3. Protect routes:
   - Import `authenticate` middleware in route files
   - Add to routes that require authentication

## Step 7: Create Your Routes

1. Copy `routes/example.js` as a template:
```bash
cp routes/example.js routes/users.js
```

2. Modify the route file:
   - Update route paths
   - Implement business logic
   - Add database operations
   - Add validation

3. Register routes in `index.js`:
```javascript
import usersRoutes from './routes/users.js';
app.use('/api/users', usersRoutes);
```

## Step 8: Add Validation

Consider adding request validation:

```bash
npm install zod express-validator
```

Example with Zod:
```javascript
import { z } from 'zod';

const createUserSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1),
});

router.post('/', async (req, res, next) => {
  try {
    const validatedData = createUserSchema.parse(req.body);
    // Process validated data
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    next(error);
  }
});
```

## Step 9: Add Additional Middleware (Optional)

### Rate Limiting
```bash
npm install express-rate-limit
```

### Request Validation
```bash
npm install express-validator
```

### Body Parser (already included, but can customize)
```bash
npm install body-parser
```

## Step 10: Testing

1. Test health endpoint:
```bash
curl http://localhost:3001/api/health
```

2. Test your routes:
```bash
curl http://localhost:3001/api/example
```

3. Check logs:
   - Development: Check console output
   - Production: Check `logs/` directory

## Step 11: Docker Setup (Optional)

1. Create `Dockerfile`:
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3001
CMD ["node", "index.js"]
```

2. Create `docker-compose.yml`:
```yaml
version: '3.8'
services:
  server:
    build: .
    ports:
      - "3001:3001"
    env_file:
      - .env
    volumes:
      - ./logs:/app/logs
```

## Step 12: Documentation

1. Update `README.md` with:
   - Project-specific information
   - API endpoints documentation
   - Setup instructions
   - Deployment guide

2. Add API documentation:
   - Swagger/OpenAPI
   - Postman collection
   - API reference

## Common Customizations

### Change Port
Update `PORT` in `.env` or `index.js`

### Add CORS Origins
```javascript
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173'
}));
```

### Add Request Timeout
```javascript
app.use((req, res, next) => {
  req.setTimeout(30000); // 30 seconds
  next();
});
```

### Add Compression
```bash
npm install compression
```
```javascript
import compression from 'compression';
app.use(compression());
```

## Troubleshooting

### Database Connection Issues
- Check environment variables
- Verify database is running
- Check network/firewall settings
- Review database logs

### Port Already in Use
- Change `PORT` in `.env`
- Kill process using the port: `lsof -ti:3001 | xargs kill`

### Logging Issues
- Check `LOG_LEVEL` in `.env`
- Verify `logs/` directory permissions
- Check disk space

### Module Not Found
- Run `npm install`
- Check `package.json` dependencies
- Verify import paths

## Next Steps

- Set up CI/CD pipeline
- Add unit/integration tests
- Set up monitoring (Sentry, DataDog, etc.)
- Configure production environment
- Set up backup strategy
- Add API rate limiting
- Implement caching (Redis, etc.)
