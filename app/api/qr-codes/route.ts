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

export async function GET(req: NextRequest) {
  try {
    const authResult = protect(req);
    if (!authResult.success) return authResult.errorResponse;

    await connectToDatabase();
    const userId = authResult.user?.id;
    const qrCodes = await QRCode.find({ userId }).sort({ createdAt: -1 });

    return NextResponse.json({ success: true, data: qrCodes });
  } catch (error: any) {
    console.error(error);
    return NextResponse.json({ success: false, message: error.message || 'Internal server error' }, { status: 500 });
  }
}
