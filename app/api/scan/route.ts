import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import QRScanStats from '@/lib/models/QRScanStats';
import QRCode from '@/lib/models/QRCode';

export async function POST(request: Request) {
  try {
    const { qr_id, device_id } = await request.json();

    if (!qr_id || !device_id) {
      return NextResponse.json(
        { error: 'qr_id and device_id are required' },
        { status: 400 }
      );
    }

    await connectToDatabase();

    // Find the original QR Code to get the redirectUrl
    const qrCode = await QRCode.findOne({ shortId: qr_id });
    
    // Default fallback if not found, though ideally it should always exist
    const redirectUrl = qrCode ? qrCode.originalUrl : '/';

    // Find or create stats record
    let stats = await QRScanStats.findOne({ qr_id });
    
    if (!stats) {
      stats = await QRScanStats.create({ 
        qr_id, 
        total_count: 0, 
        unique_devices: [] 
      });
    }

    const isNewDevice = !stats.unique_devices.includes(device_id);

    if (isNewDevice) {
      // Atomic update to avoid race conditions
      stats = await QRScanStats.findOneAndUpdate(
        { qr_id, unique_devices: { $ne: device_id } },
        {
          $inc: { total_count: 1 },
          $push: { unique_devices: device_id }
        },
        { new: true } // return updated document
      ) || stats; // fallback to current stats if somehow another request updated it right before
    }

    return NextResponse.json({
      total_count: stats.total_count,
      isNewDevice,
      redirectUrl
    });

  } catch (error) {
    console.error('Error in /api/scan:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
