export default function StatCard({ label, value, hint, icon: Icon, variant = 'blue' }) {
  return (
    <div className="stat-card">
      <div style={{ minWidth: 0 }}>
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
        {hint && <div className="stat-hint">{hint}</div>}
      </div>
      {Icon && (
        <div className={`stat-icon ${variant}`} aria-hidden="true">
          <Icon size={21} />
        </div>
      )}
    </div>
  );
}
