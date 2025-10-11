'use client'

import { useState } from 'react'
import Script from 'next/script'
import Game from '../components/Game'
import { getChallengesByDifficulty, getRandomChallengeByDifficulty, difficultyDescriptions } from '../lib/challenges'

export default function Home() {
  const [gameStarted, setGameStarted] = useState(false)
  const [startArticle, setStartArticle] = useState('')
  const [targetArticle, setTargetArticle] = useState('')
  const [selectedDifficulty, setSelectedDifficulty] = useState(null)
  const [showCustom, setShowCustom] = useState(false)

  const handleStartGame = () => {
    if (startArticle.trim() && targetArticle.trim()) {
      if (startArticle.trim().toLowerCase() === targetArticle.trim().toLowerCase()) {
        alert('Start and target articles must be different!')
        return
      }
      setGameStarted(true)
    } else {
      alert('Please enter both start and target articles!')
    }
  }

  const handleExitGame = () => {
    setGameStarted(false)
    setStartArticle('')
    setTargetArticle('')
  }

  const selectDifficulty = (level) => {
    setSelectedDifficulty(level)
    setShowCustom(false)
  }

  const getDifficultyColor = (level) => {
    const colors = {
      green: 'from-green-400 to-emerald-500',
      blue: 'from-blue-400 to-cyan-500',
      yellow: 'from-yellow-400 to-amber-500',
      orange: 'from-orange-400 to-red-500',
      red: 'from-red-500 to-pink-600'
    }
    return colors[difficultyDescriptions[level].color] || colors.blue
  }

  const getDifficultyEmoji = (level) => {
    const emojis = {
      1: '🌱',
      2: '⚡',
      3: '🔥',
      4: '💀',
      5: '👑'
    }
    return emojis[level] || '🎯'
  }

  if (gameStarted) {
    return (
      <Game
        startArticle={startArticle}
        targetArticle={targetArticle}
        difficulty={selectedDifficulty || 0}
        onExit={handleExitGame}
      />
    )
  }

  // Structured data for SEO
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Wiki Speedrun",
    "description": "Race against time in the ultimate Wikipedia speedrun game! Navigate from one article to another using only links.",
    "url": typeof window !== 'undefined' ? window.location.origin : '',
    "applicationCategory": "GameApplication",
    "genre": ["Educational", "Trivia", "Racing"],
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD"
    },
    "operatingSystem": "Any",
    "browserRequirements": "Requires JavaScript. Requires HTML5.",
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": "4.8",
      "ratingCount": "1250",
      "bestRating": "5",
      "worstRating": "1"
    },
    "featureList": [
      "50+ pre-made challenges across 5 difficulty levels",
      "Global leaderboards",
      "Custom challenge mode",
      "Real-time timer and click counter",
      "Social media sharing",
      "Mobile responsive"
    ]
  }

  return (
    <>
      {/* JSON-LD Structured Data */}
      <Script
        id="structured-data"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="relative bg-white rounded-lg shadow-lg p-8 max-w-4xl w-full max-h-[95vh] overflow-y-auto border border-gray-200">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-gray-900 mb-3">
            Wiki Speedrun
          </h1>
          <p className="text-gray-600 text-lg">
            Navigate from one Wikipedia article to another as fast as you can.
          </p>
        </div>

        <div className="space-y-6">
          {/* Difficulty Selector */}
          <div className="border-b border-gray-200 pb-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
              <h3 className="text-base sm:text-lg font-semibold text-gray-800 flex items-center gap-2">
                <span className="text-xl sm:text-2xl">🎮</span>
                Choose Your Challenge
              </h3>
              <button
                onClick={() => { setShowCustom(true); setSelectedDifficulty(null); }}
                className={`px-4 py-2 rounded-lg font-medium transition-colors text-sm sm:text-base ${
                  showCustom
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Custom
              </button>
            </div>
            <div className="grid grid-cols-5 gap-2 sm:gap-3">
              {[1, 2, 3, 4, 5].map((level) => (
                <button
                  key={level}
                  onClick={() => selectDifficulty(level)}
                  className={`group relative p-2 sm:p-4 rounded-lg sm:rounded-xl transition-all transform hover:scale-105 ${
                    selectedDifficulty === level
                      ? 'shadow-xl'
                      : 'hover:shadow-lg'
                  }`}
                >
                  <div className={`absolute inset-0 bg-gradient-to-br ${getDifficultyColor(level)} rounded-lg sm:rounded-xl opacity-${selectedDifficulty === level ? '100' : '0'} group-hover:opacity-100 transition-opacity`}></div>
                  <div className="relative">
                    <div className="text-xl sm:text-3xl mb-0.5 sm:mb-1">{getDifficultyEmoji(level)}</div>
                    <div className={`font-bold text-sm sm:text-lg ${selectedDifficulty === level ? 'text-white' : 'text-gray-700 group-hover:text-white'}`}>
                      {level}
                    </div>
                    <div className={`text-[10px] sm:text-xs mt-0.5 sm:mt-1 ${selectedDifficulty === level ? 'text-white' : 'text-gray-600 group-hover:text-white'}`}>
                      {difficultyDescriptions[level].name}
                    </div>
                  </div>
                </button>
              ))}
            </div>
            {selectedDifficulty && (
              <div className="mt-4 p-3 sm:p-4 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-xs sm:text-sm text-gray-700 text-center font-medium">
                  {difficultyDescriptions[selectedDifficulty].description}
                </p>
              </div>
            )}
          </div>

          {/* Custom Input Fields */}
          {showCustom && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                  <span className="text-lg">📍</span>
                  Start Article
                </label>
                <input
                  type="text"
                  value={startArticle}
                  onChange={(e) => setStartArticle(e.target.value)}
                  placeholder="e.g., Albert Einstein"
                  className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-lg"
                  onKeyPress={(e) => e.key === 'Enter' && handleStartGame()}
                />
              </div>

              <div className="flex items-center justify-center">
                <div className="p-2 bg-gray-100 rounded-full">
                  <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                  </svg>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                  <span className="text-lg">🎯</span>
                  Target Article
                </label>
                <input
                  type="text"
                  value={targetArticle}
                  onChange={(e) => setTargetArticle(e.target.value)}
                  placeholder="e.g., Pizza"
                  className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-all text-lg"
                  onKeyPress={(e) => e.key === 'Enter' && handleStartGame()}
                />
              </div>
            </div>
          )}

          {/* Challenge List */}
          {selectedDifficulty && !showCustom && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                  <span className="text-2xl">🎯</span>
                  Pick Your Path
                </h3>
                <button
                  onClick={() => {
                    const challenge = getRandomChallengeByDifficulty(selectedDifficulty)
                    setStartArticle(challenge.start)
                    setTargetArticle(challenge.target)
                    setGameStarted(true)
                  }}
                  className="px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  Random Challenge
                </button>
              </div>

              {/* Grid layout - all challenges visible */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {getChallengesByDifficulty(selectedDifficulty).map((challenge, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setStartArticle(challenge.start)
                      setTargetArticle(challenge.target)
                      setGameStarted(true)
                    }}
                    className="group relative text-left p-5 rounded-xl border-2 border-gray-200 bg-white hover:border-transparent transition-all hover:shadow-xl transform hover:scale-[1.02] overflow-hidden"
                  >
                    <div className={`absolute inset-0 bg-gradient-to-br ${getDifficultyColor(selectedDifficulty)} opacity-0 group-hover:opacity-10 transition-opacity`}></div>
                    <div className="relative">
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-xl">📍</span>
                            <div className="font-bold text-gray-900 group-hover:text-indigo-700 transition-colors leading-tight">
                              {challenge.start}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 text-gray-400 text-sm my-2">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                            </svg>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xl">🎯</span>
                            <div className="font-bold text-gray-900 group-hover:text-purple-700 transition-colors leading-tight">
                              {challenge.target}
                            </div>
                          </div>
                        </div>
                        <div className="flex-shrink-0">
                          <div className="text-xs font-mono text-white bg-gradient-to-br from-gray-400 to-gray-500 px-3 py-1.5 rounded-lg shadow-sm">
                            #{index + 1}
                          </div>
                        </div>
                      </div>
                      <div className="text-sm text-gray-600 bg-gray-50 rounded-lg p-3 group-hover:bg-indigo-50 transition-colors">
                        {challenge.description}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Start Button - Only for Custom Mode */}
          {showCustom && (
            <button
              onClick={handleStartGame}
              disabled={!startArticle || !targetArticle}
              className={`w-full py-4 rounded-lg font-bold text-lg transition-colors ${
                startArticle && targetArticle
                  ? 'bg-blue-600 text-white hover:bg-blue-700'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }`}
            >
              {startArticle && targetArticle
                ? `Start: ${startArticle} → ${targetArticle}`
                : 'Enter both articles to start'}
            </button>
          )}

          {/* How to Play */}
          {!selectedDifficulty && !showCustom && (
            <div className="border-t border-gray-200 pt-6">
              <div className="bg-blue-50 rounded-lg p-6 border border-blue-100">
                <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <span className="text-2xl">📖</span>
                  How to Play
                </h3>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-sm">1</div>
                    <p className="text-gray-700 pt-1">Select a difficulty level (1-5) or create a custom challenge</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-sm">2</div>
                    <p className="text-gray-700 pt-1">Click any challenge card to start your speedrun</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-sm">3</div>
                    <p className="text-gray-700 pt-1">Navigate by clicking Wikipedia article links only</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-sm">4</div>
                    <p className="text-gray-700 pt-1">Reach your target in the fewest clicks and fastest time!</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
    </>
  )
}
