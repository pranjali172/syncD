// client/src/pages/Home.jsx
import { useState } from 'react';

const SERVER_URL = import.meta.env.VITE_SERVER_URL || 'http://localhost:5000';

export default function Home({ onEnterRoom }) {
    
  const [roomId, setRoomId] = useState('debug-room-1');
  const [title, setTitle] = useState('Collaborative Debug Session');
  const [language, setLanguage] = useState('javascript');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanedId = roomId.trim();
    if (!cleanedId) {
      setError('Please enter a room ID.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${SERVER_URL}/api/rooms`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomId: cleanedId,
          title: title.trim() || 'Untitled Debug Session',
          language
        })
      });
      if (!res.ok) {
        throw new Error(`Failed to join room (${res.status})`);
      }
      const roomData = await res.json();
      onEnterRoom(roomData.room);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 p-6 text-slate-100">
      <div className="w-full max-w-md rounded-xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
        <h1 className="text-2xl font-bold tracking-tight text-white">SyncDebug</h1>
        <p className="mt-1 text-sm text-slate-400">
          Real-time collaborative code playground with AST checks and isolated Docker execution.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300">Room ID</label>
            <input
              type="text"
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
              placeholder="e.g., lab-4-graph-bfs"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300">Session Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300">Language</label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
            >
              <option value="javascript">JavaScript (Node 20 Alpine)</option>
              <option value="python">Python (Python 3.11 Alpine)</option>
            </select>
          </div>

          {error && <p className="text-xs text-rose-400">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
          >
            {loading ? 'Connecting...' : 'Create / Join Room'}
          </button>
        </form>
      </div>
    </div>
  );
}