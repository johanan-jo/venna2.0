// Battleship - Coming Soon
function initGame(config) {
  const { canvas, gameClient } = config;
  const ctx = canvas.getContext('2d');
  
  return {
    update(deltaTime) {},
    render(ctx) {
      ctx.fillStyle = '#1a2240';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = '#00d4ff';
      ctx.lineWidth = 2;
      ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);
      ctx.fillStyle = '#00d4ff';
      ctx.font = 'bold 32px Inter';
      ctx.textAlign = 'center';
      ctx.fillText('🚀 Coming Soon', canvas.width / 2, canvas.height / 2 - 40);
      ctx.font = '16px Inter';
      ctx.fillStyle = '#a0aec0';
      ctx.fillText('Battleship - Naval Combat', canvas.width / 2, canvas.height / 2 + 20);
    },
    handleInput(key, type) {},
    getPlayerScore(playerId) { return 0; }
  };
}
