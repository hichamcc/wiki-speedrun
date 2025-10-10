import prisma from '../../lib/prisma.js'

// Serverless function to submit a speedrun record
// Works with both Vercel and Netlify

export default async function handler(req, res) {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

  // Handle preflight
  if (req.method === 'OPTIONS') {
    return res.status(200).end()
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const {
      playerName,
      startArticle,
      targetArticle,
      difficulty,
      clicks,
      durationSeconds,
      path
    } = req.body

    // Validation
    if (!playerName || playerName.trim().length < 2) {
      return res.status(400).json({ error: 'Player name must be at least 2 characters' })
    }

    if (!startArticle || !targetArticle) {
      return res.status(400).json({ error: 'Start and target articles are required' })
    }

    if (!difficulty || difficulty < 1 || difficulty > 5) {
      return res.status(400).json({ error: 'Difficulty must be between 1 and 5' })
    }

    if (!clicks || clicks < 1) {
      return res.status(400).json({ error: 'Clicks must be at least 1' })
    }

    if (!durationSeconds || durationSeconds < 1) {
      return res.status(400).json({ error: 'Duration must be at least 1 second' })
    }

    if (!path || !Array.isArray(path) || path.length < 2) {
      return res.status(400).json({ error: 'Path must be an array with at least 2 articles' })
    }

    // Create record
    const record = await prisma.speedrunRecord.create({
      data: {
        playerName: playerName.trim(),
        startArticle,
        targetArticle,
        difficulty,
        clicks,
        durationSeconds,
        path
      }
    })

    // Check if it's a record
    const bestClicks = await prisma.speedrunRecord.findFirst({
      where: {
        startArticle: { equals: startArticle, mode: 'insensitive' },
        targetArticle: { equals: targetArticle, mode: 'insensitive' }
      },
      orderBy: { clicks: 'asc' }
    })

    const bestTime = await prisma.speedrunRecord.findFirst({
      where: {
        startArticle: { equals: startArticle, mode: 'insensitive' },
        targetArticle: { equals: targetArticle, mode: 'insensitive' }
      },
      orderBy: { durationSeconds: 'asc' }
    })

    return res.status(201).json({
      success: true,
      record,
      isShortestPath: bestClicks?.clicks === clicks,
      isFastestTime: bestTime?.durationSeconds === durationSeconds
    })
  } catch (error) {
    console.error('Error submitting record:', error)
    return res.status(500).json({ error: 'Failed to submit record' })
  }
}
