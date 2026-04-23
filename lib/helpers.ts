import crypto from 'crypto';
import { NextRequest } from 'next/server';

export function generateShortId(length = 8) {
  return crypto.randomBytes(length).toString('hex').substring(0, length);
}

export function validateUrl(url: string) {
  try {
    new URL(url);
    return true;
  } catch (error) {
    return false;
  }
}

export async function getGeolocation(ipAddress: string) {
  try {
    // Using ip-api.com free tier (with rate limit consideration)
    const response = await fetch(`http://ip-api.com/json/${ipAddress}?fields=country,city,lat,lon,status`);
    const data = await response.json();
    
    if (data.status === 'success') {
      return {
        country: data.country,
        city: data.city,
        latitude: data.lat,
        longitude: data.lon,
      };
    }
  } catch (error) {
    console.error('Geolocation fetch error:', error);
  }
  
  return null;
}

export function getClientIp(req: NextRequest) {
  const forwardedFor = req.headers.get('x-forwarded-for');
  if (forwardedFor) {
    return forwardedFor.split(',')[0].trim();
  }
  const realIp = req.headers.get('x-real-ip');
  if (realIp) {
    return realIp;
  }
  return 'unknown';
}
