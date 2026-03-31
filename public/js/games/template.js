/**
 * Game Template - Use as basis for new games
 * Export init function that returns game module
 */

const GameTemplate = {
  init: function(canvas, client, players) {
    const ctx = canvas.getContext('2d');
    let gameState = {
      active: true,
      winner: null,
      players: players,
      scores: {}
    };

    // Initialize scores
    players.forEach(p => {
      gameState.scores[p.id] = 0;
    });

    return {
      update: function(deltaTime) {
        // Update game logic
      },

      render: function() {
        ctx.fillStyle = 'rgba(10, 14, 39, 0.5)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = '#FF6B9D';
        ctx.font = 'bold 32px Inter';
        ctx.textAlign = 'center';
        ctx.fillText('Game Template', canvas.width / 2, canvas.height / 2);
      },

      handleInput: function(input) {
        // Handle player input
      },

      handleNetworkEvent: function(data) {
        // Handle events from other players
      },

      onCanvasResize: function(width, height) {
        // Handle canvas resize
      },

      getGameState: function() {
        return gameState;
      },

      reset: function() {
        gameState.active = true;
        gameState.winner = null;
      }
    };
  }
};
