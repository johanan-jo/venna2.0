/**
 * Games Data - Master list of all games
 * Metadata for game browser and initialization
 */

const GAMES = {
  tictactoe: {
    id: 'tictactoe',
    name: 'Tic-Tac-Toe',
    description: 'Classic strategy game. Get three in a row to win!',
    category: 'Strategy',
    minPlayers: 2,
    maxPlayers: 2,
    thumbnail: '❌⭕',
    status: 'active'
  },

  snake: {
    id: 'snake',
    name: 'Snake',
    description: 'Multiplayer arcade fun. Collect food and grow!',
    category: 'Arcade',
    minPlayers: 2,
    maxPlayers: 4,
    thumbnail: '🐍',
    status: 'active'
  },

  racing: {
    id: 'racing',
    name: 'Racing',
    description: 'Top-down racing competition. Dodge obstacles!',
    category: 'Racing',
    minPlayers: 2,
    maxPlayers: 4,
    thumbnail: '🏎️',
    status: 'active'
  },

  pong: {
    id: 'pong',
    name: 'Pong',
    description: 'Classic paddle game. Volley the ball!',
    category: 'Classic',
    minPlayers: 2,
    maxPlayers: 2,
    thumbnail: '🏓',
    status: 'coming-soon'
  },

  flappybird: {
    id: 'flappybird',
    name: 'Flappy Bird',
    description: 'Navigate through pipes. Tap to fly!',
    category: 'Arcade',
    minPlayers: 2,
    maxPlayers: 4,
    thumbnail: '🐦',
    status: 'coming-soon'
  },

  hangman: {
    id: 'hangman',
    name: 'Hangman',
    description: 'Guess the word before time runs out!',
    category: 'Word',
    minPlayers: 2,
    maxPlayers: 4,
    thumbnail: '🎭',
    status: 'coming-soon'
  },

  memory: {
    id: 'memory',
    name: 'Memory Game',
    description: 'Match pairs. Sharp memory wins!',
    category: 'Puzzle',
    minPlayers: 2,
    maxPlayers: 8,
    thumbnail: '🧠',
    status: 'coming-soon'
  },

  wordle: {
    id: 'wordle',
    name: 'Wordle',
    description: 'Guess the word. 6 tries to get it right!',
    category: 'Word',
    minPlayers: 2,
    maxPlayers: 8,
    thumbnail: '🔤',
    status: 'coming-soon'
  },

  chess: {
    id: 'chess',
    name: 'Chess',
    description: 'The ultimate strategy game.',
    category: 'Strategy',
    minPlayers: 2,
    maxPlayers: 2,
    thumbnail: '♟️',
    status: 'coming-soon'
  },

  checkers: {
    id: 'checkers',
    name: 'Checkers',
    description: 'Jump your opponent\'s pieces!',
    category: 'Strategy',
    minPlayers: 2,
    maxPlayers: 2,
    thumbnail: '🎲',
    status: 'coming-soon'
  }
};

/**
 * Get game metadata by ID
 */
function getGame(gameId) {
  return GAMES[gameId] || null;
}

/**
 * Get all games
 */
function getAllGames() {
  return Object.values(GAMES);
}

/**
 * Get active games
 */
function getActiveGames() {
  return Object.values(GAMES).filter(g => g.status === 'active');
}

/**
 * Get games by category
 */
function getGamesByCategory(category) {
  return Object.values(GAMES).filter(g => g.category === category);
}

/**
 * Get all categories
 */
function getCategories() {
  const categories = new Set();
  Object.values(GAMES).forEach(game => {
    categories.add(game.category);
  });
  return Array.from(categories).sort();
}
