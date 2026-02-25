import { Gift, TrendingUp, LogOut, CheckCircle, User, History, Truck, LayoutGrid } from "lucide-react";
import { useNavigate } from 'react-router-dom';
import { useContext } from 'react'
import UserContext from '../contexts/UserContext'

const hideScrollbarStyle = `
  .sidebar-nav::-webkit-scrollbar {
    display: none;
  }
`;

function NgoSidebar({ activePage, onNavigate, sidebarOpen, setSidebarOpen }) {
    const navigate = useNavigate();
    const { user, setUser } = useContext(UserContext)

    const navItems = [
        { id: 'overview', label: 'Dashboard', icon: TrendingUp },
        { id: 'browse', label: 'Available Donations', icon: LayoutGrid },
        { id: 'available', label: 'Assigned Pickups', icon: Gift },
        { id: 'accepted', label: 'Collection History', icon: History },
        { id: 'distribution', label: 'Distribution Updates', icon: Truck },
        { id: 'profile', label: 'Profile', icon: User },
    ];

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
                transform: sidebarOpen ? 'translateX(0)' : 'translateX(-100%)',
            }}>
                <div style={styles.sidebarHeader}>
                    <div style={styles.logo}>
                        <img src="/rebite_logo.png" alt="Rebite Logo" style={{ height: '50px' }} />
                        <div style={styles.logoText}>Rebite</div>
                    </div>
                </div>

                <div style={styles.ngoInfo}>
                    <div style={styles.ngoAvatar}>
                        {user && user.profile_picture ? (
                            <img
                                src={user.profile_picture.startsWith('http') ? user.profile_picture : `http://127.0.0.1:8000${user.profile_picture}`}
                                alt={user.name}
                                style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }}
                            />
                        ) : (
                            user && user.first_name ? (user.first_name[0] + (user.last_name ? user.last_name[0] : '')).toUpperCase() : (user && user.name ? user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : 'HF')
                        )}
                    </div>
                    <div style={styles.ngoDetails}>
                        <div style={styles.ngoName}>{user && user.name ? user.name : 'Hope Foundation'}</div>
                        <div style={styles.ngoRole}>NGO Representative</div>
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
                                    if (item.id === 'available') {
                                        navigate('/assigned-pickups');
                                    } else if (item.id === 'browse') {
                                        navigate('/available-donations');
                                    } else if (item.id === 'accepted') {
                                        navigate('/collection-reports');
                                    } else if (item.id === 'distribution') {
                                        navigate('/distribution-updates');
                                    } else if (item.id === 'profile') {
                                        navigate('/ngo-profile');
                                    } else if (item.id === 'overview') {
                                        navigate('/ngo-dashboard');
                                    }

                                    if (onNavigate) onNavigate(item.id);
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
        background: "linear-gradient(135deg, #f0fdf4 0%, #dcfce7 50%, #bbf7d0 100%)",
        color: "#111827",
        display: "flex",
        flexDirection: "column",
        boxShadow: "4px 0 24px rgba(0,0,0,0.02)",
        zIndex: 999,
        transition: "transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        borderRight: "1px solid #f3f4f6",
        fontFamily: "'Outfit', sans-serif"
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
    ngoInfo: {
        display: "flex",
        alignItems: "center",
        gap: "14px",
        padding: "24px",
        borderBottom: "1px solid rgba(22, 163, 74, 0.1)",
        background: "rgba(255, 255, 255, 0.5)",
        marginBottom: "10px"
    },
    ngoAvatar: {
        width: "48px",
        height: "48px",
        background: "linear-gradient(135deg, #16a34a 0%, #15803d 100%)",
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "20px",
        color: "#fff",
        boxShadow: "0 4px 12px rgba(22, 163, 74, 0.2)"
    },
    ngoDetails: {
        flex: 1
    },
    ngoName: {
        fontSize: "15px",
        fontWeight: "600",
        marginBottom: "2px",
        color: "#111827"
    },
    ngoRole: {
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
        borderLeft: "3px solid transparent",
        marginBottom: "2px",
        fontFamily: "'Outfit', sans-serif"
    },
    navItemActive: {
        background: "linear-gradient(90deg, #ecfdf5 0%, #d1fae5 100%)",
        color: "#16a34a",
        borderLeft: "4px solid #16a34a",
        fontWeight: "700",
        boxShadow: "0 4px 12px rgba(22, 163, 74, 0.1)"
    },
    navIcon: {
        flexShrink: 0
    },
    logoutBtn: {

        display: "flex",
        alignItems: "center",
        gap: "12px",
        padding: "20px 24px",
        background: "rgba(255, 255, 255, 0.8)",
        border: "none",
        borderTop: "1px solid rgba(22, 163, 74, 0.1)",
        color: "#ef4444",
        fontSize: "15px",
        fontWeight: "600",
        cursor: "pointer",
        width: "100%",
        textAlign: "left",
        transition: "all 0.2s ease",
        fontFamily: "'Outfit', sans-serif"
    }
};

export default NgoSidebar;
