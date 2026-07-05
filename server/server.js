// server.js
// Entry point. Starts the HTTP server and attaches Socket.io.
//
// Run with: node server.js
// Or in dev: nodemon server.js

require('dotenv').config();
const http = require('http');
const { Server: SocketServer } = require('socket.io');

const app = require('./src/app');
const { registerChatHandlers } = require('./src/socket/chatHandler');

const PORT = process.env.PORT || 3001;

// Wrap Express in a plain HTTP server so Socket.io can share the port
const server = http.createServer(app);

const io = new SocketServer(server, {
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true,
  },
});

registerChatHandlers(io);

server.listen(PORT, () => {
  console.log(`\n🌱 SkillSwap server running on port ${PORT}`);
  console.log(`   REST API:  http://localhost:${PORT}/api`);
  console.log(`   WebSocket: ws://localhost:${PORT}`);
  console.log(`   Health:    http://localhost:${PORT}/api/health\n`);
});

// Handle graceful shutdown — important for not dropping in-flight DB queries
process.on('SIGTERM', () => {
  console.log('Shutting down gracefully...');
  server.close(() => {
    console.log('Server closed.');
    process.exit(0);
  });
});