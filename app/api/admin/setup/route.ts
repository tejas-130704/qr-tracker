import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import User from '@/lib/models/User';

export async function GET() {
  try {
    await connectToDatabase();

    const adminEmail = 'admin@qrtracker.com';
    const adminExists = await User.findOne({ email: adminEmail });
    
    if (adminExists) {
      return NextResponse.json({
        success: true,
        message: 'Admin account already exists!',
        credentials: {
          email: adminEmail,
          password: 'Password123!',
          note: 'If you changed the password, use that instead.',
        }
      });
    }

    // Creating initial admin user
    const adminUser = new User({
      name: 'System Admin',
      email: adminEmail,
      password: 'Password123!',
      role: 'admin',
    });

    await adminUser.save();

    return NextResponse.json({
      success: true,
      message: 'Default admin account has been created successfully.',
      credentials: {
        email: adminEmail,
        password: 'Password123!',
      }
    }, { status: 201 });
  } catch (error: any) {
    console.error('Failed to seed admin:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Error occurred while creating admin',
    }, { status: 500 });
  }
}
