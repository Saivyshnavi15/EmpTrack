import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Building2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  IndianRupee,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Menu,
  User,
  UserPlus,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/Logo';
import InitialsAvatar from '../components/InitialsAvatar';
import { formatLongDate } from '../utils/formatters';

const ADMIN_NAV = [
  { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Employees', to: '/admin/employees', icon: Users, end: true },
  { label: 'Add Employee', to: '/admin/employees/new', icon: UserPlus },
  { label: 'Departments', to: '/admin/departments', icon: Building2 },
  { label: 'Salary Analytics', to: '/admin/salaries', icon: IndianRupee },
];

const EMPLOYEE_NAV = [
  { label: 'Dashboard', to: '/employee/dashboard', icon: LayoutDashboard },
  { label: 'My Profile', to: '/employee/profile', icon: User },
  { label: 'My Salary', to: '/employee/salary', icon: Wallet },
];

export default function DashboardLayout() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  const primaryNav = isAdmin ? ADMIN_NAV : EMPLOYEE_NAV;
  const profilePath = isAdmin ? '/admin/profile' : '/employee/profile';
  const passwordPath = isAdmin ? '/admin/change-password' : '/employee/change-password';

  useEffect(() => {
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleLogout = async () => {
    setMenuOpen(false);
    setMobileOpen(false);
    await logout();
    toast.success('Signed out successfully.');
    navigate('/login', { replace: true });
  };

  const displayName = user?.fullName || (isAdmin ? 'System Administrator' : 'Employee');

  return (
    <div className="app-shell">
      <div
        className={`sidebar-backdrop ${mobileOpen ? 'visible' : ''}`}
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
      />

      <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-header">
          <Logo compact={collapsed && !mobileOpen} light />
          <button
            type="button"
            className="sidebar-toggle-btn desktop-collapse-btn"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
          {mobileOpen && (
            <button
              type="button"
              className="sidebar-toggle-btn"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          <div className="sidebar-section-label">Workspace</div>
          {primaryNav.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                onClick={() => setMobileOpen(false)}
                title={collapsed ? item.label : undefined}
              >
                <Icon size={18} />
                <span className="nav-label">{item.label}</span>
              </NavLink>
            );
          })}

          <div className="sidebar-section-label" style={{ marginTop: 14 }}>Account</div>
          <NavLink
            to={profilePath}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            onClick={() => setMobileOpen(false)}
            title={collapsed ? 'My Profile' : undefined}
          >
            <User size={18} />
            <span className="nav-label">My Profile</span>
          </NavLink>
          <NavLink
            to={passwordPath}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            onClick={() => setMobileOpen(false)}
            title={collapsed ? 'Change Password' : undefined}
          >
            <KeyRound size={18} />
            <span className="nav-label">Change Password</span>
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            className="nav-item logout-btn"
            onClick={handleLogout}
            title={collapsed ? 'Logout' : undefined}
          >
            <LogOut size={18} />
            <span className="nav-label">Logout</span>
          </button>
        </div>
      </aside>

      <div className={`main-wrapper ${collapsed ? 'sidebar-collapsed' : ''}`}>
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={19} />
            </button>
            <div className="topbar-title-group">
              <div className="topbar-greeting">Welcome back, {displayName}</div>
              <div className="topbar-date">{formatLongDate()}</div>
            </div>
          </div>

          <div className="topbar-right">
            <span className={`role-chip ${isAdmin ? '' : 'employee'}`}>
              {isAdmin ? 'Admin' : 'Employee'}
            </span>

            <div className="profile-menu" ref={dropdownRef}>
              <button
                type="button"
                className="profile-trigger"
                onClick={() => setMenuOpen((o) => !o)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
              >
                <InitialsAvatar name={displayName} size={32} />
                <span className="profile-trigger-name">{displayName}</span>
                <ChevronDown size={15} color="#64748B" />
              </button>

              {menuOpen && (
                <div className="profile-dropdown" role="menu">
                  <div className="dropdown-header">
                    <div className="dropdown-name">{displayName}</div>
                    <div className="dropdown-email">{user?.email}</div>
                  </div>
                  <button
                    type="button"
                    className="dropdown-item"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      navigate(profilePath);
                    }}
                  >
                    <User size={16} />
                    My Profile
                  </button>
                  <button
                    type="button"
                    className="dropdown-item"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      navigate(passwordPath);
                    }}
                  >
                    <KeyRound size={16} />
                    Change Password
                  </button>
                  <button
                    type="button"
                    className="dropdown-item danger"
                    role="menuitem"
                    onClick={handleLogout}
                  >
                    <LogOut size={16} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
