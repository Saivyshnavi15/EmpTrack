export default function Logo({ compact = false, light = false }) {
  const textColor = light ? '#FFFFFF' : '#0F172A';
  const subColor = light ? '#94A3B8' : '#64748B';

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
      <svg
        width="36"
        height="36"
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect width="40" height="40" rx="10" fill="#2563EB" />
        <path
          d="M11 13.5C11 12.6716 11.6716 12 12.5 12H23.5C24.3284 12 25 12.6716 25 13.5C25 14.3284 24.3284 15 23.5 15H14V18.5H21.5C22.3284 18.5 23 19.1716 23 20C23 20.8284 22.3284 21.5 21.5 21.5H14V25H23.5C24.3284 25 25 25.6716 25 26.5C25 27.3284 24.3284 28 23.5 28H12.5C11.6716 28 11 27.3284 11 26.5V13.5Z"
          fill="#FFFFFF"
        />
        <circle cx="28.5" cy="14.5" r="3.5" fill="#10B981" />
        <path
          d="M28.5 20V27.5"
          stroke="#10B981"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
      {!compact && (
        <div style={{ lineHeight: 1.1 }}>
          <div
            style={{
              fontSize: '1.15rem',
              fontWeight: 700,
              letterSpacing: '-0.02em',
              color: textColor,
            }}
          >
            Emp<span style={{ color: '#10B981' }}>Track</span>
          </div>
          <div style={{ fontSize: '0.65rem', color: subColor, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
            Workforce Suite
          </div>
        </div>
      )}
    </div>
  );
}
