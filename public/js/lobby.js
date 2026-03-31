/**
 * Lobby.js - Lobby page logic
 * Handles player list, room display, and game start
 */

let client;

document.addEventListener('DOMContentLoaded', async () => {
  client = gameClient || initGameClient();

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

  setupLobbyUI();
  setupEventListeners();
});

function setupLobbyUI() {
  const roomCodeDisplay = document.getElementById('roomCodeDisplay');
  if (roomCodeDisplay) {
    roomCodeDisplay.textContent = client.getRoomCode();
  }

  updatePlayersList();
  updateGameInfo();
}

function setupEventListeners() {
  // Copy room link
  const copyRoomBtn = document.getElementById('copyRoomBtn');
  if (copyRoomBtn) {
    copyRoomBtn.addEventListener('click', () => {
      const roomLink = `${window.location.origin}?room=${client.getRoomCode()}`;
      navigator.clipboard.writeText(roomLink).then(() => {
        copyRoomBtn.textContent = 'Copied!';
        setTimeout(() => copyRoomBtn.textContent = 'Copy Room Link', 2000);
      });
    });
  }

  // Leave room
  const leaveRoomBtn = document.getElementById('leaveRoomBtn');
  if (leaveRoomBtn) {
    leaveRoomBtn.addEventListener('click', () => {
      client.leaveRoom();
      window.location.href = '/';
    });
  }

  // Start game (host only)
  const startGameBtn = document.getElementById('startGameBtn');
  if (startGameBtn) {
    if (client.getIsHost()) {
      startGameBtn.disabled = false;
      startGameBtn.addEventListener('click', () => {
        client.startGame();
        setTimeout(() => {
          window.location.href = '/game.html';
        }, 500);
      });
    }
  }

  // Listen for room updates
  client.on('room-updated', () => {
    updatePlayersList();
  });

  client.on('game-started', () => {
    setTimeout(() => {
      window.location.href = '/game.html';
    }, 500);
  });

  client.on('player-left', () => {
    updatePlayersList();
  });
}

function updatePlayersList() {
  const playersList = document.getElementById('playersList');
  if (!playersList) return;

  playersList.innerHTML = '';

  client.getPlayers().forEach(player => {
    const playerEl = document.createElement('div');
    playerEl.className = 'player-item';

    const avatar = document.createElement('div');
    avatar.className = 'player-avatar';
    avatar.style.backgroundColor = player.color;
    avatar.textContent = player.id.substring(0, 2).toUpperCase();

    const info = document.createElement('div');
    info.className = 'player-info';

    const name = document.createElement('div');
    name.className = 'player-name';
    name.textContent = client.getIsHost() && player.id === client.getMyId() ? 'You (Host)' : 'Player ' + player.id.substring(0, 8);

    info.appendChild(name);

    playerEl.appendChild(avatar);
    playerEl.appendChild(info);

    if (client.getIsHost() && player.id === client.getMyId()) {
      const badge = document.createElement('span');
      badge.className = 'player-host-badge';
      badge.textContent = 'HOST';
      playerEl.appendChild(badge);
    }

    playersList.appendChild(playerEl);
  });
}

function updateGameInfo() {
  const gameInfo = document.getElementById('gameInfo');
  if (gameInfo) {
    gameInfo.innerHTML = `
      <p><strong>Game:</strong> Tic-Tac-Toe</p>
      <p><strong>Players:</strong> ${client.getPlayers().length}/2</p>
      <p><strong>Status:</strong> Waiting to start...</p>
    `;
  }
}
