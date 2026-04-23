# Testing Guide for QR Tracker

This guide covers testing procedures for the QR Tracker application.

## Setup

Before running tests, ensure:
1. MongoDB is running (locally or in the cloud)
2. Environment variables are set in `.env` and `backend/.env`
3. Dependencies are installed: `pnpm install`

## Frontend Testing

### Manual Testing Checklist

#### Authentication Flow
- [ ] Register a new account
- [ ] Login with valid credentials
- [ ] Login fails with invalid password
- [ ] Login fails with non-existent email
- [ ] Logout functionality works
- [ ] Protected routes redirect to login when not authenticated

#### Dashboard
- [ ] Dashboard loads with existing QR codes
- [ ] Metrics cards display correct statistics
- [ ] Empty state shows when no QR codes exist
- [ ] Can navigate to create QR page

#### Create QR Code
- [ ] Create QR with valid URL
- [ ] Create fails without URL
- [ ] Custom short ID works
- [ ] Custom short ID validation (must be unique)
- [ ] QR code image displays correctly
- [ ] Short URL copy-to-clipboard works
- [ ] Can navigate to analytics after creation

#### QR Details/Analytics
- [ ] QR details page loads
- [ ] Analytics chart displays
- [ ] Scan count matches actual scans
- [ ] Back to dashboard works

#### Admin Panel
- [ ] Admin stats load correctly
- [ ] Top QR codes list shows
- [ ] Recent scans display

#### QR Redirect
- [ ] Valid QR code redirects to correct URL
- [ ] Invalid QR code shows error message
- [ ] Scans are counted

### Running Frontend Tests

```bash
# Start development server
pnpm dev

# In another terminal, open browser and test manually
# Or use E2E testing framework (optional setup):
npm install -D playwright
npx playwright test
```

## Backend Testing

### API Testing with cURL

#### Authentication Endpoints

Register:
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123",
    "passwordConfirm": "password123"
  }'
```

Login:
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

Get Profile (requires token):
```bash
curl -X GET http://localhost:5000/api/auth/profile \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

#### QR Code Endpoints

Create QR Code:
```bash
curl -X POST http://localhost:5000/api/qr-codes \
  -H "Content-Type: application/json" \
  -d '{
    "originalUrl": "https://example.com",
    "shortId": "test123"
  }'
```

Get All QR Codes:
```bash
curl -X GET http://localhost:5000/api/qr-codes
```

Get Single QR Code:
```bash
curl -X GET http://localhost:5000/api/qr-codes/YOUR_QR_ID_HERE
```

Redirect (simulates scan):
```bash
curl -X GET http://localhost:5000/api/qr-codes/redirect/test123
```

Delete QR Code:
```bash
curl -X DELETE http://localhost:5000/api/qr-codes/YOUR_QR_ID_HERE
```

#### Admin Endpoints

Get Stats:
```bash
curl -X GET http://localhost:5000/api/admin/stats
```

Get Analytics:
```bash
curl -X GET "http://localhost:5000/api/admin/analytics?startDate=2024-01-01&endDate=2024-12-31"
```

### Testing with Postman

1. Import the collection:
   - Create a new collection "QR Tracker"
   - Add requests for each endpoint above
   - Use environment variables for:
     - `base_url`: http://localhost:5000
     - `token`: Your JWT token from login
     - `qr_id`: Your QR code ID

2. Test Authentication:
   - Register a new user (save token)
   - Login with credentials (compare tokens)
   - Use token in subsequent requests

3. Test QR Operations:
   - Create multiple QR codes
   - Simulate redirects
   - Verify scan counts increase

## Performance Testing

### Load Testing with Apache Bench

Test the redirect endpoint (most critical):
```bash
# 1000 requests, 10 concurrent
ab -n 1000 -c 10 "http://localhost:5000/api/qr-codes/redirect/test123"
```

### Load Testing with Artillery

```bash
npm install -g artillery

# Create artillery.yml
artillery quick --count 100 --num 1000 http://localhost:5000/api/qr-codes

# Run full test
artillery run artillery.yml
```

## Security Testing

### Input Validation
- [ ] SQL injection attempts fail
- [ ] XSS payload attempts fail
- [ ] NoSQL injection attempts fail
- [ ] Invalid JSON rejected
- [ ] Missing required fields rejected

### Rate Limiting
- [ ] Rate limit enforced after 100 requests per 15 minutes
- [ ] Returns 429 status code
- [ ] Limits apply per IP

### CORS
- [ ] Requests from other origins are blocked
- [ ] Preflight requests handled correctly
- [ ] Valid origin (FRONTEND_URL) is allowed

### Authentication
- [ ] Invalid tokens rejected
- [ ] Expired tokens rejected
- [ ] Protected endpoints require token
- [ ] Token includes user ID and role

## Database Testing

### MongoDB Verification

```bash
# Connect to MongoDB
mongosh

# List databases
show dbs

# Use qr-tracker database
use qr-tracker

# List collections
show collections

# View users
db.users.find()

# View QR codes
db.qrcodes.find()

# View scans
db.scans.find()
```

### Data Integrity
- [ ] Duplicate short IDs are prevented
- [ ] User emails are unique
- [ ] Cascade delete works (delete QR removes scans)
- [ ] Indexes improve query performance

## Integration Testing

Test the full workflow:

1. Register account → Login → Create QR → Redirect → Check analytics
2. Create multiple QRs → View dashboard → Delete some → Verify updates
3. Create QR → Share short URL → Open in new browser → Verify redirect
4. Admin views stats → Sees accurate numbers

## Monitoring

### Error Tracking

Check console logs for:
```bash
# Terminal 1: Frontend
pnpm dev  # Watch for React errors

# Terminal 2: Backend
pnpm run server:dev  # Watch for Express errors
```

### Database Monitoring

```bash
# Check MongoDB connection
mongosh --eval "db.adminCommand('ping')"

# View recent operations
db.currentOp()

# Check indexes
db.qrcodes.getIndexes()
```

## Troubleshooting Common Issues

### 404 Not Found
- Check API endpoint spelling
- Verify server is running
- Check port (default 5000)
- Verify routes are registered

### CORS Errors
- Update FRONTEND_URL in backend .env
- Restart backend server
- Check browser DevTools Network tab

### Authentication Errors
- Verify token is included in Authorization header
- Check token hasn't expired (7 days)
- Verify JWT_SECRET matches in backend

### Database Errors
- Confirm MongoDB is running
- Check connection string in .env
- Verify database user has correct permissions
- Check IP whitelist if using Atlas

## Continuous Integration

For GitHub Actions, create `.github/workflows/test.yml`:

```yaml
name: Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    services:
      mongodb:
        image: mongo
        options: >-
          --health-cmd "mongosh --eval 'db.adminCommand(\"ping\")'"
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
        ports:
          - 27017:27017
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      - run: pnpm install
      - run: cd backend && pnpm install && cd ..
      - run: pnpm build
      - run: npm run test
```

## Performance Benchmarks

Target metrics:
- Page load: < 2 seconds
- API response: < 500ms
- QR redirect: < 100ms
- Scan counting: Async (non-blocking)
- Database query: < 50ms for most operations
