/**
 * Game.js - Game page logic
 * Template for game rendering and game state management
 */

let client;
let gameModule = null;
let canvas = null;
let ctx = null;
let animationId = null;
let endGameShown = false;

document.addEventListener('DOMContentLoaded', async () => {
  client = gameClient || initGameClient();
  canvas = document.getElementById('gameCanvas');
  ctx = canvas.getContext('2d');

  // Try to rejoin room from session storage
  const savedRoomId = sessionStorage.getItem('roomId');
  if (savedRoomId && !client.roomId) {
    try {
      await client.joinRoom(savedRoomId);
    } catch (error) {
      console.error('Failed to rejoin room:', error);
      window.location.href = '/';
      return;
    }
  }

  if (!client.roomId) {
    console.warn('No room connected');
    window.location.href = '/';
    return;
  }

  // Game title will be set when game module loads

  // Setup canvas
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  // Setup sidebar
  updateSidebarPlayers();

  // Setup buttons
  document.getElementById('exitGameBtn').addEventListener('click', () => {
    exitGame();
  });

  document.getElementById('replayBtn').addEventListener('click', () => {
    hideGameModal();
    resetGame();
  });

  document.getElementById('exitModalBtn').addEventListener('click', () => {
    client.leaveRoom();
    window.location.href = '/';
  });

  // Listen for events
  client.on('game-event', (data) => {
    if (gameModule && gameModule.handleNetworkEvent) {
      gameModule.handleNetworkEvent(data);
    }
  });

  client.on('player-left', () => {
    updateSidebarPlayers();
  });

  // Load and initialize game
  initializeGame();
});

function resizeCanvas() {
  const rect = canvas.parentElement.getBoundingClientRect();
  canvas.width = rect.width;
  canvas.height = rect.height;

  if (gameModule && gameModule.onCanvasResize) {
    gameModule.onCanvasResize(canvas.width, canvas.height);
  }
}

function initializeGame() {
  // Determine which game to load
  const gameId = sessionStorage.getItem('gameId') || 'tictactoe';
  const gameModuleMap = {
    'tictactoe': { src: '/js/games/tictactoe.js', module: 'TicTacToe' },
    'seabattle': { src: '/js/games/seabattle.js', module: 'SeaBattle' }
  };
  
  const gameConfig = gameModuleMap[gameId];
  if (!gameConfig) {
    console.error('Unknown game:', gameId);
    return;
  }

  const gameScript = document.createElement('script');
  gameScript.src = gameConfig.src;
  gameScript.onload = () => {
    const GameModule = window[gameConfig.module];
    gameModule = GameModule.init(canvas, client, client.getPlayers());
    
    // Set game title
    const titleMap = { 'tictactoe': 'Tic-Tac-Toe', 'seabattle': 'Sea Battle' };
    document.getElementById('gameTitle').textContent = titleMap[gameId] || 'Game';
    
    // Setup canvas click handler
    canvas.addEventListener('click', (e) => {
      if (gameModule && gameModule.handleCanvasClick) {
        gameModule.handleCanvasClick(e);
      }
    });
    
    // Setup keyboard handler for games that need it
    window.addEventListener('keydown', (e) => {
      if (gameModule && gameModule.handleKeyPress) {
        gameModule.handleKeyPress(e.key);
      }
    });

    // Start game loop
    let lastTime = Date.now();
    function gameLoop() {
      const currentTime = Date.now();
      const deltaTime = (currentTime - lastTime) / 1000;
      lastTime = currentTime;

      // Update game logic
      if (gameModule && gameModule.update) {
        gameModule.update(deltaTime);
      }

      // Check if game ended
      if (gameModule && gameModule.getGameState && !endGameShown) {
        const state = gameModule.getGameState();
        if (!state.active && state.winner !== null) {
          endGameShown = true;
          if (state.winner === -1) {
            showGameModal("It's a Draw!", "The game ended in a tie!");
          } else {
            const winnerIdx = state.winner;
            const isYouWinner = state.players[winnerIdx].id === client.getMyId();
            showGameModal(
              isYouWinner ? '🎉 You Win!' : '😢 You Lose',
              isYouWinner ? 'Congratulations!' : 'Better luck next time!'
            );
          }
          // Stop loop once modal is shown
          cancelAnimationFrame(animationId);
          return;
        }
      }

      // Render
      if (gameModule && gameModule.render) {
        gameModule.render();
      }

      animationId = requestAnimationFrame(gameLoop);
    }

    gameLoop();
  };
  document.head.appendChild(gameScript);
}

function drawPlaceholder() {
  ctx.fillStyle = 'rgba(10, 14, 39, 0.5)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#FF6B9D';
  ctx.font = 'bold 32px Inter';
  ctx.textAlign = 'center';
  ctx.fillText('Game Coming Soon', canvas.width / 2, canvas.height / 2);
}

function updateSidebarPlayers() {
  const sidebarPlayers = document.getElementById('sidebarPlayers');
  if (!sidebarPlayers) return;

  sidebarPlayers.innerHTML = '';

  client.getPlayers().forEach(player => {
    const playerEl = document.createElement('div');
    playerEl.className = 'sidebar-player';

    const color = document.createElement('div');
    color.className = 'sidebar-player-color';
    color.style.backgroundColor = player.color;

    const info = document.createElement('div');
    info.className = 'sidebar-player-info';

    const name = document.createElement('div');
    name.className = 'sidebar-player-name';
    name.textContent = player.id === client.getMyId() ? 'You' : 'Player';

    const score = document.createElement('div');
    score.className = 'sidebar-player-score';
    score.textContent = 'Score: 0';

    info.appendChild(name);
    info.appendChild(score);

    playerEl.appendChild(color);
    playerEl.appendChild(info);

    sidebarPlayers.appendChild(playerEl);
  });
}

function showGameModal(title, message) {
  const modal = document.getElementById('gameModal');
  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalMessage').textContent = message;
  modal.classList.add('active');
}

function hideGameModal() {
  document.getElementById('gameModal').classList.remove('active');
}

function resetGame() {
  // Reset game state
  endGameShown = false;
  if (gameModule && gameModule.reset) {
    gameModule.reset();
  }
}

function exitGame() {
  client.leaveRoom();
  window.location.href = '/';
}
