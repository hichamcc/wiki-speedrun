import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma.js';

// Use Node.js runtime for Prisma
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const startArticle = searchParams.get('startArticle');
    const targetArticle = searchParams.get('targetArticle');
    const difficulty = searchParams.get('difficulty');
    const limit = parseInt(searchParams.get('limit') || '10');

    let where = {};

    if (startArticle && targetArticle) {
      where = {
        startArticle,
        targetArticle
      };
    } else if (difficulty) {
      where = {
        difficulty: parseInt(difficulty)
      };
    }

    const records = await prisma.speedrunRecord.findMany({
      where,
      orderBy: [
        { clicks: 'asc' },
        { durationSeconds: 'asc' }
      ],
      take: limit
    });

    return NextResponse.json({
      success: true,
      records
    });

  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch leaderboard: ' + error.message },
      { status: 500 }
    );
  }
}
