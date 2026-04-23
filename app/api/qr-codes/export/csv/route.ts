import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import QRCode from '@/lib/models/QRCode';
import { protect } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const authResult = protect(req);
    if (!authResult.success) return authResult.errorResponse;

    await connectToDatabase();
    // In original code it exported all QRCodes, but it's likely better to export the user's
    // I will respect original code `await QRCode.find()` per qrController.js line 218 but ideally filtered by user
    const qrCodes = await QRCode.find();

    const csv = [
      ['Short ID', 'Original URL', 'Total Scans', 'Unique Scans', 'Created Date'],
      ...qrCodes.map((qr) => [
        qr.shortId,
        qr.originalUrl,
        qr.totalScans || 0,
        qr.uniqueScans || 0,
        new Date(qr.createdAt).toISOString(),
      ]),
    ]
      .map((row) => row.map((cell) => `"${cell}"`).join(','))
      .join('\n');

    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': 'attachment; filename=qr-codes.csv',
      },
    });
  } catch (error: any) {
    console.error(error);
    return NextResponse.json({ success: false, message: error.message || 'Internal server error' }, { status: 500 });
  }
}
