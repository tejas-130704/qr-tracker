# QR Code Tracker

A full-stack web application for creating, tracking, and analyzing QR codes with real-time analytics and geolocation data.

## Features

- **QR Code Generation**: Create custom QR codes with custom short IDs
- **Analytics Dashboard**: Track scans, view trends, and analyze user behavior
- **Geolocation Tracking**: Track scan locations by country and city
- **Admin Panel**: View statistics, top performing QR codes, and recent scans
- **CSV Export**: Export QR code data for external analysis
- **Rate Limiting**: Built-in protection against abuse
- **Security**: CORS, helmet, and mongo sanitization middleware

## Tech Stack

### Frontend
- React 19
- Vite
- Tailwind CSS
- React Router DOM
- Axios for HTTP requests
- Recharts for data visualization
- QRCode.React for QR generation

### Backend
- Node.js with Express
- MongoDB with Mongoose
- Helmet for security headers
- Express Rate Limit for DDoS protection
- Express Mongo Sanitize for input validation

## Quick Start

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- pnpm (or npm/yarn)

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd qr-tracker
```

2. Install frontend dependencies
```bash
pnpm install
```

3. Install backend dependencies
```bash
cd backend
pnpm install
cd ..
```

4. Create environment files
```bash
cp .env.example .env
cp backend/.env.example backend/.env
```

5. Update `.env` and `backend/.env` with your MongoDB connection string and other settings

### Running the Application

#### Development Mode (Two terminals)

Terminal 1 - Frontend:
```bash
pnpm run dev
```
The frontend will be available at `http://localhost:5173`

Terminal 2 - Backend:
```bash
pnpm run server:dev
```
The backend will run at `http://localhost:5000`

#### Production Build

Frontend:
```bash
pnpm run build
pnpm run preview
```

Backend:
```bash
pnpm run server
```

## API Endpoints

### QR Codes
- `POST /api/qr-codes` - Create new QR code
- `GET /api/qr-codes` - Get all QR codes
- `GET /api/qr-codes/:id` - Get QR code details with analytics
- `GET /api/qr-codes/redirect/:shortId` - Redirect and log scan
- `DELETE /api/qr-codes/:id` - Delete QR code
- `GET /api/qr-codes/export/csv` - Export all QR codes as CSV

### Admin
- `GET /api/admin/stats` - Get overall statistics
- `GET /api/admin/analytics` - Get analytics data with date filtering

## Project Structure

```
qr-tracker/
├── src/                          # Frontend React app
│   ├── components/              # Reusable components
│   ├── pages/                   # Page components
│   ├── layouts/                 # Layout components
│   ├── App.tsx                  # Main app component
│   └── main.tsx                 # Entry point
├── backend/                      # Express backend
│   ├── controllers/             # Route handlers
│   ├── models/                  # Mongoose schemas
│   ├── routes/                  # API routes
│   ├── utils/                   # Helper functions
│   └── server.js                # Express server
├── index.html                    # HTML entry point
├── vite.config.ts               # Vite configuration
├── tailwind.config.js           # Tailwind CSS config
├── tsconfig.json                # TypeScript config
└── package.json                 # Root dependencies
```

## Environment Variables

### Frontend (.env)
```
VITE_API_URL=http://localhost:5000/api
```

### Backend (backend/.env)
```
MONGODB_URI=mongodb://localhost:27017/qr-tracker
PORT=5000
FRONTEND_URL=http://localhost:5173
```

## Security Considerations

- All inputs are sanitized using express-mongo-sanitize
- CORS is configured to only allow requests from your frontend
- Rate limiting is enabled on all API endpoints
- Security headers are added via Helmet
- Database indexes are set up for optimal query performance
- Scans are logged asynchronously to avoid blocking redirects

## Future Enhancements

- User authentication and accounts
- Batch QR code generation
- Advanced analytics with machine learning
- API key management for third-party integrations
- Custom QR code styling
- Webhook notifications
- Multi-language support

## License

MIT

## Support

For issues and feature requests, please create an issue in the repository.
"# qr-tracker" 
