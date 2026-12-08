export default function Terminal({ status, outputResult, onClear }) {
  return (
    <div className="flex h-full flex-col bg-slate-950">
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-3 py-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
        <div className="flex items-center gap-2">
          <span>Sandbox Output</span>
          {status === 'running' && (
            <span className="rounded bg-amber-500/20 px-2 py-0.5 text-[11px] font-medium text-amber-300">
              Executing in Docker...
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={onClear}
          className="rounded bg-slate-800 px-2 py-0.5 text-[11px] font-normal normal-case text-slate-300 hover:bg-slate-700"
        >
          Clear
        </button>
      </div>

      <pre
        className={`flex-1 overflow-auto p-3 font-mono text-xs leading-relaxed ${
          outputResult && outputResult.success === false ? 'text-rose-400' : 'text-emerald-300'
        }`}
      >
        {status === 'running'
          ? 'Spinning up isolated container and running code...'
          : outputResult
            ? outputResult.output
            : 'Click "Run Code" to execute in an isolated container.'}
      </pre>
    </div>
  );
}