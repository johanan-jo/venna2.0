/**
 * Games Data - Metadata for all available games
 */

const PLAYER_COLORS = [
  '#FF6B6B', // Red
  '#4ECDC4', // Teal
  '#FFE66D', // Yellow
  '#95E1D3', // Mint
  '#C7CEEA', // Lavender
  '#FF9999', // Light Red
  '#FFCC99', // Peach
  '#99CCFF'  // Light Blue
];

const GAMES = [
  // Fully implemented games
  {
    id: 'tictactoe',
    name: 'Tic-Tac-Toe',
    description: 'Classic strategy game',
    category: 'strategy',
    minPlayers: 2,
    maxPlayers: 2,
    icon: '❌⭕',
    thumbnail: '/images/tictactoe.png',
    status: 'ready'
  },
  {
    id: 'snake',
    name: 'Snake',
    description: 'Eat and grow in multiplayer chaos',
    category: 'arcade',
    minPlayers: 2,
    maxPlayers: 4,
    icon: '🐍',
    thumbnail: '/images/snake.png',
    status: 'ready'
  },
  {
    id: 'racing',
    name: 'Racing',
    description: 'High-speed top-down competition',
    category: 'action',
    minPlayers: 2,
    maxPlayers: 4,
    icon: '🏎️',
    thumbnail: '/images/racing.png',
    status: 'ready'
  },

  // Placeholder games - Coming Soon
  {
    id: 'battleship',
    name: 'Battleship',
    description: 'Strategic naval combat',
    category: 'strategy',
    minPlayers: 2,
    maxPlayers: 2,
    icon: '🚢',
    thumbnail: '/images/battleship.png',
    status: 'coming-soon'
  },
  {
    id: 'pong',
    name: 'Pong',
    description: 'Classic arcade paddle battle',
    category: 'arcade',
    minPlayers: 2,
    maxPlayers: 2,
    icon: '🏓',
    thumbnail: '/images/pong.png',
    status: 'coming-soon'
  },
  {
    id: 'breakout',
    name: 'Breakout',
    description: 'Destroy blocks together',
    category: 'arcade',
    minPlayers: 1,
    maxPlayers: 4,
    icon: '🧱',
    thumbnail: '/images/breakout.png',
    status: 'coming-soon'
  },
  {
    id: 'connect4',
    name: 'Connect 4',
    description: 'Strategy meets gravity',
    category: 'strategy',
    minPlayers: 2,
    maxPlayers: 2,
    icon: '🔴',
    thumbnail: '/images/connect4.png',
    status: 'coming-soon'
  },
  {
    id: 'chess',
    name: 'Chess',
    description: 'Ultimate strategy game',
    category: 'strategy',
    minPlayers: 2,
    maxPlayers: 2,
    icon: '♟️',
    thumbnail: '/images/chess.png',
    status: 'coming-soon'
  },
  {
    id: 'checkers',
    name: 'Checkers',
    description: 'Tactical board game',
    category: 'strategy',
    minPlayers: 2,
    maxPlayers: 2,
    icon: '🎯',
    thumbnail: '/images/checkers.png',
    status: 'coming-soon'
  },
  {
    id: 'memory',
    name: 'Memory',
    description: 'Match pairs in real-time',
    category: 'puzzle',
    minPlayers: 1,
    maxPlayers: 4,
    icon: '🧠',
    thumbnail: '/images/memory.png',
    status: 'coming-soon'
  },
  {
    id: 'tetris',
    name: 'Tetris',
    description: 'Classic falling blocks',
    category: 'puzzle',
    minPlayers: 1,
    maxPlayers: 4,
    icon: '🟦',
    thumbnail: '/images/tetris.png',
    status: 'coming-soon'
  }
];

/**
 * Get all games
 */
function getAllGames() {
  return GAMES;
}

/**
 * Get game by ID
 */
function getGame(gameId) {
  return GAMES.find(g => g.id === gameId);
}

/**
 * Get games by category
 */
function getGamesByCategory(category) {
  return GAMES.filter(g => g.category === category);
}

/**
 * Get featured games (ready)
 */
function getFeaturedGames() {
  return GAMES.filter(g => g.status === 'ready').slice(0, 6);
}

/**
 * Get random player color
 */
function getRandomPlayerColor() {
  return PLAYER_COLORS[Math.floor(Math.random() * PLAYER_COLORS.length)];
}

/**
 * Get consistent color by player index
 */
function getPlayerColorByIndex(index) {
  return PLAYER_COLORS[index % PLAYER_COLORS.length];
}

/**
 * Get all categories
 */
function getAllCategories() {
  const categories = new Set(GAMES.map(g => g.category));
  return Array.from(categories);
}
