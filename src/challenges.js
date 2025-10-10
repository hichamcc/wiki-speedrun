// Wikipedia Speedrun Challenges
// Difficulty levels: 1 (Easy) - 5 (Expert)

export const challenges = [
  // Level 1 - Easy (Well-connected, popular topics)
  {
    start: 'United States',
    target: 'Barack Obama',
    difficulty: 1,
    description: 'Country to its former president'
  },
  {
    start: 'Pizza',
    target: 'Italy',
    difficulty: 1,
    description: 'Famous food to its origin country'
  },
  {
    start: 'Dog',
    target: 'Cat',
    difficulty: 1,
    description: 'Common pets - very connected'
  },
  {
    start: 'Football',
    target: 'World Cup',
    difficulty: 1,
    description: 'Sport to its biggest tournament'
  },
  {
    start: 'Apple Inc.',
    target: 'Steve Jobs',
    difficulty: 1,
    description: 'Company to its founder'
  },
  {
    start: 'Paris',
    target: 'Eiffel Tower',
    difficulty: 1,
    description: 'City to its landmark'
  },
  {
    start: 'The Beatles',
    target: 'John Lennon',
    difficulty: 1,
    description: 'Band to its member'
  },
  {
    start: 'Shakespeare',
    target: 'Romeo and Juliet',
    difficulty: 1,
    description: 'Author to famous work'
  },

  // Level 2 - Medium (Somewhat connected)
  {
    start: 'Coffee',
    target: 'Brazil',
    difficulty: 2,
    description: 'Product to major producer'
  },
  {
    start: 'Albert Einstein',
    target: 'Pizza',
    difficulty: 2,
    description: 'Scientist to Italian cuisine'
  },
  {
    start: 'Guitar',
    target: 'Spain',
    difficulty: 2,
    description: 'Instrument to country'
  },
  {
    start: 'Mount Everest',
    target: 'Nepal',
    difficulty: 2,
    description: 'Mountain to location'
  },
  {
    start: 'Harry Potter',
    target: 'London',
    difficulty: 2,
    description: 'Fiction to real location'
  },
  {
    start: 'Basketball',
    target: 'Michael Jordan',
    difficulty: 2,
    description: 'Sport to legendary player'
  },
  {
    start: 'Cryptocurrency',
    target: 'Japan',
    difficulty: 2,
    description: 'Technology to country'
  },
  {
    start: 'Vincent van Gogh',
    target: 'Sunflower',
    difficulty: 2,
    description: 'Artist to subject matter'
  },

  // Level 3 - Moderate (Requires strategy)
  {
    start: 'Banana',
    target: 'Nuclear weapon',
    difficulty: 3,
    description: 'Fruit to weapon (via radioactivity)'
  },
  {
    start: 'United States',
    target: 'Quantum mechanics',
    difficulty: 3,
    description: 'Country to physics theory'
  },
  {
    start: 'Cat',
    target: 'Philosophy',
    difficulty: 3,
    description: 'Animal to abstract concept'
  },
  {
    start: 'Leonardo da Vinci',
    target: 'Computer',
    difficulty: 3,
    description: 'Renaissance to modern tech'
  },
  {
    start: 'Chocolate',
    target: 'Democracy',
    difficulty: 3,
    description: 'Food to political system'
  },
  {
    start: 'Ocean',
    target: 'Mathematics',
    difficulty: 3,
    description: 'Nature to abstract science'
  },
  {
    start: 'Ancient Egypt',
    target: 'Internet',
    difficulty: 3,
    description: 'Ancient civilization to modern tech'
  },
  {
    start: 'Napoleon',
    target: 'Video game',
    difficulty: 3,
    description: 'Historical figure to entertainment'
  },

  // Level 4 - Hard (Distant topics)
  {
    start: 'Rubber duck',
    target: 'Roman Empire',
    difficulty: 4,
    description: 'Bath toy to ancient civilization'
  },
  {
    start: 'Sushi',
    target: 'Renaissance',
    difficulty: 4,
    description: 'Japanese cuisine to European period'
  },
  {
    start: 'Pencil',
    target: 'Big Bang',
    difficulty: 4,
    description: 'Writing tool to universe origin'
  },
  {
    start: 'Butterfly',
    target: 'Capitalism',
    difficulty: 4,
    description: 'Insect to economic system'
  },
  {
    start: 'Ice cream',
    target: 'World War II',
    difficulty: 4,
    description: 'Dessert to global conflict'
  },
  {
    start: 'Skateboard',
    target: 'Ancient Greece',
    difficulty: 4,
    description: 'Modern sport to ancient culture'
  },
  {
    start: 'Tea',
    target: 'DNA',
    difficulty: 4,
    description: 'Beverage to molecular biology'
  },
  {
    start: 'Chess',
    target: 'Volcano',
    difficulty: 4,
    description: 'Board game to natural phenomenon'
  },

  // Level 5 - Expert (Very distant, creative paths needed)
  {
    start: 'Toothbrush',
    target: 'Existentialism',
    difficulty: 5,
    description: 'Hygiene tool to philosophy'
  },
  {
    start: 'Paper clip',
    target: 'Byzantine Empire',
    difficulty: 5,
    description: 'Office supply to medieval empire'
  },
  {
    start: 'Sock',
    target: 'Quantum entanglement',
    difficulty: 5,
    description: 'Clothing to quantum physics'
  },
  {
    start: 'Sandwich',
    target: 'Norse mythology',
    difficulty: 5,
    description: 'Food to ancient beliefs'
  },
  {
    start: 'Lamp',
    target: 'Feudalism',
    difficulty: 5,
    description: 'Light source to medieval system'
  },
  {
    start: 'Shoelace',
    target: 'Relativity',
    difficulty: 5,
    description: 'Accessory to Einstein\'s theory'
  },
  {
    start: 'Bubble',
    target: 'Industrial Revolution',
    difficulty: 5,
    description: 'Soap phenomenon to historic era'
  },
  {
    start: 'Spoon',
    target: 'Impressionism',
    difficulty: 5,
    description: 'Utensil to art movement'
  },
  {
    start: 'Doorknob',
    target: 'String theory',
    difficulty: 5,
    description: 'Hardware to theoretical physics'
  },
  {
    start: 'Potato',
    target: 'Baroque music',
    difficulty: 5,
    description: 'Vegetable to musical period'
  }
]

// Get challenges by difficulty level
export const getChallengesByDifficulty = (level) => {
  return challenges.filter(c => c.difficulty === level)
}

// Get a random challenge
export const getRandomChallenge = () => {
  return challenges[Math.floor(Math.random() * challenges.length)]
}

// Get a random challenge by difficulty
export const getRandomChallengeByDifficulty = (level) => {
  const filtered = getChallengesByDifficulty(level)
  return filtered[Math.floor(Math.random() * filtered.length)]
}

// Difficulty level descriptions
export const difficultyDescriptions = {
  1: { name: 'Easy', color: 'green', description: 'Well-connected topics, short paths' },
  2: { name: 'Medium', color: 'blue', description: 'Somewhat connected, requires thought' },
  3: { name: 'Moderate', color: 'yellow', description: 'Strategic thinking needed' },
  4: { name: 'Hard', color: 'orange', description: 'Distant topics, creative paths' },
  5: { name: 'Expert', color: 'red', description: 'Very challenging, requires creativity' }
}
