import { getAvatarColor, getInitials } from '../utils/formatters';

export default function InitialsAvatar({ name, size = 36 }) {
  return (
    <div
      className="avatar"
      style={{
        width: size,
        height: size,
        fontSize: Math.max(11, Math.round(size * 0.36)),
        backgroundColor: getAvatarColor(name || 'EmpTrack'),
      }}
      aria-hidden="true"
    >
      {getInitials(name)}
    </div>
  );
}
