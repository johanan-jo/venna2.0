/**
 * Racing Game - Top-down multiplayer racing
 * Simple circuit race with player vehicles
 */

class RacingGame {
  constructor(config) {
    this.canvas = config.canvas;
    this.gameClient = config.gameClient;
    this.players = config.players;
    this.isHost = config.isHost;

    // Game constants
    this.VEHICLE_WIDTH = 16;
    this.VEHICLE_HEIGHT = 24;
    this.VEHICLE_SPEED = 150; // pixels per second
    this.MAX_SPEED = 300;
    this.ACCELERATION = 200;
    this.FRICTION = 100;
    this.TURN_SPEED = 250; // degrees per second

    // Track data
    this.track = {
      width: 600,
      height: 800,
      roadWidth: 150
    };

    // Game state
    this.vehicles = {};
    this.scores = {};
    this.gameOver = false;
    this.raceTime = 0;
    this.gameStartTime = null;

    // Initialize vehicles
    this.players.forEach((player, index) => {
      this.vehicles[player.id] = {
        x: 300 + (index % 2) * 60 - 30,
        y: 700 - (Math.floor(index / 2)) * 60,
        rotation: -90, // Pointing up
        velocity: { x: 0, y: 0 },
        speed: 0,
        input: { up: false, down: false, left: false, right: false },
        lapTime: 0,
        finished: false
      };

      this.scores[player.id] = 0;
    });

    this.setupEventListeners();
  }

  setupEventListeners() {
    document.addEventListener('keydown', (e) => this.handleInput(e.key, 'down'));
    document.addEventListener('keyup', (e) => this.handleInput(e.key, 'up'));
  }

  handleInput(key, type) {
    const myPlayerId = this.gameClient.getPlayerId();
    const vehicle = this.vehicles[myPlayerId];
    if (!vehicle) return;

    const isDown = type === 'down';

    switch (key.toLowerCase()) {
      case 'arrowup':
      case 'w':
        vehicle.input.up = isDown;
        break;
      case 'arrowdown':
      case 's':
        vehicle.input.down = isDown;
        break;
      case 'arrowleft':
      case 'a':
        vehicle.input.left = isDown;
        break;
      case 'arrowright':
      case 'd':
        vehicle.input.right = isDown;
        break;
    }

    // Send input to other players
    this.gameClient.sendGameEvent('input', {
      playerId: myPlayerId,
      input: vehicle.input
    });
  }

  update(deltaTime) {
    if (!this.gameStartTime) {
      this.gameStartTime = Date.now();
    }

    this.raceTime = (Date.now() - this.gameStartTime) / 1000;

    // Listen for input changes
    this.gameClient.on('game-event', (data) => {
      if (data.event === 'input' && this.vehicles[data.data.playerId]) {
        this.vehicles[data.data.playerId].input = data.data.input;
      }
    });

    // Update vehicles
    Object.entries(this.vehicles).forEach(([playerId, vehicle]) => {
      // Handle acceleration
      if (vehicle.input.up) {
        vehicle.speed = Math.min(vehicle.speed + this.ACCELERATION * deltaTime, this.MAX_SPEED);
      } else if (vehicle.input.down) {
        vehicle.speed = Math.max(vehicle.speed - this.ACCELERATION * deltaTime, -this.MAX_SPEED / 2);
      } else {
        // Apply friction
        if (vehicle.speed > 0) {
          vehicle.speed = Math.max(0, vehicle.speed - this.FRICTION * deltaTime);
        } else {
          vehicle.speed = Math.min(0, vehicle.speed + this.FRICTION * deltaTime);
        }
      }

      // Handle turning
      if (vehicle.input.left) {
        vehicle.rotation -= this.TURN_SPEED * deltaTime;
      }
      if (vehicle.input.right) {
        vehicle.rotation += this.TURN_SPEED * deltaTime;
      }

      // Update position
      const rad = (vehicle.rotation * Math.PI) / 180;
      const dx = Math.cos(rad) * vehicle.speed * deltaTime;
      const dy = Math.sin(rad) * vehicle.speed * deltaTime;

      vehicle.x += dx;
      vehicle.y += dy;

      // Keep in bounds
      vehicle.x = Math.max(0, Math.min(this.track.width, vehicle.x));
      vehicle.y = Math.max(0, Math.min(this.track.height, vehicle.y));

      // Check if on road (simplified)
      const roadLeft = (this.track.width - this.track.roadWidth) / 2;
      const roadRight = roadLeft + this.track.roadWidth;
      const onRoad = vehicle.x > roadLeft && vehicle.x < roadRight;

      if (!onRoad) {
        vehicle.speed *= 0.7; // Slow down on grass
      }

      // Check finish line
      if (vehicle.y < 50 && onRoad && !vehicle.finished && vehicle.speed > 0) {
        vehicle.finished = true;
        vehicle.lapTime = this.raceTime;
        this.scores[playerId]++;

        if (this.isHost && !this.gameOver) {
          const finishedCount = Object.values(this.vehicles).filter(v => v.finished).length;
          if (finishedCount >= this.players.length) {
            this.gameOver = true;
            const winner = Object.entries(this.vehicles)
              .sort((a, b) => a[1].lapTime - b[1].lapTime)[0][0];
            this.gameClient.endGame({ winnerId: winner });
          }
        }
      }
    });
  }

