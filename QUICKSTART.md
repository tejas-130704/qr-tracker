# QR Tracker - Quick Start Guide

Get the QR Tracker application running in under 5 minutes.

## Prerequisites

- Node.js 14+ ([download](https://nodejs.org))
- pnpm (`npm install -g pnpm`)
- MongoDB ([local](https://www.mongodb.com/docs/manual/installation/) or [Atlas free tier](https://www.mongodb.com/cloud/atlas))

## 1. Clone and Install

```bash
# Clone the repository
git clone <your-repo-url>
cd qr-tracker

# Install dependencies
pnpm install
cd backend && pnpm install && cd ..
```

## 2. Configure Environment

```bash
# Copy environment templates
cp .env.example .env
cp backend/.env.example backend/.env
```

### Edit `.env`
```
VITE_API_URL=http://localhost:5000/api
```

### Edit `backend/.env`
```
MONGODB_URI=mongodb://localhost:27017/qr-tracker
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
JWT_SECRET=your-secret-key-here-change-in-production
```

## 3. Start Development Servers

**Terminal 1 - Frontend:**
```bash
pnpm dev
```
Opens at `http://localhost:5173`

**Terminal 2 - Backend:**
```bash
pnpm run server:dev
```
Runs on `http://localhost:5000`

## 4. Create Your First QR Code

1. Open `http://localhost:5173` in your browser
2. Click "Sign up for free"
3. Create an account
4. Click "Create New QR Code"
5. Enter a URL (e.g., `https://example.com`)
6. Click "Create QR Code"
7. Scan the QR with your phone to test!

## Production Deployment

### Build for Production

```bash
# Build frontend
pnpm build

# Bundle is in /dist directory
```

### Deploy Frontend

**To Vercel:**
```bash
npm install -g vercel
vercel
```

**To other hosting:**
- Upload the `dist/` folder to your hosting provider
- Set environment variable: `VITE_API_URL=https://your-api.com/api`

### Deploy Backend

Options:
- [Render](https://render.com) - Simple platform
- [Railway](https://railway.app) - GitHub integration
- [Fly.io](https://fly.io) - Global deployment
- [AWS/DigitalOcean](DEPLOYMENT.md) - Traditional VPS

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed instructions.

## Project Structure

```
qr-tracker/
├── src/                 # React frontend
│   ├── pages/          # Page components
│   ├── components/     # Reusable components
│   ├── services/       # API calls
│   └── App.tsx         # Main app
├── backend/            # Express backend
│   ├── models/         # Database schemas
│   ├── routes/         # API routes
│   ├── controllers/    # Business logic
│   └── server.js       # Express server
├── README.md           # Full documentation
├── DEPLOYMENT.md       # Deployment guide
└── TESTING.md         # Testing guide
```

## Available Scripts

### Frontend
- `pnpm dev` - Start development server
- `pnpm build` - Build for production
- `pnpm preview` - Preview production build

### Backend
- `pnpm run server` - Start server
- `pnpm run server:dev` - Start with auto-reload

## Features

- ✅ Create custom QR codes
- ✅ Track QR scans
- ✅ View analytics
- ✅ Admin dashboard
- ✅ User authentication
- ✅ Responsive UI
- ✅ Real-time tracking

## Next Steps

1. **Customize:** Update colors in `tailwind.config.js`
2. **Add Features:** See [FEATURES.md](FEATURES.md) for roadmap
3. **Deploy:** Follow [DEPLOYMENT.md](DEPLOYMENT.md)
4. **Test:** Run tests with [TESTING.md](TESTING.md)

## Troubleshooting

### Port Already in Use
```bash
# Frontend (port 5173)
pnpm dev -- --port 5174

# Backend (port 5000)
PORT=5001 pnpm run server:dev
```

### MongoDB Connection Error
```bash
# Verify MongoDB is running
# Test connection string
mongosh "your_connection_string"
```

### CORS Errors
- Check `FRONTEND_URL` in `backend/.env`
- Restart backend server
- Clear browser cache

### Module Not Found
```bash
# Reinstall dependencies
rm -rf node_modules pnpm-lock.yaml
pnpm install
cd backend && pnpm install && cd ..
```

## Support

- 📖 [Full Documentation](README.md)
- 🐛 [Report Issues](https://github.com/your-repo/issues)
- 💬 [Discussions](https://github.com/your-repo/discussions)

## License

MIT - Feel free to use this project for commercial purposes

---

**Happy QR Tracking! 🚀**
