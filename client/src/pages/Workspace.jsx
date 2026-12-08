// client/src/pages/Workspace.jsx
import { useCallback, useEffect, useState } from 'react';
import CodeEditor from '../components/CodeEditor';
import AstPanel from '../components/AstPanel';
import Terminal from '../components/Terminal';
import { socket } from '../socket';

export default function Workspace({ room, onLeaveRoom }) {
  const [code, setCode] = useState(room.codeSnapshot || '');
  const [language, setLanguage] = useState(room.language || 'javascript');
  const [status, setStatus] = useState('idle');
  const [astWarnings, setAstWarnings] = useState(room.astWarnings || []);
  const [outputResult, setOutputResult] = useState(null);

  useEffect(() => {
    socket.emit('join-room', room._id);

    const handleStatus = (payload) => {
      setStatus(payload?.status || 'idle');
    };

    const handleAstResults = (warnings) => {
      setAstWarnings(Array.isArray(warnings) ? warnings : []);
    };

    const handleOutput = (result) => {
      setStatus('idle');
      setOutputResult(result);
    };

    socket.on('execution-status', handleStatus);
    socket.on('ast-results', handleAstResults);
    socket.on('execution-output', handleOutput);

    return () => {
      socket.off('execution-status', handleStatus);
      socket.off('ast-results', handleAstResults);
      socket.off('execution-output', handleOutput);
    };
  }, [room._id]);

  const handleCodeChange = useCallback((nextCode) => {
    setCode(nextCode);
  }, []);

  const handleRunCode = () => {
    socket.emit('run-code', {
      roomId: room._id,
      code,
      language
    });
  };

  return (
    <div className="flex h-screen flex-col bg-slate-950 text-slate-100">
      <header className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-4 py-2.5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onLeaveRoom}
            className="rounded bg-slate-800 px-2.5 py-1 text-xs text-slate-300 hover:bg-slate-700"
          >
            ← Rooms
          </button>
          <div>
            <h1 className="text-sm font-semibold text-white">{room.title}</h1>
            <p className="font-mono text-xs text-slate-400">Room: {room._id}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="rounded border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
          >
            <option value="javascript">JavaScript</option>
            <option value="python">Python</option>
          </select>

          <button
            type="button"
            onClick={handleRunCode}
            disabled={status === 'running'}
            className="rounded bg-emerald-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
          >
            {status === 'running' ? 'Running...' : 'Run Code'}
          </button>
        </div>
      </header>

      <main className="grid flex-1 grid-cols-1 overflow-hidden lg:grid-cols-12">
        <section className="h-[55vh] lg:col-span-7 lg:h-full">
          <CodeEditor
            roomId={room._id}
            language={language}
            initialCode={room.codeSnapshot}
            onCodeChange={handleCodeChange}
          />
        </section>

        <aside className="flex h-[45vh] flex-col border-t border-slate-800 lg:col-span-5 lg:h-full lg:border-l lg:border-t-0">
          <div className="h-1/2 min-h-0">
            <Terminal
              status={status}
              outputResult={outputResult}
              onClear={() => setOutputResult(null)}
            />
          </div>
          <div className="h-1/2 min-h-0">
            <AstPanel warnings={astWarnings} />
          </div>
        </aside>
      </main>
    </div>
  );
}