  render(ctx) {
    // Background
    ctx.fillStyle = '#14192e';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw grass
    ctx.fillStyle = '#1a3a2a';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw road
    const roadLeft = (this.canvas.width - this.track.roadWidth) / 2;
    ctx.fillStyle = '#2a2a2a';
    ctx.fillRect(roadLeft, 0, this.track.roadWidth, this.canvas.height);

    // Draw road markings
    ctx.strokeStyle = '#ffff00';
    ctx.lineWidth = 2;
    ctx.setLineDash([20, 20]);
    ctx.beginPath();
    ctx.moveTo(this.canvas.width / 2, 0);
    ctx.lineTo(this.canvas.width / 2, this.canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw start/finish line
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(roadLeft, 30, this.track.roadWidth, 4);
    ctx.fillRect(roadLeft, 30, 4, 20);
    ctx.fillRect(roadLeft + this.track.roadWidth - 4, 30, 4, 20);

    // Draw vehicles
    Object.entries(this.vehicles).forEach(([playerId, vehicle]) => {
      const player = this.players.find(p => p.id === playerId);

      ctx.save();
      ctx.translate(vehicle.x, vehicle.y);
      ctx.rotate((vehicle.rotation * Math.PI) / 180);

      // Body
      ctx.fillStyle = player.color;
      ctx.fillRect(-this.VEHICLE_WIDTH / 2, -this.VEHICLE_HEIGHT / 2, this.VEHICLE_WIDTH, this.VEHICLE_HEIGHT);

      // Window
      ctx.fillStyle = '#00d4ff';
      ctx.fillRect(-this.VEHICLE_WIDTH / 2 + 3, -this.VEHICLE_HEIGHT / 2 + 5, this.VEHICLE_WIDTH - 6, 6);

      ctx.restore();
    });

    // Draw race info
    ctx.font = 'bold 14px Inter';
    ctx.fillStyle = '#00d4ff';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(`Time: ${this.raceTime.toFixed(2)}s`, 10, 10);

    // Draw standings
    ctx.font = '12px Inter';
    let y = 40;
    Object.entries(this.vehicles)
      .sort((a, b) => b[1].finished - a[1].finished || a[1].lapTime - b[1].lapTime)
      .forEach(([playerId, vehicle]) => {
        const player = this.players.find(p => p.id === playerId);
        ctx.fillStyle = vehicle.finished ? '#00ff00' : '#a0aec0';
        const status = vehicle.finished ? `✓ ${vehicle.lapTime.toFixed(2)}s` : 'Racing...';
        ctx.fillText(`${player.name}: ${status}`, 10, y);
        y += 18;
      });
  }

  getPlayerScore(playerId) {
    return this.scores[playerId] || 0;
  }
}

// Export init function
window.initGame = function(config) {
  return new RacingGame(config);
};
