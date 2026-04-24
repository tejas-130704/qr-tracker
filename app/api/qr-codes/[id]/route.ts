import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import QRCode from '@/lib/models/QRCode';
import Scan from '@/lib/models/Scan';
import { protect } from '@/lib/auth';

import QRScanStats from '@/lib/models/QRScanStats';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const authResult = protect(req);
    if (!authResult.success) return authResult.errorResponse;

    await connectToDatabase();
    const resolvedParams = await params;
    const { id } = resolvedParams;
    const qrCode = await QRCode.findById(id);

    if (!qrCode) {
      return NextResponse.json({ success: false, message: 'QR Code not found' }, { status: 404 });
    }

    const stats = await QRScanStats.findOne({ qr_id: qrCode.shortId });
    const count = stats ? stats.total_count : 0;

    // Synthesize a single data point for the chart using the QR's creation date or stats update date
    // This ensures the AreaChart in the dashboard doesn't crash while adapting to the new counter-only schema
    const dateStr = (stats ? stats.updatedAt : qrCode.createdAt).toISOString().split('T')[0];
    
    const analytics = [
      {
        date: dateStr,
        scans: count,
        uniqueScans: count
      }
    ];

    const qrData = {
      ...qrCode.toObject(),
      totalScans: count,
      uniqueScans: count,
      scans: count,
      analytics
    };

    return NextResponse.json({ success: true, data: qrData });
  } catch (error: any) {
    console.error(error);
    return NextResponse.json({ success: false, message: error.message || 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const authResult = protect(req);
    if (!authResult.success) return authResult.errorResponse;

    await connectToDatabase();
    const resolvedParams = await params;
    const { id } = resolvedParams;
    const qrCode = await QRCode.findByIdAndDelete(id);

    if (!qrCode) {
      return NextResponse.json({ success: false, message: 'QR Code not found' }, { status: 404 });
    }

    await Scan.deleteMany({ qrId: id });

    return NextResponse.json({ success: true, message: 'QR Code deleted successfully' });
  } catch (error: any) {
    console.error(error);
    return NextResponse.json({ success: false, message: error.message || 'Internal server error' }, { status: 500 });
  }
}
