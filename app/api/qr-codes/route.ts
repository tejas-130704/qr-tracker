import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import QRCode from '@/lib/models/QRCode';
import { generateShortId, validateUrl } from '@/lib/helpers';
import { protect } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const authResult = protect(req);
    if (!authResult.success) return authResult.errorResponse;

    await connectToDatabase();
    const body = await req.json();
    const { originalUrl, shortId: customShortId } = body;
    const userId = authResult.user?.id;

    if (!originalUrl) {
      return NextResponse.json({ success: false, message: 'Original URL is required' }, { status: 400 });
    }

    if (!validateUrl(originalUrl)) {
      return NextResponse.json({ success: false, message: 'Invalid URL format' }, { status: 400 });
    }

    let shortId = customShortId;
    if (!shortId) {
      shortId = generateShortId();
      while (await QRCode.findOne({ shortId })) {
        shortId = generateShortId();
      }
    } else {
      const existing = await QRCode.findOne({ shortId });
      if (existing) {
        return NextResponse.json({ success: false, message: 'This short ID is already taken' }, { status: 400 });
      }
    }

    const qrCode = new QRCode({ userId, originalUrl, shortId });
    await qrCode.save();

    return NextResponse.json({ success: true, data: qrCode }, { status: 201 });
  } catch (error: any) {
    console.error(error);
    return NextResponse.json({ success: false, message: error.message || 'Internal server error' }, { status: 500 });
  }
}

import QRScanStats from '@/lib/models/QRScanStats';

export async function GET(req: NextRequest) {
  try {
    const authResult = protect(req);
    if (!authResult.success) return authResult.errorResponse;

    await connectToDatabase();
    const userId = authResult.user?.id;
    const qrCodes = await QRCode.find({ userId }).sort({ createdAt: -1 });

    // Fetch stats for all these QR codes
    const qrIds = qrCodes.map(qr => qr.shortId);
    const stats = await QRScanStats.find({ qr_id: { $in: qrIds } });
    
    // Create a map for quick lookup
    const statsMap = stats.reduce((acc: any, stat: any) => {
      acc[stat.qr_id] = stat.total_count;
      return acc;
    }, {});

    // Attach stats to the qr code objects
    const dataWithStats = qrCodes.map(qr => {
      const qrObj = qr.toObject();
      const count = statsMap[qr.shortId] || 0;
      return {
        ...qrObj,
        totalScans: count,
        uniqueScans: count,
        scans: count
      };
    });

    return NextResponse.json({ success: true, data: dataWithStats });
  } catch (error: any) {
    console.error(error);
    return NextResponse.json({ success: false, message: error.message || 'Internal server error' }, { status: 500 });
  }
}
