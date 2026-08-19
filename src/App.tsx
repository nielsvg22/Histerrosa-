import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { SpotifyAuthProvider } from './context/SpotifyAuthContext'
import { GameProvider } from './context/GameContext'
import { HomePage } from './pages/HomePage'
import { ScanPage } from './pages/ScanPage'
import { PlayPage } from './pages/PlayPage'
import { NewGamePage } from './pages/NewGamePage'
import { SettingsPage } from './pages/SettingsPage'
import { CallbackPage } from './pages/CallbackPage'
import { DebugPage } from './pages/DebugPage'
import { NotFoundPage } from './pages/NotFoundPage'

function App() {
  return (
    <SpotifyAuthProvider>
      <GameProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/scan" element={<ScanPage />} />
            <Route path="/play" element={<PlayPage />} />
            <Route path="/new-game" element={<NewGamePage />} />
            <Route path="/instellingen" element={<SettingsPage />} />
            <Route path="/callback" element={<CallbackPage />} />
            <Route path="/debug" element={<DebugPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </BrowserRouter>
      </GameProvider>
    </SpotifyAuthProvider>
  )
}

export default App
