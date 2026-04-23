# MongoDB Atlas Setup Guide

## Step 1: Create a Free MongoDB Atlas Account

1. Go to **https://www.mongodb.com/cloud/atlas/register**
2. Sign up with your email or Google account
3. Create a free account (Free tier is perfect for this project)

## Step 2: Create a New Cluster

1. After signing in, click **Create** to build a new cluster
2. Choose the **FREE** option (M0 - this is 100% free forever)
3. Select your preferred region (choose closest to you)
4. Click **Create Cluster** and wait 1-2 minutes for it to deploy

## Step 3: Create Database User (Credentials)

1. In the left sidebar, go to **Database Access** (or **Security** → **Database Access**)
2. Click **Add New Database User**
3. Choose **Password** authentication
4. Set:
   - **Username**: `qrtracker` (or your choice)
   - **Password**: Create a strong password (save this!)
   - **Database User Privileges**: Select **Read and write to any database**
5. Click **Add User**

## Step 4: Whitelist Your IP (Allow Network Access)

1. In the left sidebar, go to **Network Access**
2. Click **Add IP Address**
3. Click **Allow Access from Anywhere** (or enter your IP)
4. Click **Confirm**

## Step 5: Get Your Connection String

1. Go to **Databases** in the left sidebar
2. Click **Connect** on your cluster
3. Click **Drivers**
4. Select **Node.js** and version **4.x or later**
5. Copy the connection string that looks like:
   ```
   mongodb+srv://qrtracker:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
6. **Replace `<password>` with your actual password** (from Step 3)
7. Replace the database name if needed (change `/?retryWrites` to `/qr-tracker?retryWrites` for the database name)

## Example Connection String

```
mongodb+srv://qrtracker:YourPasswordHere123@cluster0.xxxxx.mongodb.net/qr-tracker?retryWrites=true&w=majority
```

## For JWT Secret

Generate a secure JWT secret. You can use any random string, or use this command:
```bash
openssl rand -base64 32
```

Or just create something like: `qrtracker-super-secret-jwt-key-2024`

## Your Environment Variables

Once you have your MongoDB credentials, you'll need these:

```
MONGODB_URI=mongodb+srv://qrtracker:YourPassword@cluster0.xxxxx.mongodb.net/qr-tracker?retryWrites=true&w=majority
JWT_SECRET=your-secure-jwt-secret-key
FRONTEND_URL=https://your-vercel-domain.vercel.app
NODE_ENV=production
```

## ✅ Ready?

Once you have:
1. ✅ MongoDB connection string (MONGODB_URI)
2. ✅ JWT secret (JWT_SECRET)
3. ✅ Frontend domain (will get from Vercel)

You'll be ready to deploy!

---

## Troubleshooting

**Q: Connection timeout?**
- Make sure you whitelisted your IP in Network Access
- Check that your password is correct in the connection string

**Q: Authentication failed?**
- Verify your username and password are correct
- Make sure the password is URL-encoded if it has special characters
- You can reset the password in Database Access

**Q: Can't find the connection string?**
- Go to Clusters → Connect → Drivers → Node.js
- Make sure you're copying the full string including `mongodb+srv://`

---

**Once ready, provide your MONGODB_URI and JWT_SECRET and I'll deploy everything to Vercel!**
