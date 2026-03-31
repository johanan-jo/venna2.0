/**
 * Tic-Tac-Toe Game Module
 * 2-player turn-based strategy game
 */

const TicTacToe = {
  init: function(canvas, client, players) {
    const ctx = canvas.getContext('2d');
    const GRID_SIZE = 3;
    const CELL_PADDING = 10;
    
    let gameState = {
      active: true,
      winner: null,
      board: Array(9).fill(null), // 0-8 cell indices
      currentPlayer: 0, // 0 or 1
      players: players,
      scores: {},
      moveCount: 0
    };

    // Initialize scores
    players.forEach((p, i) => {
      gameState.scores[p.id] = 0;
    });

    // Assign player positions
    gameState.playerMap = {
      [players[0].id]: 0, // X
      [players[1].id]: 1  // O
    };

    const cellSize = Math.min(canvas.width, canvas.height) / (GRID_SIZE + 1);
    const offsetX = (canvas.width - cellSize * GRID_SIZE) / 2;
    const offsetY = (canvas.height - cellSize * GRID_SIZE) / 2;

    function getCellFromMouse(x, y) {
      const cellX = Math.floor((x - offsetX) / cellSize);
      const cellY = Math.floor((y - offsetY) / cellSize);
      if (cellX >= 0 && cellX < GRID_SIZE && cellY >= 0 && cellY < GRID_SIZE) {
        return cellY * GRID_SIZE + cellX;
      }
      return -1;
    }

    function isValidMove(cell) {
      return cell >= 0 && cell < 9 && gameState.board[cell] === null;
    }

    function makeMove(cell, playerIndex) {
      if (!isValidMove(cell)) return false;
      gameState.board[cell] = playerIndex;
      gameState.moveCount++;
      return true;
    }

    function checkWinner() {
      const board = gameState.board;
      const lines = [
        [0, 1, 2],
        [3, 4, 5],
        [6, 7, 8],
        [0, 3, 6],
        [1, 4, 7],
        [2, 5, 8],
        [0, 4, 8],
        [2, 4, 6]
      ];

      for (let line of lines) {
        const [a, b, c] = line;
        if (board[a] !== null && board[a] === board[b] && board[a] === board[c]) {
          return board[a];
        }
      }

      if (gameState.moveCount === 9) {
        return -1; // Draw
      }

      return null;
    }

    function getMyPlayerIndex() {
      return gameState.playerMap[client.getMyId()];
    }

    function drawBoard() {
      ctx.fillStyle = 'rgba(10, 14, 39, 0.5)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw grid
      ctx.strokeStyle = 'rgba(255, 107, 157, 0.4)';
      ctx.lineWidth = 3;

      for (let i = 1; i < GRID_SIZE; i++) {
        // Vertical lines
        ctx.beginPath();
        ctx.moveTo(offsetX + i * cellSize, offsetY);
        ctx.lineTo(offsetX + i * cellSize, offsetY + cellSize * GRID_SIZE);
        ctx.stroke();

        // Horizontal lines
        ctx.beginPath();
        ctx.moveTo(offsetX, offsetY + i * cellSize);
        ctx.lineTo(offsetX + cellSize * GRID_SIZE, offsetY + i * cellSize);
        ctx.stroke();
      }

      // Draw border
      ctx.strokeStyle = 'rgba(0, 212, 255, 0.6)';
      ctx.lineWidth = 4;
      ctx.strokeRect(offsetX, offsetY, cellSize * GRID_SIZE, cellSize * GRID_SIZE);

      // Draw X's and O's
      for (let i = 0; i < 9; i++) {
        const x = (i % GRID_SIZE) * cellSize + cellSize / 2 + offsetX;
        const y = Math.floor(i / GRID_SIZE) * cellSize + cellSize / 2 + offsetY;

        if (gameState.board[i] === 0) {
          drawX(x, y, cellSize / 3);
        } else if (gameState.board[i] === 1) {
          drawO(x, y, cellSize / 3);
        }
      }
    }

    function drawX(x, y, size) {
      ctx.strokeStyle = '#FF6B9D';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x - size, y - size);
      ctx.lineTo(x + size, y + size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + size, y - size);
      ctx.lineTo(x - size, y + size);
      ctx.stroke();
    }

    function drawO(x, y, size) {
      ctx.strokeStyle = '#00D4FF';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.stroke();
    }

    function drawStatus() {
      const statusY = canvas.height - 40;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.fillRect(0, statusY - 30, canvas.width, 40);

      ctx.fillStyle = '#f0f0f0';
      ctx.font = '18px Inter';
      ctx.textAlign = 'center';

      if (!gameState.active) {
        if (gameState.winner === -1) {
          ctx.fillStyle = '#FFA07A';
          ctx.fillText("It's a Draw!", canvas.width / 2, statusY);
        } else if (gameState.winner !== null) {
          const winnerIdx = gameState.winner;
          const playerName = gameState.players[winnerIdx].id === client.getMyId() ? 'You' : 'Opponent';
          const symbol = winnerIdx === 0 ? 'X' : 'O';
          ctx.fillStyle = '#4ECDC4';
          ctx.fillText(` ${playerName} (${symbol}) Wins!`, canvas.width / 2, statusY);
        }
      } else {
        const currentIdx = gameState.currentPlayer;
        const isMyTurn = getMyPlayerIndex() === currentIdx;
        const symbol = currentIdx === 0 ? 'X' : 'O';
        ctx.fillStyle = isMyTurn ? '#4ECDC4' : '#FFA07A';
        ctx.fillText(isMyTurn ? `Your Turn (${symbol})` : `Opponent's Turn (${symbol})`, canvas.width / 2, statusY);
      }
    }

    return {
      update: function(deltaTime) {
        // Check for winner
        if (gameState.active) {
          const winner = checkWinner();
          if (winner !== null) {
            gameState.active = false;
            gameState.winner = winner;
          }
        }
      },

      render: function() {
        drawBoard();
        drawStatus();
      },

      handleInput: function(x, y) {
        if (!gameState.active) return;

        const myIndex = getMyPlayerIndex();
        if (myIndex !== gameState.currentPlayer) return; // Not my turn

        const cell = getCellFromMouse(x, y);
        if (!isValidMove(cell)) return;

        // Make move
        makeMove(cell, myIndex);

        // Broadcast move
        client.sendGameEvent('move', {
          cell: cell,
          player: myIndex
        });

        // Switch turn
        gameState.currentPlayer = 1 - gameState.currentPlayer;
      },

      handleNetworkEvent: function(data) {
        if (data.type === 'move') {
          const { cell, player } = data.data;
          if (isValidMove(cell)) {
            makeMove(cell, player);
            gameState.currentPlayer = 1 - gameState.currentPlayer;

            // Check for winner after opponent move
            const winner = checkWinner();
            if (winner !== null) {
              gameState.active = false;
              gameState.winner = winner;
            }
          }
        }
      },

      onCanvasResize: function(width, height) {
        // Recalculate layout on resize
      },

      getGameState: function() {
        return gameState;
      },

      reset: function() {
        gameState.active = true;
        gameState.winner = null;
        gameState.board = Array(9).fill(null);
        gameState.currentPlayer = 0;
        gameState.moveCount = 0;
      },

      handleCanvasClick: function(e) {
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        this.handleInput(x, y);
      }
    };
  }
};
