/**
 * Sea Battle (Battleship) Game Module
 * 2-player naval combat strategy game
 */

const SeaBattle = {
  init: function(canvas, client, players) {
    const ctx = canvas.getContext('2d');
    const GRID_SIZE = 10;
    const SHIPS = [
      { size: 4, count: 1, name: 'Battleship' },
      { size: 3, count: 2, name: 'Cruiser' },
      { size: 2, count: 3, name: 'Destroyer' },
      { size: 1, count: 4, name: 'Submarine' }
    ];

    let gameState = {
      phase: 'setup', // setup, battle, ended
      active: true,
      winner: null,
      currentPlayer: 0,
      players: players,
      playersReady: {},
      myGrid: Array(100).fill('empty'), // My ships
      enemyGrid: Array(100).fill('unknown'), // What I see of enemy
      shipsPlaced: {},
      scores: {}
    };

    // Initialize
    players.forEach((p, i) => {
      gameState.scores[p.id] = 0;
      gameState.playersReady[p.id] = false;
      gameState.shipsPlaced[p.id] = false;
    });

    gameState.playerMap = {
      [players[0].id]: 0,
      [players[1].id]: 1
    };

    let myPlayerIndex = gameState.playerMap[client.getMyId()];
    let selectedShipIndex = 0;
    let selectedShipRotation = 0; // 0 = horizontal, 1 = vertical
    let shipsToPlace = [];

    const cellSize = Math.min(canvas.width / 2.5, canvas.height / 2);
    const gridOffsetX = canvas.width / 2 - cellSize * GRID_SIZE / 2;
    const gridOffsetY = canvas.height / 2 - cellSize * GRID_SIZE / 2;

    function initShipsToPlace() {
      shipsToPlace = [];
      for (let ship of SHIPS) {
        for (let i = 0; i < ship.count; i++) {
          shipsToPlace.push({ size: ship.size, name: ship.name });
        }
      }
    }

    function canPlaceShip(row, col, size, isVertical) {
      for (let i = 0; i < size; i++) {
        const r = isVertical ? row + i : row;
        const c = isVertical ? col : col + i;
        if (r >= GRID_SIZE || c >= GRID_SIZE) return false;
        const cellIdx = r * GRID_SIZE + c;
        if (gameState.myGrid[cellIdx] !== 'empty') return false;
      }
      return true;
    }

    function placeShip(row, col, size, isVertical) {
      for (let i = 0; i < size; i++) {
        const r = isVertical ? row + i : row;
        const c = isVertical ? col : col + i;
        const cellIdx = r * GRID_SIZE + c;
        gameState.myGrid[cellIdx] = 'ship';
      }
    }

    function getCellFromMouse(x, y) {
      const relX = x - gridOffsetX;
      const relY = y - gridOffsetY;
      
      if (relX < 0 || relY < 0) return { row: -1, col: -1 };
      
      const col = Math.floor(relX / cellSize);
      const row = Math.floor(relY / cellSize);
      
      if (col >= 0 && col < GRID_SIZE && row >= 0 && row < GRID_SIZE) {
        return { row, col };
      }
      return { row: -1, col: -1 };
    }

    function fireShot(row, col) {
      const cellIdx = row * GRID_SIZE + col;
      if (gameState.enemyGrid[cellIdx] !== 'unknown') return false; // Already shot

      // This would be validated by opponent
      gameState.enemyGrid[cellIdx] = 'pending';
      
      client.sendGameEvent('shot', {
        row: row,
        col: col,
        shooter: client.getMyId()
      });

      gameState.currentPlayer = 1 - gameState.currentPlayer;
      return true;
    }

    function drawSetupPhase() {
      ctx.fillStyle = 'rgba(10, 14, 39, 0.5)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw grid
      ctx.fillStyle = 'rgba(0, 212, 255, 0.1)';
      for (let row = 0; row <= GRID_SIZE; row++) {
        for (let col = 0; col <= GRID_SIZE; col++) {
          ctx.fillStyle = (row + col) % 2 === 0 ? 'rgba(0, 212, 255, 0.05)' : 'rgba(0, 212, 255, 0.08)';
          ctx.fillRect(
            gridOffsetX + col * cellSize,
            gridOffsetY + row * cellSize,
            cellSize,
            cellSize
          );
        }
      }

      // Draw grid lines
      ctx.strokeStyle = 'rgba(0, 212, 255, 0.3)';
      ctx.lineWidth = 1;
      for (let i = 0; i <= GRID_SIZE; i++) {
        ctx.beginPath();
        ctx.moveTo(gridOffsetX + i * cellSize, gridOffsetY);
        ctx.lineTo(gridOffsetX + i * cellSize, gridOffsetY + cellSize * GRID_SIZE);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(gridOffsetX, gridOffsetY + i * cellSize);
        ctx.lineTo(gridOffsetX + cellSize * GRID_SIZE, gridOffsetY + i * cellSize);
        ctx.stroke();
      }

      // Draw placed ships
      for (let i = 0; i < 100; i++) {
        if (gameState.myGrid[i] === 'ship') {
          const row = Math.floor(i / GRID_SIZE);
          const col = i % GRID_SIZE;
          ctx.fillStyle = '#FF6B9D';
          ctx.fillRect(
            gridOffsetX + col * cellSize + 2,
            gridOffsetY + row * cellSize + 2,
            cellSize - 4,
            cellSize - 4
          );
        }
      }

      // Draw instructions
      ctx.fillStyle = '#f0f0f0';
      ctx.font = 'bold 20px Inter';
      ctx.textAlign = 'center';
      ctx.fillText('Place Your Ships', canvas.width / 2, 40);

      if (shipsToPlace.length > 0) {
        ctx.font = '16px Inter';
        ctx.fillStyle = '#a0a0a0';
        const ship = shipsToPlace[0];
        ctx.fillText(`Placing: ${ship.name} (${ship.size} cells) - Click to place, R to rotate`, canvas.width / 2, 70);
      }

      // Draw ready button
      const btnY = canvas.height - 40;
      ctx.fillStyle = shipsToPlace.length === 0 && !gameState.playersReady[client.getMyId()] ? '#FF6B9D' : '#666';
      ctx.fillRect(canvas.width / 2 - 80, btnY - 25, 160, 40);
      ctx.fillStyle = '#fff';
      ctx.font = '14px Inter';
      ctx.fillText('Ready', canvas.width / 2, btnY + 8);
    }

    function drawBattlePhase() {
      ctx.fillStyle = 'rgba(10, 14, 39, 0.5)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw enemy grid
      const title = gameState.currentPlayer === myPlayerIndex ? 'Your Turn' : `${gameState.players[1 - myPlayerIndex].id.substring(0, 8)}'s Turn`;
      ctx.fillStyle = gameState.currentPlayer === myPlayerIndex ? '#4ECDC4' : '#FFA07A';
      ctx.font = 'bold 20px Inter';
      ctx.textAlign = 'center';
      ctx.fillText(title, canvas.width / 2, 40);

      // Draw grid for targeting
      ctx.fillStyle = 'rgba(0, 212, 255, 0.1)';
      for (let row = 0; row <= GRID_SIZE; row++) {
        for (let col = 0; col <= GRID_SIZE; col++) {
          ctx.fillStyle = (row + col) % 2 === 0 ? 'rgba(0, 212, 255, 0.05)' : 'rgba(0, 212, 255, 0.08)';
          ctx.fillRect(
            gridOffsetX + col * cellSize,
            gridOffsetY + row * cellSize,
            cellSize,
            cellSize
          );
        }
      }

      // Draw grid state (hits, misses, unknown)
      for (let i = 0; i < 100; i++) {
        const row = Math.floor(i / GRID_SIZE);
        const col = i % GRID_SIZE;
        const state = gameState.enemyGrid[i];

        let color = null;
        if (state === 'hit') {
          color = '#FF6B6B';
        } else if (state === 'miss') {
          color = '#4ECDC4';
        } else if (state === 'pending') {
          color = '#FFA07A';
        }

        if (color) {
          ctx.fillStyle = color;
          ctx.fillRect(
            gridOffsetX + col * cellSize + 2,
            gridOffsetY + row * cellSize + 2,
            cellSize - 4,
            cellSize - 4
          );
        }
      }

      // Draw grid lines
      ctx.strokeStyle = 'rgba(0, 212, 255, 0.3)';
      ctx.lineWidth = 1;
      for (let i = 0; i <= GRID_SIZE; i++) {
        ctx.beginPath();
        ctx.moveTo(gridOffsetX + i * cellSize, gridOffsetY);
        ctx.lineTo(gridOffsetX + i * cellSize, gridOffsetY + cellSize * GRID_SIZE);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(gridOffsetX, gridOffsetY + i * cellSize);
        ctx.lineTo(gridOffsetX + cellSize * GRID_SIZE, gridOffsetY + i * cellSize);
        ctx.stroke();
      }

      // Draw instructions
      if (gameState.currentPlayer === myPlayerIndex) {
        ctx.fillStyle = '#a0a0a0';
        ctx.font = '14px Inter';
        ctx.textAlign = 'center';
        ctx.fillText('Click on the enemy grid to fire', canvas.width / 2, canvas.height - 20);
      }
    }

    return {
      update: function(deltaTime) {
        // Check for game end
        if (gameState.phase === 'battle') {
          // Count remaining ships
          const allyShips = gameState.myGrid.filter(c => c === 'ship').length;
          if (allyShips === 0) {
            gameState.active = false;
            gameState.winner = 1 - myPlayerIndex;
            gameState.phase = 'ended';
          }
        }
      },

      render: function() {
        if (gameState.phase === 'setup') {
          drawSetupPhase();
        } else if (gameState.phase === 'battle' || gameState.phase === 'ended') {
          drawBattlePhase();
        }
      },

      handleInput: function(x, y) {
        if (gameState.phase === 'setup') {
          const { row, col } = getCellFromMouse(x, y);
          
          if (row === -1 || col === -1) return;

          // Check if ready button clicked
          if (y > canvas.height - 65 && y < canvas.height - 25) {
            if (shipsToPlace.length === 0 && !gameState.playersReady[client.getMyId()]) {
              gameState.playersReady[client.getMyId()] = true;
              client.sendGameEvent('player-ready', {
                grid: gameState.myGrid,
                playerId: client.getMyId()
              });
              
              // Check if both ready
              if (Object.values(gameState.playersReady).every(r => r)) {
                gameState.phase = 'battle';
              }
            }
            return;
          }

          if (shipsToPlace.length === 0) return;

          const ship = shipsToPlace[0];
          if (canPlaceShip(row, col, ship.size, selectedShipRotation === 1)) {
            placeShip(row, col, ship.size, selectedShipRotation === 1);
            shipsToPlace.shift();
          }
        } else if (gameState.phase === 'battle') {
          if (gameState.currentPlayer !== myPlayerIndex) return;

          const { row, col } = getCellFromMouse(x, y);
          if (row !== -1 && col !== -1) {
            fireShot(row, col);
          }
        }
      },

      handleNetworkEvent: function(data) {
        if (data.type === 'shot') {
          const { row, col, shooter } = data.data;
          const cellIdx = row * GRID_SIZE + col;
          const isHit = gameState.myGrid[cellIdx] === 'ship';
          
          if (isHit) {
            gameState.myGrid[cellIdx] = 'hit';
            gameState.scores[client.getMyId()]++;
          } else {
            gameState.myGrid[cellIdx] = 'miss';
          }

          // Send back result
          client.sendGameEvent('shot-result', {
            row: row,
            col: col,
            hit: isHit,
            shooter: shooter
          });
        } else if (data.type === 'shot-result') {
          const { row, col, hit } = data.data;
          const cellIdx = row * GRID_SIZE + col;
          gameState.enemyGrid[cellIdx] = hit ? 'hit' : 'miss';

          if (!hit) {
            gameState.currentPlayer = 1 - gameState.currentPlayer;
          }
        } else if (data.type === 'player-ready') {
          gameState.playersReady[data.data.playerId] = true;
          if (Object.values(gameState.playersReady).every(r => r)) {
            gameState.phase = 'battle';
          }
        }
      },

      onCanvasResize: function(width, height) {
        // Recalculate layout
      },

      getGameState: function() {
        return gameState;
      },

      reset: function() {
        gameState.phase = 'setup';
        gameState.active = true;
        gameState.winner = null;
        gameState.myGrid = Array(100).fill('empty');
        gameState.enemyGrid = Array(100).fill('unknown');
        Object.keys(gameState.playersReady).forEach(k => gameState.playersReady[k] = false);
        initShipsToPlace();
        selectedShipIndex = 0;
      },

      handleCanvasClick: function(e) {
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        this.handleInput(x, y);
      },

      handleKeyPress: function(key) {
        if (key === 'r' || key === 'R') {
          selectedShipRotation = 1 - selectedShipRotation;
        }
      }
    };
  }
};
