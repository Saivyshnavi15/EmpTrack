export function CardSkeleton({ count = 6 }) {
  return (
    <div className="stats-grid">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="card">
          <div className="skeleton" style={{ height: 14, width: '55%', marginBottom: 12 }} />
          <div className="skeleton" style={{ height: 28, width: '40%', marginBottom: 8 }} />
          <div className="skeleton" style={{ height: 12, width: '65%' }} />
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 6, cols = 7 }) {
  return (
    <div className="table-container" style={{ padding: 16 }}>
      {Array.from({ length: rows }).map((_, rIdx) => (
        <div
          key={rIdx}
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${cols}, 1fr)`,
            gap: 14,
            padding: '12px 0',
            borderBottom: rIdx === rows - 1 ? 'none' : '1px solid var(--color-border)',
          }}
        >
          {Array.from({ length: cols }).map((__, cIdx) => (
            <div key={cIdx} className="skeleton" style={{ height: 16 }} />
          ))}
        </div>
      ))}
    </div>
  );
}
