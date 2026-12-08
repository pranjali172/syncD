export default function AstPanel({ warnings }) {
  const severityStyles = {
    error: 'border-red-500/60 bg-red-950/40 text-red-200',
    warning: 'border-amber-500/60 bg-amber-950/40 text-amber-200',
    info: 'border-sky-500/60 bg-sky-950/40 text-sky-200'
  };

  return (
    <div className="flex h-full flex-col border-t border-slate-800 bg-slate-900">
      <div className="flex items-center justify-between border-b border-slate-800 px-3 py-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
        <span>AST Static Analysis</span>
        <span className="rounded bg-slate-800 px-2 py-0.5 text-slate-200">
          {warnings.length} {warnings.length === 1 ? 'finding' : 'findings'}
        </span>
      </div>

      <div className="flex-1 space-y-2 overflow-y-auto p-3 text-sm">
        {warnings.length === 0 ? (
          <p className="text-xs text-slate-400">
            No AST warnings or syntax issues detected yet. Run JavaScript code to inspect structure.
          </p>
        ) : (
          warnings.map((item, idx) => (
            <div
              key={`${item.line}-${idx}`}
              className={`rounded border px-3 py-2 text-xs ${
                severityStyles[item.severity] || severityStyles.info
              }`}
            >
              <div className="mb-0.5 font-mono font-semibold">
                Line {item.line ?? '?'} · {String(item.severity || 'info').toUpperCase()}
              </div>
              <div>{item.message}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}