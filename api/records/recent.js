import prisma from '../../lib/prisma.js'

// Serverless function to get recent records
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
    const { limit = '20', difficulty } = req.query

    const limitNum = parseInt(limit, 10)
    if (isNaN(limitNum) || limitNum < 1 || limitNum > 100) {
      return res.status(400).json({ error: 'Limit must be between 1 and 100' })
    }

    const where = {}
    if (difficulty) {
      const diffNum = parseInt(difficulty, 10)
      if (!isNaN(diffNum) && diffNum >= 1 && diffNum <= 5) {
        where.difficulty = diffNum
      }
    }

    // Get recent records
    const records = await prisma.speedrunRecord.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: limitNum,
      select: {
        id: true,
        playerName: true,
        startArticle: true,
        targetArticle: true,
        difficulty: true,
        clicks: true,
        durationSeconds: true,
        createdAt: true
      }
    })

    return res.status(200).json({
      success: true,
      records
    })
  } catch (error) {
    console.error('Error fetching recent records:', error)
    return res.status(500).json({ error: 'Failed to fetch recent records' })
  }
}
