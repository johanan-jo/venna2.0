const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

app.use(express.static(path.join(__dirname, 'public')));

const rooms = new Map();
const MAX_ROOMS = 100;
const ROOM_CODE_LENGTH = 4;

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < ROOM_CODE_LENGTH; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

function createRoom(gameId, maxPlayers) {
  if (rooms.size >= MAX_ROOMS) return null;
  
  const roomId = generateRoomCode();
  const room = {
    id: roomId,
    gameId: gameId,
    players: [],
    hostId: null,
    maxPlayers: maxPlayers || 8,
    createdAt: Date.now(),
    gameState: null
  };
  
  rooms.set(roomId, room);
  return room;
}

function joinRoom(roomId, playerId) {
  const room = rooms.get(roomId);
  if (!room || room.players.length >= room.maxPlayers) return null;
  if (room.players.some(p => p.id === playerId)) return null;
  
  const player = { id: playerId, socketId: playerId, color: getPlayerColor(), joinedAt: Date.now() };
  room.players.push(player);
  
  if (!room.hostId) room.hostId = playerId;
  
  return room;
}

function leaveRoom(roomId, playerId) {
  const room = rooms.get(roomId);
  if (!room) return false;
  
  room.players = room.players.filter(p => p.id !== playerId);
  
  if (room.hostId === playerId && room.players.length > 0) {
    room.hostId = room.players[0].id;
  }
  
  if (room.players.length === 0) {
    setTimeout(() => rooms.delete(roomId), 5000);
  }
  
  return true;
}

function getPlayerColor() {
  const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F'];
  return colors[Math.floor(Math.random() * colors.length)];
}

io.on('connection', (socket) => {
  console.log(`Player connected: ${socket.id}`);
  
  socket.on('create-room', (data, callback) => {
    const playerId = data.playerId;
    const room = createRoom(data.gameId, data.maxPlayers);
    if (room) {
      socket.roomId = room.id;
      socket.playerId = playerId;
      socket.join(room.id);
      joinRoom(room.id, playerId);
      const updatedRoom = rooms.get(room.id);
      io.to(room.id).emit('room-updated', updatedRoom);
      callback({ success: true, room: updatedRoom });
    } else {
      callback({ success: false, error: 'Failed to create room' });
    }
  });
  
  socket.on('join-room', (data, callback) => {
    const roomId = data.roomId;
    const playerId = data.playerId;
    const room = joinRoom(roomId, playerId);
    if (room) {
      socket.roomId = roomId;
      socket.playerId = playerId;
      socket.join(roomId);
      io.to(roomId).emit('room-updated', room);
      callback({ success: true, room });
    } else {
      callback({ success: false, error: 'Failed to join room' });
    }
  });
  
  socket.on('leave-room', () => {
    if (socket.roomId) {
      leaveRoom(socket.roomId, socket.playerId);
      io.to(socket.roomId).emit('player-left', { playerId: socket.playerId });
      socket.leave(socket.roomId);
    }
  });
  
  socket.on('start-game', () => {
    if (socket.roomId) {
      const room = rooms.get(socket.roomId);
      if (room && room.hostId === socket.playerId) {
        io.to(socket.roomId).emit('game-started', { room });
      }
    }
  });
  
  socket.on('game-event', (data) => {
    if (socket.roomId) {
      socket.to(socket.roomId).emit('game-event', data);
    }
  });
  
  socket.on('disconnect', () => {
    if (socket.roomId && socket.playerId) {
      leaveRoom(socket.roomId, socket.playerId);
      io.to(socket.roomId).emit('player-left', { playerId: socket.playerId });
    }
    console.log(`Player disconnected: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Venna server running on http://localhost:${PORT}`);
});
