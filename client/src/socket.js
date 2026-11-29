import { io } from 'socket.io-client'

// One socket for the whole app.
// It does not connect until the chat page calls socket.connect().
export const socket = io({
  autoConnect: false,
  withCredentials: true,
})
