// services/socket.js
// Manages the Socket.io connection for real-time chat.
// We create one shared connection for the whole app and export helpers to use it.

import { io } from 'socket.io-client';

let socket = null;

export function connectSocket(token) {
  if (socket?.connected) return socket;

  socket = io('/', {
    auth: { token },
    transports: ['websocket', 'polling'],
    reconnectionDelay: 1000,
    reconnectionAttempts: 5,
  });

  socket.on('connect', () => {
    console.log('Real-time connection established');
  });

  socket.on('connect_error', (err) => {
    console.warn('Socket connection error:', err.message);
  });

  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

export function getSocket() {
  return socket;
}

export function joinConversation(conversationId) {
  socket?.emit('join_conversation', { conversationId });
}

export function sendMessage(conversationId, content) {
  socket?.emit('send_message', { conversationId, content });
}

export function onNewMessage(handler) {
  socket?.on('new_message', handler);
  return () => socket?.off('new_message', handler);
}

export function onMessageHistory(handler) {
  socket?.on('message_history', handler);
  return () => socket?.off('message_history', handler);
}