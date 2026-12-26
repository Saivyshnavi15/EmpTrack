import { Inbox } from 'lucide-react';

export default function EmptyState({ icon: Icon = Inbox, title, description, action }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">
        <Icon size={24} />
      </div>
      <div className="empty-state-title">{title}</div>
      {description && <p className="text-sm text-muted" style={{ maxWidth: 420, margin: '0 auto 16px' }}>{description}</p>}
      {action}
    </div>
  );
}
