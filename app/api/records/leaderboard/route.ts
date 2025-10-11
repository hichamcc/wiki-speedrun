import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma.js';

export const runtime = 'nodejs';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const startArticle = searchParams.get('startArticle');
    const targetArticle = searchParams.get('targetArticle');
    const difficulty = searchParams.get('difficulty');
    const limit = parseInt(searchParams.get('limit') || '10', 10);

    let where: any = {};

    if (startArticle && targetArticle) {
      where = {
        startArticle,
        targetArticle
      };
    } else if (difficulty) {
      where = {
        difficulty: parseInt(difficulty, 10)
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

  } catch (error: any) {
    console.error('Error fetching leaderboard:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch leaderboard: ' + (error?.message || 'Unknown error') },
      { status: 500 }
    );
  }
}
