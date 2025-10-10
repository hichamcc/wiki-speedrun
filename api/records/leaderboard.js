import prisma from '../../lib/prisma.js'

// Serverless function to get leaderboard for a specific challenge
// Works with both Vercel and Netlify

export default async function handler(req, res) {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

  // Handle preflight
  if (req.method === 'OPTIONS') {
    return res.status(200).end()
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const { startArticle, targetArticle, limit = '10' } = req.query

    if (!startArticle || !targetArticle) {
      return res.status(400).json({ error: 'Start and target articles are required' })
    }

    const limitNum = parseInt(limit, 10)
    if (isNaN(limitNum) || limitNum < 1 || limitNum > 100) {
      return res.status(400).json({ error: 'Limit must be between 1 and 100' })
    }

    // Get records for this challenge
    const records = await prisma.speedrunRecord.findMany({
      where: {
        startArticle: { equals: startArticle, mode: 'insensitive' },
        targetArticle: { equals: targetArticle, mode: 'insensitive' }
      },
      orderBy: [
        { clicks: 'asc' },
        { durationSeconds: 'asc' },
        { createdAt: 'asc' }
      ],
      take: limitNum,
      select: {
        id: true,
        playerName: true,
        clicks: true,
        durationSeconds: true,
        createdAt: true
      }
    })

    // Get best values
    const bestClicks = records.length > 0 ? records[0].clicks : null
    const bestTime = await prisma.speedrunRecord.findFirst({
      where: {
        startArticle: { equals: startArticle, mode: 'insensitive' },
        targetArticle: { equals: targetArticle, mode: 'insensitive' }
      },
      orderBy: { durationSeconds: 'asc' }
    })

    // Mark records
    const markedRecords = records.map(record => ({
      ...record,
      isShortestPath: record.clicks === bestClicks,
      isFastestTime: record.durationSeconds === bestTime?.durationSeconds
    }))

    return res.status(200).json({
      success: true,
      records: markedRecords,
      stats: {
        totalAttempts: await prisma.speedrunRecord.count({
          where: {
            startArticle: { equals: startArticle, mode: 'insensitive' },
            targetArticle: { equals: targetArticle, mode: 'insensitive' }
          }
        }),
        bestClicks,
        bestTime: bestTime?.durationSeconds || null
      }
    })
  } catch (error) {
    console.error('Error fetching leaderboard:', error)
    return res.status(500).json({ error: 'Failed to fetch leaderboard' })
  }
}
