import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Scan from '@/lib/models/Scan';
import { protect, authorize } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const authResult = protect(req);
    if (!authResult.success) return authResult.errorResponse;

    const authCheck = authorize(authResult.user!, 'admin');
    if (authCheck) return authCheck;

    await connectToDatabase();
    
    const { searchParams } = new URL(req.url);
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    const query: any = {};
    if (startDate || endDate) {
      query.timestamp = {};
      if (startDate) query.timestamp.$gte = new Date(startDate);
      if (endDate) query.timestamp.$lte = new Date(endDate);
    }

    const scans = await Scan.aggregate([
      { $match: query },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$timestamp' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const topCountries = await Scan.aggregate([
      { $match: { ...query, country: { $exists: true, $ne: null } } },
      {
        $group: {
          _id: '$country',
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    return NextResponse.json({
      success: true,
      data: {
        scans,
        topCountries,
      },
    });
  } catch (error: any) {
    console.error(error);
    return NextResponse.json({ success: false, message: error.message || 'Internal server error' }, { status: 500 });
  }
}
