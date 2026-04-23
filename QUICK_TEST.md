# Quick Testing Guide - QR Code Tracking App

Complete all these steps to verify the application is working correctly.

## Prerequisites
- Backend running on `http://localhost:5000`
- Frontend running on `http://localhost:5173`
- MongoDB running

---

## Test Flow (5-10 minutes)

### Step 1: Open Application
1. Open `http://localhost:5173` in browser
2. You should see the **dark-themed login page**
3. ✅ **Dark Theme Check**: Background should be dark (#0f172a)

### Step 2: User Registration
1. Click "Sign up for free"
2. Fill in form:
   - Name: `Test User`
   - Email: `testuser@example.com`
   - Password: `TestPass123!`
   - Confirm: `TestPass123!`
3. Click "Create Account"
4. ✅ **Expected**: Redirected to dashboard automatically
5. ✅ **Token Check**: Open DevTools → Application → localStorage → should see `token`

### Step 3: Verify Dashboard
1. You should see the main dashboard with:
   - Welcome message "Dashboard"
   - Three metric cards: "Total QR Codes", "Total Scans", "Avg Scans per QR"
   - "Your QR Codes" section (empty)
   - "Create New QR Code" button

2. ✅ **Check these:**
   - All metrics show "0" initially
   - Dark theme applied (dark background, light text)
   - Sidebar shows active "Dashboard" link

### Step 4: Create QR Code
1. Click "Create New QR Code" button
2. Fill in the form:
   - URL to Track: `https://www.google.com`
   - Custom Short ID: `test-qr-001` (optional)
3. Click "Create QR Code"
4. ✅ **Expected**: 
   - QR code image appears
   - Short URL displayed (e.g., `http://localhost:5173/r/test-qr-001`)
   - Original URL shown
   - "View Analytics" button appears

### Step 5: View QR Code Details
1. Click "View Analytics" button
2. ✅ **You should see:**
   - QR code displayed
   - Short URL: `http://localhost:5173/r/test-qr-001`
   - Original URL: `https://www.google.com`
   - Total Scans: `0` (initially)
   - Created date
   - "Scan Trends" chart (empty initially)
   - "← Back to Dashboard" button

### Step 6: Test QR Redirect
1. On QR Details page, copy the short URL
2. Open new tab: `http://localhost:5173/r/test-qr-001`
3. ✅ **Expected**: 
   - Redirected to `https://www.google.com`
   - Happens quickly (should feel instant)

### Step 7: Verify Scan Was Recorded
1. Go back to QR Details page (refresh if needed)
2. ✅ **Check:**
   - "Total Scans" now shows `1`
   - Might see data in the chart

### Step 8: Return to Dashboard
1. Click "← Back to Dashboard"
2. ✅ **Check:**
   - "Total QR Codes" shows `1`
   - "Total Scans" shows `1`
   - "Your QR Codes" table shows your QR code
   - Table has: Short ID, Original URL, Scans count, Created date

### Step 9: Test Delete Function
1. In the QR list, find your QR code row
2. Click delete button (trash icon)
3. Confirm deletion
4. ✅ **Expected**:
   - QR code removed from list
   - All metrics reset to `0`

### Step 10: Test Logout
1. Click "🚪 Logout" button in top right
2. ✅ **Expected**:
   - Redirected to login page
   - localStorage token cleared
3. Verify you can't access dashboard by going back (`http://localhost:5173/`)
4. ✅ Should redirect to login

### Step 11: Test Login
1. On login page, enter credentials:
   - Email: `testuser@example.com`
   - Password: `TestPass123!`
2. Click "Sign In"
3. ✅ **Expected**: Redirected to dashboard

### Step 12: Test Dark Theme
Check all pages have dark theme:
- [ ] Login page: Dark background with blue QR Tracker title
- [ ] Register page: Dark background
- [ ] Dashboard: Dark cards, light text
- [ ] Create QR page: Dark form
- [ ] QR Details: Dark layout with chart
- [ ] All buttons have dark styling
- [ ] All inputs have dark styling

---

## API Testing (Optional - for developers)

### Test API Endpoints with curl:

**1. Register User**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "api@example.com",
    "password": "TestPass123!",
    "passwordConfirm": "TestPass123!"
  }'
```
✅ Should return token

**2. Login**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "api@example.com",
    "password": "TestPass123!"
  }'
```
✅ Should return token (save this token)

**3. Create QR (requires token)**
```bash
curl -X POST http://localhost:5000/api/qr-codes \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "originalUrl": "https://example.com",
    "shortId": "api-test-001"
  }'
```
✅ Should return QR code data

**4. Get User's QR Codes (requires token)**
```bash
curl -X GET http://localhost:5000/api/qr-codes \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```
✅ Should return array of QR codes

**5. Test Redirect (PUBLIC - no auth needed)**
```bash
curl -i http://localhost:5000/api/qr-codes/redirect/api-test-001
```
✅ Should return 200 with `originalUrl` in response

---

## ✅ Final Verification Checklist

### Authentication
- [ ] Registration works
- [ ] Login works
- [ ] Logout works
- [ ] Protected routes block unauthenticated access
- [ ] Token stored in localStorage
- [ ] Token cleared on logout

### QR Codes
- [ ] Can create QR code
- [ ] Can view QR code details
- [ ] Can list user's QR codes
- [ ] Can delete QR code
- [ ] Can copy short URL
- [ ] Can download QR image

### Tracking
- [ ] Redirect is fast (<1 second)
- [ ] Scans are recorded
- [ ] Scan count increments
- [ ] Multiple scans tracked

### Dashboard
- [ ] Metrics display correctly
- [ ] QR list shows all codes
- [ ] Charts render (if data available)
- [ ] Navigation works

### UI/UX
- [ ] Dark theme applied everywhere
- [ ] Responsive on mobile (resize browser)
- [ ] All forms validate
- [ ] Error messages display
- [ ] Loading states show
- [ ] Buttons are clickable
- [ ] Animations are smooth

### Performance
- [ ] Pages load quickly
- [ ] No console errors
- [ ] No network errors
- [ ] Redirects are instant

---

## Common Issues & Fixes

### "Cannot connect to API"
- Check backend is running: `npm start` from `/backend`
- Check `VITE_API_URL` in frontend `.env`
- Check MongoDB is running

### "Email already exists"
- Use a different email or clear database
- MongoDB: `db.users.deleteMany({})`

### "QR redirect not working"
- Make sure you used correct `shortId`
- Check backend route is `/api/qr-codes/redirect/:shortId`
- Verify QR code was created successfully

### "Dark theme not showing"
- Clear browser cache (Ctrl+Shift+Delete)
- Hard refresh page (Ctrl+Shift+R)
- Check globals.css was updated

### "Token not persisting"
- Check localStorage is enabled
- Try different browser
- Check browser privacy settings

---

## Success Criteria

✅ **Application is production-ready when:**
1. All tests above pass
2. No console errors
3. No network errors
4. All features work as expected
5. Dark theme displays correctly
6. Performance is fast (<1s page loads)
7. Authentication is working
8. QR tracking is working

---

**Test Duration**: 5-10 minutes  
**Required**: All tests passing before deployment
