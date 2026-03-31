# Venna - Real-Time Multiplayer Gaming Platform

A polished real-time gaming platform built with Node.js, Express, Socket.IO, and HTML5 Canvas.

## Features

✨ Real-time multiplayer gaming with WebSocket support
🎮 Multiple games (Tic-Tac-Toe, Snake, Racing, and more)
🎨 Dark theme with glassmorphism UI
📱 Fully responsive design
⚡ Server-side room management with 4-letter room codes
👥 Up to 8 players per room

## Tech Stack

- **Backend**: Node.js + Express + Socket.IO
- **Frontend**: Vanilla HTML, CSS, JavaScript
- **Rendering**: HTML5 Canvas
- **Architecture**: Client-side game logic, server as relay

## Project Structure

```
/server.js                 # Express + Socket.IO server
/games-data.js            # Game metadata registry
/package.json             # Dependencies
/public/
  index.html              # Home page
  lobby.html              # Lobby (waiting room)
  game.html               # Game page with canvas
  /css/
    style.css             # Global dark theme styling
  /js/
    app.js                # Home page logic
    lobby.js              # Lobby logic
    game.js               # Game page logic
    game-client.js        # Socket.IO wrapper
    /games/
      template.js         # Game template
      tictactoe.js        # Coming soon
      snake.js            # Coming soon
      racing.js           # Coming soon
```

## Getting Started

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the server:
```bash
npm start
```

3. Open in browser:
```
http://localhost:3000
```

### Development

For hot-reload during development:
```bash
npm run dev
```

Requires `nodemon` (already in devDependencies).

## How It Works

1. **Home Page**: Browse and select games
2. **Create/Join Room**: Get a unique 4-letter code
3. **Lobby**: Wait for other players
4. **Game**: Host starts the game
5. **Multiplayer**: Events relay in real-time via Socket.IO

## Game Architecture

Each game follows this pattern:

```javascript
const GameModule = {
  init: function(canvas, client, players) {
    return {
      update: function(deltaTime) { },
      render: function() { },
      handleInput: function(input) { },
      handleNetworkEvent: function(data) { },
      getGameState: function() { },
      reset: function() { }
    };
  }
};
```

## Creating a New Game

1. Create file: `/public/js/games/mygame.js`
2. Add metadata to `games-data.js`
3. Use `GameClient` for network events
4. Render with Canvas API

## API Events

### Client → Server
- `create-room` - Create new game room
- `join-room` - Join existing room
- `leave-room` - Leave current room
- `start-game` - Start game (host only)
- `game-event` - Send game state to room

### Server → Clients
- `room-created` - Room created successfully
- `room-joined` - Player joined room
- `room-updated` - Room state changed
- `game-started` - Game started
- `game-event` - Game event from player
- `player-left` - Player disconnected

## Styling

The platform uses:
- **Dark Theme**: Deep blue/purple (#0a0e27)
- **Primary Gradient**: Pink to Cyan (#FF6B9D → #00D4FF)
- **Glassmorphism**: Backdrop blur + semi-transparent cards
- **Font**: Google Inter (300-700 weights)
- **Responsive**: Mobile-first design

## Performance Optimization

- Minimal Socket.IO payload size
- Client-side game logic (reduced server load)
- Efficient event batching
- Canvas requestAnimationFrame for smooth rendering
- CSS transitions instead of animations where possible

## Deployment

Ready for deployment on:
- Heroku
- Railway
- Render
- AWS/Azure
- Any Node.js host

## Future Improvements

- [ ] User authentication
- [ ] Game lobbies and matchmaking
- [ ] Replay system
- [ ] Leaderboards
- [ ] Custom room settings
- [ ] Mobile touch controls

## License

MIT
