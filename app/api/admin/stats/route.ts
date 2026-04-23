import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import QRCode from '@/lib/models/QRCode';
import Scan from '@/lib/models/Scan';
import { protect, authorize } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const authResult = protect(req);
    if (!authResult.success) return authResult.errorResponse;

    const authCheck = authorize(authResult.user!, 'admin');
    if (authCheck) return authCheck;

    await connectToDatabase();

    const totalQRCodes = await QRCode.countDocuments();

    const scanStats = await Scan.aggregate([
      {
        $group: {
          _id: null,
          totalScans: { $sum: 1 },
        },
      },
    ]);

    const totalScans = scanStats[0]?.totalScans || 0;

    const topQRs = await QRCode.find()
      .sort({ totalScans: -1, createdAt: -1 })
      .limit(10)
      .select('shortId totalScans')
      .lean();

    const recentScans = await Scan.find()
      .sort({ timestamp: -1 })
      .limit(20)
      .select('shortId timestamp')
      .lean();

    return NextResponse.json({
      success: true,
      data: {
        totalQRCodes,
        totalScans,
        topQRs,
        recentScans,
      },
    });
  } catch (error: any) {
    console.error(error);
    return NextResponse.json({ success: false, message: error.message || 'Internal server error' }, { status: 500 });
  }
}
