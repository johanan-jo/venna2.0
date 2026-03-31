/**
 * GameClient - Socket.IO wrapper for multiplayer game logic
 * Handles connection, room management, and event abstraction
 */
class GameClient {
  constructor(options = {}) {
    this.socket = io();
    this.playerId = this.generateOrLoadPlayerId();
    this.roomId = null;
    this.players = [];
    this.gameState = null;
    this.isHost = false;
    this.eventHandlers = {};

    this.setupSocketEvents();
  }

  generateOrLoadPlayerId() {
    let playerId = localStorage.getItem('venna_playerId');
    if (!playerId) {
      playerId = 'player_' + Math.random().toString(36).substr(2, 9);
      localStorage.setItem('venna_playerId', playerId);
    }
    return playerId;
  }

  setupSocketEvents() {
    this.socket.on('connect', () => {
      console.log('[GameClient] Connected:', this.socket.id);
    });

    this.socket.on('disconnect', () => {
      console.log('[GameClient] Disconnected');
    });

    this.socket.on('room-updated', (room) => {
      this.roomId = room.id;
      this.players = room.players;
      this.isHost = room.hostId === this.playerId;
      this.emit('room-updated', room);
    });

    this.socket.on('game-started', (data) => {
      this.emit('game-started', data);
    });

    this.socket.on('game-event', (data) => {
      this.emit('game-event', data);
    });

    this.socket.on('player-left', (data) => {
      this.players = this.players.filter(p => p.id !== data.playerId);
      this.emit('player-left', data);
    });

    this.socket.on('error', (error) => {
      console.error('[GameClient] Error:', error);
      this.emit('error', error);
    });
  }

  // Create a new room and join it
  createRoom(gameId, maxPlayers = 8) {
    return new Promise((resolve, reject) => {
      this.socket.emit('create-room', { gameId, maxPlayers, playerId: this.playerId }, (response) => {
        if (response.success) {
          this.roomId = response.room.id;
          this.players = response.room.players;
          this.isHost = true;
          resolve(response.room);
        } else {
          reject(response.error);
        }
      });
    });
  }

  // Join an existing room
  joinRoom(roomId) {
    return new Promise((resolve, reject) => {
      this.socket.emit('join-room', { roomId, playerId: this.playerId }, (response) => {
        if (response.success) {
          this.roomId = response.room.id;
          this.players = response.room.players;
          this.isHost = response.room.hostId === this.playerId;
          resolve(response.room);
        } else {
          reject(response.error);
        }
      });
    });
  }

  // Leave current room
  leaveRoom() {
    if (this.roomId) {
      this.socket.emit('leave-room');
      this.roomId = null;
      this.players = [];
      this.isHost = false;
    }
  }

  // Start game (host only)
  startGame() {
    if (this.isHost) {
      this.socket.emit('start-game');
    }
  }

  // Send game event to other players
  sendGameEvent(eventType, data) {
    this.socket.emit('game-event', {
      type: eventType,
      data: data,
      playerId: this.playerId,
      timestamp: Date.now()
    });
  }

  // Register event listener
  on(eventType, callback) {
    if (!this.eventHandlers[eventType]) {
      this.eventHandlers[eventType] = [];
    }
    this.eventHandlers[eventType].push(callback);
  }

  // Emit event locally
  emit(eventType, data) {
    if (this.eventHandlers[eventType]) {
      this.eventHandlers[eventType].forEach(callback => callback(data));
    }
  }

  // Get all players
  getPlayers() {
    return this.players;
  }

  // Get current player ID
  getMyId() {
    return this.playerId;
  }

  // Check if current player is host
  getIsHost() {
    return this.isHost;
  }

  // Get player by ID
  getPlayer(playerId) {
    return this.players.find(p => p.id === playerId);
  }

  // Get room code
  getRoomCode() {
    return this.roomId;
  }
}

// Global client instance
let gameClient = null;

// Initialize client
function initGameClient() {
  gameClient = new GameClient();
  return gameClient;
}
