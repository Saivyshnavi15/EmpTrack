import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function NotFoundPage() {
  const { isAuthenticated, isAdmin } = useAuth();
  const homePath = !isAuthenticated ? '/login' : isAdmin ? '/admin/dashboard' : '/employee/dashboard';

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        textAlign: 'center',
        background: 'var(--color-bg)',
      }}
    >
      <div className="empty-state-icon" style={{ width: 68, height: 68 }}>
        <Compass size={32} />
      </div>
      <h1 style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--color-navy)' }}>404 — Page Not Found</h1>
      <p className="text-muted mt-2 mb-6" style={{ maxWidth: 420 }}>
        The page you are looking for does not exist or has been moved.
      </p>
      <Link to={homePath} className="btn btn-primary">
        <ArrowLeft size={16} />
        Back to Home
      </Link>
    </div>
  );
}
