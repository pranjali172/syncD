import { useState } from 'react';
import Home from './pages/Home';
import Workspace from './pages/Workspace';

export default function App() {
  const [activeRoom, setActiveRoom] = useState(null);

  if (!activeRoom) {
    return <Home onEnterRoom={setActiveRoom} />;
  }

  return <Workspace room={activeRoom} onLeaveRoom={() => setActiveRoom(null)} />;
}