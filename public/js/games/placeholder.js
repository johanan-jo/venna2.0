/**
 * Placeholder Game Template
 * Shows "Coming Soon" screen for games under development
 */

function placeholderGameInit(config) {
  const { canvas, gameClient, players } = config;
  const ctx = canvas.getContext('2d');
  
  return {
    update(deltaTime) {
      // No-op
    },

    render(ctx) {
      // Clear
      ctx.fillStyle = '#1a2240';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw border
      ctx.strokeStyle = '#00d4ff';
      ctx.lineWidth = 2;
      ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

      // Draw text
      ctx.fillStyle = '#00d4ff';
      ctx.font = 'bold 32px Inter';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🚀 Coming Soon', canvas.width / 2, canvas.height / 2 - 40);

      ctx.font = '16px Inter';
      ctx.fillStyle = '#a0aec0';
      ctx.fillText('This game is under development', canvas.width / 2, canvas.height / 2 + 20);
    },

    handleInput(key, type) {
      // No-op
    },

    handleMouse(x, y) {
      // No-op
    },

    handleClick(x, y) {
      // No-op
    },

    getPlayerScore(playerId) {
      return 0;
    }
  };
}

// Export for games that aren't implemented yet
window.initGame = placeholderGameInit;
