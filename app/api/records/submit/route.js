import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma.js';

// Use Node.js runtime for Prisma
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request) {
  try {
    const body = await request.json();
    const { playerName, startArticle, targetArticle, difficulty, clicks, durationSeconds, path } = body;

    // Validate input
    if (!playerName || !startArticle || !targetArticle || clicks === undefined || durationSeconds === undefined || !path) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Check if this is a record for this challenge
    const existingRecords = await prisma.speedrunRecord.findMany({
      where: {
        startArticle,
        targetArticle,
      },
      orderBy: [
        { clicks: 'asc' },
        { durationSeconds: 'asc' }
      ],
      take: 1
    });

    const isShortestPath = existingRecords.length === 0 || clicks < existingRecords[0].clicks;
    const isFastestTime = existingRecords.length === 0 ||
      (clicks === existingRecords[0].clicks && durationSeconds < existingRecords[0].durationSeconds);

    // Save the record
    const record = await prisma.speedrunRecord.create({
      data: {
        playerName: playerName.trim(),
        startArticle,
        targetArticle,
        difficulty: difficulty || 0,
        clicks,
        durationSeconds,
        path
      }
    });

    return NextResponse.json({
      success: true,
      record,
      isShortestPath,
      isFastestTime
    });

  } catch (error) {
    console.error('Error submitting record:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to submit record: ' + error.message },
      { status: 500 }
    );
  }
}
