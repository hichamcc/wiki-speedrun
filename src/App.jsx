import { useState } from 'react'
import Game from './Game'
import { getChallengesByDifficulty, getRandomChallengeByDifficulty, difficultyDescriptions } from './challenges'

function App() {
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

  const useSuggestion = (challenge) => {
    setStartArticle(challenge.start)
    setTargetArticle(challenge.target)
  }

  const selectDifficulty = (level) => {
    setSelectedDifficulty(level)
    setShowCustom(false)
  }

  const loadRandomChallenge = () => {
    if (selectedDifficulty) {
      const challenge = getRandomChallengeByDifficulty(selectedDifficulty)
      useSuggestion(challenge)
    }
  }

  const getDifficultyColor = (level) => {
    const colors = {
      green: 'bg-green-100 text-green-700 border-green-300',
      blue: 'bg-blue-100 text-blue-700 border-blue-300',
      yellow: 'bg-yellow-100 text-yellow-700 border-yellow-300',
      orange: 'bg-orange-100 text-orange-700 border-orange-300',
      red: 'bg-red-100 text-red-700 border-red-300'
    }
    return colors[difficultyDescriptions[level].color] || colors.blue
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl p-8 max-w-3xl w-full max-h-[95vh] overflow-y-auto">
        <h1 className="text-4xl font-bold text-center text-indigo-600 mb-2">
          Wiki Speedrun
        </h1>
        <p className="text-center text-gray-600 mb-8">
          Navigate from one Wikipedia article to another by clicking links
        </p>

        <div className="space-y-6">
          {/* Difficulty Selector */}
          <div className="border-b pb-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-medium text-gray-700">
                Select Difficulty:
              </h3>
              <button
                onClick={() => { setShowCustom(true); setSelectedDifficulty(null); }}
                className={`text-sm px-3 py-1 rounded-lg transition-colors ${
                  showCustom
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Custom
              </button>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {[1, 2, 3, 4, 5].map((level) => (
                <button
                  key={level}
                  onClick={() => selectDifficulty(level)}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    selectedDifficulty === level
                      ? `${getDifficultyColor(level)} border-current shadow-md`
                      : 'bg-gray-50 text-gray-600 border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="font-bold text-lg">{level}</div>
                  <div className="text-xs mt-1">{difficultyDescriptions[level].name}</div>
                </button>
              ))}
            </div>
            {selectedDifficulty && (
              <div className="mt-3 text-sm text-gray-600 text-center">
                {difficultyDescriptions[selectedDifficulty].description}
              </div>
            )}
          </div>

          {/* Custom Input Fields */}
          {showCustom && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Start Article
                </label>
                <input
                  type="text"
                  value={startArticle}
                  onChange={(e) => setStartArticle(e.target.value)}
                  placeholder="e.g., Albert Einstein"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                  onKeyPress={(e) => e.key === 'Enter' && handleStartGame()}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Target Article
                </label>
                <input
                  type="text"
                  value={targetArticle}
                  onChange={(e) => setTargetArticle(e.target.value)}
                  placeholder="e.g., Pizza"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                  onKeyPress={(e) => e.key === 'Enter' && handleStartGame()}
                />
              </div>
            </>
          )}

          {/* Challenge List */}
          {selectedDifficulty && !showCustom && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-gray-700">
                  Select a Challenge to Start:
                </h3>
                <button
                  onClick={() => {
                    const challenge = getRandomChallengeByDifficulty(selectedDifficulty)
                    setStartArticle(challenge.start)
                    setTargetArticle(challenge.target)
                    setGameStarted(true)
                  }}
                  className="text-sm px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
                >
                  🎲 Random Challenge
                </button>
              </div>

              {/* Grid layout - all challenges visible */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {getChallengesByDifficulty(selectedDifficulty).map((challenge, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setStartArticle(challenge.start)
                      setTargetArticle(challenge.target)
                      setGameStarted(true)
                    }}
                    className={`text-left p-4 rounded-lg border-2 transition-all hover:shadow-lg hover:scale-[1.02] ${
                      getDifficultyColor(selectedDifficulty).replace('border-', 'border-').replace('text-', 'hover:text-')
                    } bg-white border-gray-200 hover:border-current group`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-gray-900 group-hover:text-current transition-colors text-sm leading-tight">
                          {challenge.start}
                        </div>
                        <div className="text-gray-400 text-xs my-1">↓</div>
                        <div className="font-semibold text-gray-900 group-hover:text-current transition-colors text-sm leading-tight">
                          {challenge.target}
                        </div>
                      </div>
                      <div className="text-xs font-mono text-gray-400 bg-gray-100 px-2 py-1 rounded">
                        #{index + 1}
                      </div>
                    </div>
                    <div className="text-xs text-gray-500 line-clamp-2">
                      {challenge.description}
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
              className={`w-full py-3 rounded-lg font-semibold transition-colors ${
                startArticle && targetArticle
                  ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              {startArticle && targetArticle
                ? `Start Game: ${startArticle} → ${targetArticle}`
                : 'Enter both articles to start'}
            </button>
          )}

          {/* How to Play */}
          {!selectedDifficulty && !showCustom && (
            <div className="border-t pt-6">
              <h3 className="text-sm font-medium text-gray-700 mb-2">
                How to Play:
              </h3>
              <ul className="text-sm text-gray-600 space-y-1 list-disc list-inside">
                <li>Select a difficulty level (1-5) or choose Custom</li>
                <li>Click any challenge card to start immediately</li>
                <li>Navigate by clicking Wikipedia article links</li>
                <li>Reach the target in fewest clicks and fastest time</li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default App
