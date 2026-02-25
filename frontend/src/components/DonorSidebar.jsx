import { TrendingUp, LogOut, Gift, Package, MapPin, Heart, Star } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useContext } from 'react'
import UserContext from '../contexts/UserContext'

const hideScrollbarStyle = `
  .sidebar-nav::-webkit-scrollbar {
    display: none;
  }
`;

function DonorSidebar({ sidebarOpen, setSidebarOpen, activeTab, onNavigate }) {
  const navigate = useNavigate();
  const { user, setUser } = useContext(UserContext)

  const handleNavClick = (page) => {
    if (page === "overview") navigate("/donor-dashboard");
    else if (page === "donate") navigate("/donate-food");
    else if (page === "donations") navigate("/donor-donations");
    else if (page === "tracking") navigate("/track-pickup");
    else if (page === "impact") navigate("/donor-dashboard/impact");
    else if (page === "profile") navigate("/donor-profile");
    setSidebarOpen(false);
    if (onNavigate) onNavigate(page);
  };
  return (
    <>
      <style>{hideScrollbarStyle}</style>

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
        transform: sidebarOpen ? "translateX(0)" : "translateX(-100%)"
      }}>
        <div style={styles.sidebarHeader}>
          <div style={styles.logo}>
            <img src="/rebite_logo.png" alt="Rebite Logo" style={{ height: '50px' }} />
            <div style={styles.logoText}>Rebite</div>
          </div>
        </div>

        <div style={styles.donorInfo}>
          <div style={styles.donorAvatar}>
            {user && user.profile_picture ? (
              <img
                src={user.profile_picture.startsWith('http') ? user.profile_picture : `http://127.0.0.1:8000${user.profile_picture}`}
                alt={user.name || 'Donor'}
                style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }}
              />
            ) : (
              <span style={{ fontSize: 18 }}>{user && user.name ? user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : 'D'}</span>
            )}
          </div>
          <div style={styles.donorDetails}>
            <div style={styles.donorName}>{user && user.name ? user.name : 'Donor'}</div>
            <div style={styles.donorRole}>{user && user.role ? user.role : 'Food Donor'}</div>

          </div>
        </div>

        <nav style={styles.nav} className="sidebar-nav">
          <button
            style={activeTab === "overview" ? { ...styles.navItem, ...styles.navItemActive } : styles.navItem}
            onClick={() => handleNavClick("overview")}
          >
            <TrendingUp size={20} style={styles.navIcon} />
            <span>Overview</span>
          </button>
          <button
            style={activeTab === "donate" ? { ...styles.navItem, ...styles.navItemActive } : styles.navItem}
            onClick={() => handleNavClick("donate")}
          >
            <Gift size={20} style={styles.navIcon} />
            <span>Donate Food</span>
          </button>
          <button
            style={activeTab === "donations" ? { ...styles.navItem, ...styles.navItemActive } : styles.navItem}
            onClick={() => handleNavClick("donations")}
          >
            <Package size={20} style={styles.navIcon} />
            <span>My Donations</span>
          </button>
          <button
            style={activeTab === "tracking" ? { ...styles.navItem, ...styles.navItemActive } : styles.navItem}
            onClick={() => handleNavClick("tracking")}
          >
            <MapPin size={20} style={styles.navIcon} />
            <span>Track Pickup</span>
          </button>
          <button
            style={activeTab === "impact" ? { ...styles.navItem, ...styles.navItemActive } : styles.navItem}
            onClick={() => handleNavClick("impact")}
          >
            <Heart size={20} style={styles.navIcon} />
            <span>My Impact</span>
          </button>
          <button
            style={activeTab === "profile" ? { ...styles.navItem, ...styles.navItemActive } : styles.navItem}
            onClick={() => handleNavClick("profile")}
          >
            <Star size={20} style={styles.navIcon} />
            <span>Profile</span>
          </button>
        </nav>

        <button style={styles.logoutBtn} onClick={() => { setUser(null); localStorage.removeItem('authToken'); navigate('/login') }}>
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
    background: "linear-gradient(135deg, #f7fee7 0%, #ecfccb 50%, #d9f99d 100%)",
    color: "#111827",
    display: "flex",
    flexDirection: "column",
    boxShadow: "4px 0 24px rgba(0,0,0,0.02)",
    zIndex: 999,
    transition: "transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
    borderRight: "1px solid #f0fdf4"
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
  donorInfo: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
    padding: "24px",
    borderBottom: "1px solid #f3f4f6",
    background: "#f9fafb"
  },
  donorAvatar: {
    width: "48px",
    height: "48px",
    background: "linear-gradient(135deg, #84cc16 0%, #65a30d 100%)",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "20px",
    color: "#fff",
    boxShadow: "0 4px 12px rgba(132, 204, 22, 0.2)",
    overflow: "hidden"
  },
  donorDetails: {
    flex: 1
  },
  donorName: {
    fontSize: "15px",
    fontWeight: "600",
    marginBottom: "2px",
    color: "#111827"
  },
  donorRole: {
    fontSize: "13px",
    color: "#6b7280",
    fontWeight: "500",
    marginBottom: "4px"
  },
  donorBadge: {
    display: "inline-flex",
    alignItems: "center",
    gap: "4px",
    padding: "4px 8px",
    background: "#f7fee7",
    borderRadius: "6px",
    fontSize: "11px",
    fontWeight: "600",
    color: "#4d7c0f",
    border: "1px solid #ecfccb"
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
    borderLeft: "3px solid transparent",
    marginBottom: "2px"
  },
  navItemActive: {
    background: "linear-gradient(90deg, #f7fee7 0%, #ecfccb 100%)",
    color: "#84cc16",
    borderLeft: "4px solid #84cc16",
    fontWeight: "700",
    boxShadow: "0 4px 12px rgba(132, 204, 22, 0.1)"
  },
  navIcon: {
    flexShrink: 0
  },
  logoutBtn: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "20px 24px",
    background: "#fff",
    border: "none",
    borderTop: "1px solid #f3f4f6",
    color: "#ef4444",
    fontSize: "15px",
    fontWeight: "600",
    cursor: "pointer",
    width: "100%",
    textAlign: "left",
    transition: "all 0.2s ease"
  }
};

export default DonorSidebar;
