import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { socket } from '../socket'
import { useAuth } from '../AuthContext'

const ROOMS = ['general', 'random', 'tech']

export default function Chat() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [room, setRoom] = useState('general')
  const [onlineCount, setOnlineCount] = useState(0)
  const [warning, setWarning] = useState('')
  const bottomRef = useRef(null)

  useEffect(() => {
    // The server always puts a new connection in "general".
    const onConnect = () => setRoom('general')
    const onHistory = (oldMessages) => setMessages(oldMessages)
    const onMessage = (msg) => setMessages((prev) => [...prev, msg])
    const onCount = (count) => setOnlineCount(count)
    const onWarning = (msg) => setWarning(msg)
    const onError = (err) => {
      if (err.message === 'not authorized') navigate('/login')
    }

    socket.on('connect', onConnect)
    socket.on('chat-history', onHistory)
    socket.on('chat-message', onMessage)
    socket.on('online-count', onCount)
    socket.on('error-message', onWarning)
    socket.on('connect_error', onError)

    socket.connect()

    return () => {
      socket.off('connect', onConnect)
      socket.off('chat-history', onHistory)
      socket.off('chat-message', onMessage)
      socket.off('online-count', onCount)
      socket.off('connect_error', onError)
      socket.off('error-message', onWarning)
      socket.disconnect()
    }
  }, [navigate])

  // Scroll to the newest message.
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = (e) => {
    e.preventDefault()
    const message = text.trim()
    if (!message) return
    socket.emit('chat-message', message)
    setText('')
  }

  const changeRoom = (e) => {
    const newRoom = e.target.value
    setRoom(newRoom)
    socket.emit('join-room', newRoom)
  }

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <div className="chat">
      <header className="chat-header">
        <h2>My Chat App</h2>
        <div>
          <span>{user.username}</span>
          <button onClick={handleLogout}>Logout</button>
        </div>
      </header>

      <div className="chat-bar">
        <select value={room} onChange={changeRoom} aria-label="Room">
          {ROOMS.map((r) => (
            <option key={r} value={r}>
              {r.charAt(0).toUpperCase() + r.slice(1)}
            </option>
          ))}
        </select>
        <span>Online users: {onlineCount}</span>
      </div>

      <ul className="messages">
        {messages.map((msg, i) => (
          <li key={i}>
            <strong>{msg.username || 'Unknown'}:</strong> {msg.text}
          </li>
        ))}
        <li ref={bottomRef} />
      </ul>
        {warning && <p className="error">{warning}</p>}
      <form className="chat-form" onSubmit={sendMessage}>
        <input
          type="text"
          placeholder="Type a message..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={1000}
          autoComplete="off"
          aria-label="Message"
        />
        <button type="submit">Send</button>
      </form>
    </div>
  )
}
