# Windows Quick Start Guide

This guide helps you run the Payment Service Platform on Windows quickly.

## Option 1: Run Infrastructure Only (Recommended for Development)

This approach runs PostgreSQL and Redis in Docker, while running the backend and frontend locally with npm. This is faster and easier to debug.

### Step 1: Start Database and Redis

```powershell
# Start PostgreSQL and Redis
docker-compose -f docker-compose.local.yml up -d

# Verify they're running
docker-compose -f docker-compose.local.yml ps
```

### Step 2: Setup Backend

```powershell
# Navigate to backend
cd backend

# Install dependencies (if not already done)
npm install

# Copy environment file
if (!(Test-Path .env)) { Copy-Item .env.example .env }

# Run database migrations
npx prisma migrate dev

# Seed initial data (optional)
npm run db:setup

# Start backend server
npm run dev
```

The backend will be available at: http://localhost:3001

### Step 3: Setup Frontend (in a new terminal)

```powershell
# Navigate to frontend
cd frontend

# Install dependencies (if not already done)
npm install

# Start frontend server
npm run dev
```

The frontend will be available at: http://localhost:3000

### Stop Services

```powershell
# Stop database and Redis
docker-compose -f docker-compose.local.yml down

# Stop backend and frontend with Ctrl+C in their terminals
```

---

## Option 2: Full Docker Setup (All Services in Containers)

This runs everything in Docker containers.

### Step 1: Create Environment File

```powershell
# Copy environment template
Copy-Item .env.docker .env
```

### Step 2: Start Services with Development Configuration

```powershell
# Build and start all services
docker-compose -f docker-compose.yml -f docker-compose.dev.yml up -d --build

# View logs
docker-compose logs -f

# Check status
docker-compose ps
```

### Step 3: Initialize Database

```powershell
# Run migrations
docker-compose exec backend npx prisma migrate deploy

# Seed data (optional)
docker-compose exec backend npm run db:setup
```

### Access Services

- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- PostgreSQL: localhost:5432
- Redis: localhost:6379

### Stop Services

```powershell
# Stop all services
docker-compose down

# Stop and remove volumes (WARNING: deletes data)
docker-compose down -v
```

---

## Troubleshooting

### Docker Containers Keep Restarting

Check the logs:
```powershell
docker-compose logs backend
docker-compose logs frontend
```

Common issues:
- **OpenSSL error**: The Dockerfile.dev has been updated to include OpenSSL
- **Module not found**: Run `docker-compose down` and rebuild with `--build` flag

### Port Already in Use

If ports 3000, 3001, 5432, or 6379 are already in use:

1. Edit `.env` file and change the ports:
```env
BACKEND_PORT=3002
FRONTEND_PORT=3001
POSTGRES_PORT=5433
REDIS_PORT=6380
```

2. Restart services

### Database Connection Error

Make sure PostgreSQL is running and healthy:
```powershell
docker-compose ps postgres
docker-compose logs postgres
```

### Cannot Connect to Docker

Make sure Docker Desktop is running:
1. Open Docker Desktop
2. Wait for it to fully start
3. Try the commands again

### Build Errors

Clear Docker cache and rebuild:
```powershell
docker-compose down
docker system prune -a
docker-compose up -d --build
```

---

## Recommended Development Workflow

For the best development experience on Windows:

1. **Use Option 1** (Infrastructure only in Docker)
   - Faster startup
   - Easier debugging
   - Hot-reload works better
   - Can use your local IDE/debugger

2. **Use Option 2** when:
   - Testing the full containerized setup
   - Preparing for deployment
   - Need to test Docker-specific issues

---

## Next Steps

After getting the services running:

1. **Access the application**
   - Open http://localhost:3000 in your browser
   - Register a new merchant account
   - Wait for admin approval (or approve via database)

2. **Test the API**
   - API documentation: http://localhost:3001/api
   - Health check: http://localhost:3001/health

3. **Configure payment gateways**
   - Edit `.env` file with your payment gateway credentials
   - Restart the backend service

4. **Read the documentation**
   - See `README.md` for project overview
   - See `DOCKER_DEPLOYMENT.md` for detailed Docker info
   - See `backend/QUICK_START.md` for backend-specific info

---

## Common Commands

### Docker Commands

```powershell
# View running containers
docker ps

# View all containers (including stopped)
docker ps -a

# View logs for a specific service
docker-compose logs -f backend

# Restart a service
docker-compose restart backend

# Execute command in container
docker-compose exec backend npm run prisma:studio

# Remove all stopped containers
docker container prune

# Remove all unused images
docker image prune -a
```

### NPM Commands (when running locally)

```powershell
# Backend
cd backend
npm run dev          # Start development server
npm run build        # Build for production
npm test             # Run tests
npm run lint         # Lint code
npx prisma studio    # Open Prisma Studio

# Frontend
cd frontend
npm run dev          # Start development server
npm run build        # Build for production
npm test             # Run tests
npm run lint         # Lint code
```

---

## Support

If you encounter issues:

1. Check the logs: `docker-compose logs -f`
2. Verify Docker Desktop is running
3. Make sure ports are not in use
4. Try rebuilding: `docker-compose up -d --build`
5. Check the troubleshooting section above

For more help, see the main documentation files in the project root.
