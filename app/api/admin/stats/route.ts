import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import QRCode from '@/lib/models/QRCode';
import Scan from '@/lib/models/Scan';
import { protect, authorize } from '@/lib/auth';

import QRScanStats from '@/lib/models/QRScanStats';

export async function GET(req: NextRequest) {
  try {
    const authResult = protect(req);
    if (!authResult.success) return authResult.errorResponse;

    const authCheck = authorize(authResult.user!, 'admin');
    if (authCheck) return authCheck;

    await connectToDatabase();

    const totalQRCodes = await QRCode.countDocuments();

    const scanStats = await QRScanStats.aggregate([
      {
        $group: {
          _id: null,
          totalScans: { $sum: '$total_count' },
        },
      },
    ]);

    const totalScans = scanStats[0]?.totalScans || 0;

    const topQRsData = await QRScanStats.find()
      .sort({ total_count: -1, createdAt: -1 })
      .limit(10)
      .lean();

    const topQRs = topQRsData.map(stat => ({
      shortId: stat.qr_id,
      totalScans: stat.total_count
    }));

    const recentScansData = await QRScanStats.find({ total_count: { $gt: 0 } })
      .sort({ updatedAt: -1 })
      .limit(20)
      .lean();

    const recentScans = recentScansData.map(stat => ({
      shortId: stat.qr_id,
      timestamp: stat.updatedAt
    }));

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
