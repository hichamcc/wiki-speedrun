'use client'

import { useState, useEffect, useRef } from 'react'

export default function Game({ startArticle, targetArticle, difficulty, onExit }) {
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
  const [leaderboard, setLeaderboard] = useState([])
  const [loadingLeaderboard, setLoadingLeaderboard] = useState(false)
  const [showShareMenu, setShowShareMenu] = useState(false)
  const [autoBackCountdown, setAutoBackCountdown] = useState(null)

  // Timer logic
  useEffect(() => {
    if (isWon) return

    const timer = setInterval(() => {
      setElapsedTime(Math.floor((Date.now() - startTime) / 1000))
    }, 1000)

    return () => clearInterval(timer)
  }, [startTime, isWon])

  // Fetch leaderboard ONLY when player wins (not on game start)
  useEffect(() => {
    if (!isWon) return // Only fetch when won

    const fetchLeaderboard = async () => {
      setLoadingLeaderboard(true)
      try {
        const response = await fetch(
          `/api/records/leaderboard?startArticle=${encodeURIComponent(startArticle)}&targetArticle=${encodeURIComponent(targetArticle)}&limit=5`
        )
        const data = await response.json()
        if (data.success) {
          setLeaderboard(data.records)
        }
      } catch (error) {
        console.error('Error fetching leaderboard:', error)
        // Silently fail - leaderboard is optional
      } finally {
        setLoadingLeaderboard(false)
      }
    }

    fetchLeaderboard()
  }, [isWon, startArticle, targetArticle])

  // Format time as MM:SS
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  // Fetch Wikipedia article using our Next.js API route
  useEffect(() => {
    const fetchArticle = async () => {
      setLoading(true)
      setError(null)

      try {
        console.log('Fetching Wikipedia article:', currentArticle)

        // Use our Next.js API route instead of calling Wikipedia directly
        const response = await fetch(
          `/api/wikipedia?page=${encodeURIComponent(currentArticle)}`
        )

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}))
          throw new Error(errorData.error || `Failed to load page (Status: ${response.status})`)
        }

        const data = await response.json()
        console.log('Wikipedia API response:', data)

        if (data.error) {
          // Article not found - revert to previous article
          setError(`Wikipedia article "${currentArticle}" not found.`)
          setArticleContent('')

          // Start countdown
          setAutoBackCountdown(3)
          const countdownInterval = setInterval(() => {
            setAutoBackCountdown(prev => {
              if (prev <= 1) {
                clearInterval(countdownInterval)
                if (path.length > 1) {
                  handleBack()
                }
                return null
              }
              return prev - 1
            })
          }, 1000)
        } else if (data.parse && data.parse.text) {
          setArticleContent(data.parse.text['*'])

          // Check if we've reached the target
          if (currentArticle.toLowerCase().replace(/_/g, ' ') ===
              targetArticle.toLowerCase().replace(/_/g, ' ')) {
            setIsWon(true)
          }
        } else {
          setError('Wikipedia returned an unexpected response.')
          setArticleContent('')
        }
      } catch (err) {
        console.error('Error fetching article:', err)
        setError(err.message || 'Failed to load Wikipedia article.')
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

  // Share results - Toggle share menu
  const handleShare = () => {
    setShowShareMenu(!showShareMenu)
  }

  // Social media share handlers
  const shareToTwitter = () => {
    const text = `I completed Wiki Speedrun: ${startArticle} → ${targetArticle} in ${formatTime(elapsedTime)} with ${clicks} clicks! 🏆`
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`, '_blank')
  }

  const shareToFacebook = () => {
    const url = window.location.href
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank')
  }

  const shareToLinkedIn = () => {
    const text = `I completed Wiki Speedrun: ${startArticle} → ${targetArticle} in ${formatTime(elapsedTime)} with ${clicks} clicks!`
    const url = window.location.href
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}&summary=${encodeURIComponent(text)}`, '_blank')
  }

  const shareToWhatsApp = () => {
    const text = `I completed Wiki Speedrun: ${startArticle} → ${targetArticle} in ${formatTime(elapsedTime)} with ${clicks} clicks! 🏆`
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank')
  }

  const copyToClipboard = () => {
    const shareText =
      `Wiki Speedrun: ${startArticle} → ${targetArticle}\n` +
      `Time: ${formatTime(elapsedTime)}\n` +
      `Clicks: ${clicks}\n` +
      `Path: ${path.join(' → ')}`

    navigator.clipboard.writeText(shareText)
      .then(() => {
        alert('Results copied to clipboard!')
        setShowShareMenu(false)
      })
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
      const response = await fetch('/api/records/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerName: playerName.trim(),
          startArticle,
          targetArticle,
          difficulty: difficulty || 0,
          clicks,
          durationSeconds: elapsedTime,
          path
        })
      })

      const data = await response.json()

      if (data.success) {
        setRecordInfo(data)
        setSubmitted(true)
        // Reload leaderboard to show updated rankings
        const leaderboardResponse = await fetch(
          `/api/records/leaderboard?startArticle=${encodeURIComponent(startArticle)}&targetArticle=${encodeURIComponent(targetArticle)}&limit=5`
        )
        const leaderboardData = await leaderboardResponse.json()
        if (leaderboardData.success) {
          setLeaderboard(leaderboardData.records)
        }
      } else {
        alert('Failed to submit record: ' + (data.error || 'Unknown error'))
      }
    } catch (error) {
      console.error('Error submitting record:', error)
      alert('Failed to submit record. Make sure your database is configured.')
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
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex gap-6">
          {/* Left Sidebar - Leaderboard (Desktop Only) */}
          <div className="hidden lg:block w-80 flex-shrink-0">
            <div className="sticky top-24 bg-white rounded-lg shadow-sm p-4">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <span className="text-2xl">🏆</span>
                Top Records
              </h3>
              {loadingLeaderboard ? (
                <div className="text-center py-8 text-gray-500">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
                  <p className="mt-2 text-sm">Loading...</p>
                </div>
              ) : leaderboard.length > 0 ? (
                <div className="space-y-2">
                  {leaderboard.map((record, index) => (
                    <div
                      key={record.id}
                      className={`p-3 rounded-lg border transition-all ${
                        index === 0
                          ? 'bg-gradient-to-r from-yellow-50 to-amber-50 border-yellow-300'
                          : index === 1
                          ? 'bg-gradient-to-r from-gray-50 to-slate-50 border-gray-300'
                          : index === 2
                          ? 'bg-gradient-to-r from-orange-50 to-amber-50 border-orange-300'
                          : 'bg-white border-gray-200'
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        <div className={`text-xl font-bold ${
                          index === 0 ? 'text-yellow-600' :
                          index === 1 ? 'text-gray-600' :
                          index === 2 ? 'text-orange-600' :
                          'text-gray-400'
                        }`}>
                          {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold text-gray-900 truncate">{record.playerName}</div>
                          <div className="text-xs text-gray-600">
                            {record.clicks} clicks • {formatTime(record.durationSeconds)}
                          </div>
                          <div className="text-xs text-gray-400 mt-1">
                            {new Date(record.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-400">
                  <p className="text-sm">No records yet.</p>
                  <p className="text-xs mt-1">Be the first!</p>
                </div>
              )}
            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 min-w-0">
            {loading && (
              <div className="flex justify-center items-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
              </div>
            )}

            {error && (
              <div className="bg-gradient-to-r from-orange-50 to-red-50 border-2 border-orange-200 rounded-xl p-6 shadow-lg">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                      <span className="text-2xl">⚠️</span>
                    </div>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-orange-900 mb-2">
                      Oops! Page Not Found
                    </h3>
                    <p className="text-orange-800 mb-4">
                      {error}
                    </p>
                    <p className="text-sm text-orange-700 mb-4">
                      This Wikipedia page might not exist, or the link format wasn't recognized. Don't worry, your progress is saved!
                    </p>
                    {autoBackCountdown !== null && (
                      <div className="bg-orange-100 border border-orange-300 rounded-lg p-3 mb-4">
                        <p className="text-sm text-orange-900 font-medium">
                          ⏱️ Automatically going back in <span className="font-bold text-lg">{autoBackCountdown}</span> second{autoBackCountdown !== 1 ? 's' : ''}...
                        </p>
                      </div>
                    )}
                    <div className="flex gap-3">
                      <button
                        onClick={handleBack}
                        className="px-6 py-2.5 bg-orange-600 text-white rounded-lg font-semibold hover:bg-orange-700 transition-all shadow-md hover:shadow-lg transform hover:scale-105"
                      >
                        ← Go Back Now
                      </button>
                      <button
                        onClick={onExit}
                        className="px-6 py-2.5 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
                      >
                        Exit Game
                      </button>
                    </div>
                  </div>
                </div>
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
        </div>
      </div>

      {/* Win Modal */}
      {isWon && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <h2 className="text-3xl font-bold text-center text-green-600 mb-4">
              You Won!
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
                  📊 Submit to Leaderboard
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

            {/* Leaderboard */}
            {leaderboard.length > 0 && (
              <div className="mb-6 border-t pt-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <span className="text-2xl">🏆</span>
                  Top Speedruns
                </h3>
                {loadingLeaderboard ? (
                  <div className="text-center py-4 text-gray-500">Loading...</div>
                ) : (
                  <div className="space-y-2">
                    {leaderboard.map((record, index) => (
                      <div
                        key={record.id}
                        className={`p-4 rounded-lg border-2 transition-all ${
                          index === 0
                            ? 'bg-gradient-to-r from-yellow-50 to-amber-50 border-yellow-300'
                            : index === 1
                            ? 'bg-gradient-to-r from-gray-50 to-slate-50 border-gray-300'
                            : index === 2
                            ? 'bg-gradient-to-r from-orange-50 to-amber-50 border-orange-300'
                            : 'bg-white border-gray-200'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3 flex-1">
                            <div className={`text-2xl font-bold ${
                              index === 0 ? 'text-yellow-600' :
                              index === 1 ? 'text-gray-600' :
                              index === 2 ? 'text-orange-600' :
                              'text-gray-400'
                            }`}>
                              {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`}
                            </div>
                            <div className="flex-1">
                              <div className="font-semibold text-gray-900">{record.playerName}</div>
                              <div className="text-sm text-gray-600">
                                {record.clicks} clicks • {formatTime(record.durationSeconds)}
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-xs text-gray-500">
                              {new Date(record.createdAt).toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3">
              <div className="flex-1 relative">
                <button
                  onClick={handleShare}
                  className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
                >
                  📤 Share
                </button>

                {/* Share Menu Dropdown */}
                {showShareMenu && (
                  <div className="absolute bottom-full mb-2 left-0 right-0 bg-white rounded-lg shadow-xl border border-gray-200 overflow-hidden z-10">
                    <button
                      onClick={shareToTwitter}
                      className="w-full px-4 py-3 text-left hover:bg-blue-50 transition-colors flex items-center gap-3 border-b border-gray-100"
                    >
                      <span className="text-xl">🐦</span>
                      <span className="font-medium text-gray-700">Share on Twitter</span>
                    </button>
                    <button
                      onClick={shareToFacebook}
                      className="w-full px-4 py-3 text-left hover:bg-blue-50 transition-colors flex items-center gap-3 border-b border-gray-100"
                    >
                      <span className="text-xl">📘</span>
                      <span className="font-medium text-gray-700">Share on Facebook</span>
                    </button>
                    <button
                      onClick={shareToLinkedIn}
                      className="w-full px-4 py-3 text-left hover:bg-blue-50 transition-colors flex items-center gap-3 border-b border-gray-100"
                    >
                      <span className="text-xl">💼</span>
                      <span className="font-medium text-gray-700">Share on LinkedIn</span>
                    </button>
                    <button
                      onClick={shareToWhatsApp}
                      className="w-full px-4 py-3 text-left hover:bg-green-50 transition-colors flex items-center gap-3 border-b border-gray-100"
                    >
                      <span className="text-xl">💬</span>
                      <span className="font-medium text-gray-700">Share on WhatsApp</span>
                    </button>
                    <button
                      onClick={copyToClipboard}
                      className="w-full px-4 py-3 text-left hover:bg-gray-50 transition-colors flex items-center gap-3"
                    >
                      <span className="text-xl">📋</span>
                      <span className="font-medium text-gray-700">Copy to Clipboard</span>
                    </button>
                  </div>
                )}
              </div>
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
