import { NextResponse } from 'next/server';

export async function GET(request) {
  return NextResponse.json({
    success: true,
    message: 'Test endpoint working',
    runtime: 'auto',
    timestamp: new Date().toISOString()
  });
}
