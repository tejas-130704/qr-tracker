import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import QRCode from '@/lib/models/QRCode';
import Scan from '@/lib/models/Scan';
import { getClientIp } from '@/lib/helpers';

export async function GET(req: NextRequest, { params }: { params: Promise<{ shortId: string }> }) {
  try {
    await connectToDatabase();
    const resolvedParams = await params;
    const { shortId } = resolvedParams;
    const { searchParams } = new URL(req.url);
    const visitorId = searchParams.get('vid') || 'anonymous';
    const jsonWanted = searchParams.get('json') === 'true';

    const qrCode = await QRCode.findOne({ shortId });

    if (!qrCode) {
      return new NextResponse('QR Code not found', { status: 404 });
    }

    const ua = req.headers.get('user-agent') || '';
    const isBot = /bot|crawler|spider|crawling/i.test(ua);

    let isNewScan = false;
    let sendTotalScans = qrCode.totalScans || 0;

    if (!isBot) {
      const clientIp = getClientIp(req);

      const existingScan = await Scan.findOne({
        qrId: qrCode._id,
        ipAddress: clientIp
      });

      if (!existingScan) {
        const scan = new Scan({
          qrId: qrCode._id,
          shortId,
          visitorId,
          ipAddress: clientIp,
          userAgent: ua,
          referrer: req.headers.get('referer'),
        });
        scan.save().catch(console.error);

        await QRCode.updateOne(
          { _id: qrCode._id },
          {
             $inc: {
               totalScans: 1,
               uniqueScans: 1
             }
          }
        );
        isNewScan = true;
        sendTotalScans += 1;
      }
    }

    const wantsJson = jsonWanted || req.headers.get('accept')?.includes('application/json');

    if (wantsJson) {
      return NextResponse.json({
        success: true,
        data: {
          originalUrl: qrCode.originalUrl,
          totalScans: sendTotalScans,
          isNewScan
        }
      });
    }

    return NextResponse.redirect(qrCode.originalUrl, 302);
  } catch (error: any) {
    console.error(error);
    return NextResponse.json({ success: false, message: error.message || 'Internal server error' }, { status: 500 });
  }
}
