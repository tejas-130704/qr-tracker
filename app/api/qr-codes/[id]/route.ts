import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import QRCode from '@/lib/models/QRCode';
import Scan from '@/lib/models/Scan';
import { protect } from '@/lib/auth';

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

    const analytics = await Scan.aggregate([
      { $match: { qrId: qrCode._id } },
      {
        $group: {
          _id: {
            date: { $dateToString: { format: '%Y-%m-%d', date: '$timestamp' } },
            visitorId: '$visitorId'
          },
          scans: { $sum: 1 },
        },
      },
      {
        $group: {
          _id: '$_id.date',
          totalScans: { $sum: '$scans' },
          uniqueScans: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          date: '$_id',
          scans: '$totalScans',
          uniqueScans: 1,
          _id: 0,
        },
      },
    ]);

    return NextResponse.json({ success: true, data: { ...qrCode.toObject(), analytics } });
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
