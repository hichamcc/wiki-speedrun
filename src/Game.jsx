import { useState, useEffect, useRef } from 'react'

function Game({ startArticle, targetArticle, difficulty, onExit }) {
  const [currentArticle, setCurrentArticle] = useState(startArticle)
  const [path, setPath] = useState([startArticle])
  const [clicks, setClicks] = useState(0)
  const [startTime] = useState(Date.now())
  const [elapsedTime, setElapsedTime] = useState(0)
  const [isWon, setIsWon] = useState(false)
  const [loading, setLoading] = useState(false)
  const [articleContent, setArticleContent] = useState('')
  const [error, setError] = useState(null)
  const contentRef = useRef(null)

  // Record submission state
  const [playerName, setPlayerName] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [recordInfo, setRecordInfo] = useState(null)

  // Timer logic
  useEffect(() => {
    if (isWon) return

    const timer = setInterval(() => {
      setElapsedTime(Math.floor((Date.now() - startTime) / 1000))
    }, 1000)

    return () => clearInterval(timer)
  }, [startTime, isWon])

  // Format time as MM:SS
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  // Fetch Wikipedia article
  useEffect(() => {
    const fetchArticle = async () => {
      setLoading(true)
      setError(null)

      try {
        console.log('Fetching Wikipedia article:', currentArticle)

        const response = await fetch(
          `https://en.wikipedia.org/w/api.php?` +
          `action=parse&page=${encodeURIComponent(currentArticle)}&` +
          `format=json&origin=*&prop=text`
        )

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }

        const data = await response.json()
        console.log('Wikipedia API response:', data)

        if (data.error) {
          setError(`Article "${currentArticle}" not found`)
          setArticleContent('')
        } else if (data.parse && data.parse.text) {
          setArticleContent(data.parse.text['*'])

          // Check if we've reached the target
          if (currentArticle.toLowerCase().replace(/_/g, ' ') ===
              targetArticle.toLowerCase().replace(/_/g, ' ')) {
            setIsWon(true)
          }
        } else {
          setError('Invalid response from Wikipedia API')
          setArticleContent('')
        }
      } catch (err) {
        console.error('Error fetching article:', err)
        setError(`Failed to load article: ${err.message}. Please check your connection.`)
        setArticleContent('')
      } finally {
        setLoading(false)
      }
    }

    fetchArticle()
  }, [currentArticle, targetArticle])

  // Handle link clicks
  useEffect(() => {
    if (!contentRef.current) return

    const handleClick = (e) => {
      const link = e.target.closest('a')
      if (!link) return

      const href = link.getAttribute('href')
      if (!href) return

      // Only allow /wiki/ links (actual articles)
      if (href.startsWith('/wiki/') &&
          !href.includes(':') && // Exclude Special:, Help:, File:, etc.
          !href.includes('#')) { // Exclude section links

        e.preventDefault()

        // Extract article name from URL
        const articleName = decodeURIComponent(href.replace('/wiki/', ''))

        // Add to path and increment clicks
        setPath(prev => [...prev, articleName])
        setClicks(prev => prev + 1)
        setCurrentArticle(articleName)

        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    }

    const content = contentRef.current
    content.addEventListener('click', handleClick)

    return () => content.removeEventListener('click', handleClick)
  }, [articleContent])

  // Go back to previous article
  const handleBack = () => {
    if (path.length > 1) {
      const newPath = [...path]
      newPath.pop()
      setPath(newPath)
      setCurrentArticle(newPath[newPath.length - 1])
      if (clicks > 0) setClicks(prev => prev - 1)
    }
  }

  // Share results
  const handleShare = () => {
    const shareText =
      `Wiki Speedrun: ${startArticle} → ${targetArticle}\n` +
      `Time: ${formatTime(elapsedTime)}\n` +
      `Clicks: ${clicks}\n` +
      `Path: ${path.join(' → ')}`

    navigator.clipboard.writeText(shareText)
      .then(() => alert('Results copied to clipboard!'))
      .catch(() => alert('Failed to copy results'))
  }

  // Play again
  const handlePlayAgain = () => {
    onExit()
  }

  // Submit record to leaderboard
  const handleSubmitRecord = async (e) => {
    e.preventDefault()
    if (!playerName.trim()) {
      alert('Please enter your name')
      return
    }

    setSubmitting(true)

    try {
      const API_URL = import.meta.env.PROD ? '/api' : 'http://localhost:8888/api'

      const response = await fetch(`${API_URL}/records/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerName: playerName.trim(),
          startArticle,
          targetArticle,
          difficulty: difficulty || 1,
          clicks,
          durationSeconds: elapsedTime,
          path
        })
      })

      const data = await response.json()

      if (data.success) {
        setRecordInfo(data)
        setSubmitted(true)
      } else {
        alert('Failed to submit record: ' + (data.error || 'Unknown error'))
      }
    } catch (error) {
      console.error('Error submitting record:', error)
      alert('Failed to submit record. Make sure your API is deployed or running locally.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="sticky top-0 bg-white shadow-md z-50">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-3">
            <div className="text-lg font-semibold text-gray-800">
              <span className="text-indigo-600">{startArticle}</span>
              <span className="text-gray-400 mx-2">→</span>
              <span className="text-green-600">{targetArticle}</span>
            </div>
            <button
              onClick={onExit}
              className="px-4 py-2 text-sm bg-gray-200 hover:bg-gray-300 rounded-lg transition-colors"
            >
              Exit
            </button>
          </div>

          {/* Stats */}
          <div className="flex items-center justify-between">
            <div className="flex gap-6">
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">Time:</span>
                <span className="text-lg font-mono font-bold text-indigo-600">
                  {formatTime(elapsedTime)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">Clicks:</span>
                <span className="text-lg font-mono font-bold text-indigo-600">
                  {clicks}
                </span>
              </div>
            </div>
            <button
              onClick={handleBack}
              disabled={path.length <= 1}
              className={`px-4 py-2 text-sm rounded-lg transition-colors ${
                path.length > 1
                  ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }`}
            >
              ← Back
            </button>
          </div>

          {/* Breadcrumb */}
          <div className="mt-3 text-sm text-gray-600 overflow-x-auto whitespace-nowrap pb-2">
            {path.map((article, index) => (
              <span key={index}>
                {index > 0 && <span className="text-gray-400 mx-1">→</span>}
                <span className={index === path.length - 1 ? 'font-semibold text-indigo-600' : ''}>
                  {article}
                </span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-4 py-6">
        {loading && (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
            {error}
            <button
              onClick={handleBack}
              className="ml-4 text-sm underline hover:no-underline"
            >
              Go back
            </button>
          </div>
        )}

        {!loading && !error && articleContent && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div
              ref={contentRef}
              className="prose max-w-none"
              dangerouslySetInnerHTML={{ __html: articleContent }}
            />
          </div>
        )}
      </div>

      {/* Win Modal */}
      {isWon && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <h2 className="text-3xl font-bold text-center text-green-600 mb-4">
              🎉 You Won!
            </h2>

            {/* Stats */}
            <div className="space-y-3 mb-6">
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-gray-600">Time:</span>
                <span className="font-mono font-bold text-lg">{formatTime(elapsedTime)}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-gray-600">Clicks:</span>
                <span className="font-mono font-bold text-lg">{clicks}</span>
              </div>
              <div className="py-2">
                <span className="text-gray-600 block mb-2">Path taken:</span>
                <div className="text-sm text-gray-700 bg-gray-50 rounded p-3 max-h-32 overflow-y-auto">
                  {path.join(' → ')}
                </div>
              </div>
            </div>

            {/* Record Submission Form */}
            {!submitted ? (
              <form onSubmit={handleSubmitRecord} className="mb-6 border-t pt-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-3">
                  Submit to Leaderboard
                </h3>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Your Name
                  </label>
                  <input
                    type="text"
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value)}
                    placeholder="Enter your name"
                    maxLength={50}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
                    disabled={submitting}
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting || !playerName.trim()}
                  className={`w-full py-3 rounded-lg font-semibold transition-colors ${
                    submitting || !playerName.trim()
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-green-600 text-white hover:bg-green-700'
                  }`}
                >
                  {submitting ? 'Submitting...' : '📊 Submit to Leaderboard'}
                </button>
              </form>
            ) : (
              <div className="mb-6 border-t pt-6">
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
                  <h3 className="text-lg font-semibold text-green-800 mb-2">
                    ✓ Record Submitted!
                  </h3>
                  {recordInfo && (
                    <div className="text-sm text-green-700 space-y-1">
                      {recordInfo.isShortestPath && (
                        <div className="font-bold">🏆 NEW RECORD: Shortest Path!</div>
                      )}
                      {recordInfo.isFastestTime && (
                        <div className="font-bold">⚡ NEW RECORD: Fastest Time!</div>
                      )}
                      {!recordInfo.isShortestPath && !recordInfo.isFastestTime && (
                        <div>Your record has been saved to the leaderboard!</div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button
                onClick={handleShare}
                className="flex-1 bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
              >
                📋 Share
              </button>
              <button
                onClick={handlePlayAgain}
                className="flex-1 bg-gray-600 text-white py-3 rounded-lg font-semibold hover:bg-gray-700 transition-colors"
              >
                🔄 Play Again
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Game
