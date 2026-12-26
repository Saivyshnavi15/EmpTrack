export default function StatusBadge({ status }) {
  const isActive = status === 'ACTIVE' || status === true || status === 'ENABLED';
  const label =
    status === true ? 'Enabled' : status === false ? 'Disabled' : status === 'ACTIVE' ? 'Active' : status === 'INACTIVE' ? 'Inactive' : String(status);

  return (
    <span className={`badge ${isActive ? 'badge-active' : 'badge-inactive'}`}>
      <span className="badge-dot" aria-hidden="true" />
      {label}
    </span>
  );
}
