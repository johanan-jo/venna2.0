/**
 * Snake Game - Multiplayer Edition
 * Classic arcade game with multiple snakes on the same board
 */

class SnakeGame {
  constructor(config) {
    this.canvas = config.canvas;
    this.gameClient = config.gameClient;
    this.players = config.players;
    this.isHost = config.isHost;

    this.GRID_SIZE = 20;
    this.CELL_SIZE = 0;
    this.TICK_RATE = 0.15; // Seconds between moves

    // Game state
    this.food = null;
    this.snakes = {};
    this.scores = {};
    this.gameOver = false;
    this.tickCounter = 0;
    this.directions = {}; // Next direction for each snake

    // Initialize snakes
    this.players.forEach((player, index) => {
      this.snakes[player.id] = [
        { x: 10 + index * 2, y: 10 }
      ];
      this.scores[player.id] = 0;
      this.directions[player.id] = { x: 1, y: 0 };
    });

    // Spawn initial food
    this.spawnFood();

    this.resizeCanvas();
    this.setupEventListeners();
  }

  resizeCanvas() {
    this.CELL_SIZE = Math.floor(Math.min(this.canvas.width, this.canvas.height) / this.GRID_SIZE);
  }

  setupEventListeners() {
    document.addEventListener('keydown', (e) => this.handleInput(e.key, 'down'));
  }

  spawnFood() {
    let valid = false;
    while (!valid) {
      this.food = {
        x: Math.floor(Math.random() * this.GRID_SIZE),
        y: Math.floor(Math.random() * this.GRID_SIZE)
      };

      // Check collision with snakes
      valid = !Object.values(this.snakes).some(snake =>
        snake.some(segment => segment.x === this.food.x && segment.y === this.food.y)
      );
    }
  }

  handleInput(key, type) {
    if (type !== 'down') return;

    const myPlayerId = this.gameClient.getPlayerId();
    const currentDir = this.directions[myPlayerId];

    switch (key.toLowerCase()) {
      case 'arrowup':
      case 'w':
        if (currentDir.y === 0) {
          this.directions[myPlayerId] = { x: 0, y: -1 };
          this.gameClient.sendGameEvent('direction', { playerId: myPlayerId, dir: { x: 0, y: -1 } });
        }
        break;
      case 'arrowdown':
      case 's':
        if (currentDir.y === 0) {
          this.directions[myPlayerId] = { x: 0, y: 1 };
          this.gameClient.sendGameEvent('direction', { playerId: myPlayerId, dir: { x: 0, y: 1 } });
        }
        break;
      case 'arrowleft':
      case 'a':
        if (currentDir.x === 0) {
          this.directions[myPlayerId] = { x: -1, y: 0 };
          this.gameClient.sendGameEvent('direction', { playerId: myPlayerId, dir: { x: -1, y: 0 } });
        }
        break;
      case 'arrowright':
      case 'd':
        if (currentDir.x === 0) {
          this.directions[myPlayerId] = { x: 1, y: 0 };
          this.gameClient.sendGameEvent('direction', { playerId: myPlayerId, dir: { x: 1, y: 0 } });
        }
        break;
    }
  }

  update(deltaTime) {
    this.tickCounter += deltaTime;

    if (this.tickCounter >= this.TICK_RATE) {
      this.tickCounter = 0;

      // Listen for direction changes
      this.gameClient.on('game-event', (data) => {
        if (data.event === 'direction') {
          this.directions[data.data.playerId] = data.data.dir;
        }
      });

      // Update snakes
      Object.entries(this.snakes).forEach(([playerId, snake]) => {
        if (snake.length === 0) return;

        const dir = this.directions[playerId];
        const head = snake[0];
        const newHead = {
          x: (head.x + dir.x + this.GRID_SIZE) % this.GRID_SIZE,
          y: (head.y + dir.y + this.GRID_SIZE) % this.GRID_SIZE
        };

        // Check collisions
        let collision = false;

        // Check self collision
        if (snake.some(s => s.x === newHead.x && s.y === newHead.y)) {
          collision = true;
        }

        // Check collision with other snakes
        Object.entries(this.snakes).forEach(([otherId, otherSnake]) => {
          if (otherId !== playerId && otherSnake.some(s => s.x === newHead.x && s.y === newHead.y)) {
            collision = true;
          }
        });

        if (collision) {
          this.snakes[playerId] = [];
          return;
        }

        snake.unshift(newHead);

        // Check if food eaten
        if (newHead.x === this.food.x && newHead.y === this.food.y) {
          this.scores[playerId]++;
          this.gameClient.sendGameEvent('eat', { playerId, score: this.scores[playerId] });
          this.spawnFood();
        } else {
          snake.pop();
        }
      });

      // Check game over
      const alivePlayers = Object.entries(this.snakes)
        .filter(([, snake]) => snake.length > 0)
        .map(([playerId]) => playerId);

      if (alivePlayers.length <= 1 && this.isHost) {
        this.gameOver = true;
        const winner = alivePlayers.length === 1 ? alivePlayers[0] : null;
        this.gameClient.endGame({ winnerId: winner });
      }
    }
  }

  render(ctx) {
    // Background
    ctx.fillStyle = '#14192e';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw grid (optional)
    ctx.strokeStyle = 'rgba(0, 212, 255, 0.05)';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= this.GRID_SIZE; i++) {
      ctx.beginPath();
      ctx.moveTo(i * this.CELL_SIZE, 0);
      ctx.lineTo(i * this.CELL_SIZE, this.canvas.height);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, i * this.CELL_SIZE);
      ctx.lineTo(this.canvas.width, i * this.CELL_SIZE);
      ctx.stroke();
    }

    // Draw food
    if (this.food) {
      ctx.fillStyle = '#FFD700';
      ctx.fillRect(
        this.food.x * this.CELL_SIZE,
        this.food.y * this.CELL_SIZE,
        this.CELL_SIZE,
        this.CELL_SIZE
      );
    }

    // Draw snakes
    Object.entries(this.snakes).forEach(([playerId, snake]) => {
      const player = this.players.find(p => p.id === playerId);
      ctx.fillStyle = player.color;

      snake.forEach((segment, index) => {
        const alpha = 1 - (index / snake.length) * 0.5; // Gradient effect
        ctx.globalAlpha = alpha;
        ctx.fillRect(
          segment.x * this.CELL_SIZE + 1,
          segment.y * this.CELL_SIZE + 1,
          this.CELL_SIZE - 2,
          this.CELL_SIZE - 2
        );
      });

      ctx.globalAlpha = 1;
    });

    // Draw status
    ctx.font = '14px Inter';
    ctx.fillStyle = '#a0aec0';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';

    let y = 10;
    Object.entries(this.scores).forEach(([playerId, score]) => {
      const player = this.players.find(p => p.id === playerId);
      ctx.fillStyle = player.color;
      ctx.fillText(`${player.name}: ${score}`, 10, y);
      y += 20;
    });
  }

  getPlayerScore(playerId) {
    return this.scores[playerId] || 0;
  }
}

// Export init function
window.initGame = function(config) {
  return new SnakeGame(config);
};
