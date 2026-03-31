/**
 * App.js - Home page logic
 * Handles room creation and joining
 */

document.addEventListener('DOMContentLoaded', () => {
  const client = initGameClient();

  // Create Room button
  const createRoomBtn = document.getElementById('createRoomBtn');
  if (createRoomBtn) {
    createRoomBtn.addEventListener('click', async () => {
      try {
        await client.createRoom('tictactoe', 2);
        sessionStorage.setItem('roomId', client.roomId);
        sessionStorage.setItem('gameId', 'tictactoe');
        window.location.href = '/lobby.html';
      } catch (error) {
        alert('Failed to create room: ' + error);
      }
    });
  }

  // Join Room button
  const joinRoomBtn = document.getElementById('joinRoomBtn');
  if (joinRoomBtn) {
    joinRoomBtn.addEventListener('click', () => {
      const roomCode = prompt('Enter room code (4 letters):').toUpperCase();
      if (roomCode && roomCode.length === 4) {
        joinExistingRoom(client, roomCode);
      } else {
        alert('Invalid room code');
      }
    });
  }

  // Game card click handlers
  document.querySelectorAll('.game-card').forEach(card => {
    const btn = card.querySelector('.btn-secondary');
    if (btn) {
      btn.addEventListener('click', async () => {
        const gameId = card.dataset.game;
        try {
          await client.createRoom(gameId, 2);
          sessionStorage.setItem('roomId', client.roomId);
          sessionStorage.setItem('gameId', gameId);
          window.location.href = '/lobby.html';
        } catch (error) {
          alert('Failed to create room: ' + error);
        }
      });
    }
  });
});

async function joinExistingRoom(client, roomCode) {
  try {
    await client.joinRoom(roomCode);
    sessionStorage.setItem('roomId', client.roomId);
    sessionStorage.setItem('gameId', 'tictactoe');
    window.location.href = '/lobby.html';
  } catch (error) {
    alert('Failed to join room: ' + error);
  }
}
