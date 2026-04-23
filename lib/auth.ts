import jwt from 'jsonwebtoken';
import { NextRequest, NextResponse } from 'next/server';

export interface DecodedUser {
  id: string;
  role: string;
}

export function protect(req: NextRequest): { success: boolean; user?: DecodedUser; errorResponse?: NextResponse } {
  try {
    const authHeader = req.headers.get('authorization');
    const token = authHeader?.split(' ')[1];

    if (!token) {
      return {
        success: false,
        errorResponse: NextResponse.json({ success: false, message: 'No token provided' }, { status: 401 }),
      };
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key') as DecodedUser;
    
    return { success: true, user: decoded };
  } catch (error) {
    return {
      success: false,
      errorResponse: NextResponse.json({ success: false, message: 'Invalid token' }, { status: 401 }),
    };
  }
}

export function authorize(user: DecodedUser, ...roles: string[]): NextResponse | null {
  if (!roles.includes(user.role)) {
    return NextResponse.json({ success: false, message: 'Not authorized to perform this action' }, { status: 403 });
  }
  return null;
}
