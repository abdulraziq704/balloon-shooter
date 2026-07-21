import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  // StrictMode causes useEffect to run twice in development, which is why
  // GameContainer.jsx destroys the Phaser instance on unmount.
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
