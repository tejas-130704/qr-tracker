// scripts/reset-admin.mjs
// Run with: node scripts/reset-admin.mjs

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { config } from 'dotenv';
import { resolve } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Load .env.local
config({ path: resolve(__dirname, '../.env.local') });

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('❌ MONGODB_URI not found in .env.local');
  process.exit(1);
}

const UserSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  name: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  createdAt: { type: Date, default: Date.now },
});

const User = mongoose.models.User || mongoose.model('User', UserSchema);

const NEW_EMAIL = 'admin@gmail.com';
const NEW_PASSWORD = 'Pass12345';
const NEW_NAME = 'Admin';

async function resetAdmin() {
  try {
    console.log('🔗 Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected!\n');

    // Hash manually — used for both update and create paths
    // findOneAndUpdate bypasses pre-save hook, so we hash manually here.
    // For new user via save(), we skip manual hash and set via direct field
    // to let the pre-save hook do it — so we store plaintext only for new docs.
    const hashedPassword = await bcrypt.hash(NEW_PASSWORD, 10);

    // Try to update existing admin (findOneAndUpdate skips pre-save hook, so hash manually)
    const existing = await User.findOneAndUpdate(
      { role: 'admin' },
      { email: NEW_EMAIL, password: hashedPassword, name: NEW_NAME },
      { new: true }
    );

    if (existing) {
      console.log('✅ Admin credentials updated!');
      console.log(`   Email:    ${NEW_EMAIL}`);
      console.log(`   Password: ${NEW_PASSWORD}`);
      console.log(`   Role:     admin`);
    } else {
      // No admin exists — create one using the already-hashed password.
      // The script's inline schema has NO pre-save hook, so we must hash manually.
      const newAdmin = new User({
        email: NEW_EMAIL,
        password: hashedPassword,  // already bcrypt-hashed above
        name: NEW_NAME,
        role: 'admin',
      });
      await newAdmin.save();
      console.log('✅ New admin user created!');
      console.log(`   Email:    ${NEW_EMAIL}`);
      console.log(`   Password: ${NEW_PASSWORD}`);
      console.log(`   Role:     admin`);
    }

  } catch (err) {
    console.error('❌ Error:', err.message);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Disconnected from MongoDB.');
    process.exit(0);
  }
}

resetAdmin();
