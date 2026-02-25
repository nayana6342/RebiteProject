import { Users, Building2, Gift, TrendingUp, Bell, Settings, LogOut, UserCheck, Link2, Menu, User, Globe, MessageSquare } from "lucide-react";
import { useNavigate } from 'react-router-dom';
import { useContext } from 'react'
import UserContext from '../contexts/UserContext'

function Sidebar({ activePage, onNavigate, sidebarOpen, setSidebarOpen }) {
  const navigate = useNavigate();
  const { user, setUser } = useContext(UserContext)
  const navItems = [
    { id: 'overview', label: 'Overview', icon: TrendingUp },
    { id: 'manage-users', label: 'Manage Users', icon: Users },
    { id: 'approve-users', label: 'Approve Users', icon: UserCheck },
    { id: 'food-approvals', label: 'Food Approvals', icon: Gift },
    { id: 'assign-ngos', label: 'Assign NGOs to Donors', icon: Link2 },
    { id: 'donations', label: 'View Donations', icon: Gift },
    { id: 'reports', label: 'System Reports', icon: TrendingUp },
    { id: 'content-management', label: 'Content Management', icon: Globe },
    { id: 'feedback', label: 'User Feedback', icon: MessageSquare },
  ];

  return (
    <>
      { }
      {sidebarOpen && (
        <div
          style={styles.overlay}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      { }
      <div style={{
        ...styles.sidebar,
        transform: sidebarOpen ? 'translateX(0)' : 'translateX(-100%)',
      }}>
        <div style={styles.sidebarHeader}>
          <div style={styles.logo}>
            <img src="/rebite_logo.png" alt="Rebite Logo" style={{ height: '50px' }} />
            <div style={styles.logoText}>Rebite</div>
          </div>
        </div>

        <div style={styles.adminInfo}>
          <div style={styles.adminAvatar}>
            {user?.profile_picture ? (
              <img
                src={user.profile_picture.startsWith('http') ? user.profile_picture : `http://127.0.0.1:8000${user.profile_picture}`}
                alt="Admin"
                style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }}
              />
            ) : (
              <span style={{ fontSize: 20 }}>AD</span>
            )}
          </div>
          <div style={styles.adminDetails}>
            <div style={styles.adminName}>{user?.first_name || 'Admin'}</div>
            <div style={styles.adminRole}>Superuser</div>
          </div>
        </div>

        <nav style={styles.nav} className="sidebar-nav">
          {navItems.map(item => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                style={{ ...styles.navItem, ...(activePage === item.id ? styles.navItemActive : {}) }}
                onClick={() => {

                  const devRouteMap = {
                    'overview': '/admin-dashboard',
                    'manage-users': '/manage-users',
                    'approve-users': '/approve-users',
                    'food-approvals': '/food-approvals',
                    'assign-ngos': '/assign-ngos',
                    'donations': '/admin-donations',
                    'reports': '/system-reports',
                    'content-management': '/admin-content',
                    'feedback': '/admin/feedback',
                  };

                  if (onNavigate) onNavigate(item.id);
                  if (devRouteMap[item.id]) navigate(devRouteMap[item.id]);
                  if (window.innerWidth < 1024) setSidebarOpen(false);
                }}
              >
                <Icon size={20} style={styles.navIcon} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <button
          style={styles.logoutBtn}
          onClick={() => {
            setUser(null)
            localStorage.removeItem('authToken')
            navigate('/login')
          }}
        >
          <LogOut size={20} style={styles.navIcon} />
          <span>Logout</span>
        </button>
      </div>
    </>
  );
}

const styles = {
  overlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: "rgba(0,0,0,0.5)",
    zIndex: 998,
    backdropFilter: "blur(4px)"
  },
  sidebar: {
    position: "fixed",
    left: 0,
    top: 0,
    bottom: 0,
    width: "280px",
    background: "linear-gradient(180deg, #ffffff 0%, #f0fdf4 50%, #dcfce7 100%)",
    backdropFilter: "blur(12px)",
    color: "#111827",
    display: "flex",
    flexDirection: "column",
    boxShadow: "4px 0 24px rgba(0, 213, 99, 0.08)",
    zIndex: 999,
    transition: "transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
    borderRight: "1px solid rgba(0, 213, 99, 0.15)"
  },
  sidebarHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "24px",
    background: "transparent"
  },
  logo: {
    display: "flex",
    alignItems: "center",
    gap: "0px"
  },
  logoText: {
    fontSize: "28px",
    fontWeight: "600",
    letterSpacing: "-0.5px",
    marginLeft: "-8px",
    color: "#00D563",
    fontFamily: "'Outfit', sans-serif"
  },
  closeBtn: {
    background: "#f9fafb",
    border: "1px solid #e5e7eb",
    color: "#6b7280",
    cursor: "pointer",
    padding: "8px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: "8px",
    transition: "all 0.2s ease"
  },
  adminInfo: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
    padding: "24px",
    background: "rgba(255, 255, 255, 0.4)",
    backdropFilter: "blur(8px)",
    borderBottom: "1px solid rgba(0, 213, 99, 0.08)"
  },
  adminAvatar: {
    width: "48px",
    height: "48px",
    background: "#00D563",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "20px",
    color: "#fff",
    boxShadow: "0 4px 12px rgba(0,213,99,0.2)",
    overflow: "hidden"
  },
  adminDetails: {
    flex: 1
  },
  adminName: {
    fontSize: "15px",
    fontWeight: "600",
    marginBottom: "2px",
    color: "#111827"
  },
  adminRole: {
    fontSize: "13px",
    color: "#6b7280",
    fontWeight: "500"
  },
  nav: {
    flex: 1,
    padding: "20px 0",
    overflowY: "auto",
    scrollbarWidth: "none",
    msOverflowStyle: "none"
  },
  navItem: {
    width: "100%",
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "14px 24px",
    background: "transparent",
    border: "none",
    color: "#6b7280",
    fontSize: "15px",
    fontWeight: "500",
    cursor: "pointer",
    transition: "all 0.2s ease",
    textAlign: "left",
    borderLeft: "4px solid transparent",
    marginBottom: "2px"
  },
  navItemActive: {
    background: "linear-gradient(90deg, #f0fdf4 0%, #dcfce7 100%)",
    color: "#00D563",
    borderLeft: "4px solid #00D563",
    fontWeight: "700",
    boxShadow: "0 4px 12px rgba(0, 213, 99, 0.1)"
  },
  navIcon: {
    flexShrink: 0
  },
  logoutBtn: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "20px 24px",
    background: "rgba(255, 255, 255, 0.5)",
    border: "none",
    borderTop: "1px solid rgba(0, 213, 99, 0.08)",
    color: "#ef4444",
    fontSize: "15px",
    fontWeight: "600",
    cursor: "pointer",
    width: "100%",
    textAlign: "left",
    transition: "all 0.2s ease"
  }
};

export default Sidebar;
