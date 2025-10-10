# Wiki Speedrun Game

A fun and addictive game where you navigate from one Wikipedia article to another by clicking links. Race against the clock to find the shortest path!

## Features

- **58 Curated Challenges**: Across 5 difficulty levels (Easy to Expert)
- **Difficulty Levels**: Color-coded challenges from 1 (Easy) to 5 (Expert)
- **Custom Mode**: Create your own challenges with any two articles
- **Random Challenge**: Get a random challenge at your selected difficulty
- **Timer**: Tracks how long it takes you to reach your goal
- **Click Counter**: Counts how many links you've clicked
- **Path Tracking**: Shows your navigation history with a breadcrumb trail
- **Win Detection**: Automatically detects when you reach the target article
- **Share Results**: Copy your results to clipboard to share with friends
- **Back Button**: Go back if you hit a dead end
- **Responsive Design**: Works great on desktop and mobile devices

## How to Play

1. **Select Difficulty**: Choose from 5 difficulty levels (1-5) or select "Custom"
2. **Pick a Challenge**: Browse challenges at your selected difficulty or hit "Random"
3. **Or Go Custom**: Enter any two Wikipedia articles you want
4. **Start Game**: Click the start button to begin
5. **Navigate**: Click on blue links within Wikipedia articles to move forward
6. **Win**: Reach the target article in the fewest clicks and fastest time!

See [CHALLENGES.md](CHALLENGES.md) for a complete list of all 58 challenges with tips and strategies.

## Getting Started

### Prerequisites

- Node.js (v20.19+ or v22.12+)
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Project Structure

```
src/
├── App.jsx           # Start screen with difficulty selector
├── Game.jsx          # Main game component with all logic
├── challenges.js     # 58 curated challenges across 5 levels
├── index.css         # Tailwind CSS and custom styles
└── main.jsx          # Entry point
```

## Technologies Used

- **React** - UI library
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Styling
- **Wikipedia API** - Fetching article content

## Deployment

To deploy this game:

1. Build the project:
   ```bash
   npm run build
   ```

2. Deploy the `dist` folder to your hosting provider:
   - [Vercel](https://vercel.com) - Drag and drop the dist folder
   - [Netlify](https://netlify.com) - Drag and drop the dist folder
   - [GitHub Pages](https://pages.github.com) - Follow their deployment guide

## Difficulty Levels

- **Level 1 - Easy 🟢**: Well-connected topics, 2-4 clicks (8 challenges)
- **Level 2 - Medium 🔵**: Somewhat connected, 3-6 clicks (8 challenges)
- **Level 3 - Moderate 🟡**: Requires strategy, 5-10 clicks (8 challenges)
- **Level 4 - Hard 🟠**: Distant topics, 8-15+ clicks (8 challenges)
- **Level 5 - Expert 🔴**: Maximum creativity, 12-20+ clicks (10 challenges)

## Example Challenges

### Easy (Level 1)
- United States → Barack Obama
- Pizza → Italy
- Dog → Cat

### Medium (Level 2)
- Albert Einstein → Pizza
- Coffee → Brazil
- Guitar → Spain

### Moderate (Level 3)
- Cat → Philosophy
- Banana → Nuclear weapon
- Leonardo da Vinci → Computer

### Hard (Level 4)
- Rubber duck → Roman Empire
- Pencil → Big Bang
- Ice cream → World War II

### Expert (Level 5)
- Toothbrush → Existentialism
- Paper clip → Byzantine Empire
- Sock → Quantum entanglement

See [CHALLENGES.md](CHALLENGES.md) for all 58 challenges with detailed descriptions and strategies!

## License

MIT

## Acknowledgments

- Wikipedia API for providing free access to their content
- The Wikipedia community for creating such an amazing resource
