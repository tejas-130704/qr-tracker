# Deployment Guide

This guide covers deploying the QR Tracker application to various platforms.

## Prerequisites

- Node.js v14+ installed
- MongoDB instance (cloud or local)
- Git for version control
- npm or pnpm package manager

## Local Development Setup

1. **Install dependencies:**
   ```bash
   pnpm install
   cd backend && pnpm install && cd ..
   ```

2. **Create environment files:**
   ```bash
   cp .env.example .env
   cp backend/.env.example backend/.env
   ```

3. **Update environment variables:**
   - Edit `.env` and set `VITE_API_URL=http://localhost:5000/api`
   - Edit `backend/.env` and set your MongoDB URI

4. **Start development servers:**
   ```bash
   # Terminal 1 - Frontend
   pnpm dev

   # Terminal 2 - Backend
   pnpm run server:dev
   ```

## Docker Deployment

Create a `Dockerfile` at the root:

```dockerfile
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package.json pnpm-lock.yaml ./
COPY backend/package.json ./backend/

# Install dependencies
RUN npm install -g pnpm
RUN pnpm install --frozen-lockfile

# Build frontend
RUN pnpm build

# Expose ports
EXPOSE 5173 5000

# Start both services
CMD ["sh", "-c", "pnpm run server:dev & pnpm preview"]
```

Build and run:
```bash
docker build -t qr-tracker .
docker run -p 5173:5173 -p 5000:5000 \
  -e MONGODB_URI=your_mongodb_uri \
  -e FRONTEND_URL=http://localhost:5173 \
  qr-tracker
```

## Vercel Deployment (Frontend)

1. **Build the frontend:**
   ```bash
   pnpm build
   ```

2. **Deploy to Vercel:**
   - Connect your GitHub repository to Vercel
   - Set build command: `pnpm build`
   - Set output directory: `dist`
   - Add environment variable: `VITE_API_URL=https://your-backend-url/api`

## Render/Railway Deployment (Backend)

### Using Render:

1. Create a new Web Service on Render
2. Connect your GitHub repository
3. Set the following:
   - Build Command: `cd backend && pnpm install`
   - Start Command: `pnpm run server`
   - Environment Variables:
     - `MONGODB_URI`: Your MongoDB connection string
     - `FRONTEND_URL`: Your Vercel frontend URL
     - `PORT`: 5000

### Using Railway:

1. Create a new service on Railway
2. Connect your repository
3. Add MongoDB plugin (Railway offers free MongoDB)
4. Set environment variables as above
5. Deploy

## MongoDB Setup

### Atlas (Cloud):
1. Go to mongodb.com/cloud/atlas
2. Create a free cluster
3. Add your IP to the whitelist
4. Create a database user
5. Copy the connection string
6. Add to your `.env` file

### Local MongoDB:
```bash
# Install MongoDB Community Edition
# Start MongoDB service
mongod

# Connection string
MONGODB_URI=mongodb://localhost:27017/qr-tracker
```

## Production Checklist

- [ ] Set `NODE_ENV=production` in backend
- [ ] Update CORS `FRONTEND_URL` to your actual domain
- [ ] Use strong MongoDB passwords
- [ ] Enable rate limiting (already configured)
- [ ] Use HTTPS for all URLs
- [ ] Set up SSL certificates
- [ ] Configure firewall rules
- [ ] Enable database backups
- [ ] Set up monitoring and logging
- [ ] Create admin user accounts
- [ ] Test all API endpoints in production

## Environment Variables Checklist

### Frontend (.env)
```
VITE_API_URL=https://your-backend-url/api
```

### Backend (backend/.env)
```
MONGODB_URI=your_mongodb_connection_string
PORT=5000
NODE_ENV=production
FRONTEND_URL=https://your-frontend-url
```

## Health Checks

Test your deployment:

```bash
# Check frontend
curl https://your-frontend-url

# Check backend health
curl https://your-backend-url/api/health

# Test QR creation
curl -X POST https://your-backend-url/api/qr-codes \
  -H "Content-Type: application/json" \
  -d '{"originalUrl":"https://example.com"}'
```

## Troubleshooting

### Connection refused
- Check if backend is running
- Verify MongoDB connection string
- Check firewall rules

### CORS errors
- Update FRONTEND_URL in backend .env
- Restart backend server

### Database connection errors
- Test MongoDB connection: `mongosh "your_mongodb_uri"`
- Check credentials and whitelist IP

### Rate limiting issues
- Adjust rate limit in backend/server.js if needed
- Check for DDoS protection interfering

## Support

For issues, check the main README.md and create an issue in the repository.
