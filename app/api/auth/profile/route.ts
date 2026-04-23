import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import User from '@/lib/models/User';
import { protect } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const authResult = protect(req);
    if (!authResult.success) {
      return authResult.errorResponse;
    }

    await connectToDatabase();
    const user = await User.findById(authResult.user?.id);

    if (!user) {
      return NextResponse.json({
        success: false,
        message: 'User not found',
      }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      user,
    });
  } catch (error: any) {
    console.error(error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Internal server error',
    }, { status: 500 });
  }
}
