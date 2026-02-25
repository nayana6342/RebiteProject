import { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import { Users, Building2, Gift, TrendingUp, Bell, Settings, LogOut, CheckCircle, Clock, Menu, X, Eye, MoreVertical, Download, UserCheck, Link2, Package, XCircle, Zap, Activity } from "lucide-react";
import Sidebar from './Sidebar';
import AdminHeader from './AdminHeader';

const premiumAdminStyles = `
  @keyframes fadeInUp {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
  }

  @keyframes slideInRight {
    from { opacity: 0; transform: translateX(30px); }
    to { opacity: 1; transform: translateX(0); }
  }

  @keyframes pulse {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.02); }
  }

  @keyframes float {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-10px); }
  }

  @keyframes shine {
    0% { left: -100%; }
    100% { left: 100%; }
  }

  .sidebar-nav::-webkit-scrollbar {
    display: none;
  }

  .stat-card-enhanced {
    animation: fadeInUp 0.6s cubic-bezier(0.4, 0, 0.2, 1) both;
    position: relative;
    overflow: hidden;
    transition: all 0.4s cubic-bezier(0.165, 0.84, 0.44, 1);
    z-index: 1;
  }

  .stat-card-enhanced::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(0, 213, 99, 0.2), transparent);
    z-index: 1;
    pointer-events: none;
  }

  .stat-card-enhanced:hover::before {
    animation: shine 0.8s ease-in-out;
  }

  .stat-card-enhanced:hover {
    transform: translateY(-4px) scale(1.01) !important;
    box-shadow: 0 12px 32px rgba(0, 213, 99, 0.2), 0 0 20px rgba(0, 213, 99, 0.1) !important;
    background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%) !important;
    border-color: rgba(0, 213, 99, 0.3) !important;
  }

  .activity-item-enhanced {
    transition: all 0.3s cubic-bezier(0.165, 0.84, 0.44, 1);
  }

  .activity-item-enhanced:hover {
    background: linear-gradient(90deg, #f0fdf4 0%, #dcfce7 100%) !important;
    transform: translateX(6px);
    border-left: 4px solid #00D563 !important;
  }

  .breakdown-card-enhanced {
    animation: fadeInUp 0.5s ease-out both;
    transition: all 0.4s cubic-bezier(0.165, 0.84, 0.44, 1);
  }

  .breakdown-card-enhanced:hover {
    transform: translateY(-4px);
    background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%) !important;
    box-shadow: 0 12px 24px rgba(0, 213, 99, 0.2) !important;
    border-color: rgba(0, 213, 99, 0.3) !important;
  }

  .floating-shape {
    animation: float 6s ease-in-out infinite;
  }

  .pulse-animation {
    animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
  }
`;

function AdminDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activePage, setActivePage] = useState("overview");
  const [stats, setStats] = useState({
    total_users: 0,
    active_ngos: 0,
    active_donors: 0,
    pending_approvals: 0,
    pending_donations: 0,
    collected_food: 0,
    distributed_food: 0,
    today_activity: 0,
    total_donations: 0,
    meals_saved: 0
  });
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await fetch('http://127.0.0.1:8000/api/admin/dashboard-data/', {
        headers: {
          'Authorization': `Token ${localStorage.getItem('authToken')}`
        }
      });

      if (response.status === 401) {
        localStorage.removeItem('authToken');
        navigate('/login');
        return;
      }

      if (response.ok) {
        const data = await response.json();
        setStats(data.stats);
        setActivities(data.activities);
      }
    } catch (err) {
      console.error("Dashboard error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleNavigation = (page) => {
    setActivePage(page);
    setSidebarOpen(false);

    if (page === 'overview') return navigate('/admin-dashboard');
    if (page === 'manage-users') return navigate('/manage-users');
    if (page === 'approve-users') return navigate('/approve-users');
    if (page === 'food-approvals') return navigate('/food-approvals');
    if (page === 'assign-ngos') return navigate('/assign-ngos');
    if (page === 'donations') return navigate('/admin-donations');
    if (page === 'reports') return navigate('/system-reports');
    if (page === 'content-management') return navigate('/admin-content');

    return navigate('/admin-dashboard');
  };

  return (
    <div style={styles.container}>
      <style>{premiumAdminStyles}</style>
      <Sidebar activePage={activePage} onNavigate={handleNavigation} sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

      { }
      <div style={styles.main}>
        <AdminHeader
          title="Admin Overview"
          subtitle="Monitor your platform's key metrics and activities"
          onMenuClick={() => setSidebarOpen(true)}
        />

        <div style={styles.content} className="scrollbar-hide">
          { }
          <div style={{
            position: 'absolute',
            top: '10%',
            right: '5%',
            width: '400px',
            height: '400px',
            background: 'radial-gradient(circle, rgba(0, 213, 99, 0.15) 0%, rgba(0, 213, 99, 0.05) 40%, transparent 70%)',
            borderRadius: '50%',
            pointerEvents: 'none',
            zIndex: 0
          }} className="floating-shape" />
          <div
            className="floating-shape"
            style={{
              position: 'absolute',
              bottom: '15%',
              left: '8%',
              width: '350px',
              height: '350px',
              background: 'radial-gradient(circle, rgba(5, 150, 105, 0.12) 0%, rgba(5, 150, 105, 0.04) 40%, transparent 70%)',
              borderRadius: '50%',
              pointerEvents: 'none',
              zIndex: 0,
              animationDelay: '2s'
            }}
          />
          <div
            className="floating-shape"
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              width: '300px',
              height: '300px',
              background: 'radial-gradient(circle, rgba(16, 185, 129, 0.08) 0%, transparent 70%)',
              borderRadius: '50%',
              pointerEvents: 'none',
              zIndex: 0,
              transform: 'translate(-50%, -50%)',
              animationDelay: '4s'
            }}
          />

          <div style={{ position: 'relative', zIndex: 1 }}>
            { }
            <div style={{ ...styles.statsGrid, position: 'relative', zIndex: 1 }}>
              <div className="stat-card-enhanced" style={{ ...styles.statCard, ...styles.statCardRed, animationDelay: '0.1s' }}>
                <div style={{ ...styles.statHeader, position: 'relative', zIndex: 2 }}>
                  <div style={{ ...styles.statIconContainer, background: "linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)" }}>
                    <Clock size={32} color="#ef4444" strokeWidth={2.5} />
                  </div>
                  <div style={{ ...styles.statBadge, background: "#fef2f2", color: "#dc2626" }}>
                    <Activity size={14} />
                    <span>Urgent</span>
                  </div>
                </div>
                <div style={{ ...styles.statContent, position: 'relative', zIndex: 2 }}>
                  <div style={styles.statLabel}>Pending Approvals</div>
                  <div style={{ ...styles.statValue, background: "linear-gradient(135deg, #dc2626 0%, #ef4444 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{stats.pending_approvals}</div>
                  <div style={styles.statChange}>
                    <span style={{ color: "#ef4444", fontWeight: "700", fontSize: "14px" }}>Users</span> <span style={{ color: "#6b7280" }}>awaiting review</span>
                  </div>
                </div>
                <div style={{ ...styles.statProgress, background: "#fee2e2", position: 'relative', zIndex: 2 }}>
                  <div style={{ ...styles.statProgressBar, width: "65%", background: "linear-gradient(90deg, #ef4444 0%, #dc2626 100%)" }}></div>
                </div>
              </div>

              <div className="stat-card-enhanced" style={{ ...styles.statCard, ...styles.statCardGreen, animationDelay: '0.2s' }}>
                <div style={{ ...styles.statHeader, position: 'relative', zIndex: 2 }}>
                  <div style={{ ...styles.statIconContainer, background: "linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)" }}>
                    <Users size={32} color="#00D563" strokeWidth={2.5} />
                  </div>
                  <div style={{ ...styles.statBadge, background: "#ecfdf5", color: "#059669" }}>
                    <TrendingUp size={14} />
                    <span>Active</span>
                  </div>
                </div>
                <div style={{ ...styles.statContent, position: 'relative', zIndex: 2 }}>
                  <div style={styles.statLabel}>Active Community</div>
                  <div style={{ ...styles.statValue, background: "linear-gradient(135deg, #059669 0%, #00D563 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{stats.active_donors + stats.active_ngos}</div>
                  <div style={styles.statChange}>
                    <span style={{ color: "#00D563", fontWeight: "700", fontSize: "14px" }}>{stats.active_donors}</span> <span style={{ color: "#6b7280" }}>Donors &</span> <span style={{ color: "#00D563", fontWeight: "700", fontSize: "14px" }}>{stats.active_ngos}</span> <span style={{ color: "#6b7280" }}>NGOs</span>
                  </div>
                </div>
                <div style={{ ...styles.statProgress, background: "#d1fae5", position: 'relative', zIndex: 2 }}>
                  <div style={{ ...styles.statProgressBar, width: "85%", background: "linear-gradient(90deg, #00D563 0%, #059669 100%)" }}></div>
                </div>
              </div>

              <div className="stat-card-enhanced" style={{ ...styles.statCard, ...styles.statCardBlue, animationDelay: '0.3s' }}>
                <div style={{ ...styles.statHeader, position: 'relative', zIndex: 2 }}>
                  <div style={{ ...styles.statIconContainer, background: "linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)" }}>
                    <Gift size={32} color="#3b82f6" strokeWidth={2.5} />
                  </div>
                  <div style={{ ...styles.statBadge, background: "#eff6ff", color: "#2563eb" }}>
                    <Zap size={14} />
                    <span>Pending</span>
                  </div>
                </div>
                <div style={styles.statContent}>
                  <div style={styles.statLabel}>Pending Donations</div>
                  <div style={{ ...styles.statValue, background: "linear-gradient(135deg, #2563eb 0%, #3b82f6 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{stats.pending_donations}</div>
                  <div style={styles.statChange}>
                    <span style={{ color: "#3b82f6", fontWeight: "700", fontSize: "14px" }}>Awaiting</span> <span style={{ color: "#6b7280" }}>admin verification</span>
                  </div>
                </div>
                <div style={{ ...styles.statProgress, background: "#dbeafe", position: 'relative', zIndex: 2 }}>
                  <div style={{ ...styles.statProgressBar, width: "45%", background: "linear-gradient(90deg, #3b82f6 0%, #2563eb 100%)" }}></div>
                </div>
              </div>

              <div className="stat-card-enhanced" style={{ ...styles.statCard, ...styles.statCardOrange, animationDelay: '0.4s' }}>
                <div style={{ ...styles.statHeader, position: 'relative', zIndex: 2 }}>
                  <div style={{ ...styles.statIconContainer, background: "linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)" }}>
                    <TrendingUp size={32} color="#f59e0b" strokeWidth={2.5} />
                  </div>
                  <div style={{ ...styles.statBadge, background: "#fffbeb", color: "#d97706" }}>
                    <Activity size={14} />
                    <span>Live</span>
                  </div>
                </div>
                <div style={styles.statContent}>
                  <div style={styles.statLabel}>Impact (Coll / Dist)</div>
                  <div style={{ ...styles.statValue, background: "linear-gradient(135deg, #d97706 0%, #f59e0b 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{stats.collected_food} / {stats.distributed_food}</div>
                  <div style={styles.statChange}>
                    <span style={{ color: "#f59e0b", fontWeight: "700", fontSize: "14px" }}>Today's pulse:</span> <span style={{ color: "#6b7280" }}>{stats.today_activity} items</span>
                  </div>
                </div>
                <div style={{ ...styles.statProgress, background: "#fef3c7" }}>
                  <div style={{ ...styles.statProgressBar, width: "75%", background: "linear-gradient(90deg, #f59e0b 0%, #d97706 100%)" }}></div>
                </div>
              </div>
            </div>

            <div style={styles.section}>
              <div style={styles.sectionHeader}>
                <div>
                  <h2 style={styles.sectionTitle}>
                    <span style={{ background: "linear-gradient(135deg, #00D563 0%, #059669 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Platform Health</span>
                  </h2>
                  <p style={styles.sectionSubtitle}>Detailed breakdown of donation lifecycle</p>
                </div>
              </div>
              <div style={styles.breakdownGrid}>
                {[
                  { label: 'Assigned', value: stats.assigned_donations, color: '#6366f1', bgGradient: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)', icon: Link2 },
                  { label: 'Accepted', value: stats.accepted_donations, color: '#8b5cf6', bgGradient: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)', icon: CheckCircle },
                  { label: 'On The Way', value: stats.on_the_way_donations, color: '#ec4899', bgGradient: 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)', icon: TrendingUp },
                  { label: 'Collected', value: stats.collected_food, color: '#00D563', bgGradient: 'linear-gradient(135deg, #00D563 0%, #059669 100%)', icon: Package },
                  { label: 'Cancelled', value: stats.cancelled_donations, color: '#f43f5e', bgGradient: 'linear-gradient(135deg, #f43f5e 0%, #e11d48 100%)', icon: XCircle }
                ].map((item, idx) => (
                  <div key={idx} className="breakdown-card-enhanced" style={{ ...styles.breakdownCard, animationDelay: `${0.5 + idx * 0.1}s` }}>
                    <div style={{ ...styles.breakdownIcon, color: item.color, background: `${item.color}15` }}>
                      <item.icon size={22} strokeWidth={2.5} />
                    </div>
                    <div style={{ ...styles.breakdownInfo, position: 'relative', zIndex: 2 }}>
                      <div style={styles.breakdownLabel}>{item.label}</div>
                      <div style={{ ...styles.breakdownValue, background: item.bgGradient, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{item.value}</div>
                    </div>
                    <div style={{ ...styles.breakdownGlow, background: item.color, opacity: 0.1 }}></div>
                  </div>
                ))}
              </div>
            </div>

            <div style={styles.section}>
              <div style={styles.sectionHeader}>
                <div>
                  <h2 style={styles.sectionTitle}>
                    <span style={{ background: "linear-gradient(135deg, #00D563 0%, #059669 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Recent Activity</span>
                  </h2>
                  <p style={styles.sectionSubtitle}>Latest platform actions and updates</p>
                </div>
              </div>

              <div style={styles.activityCard}>
                {loading ? (
                  <div style={styles.loadingState}>
                    <div style={styles.loadingSpinner} className="pulse-animation"></div>
                    <p style={{ marginTop: "16px", color: "#6b7280", fontWeight: "500" }}>Loading activity...</p>
                  </div>
                ) : activities.length > 0 ? (
                  <div style={styles.activityList}>
                    {activities.map((item, idx) => (
                      <div key={item.id}
                        className="activity-item-enhanced"
                        style={{
                          ...styles.activityItem,
                          borderBottom: idx === activities.length - 1 ? 'none' : '1px solid #f3f4f6'
                        }}
                      >
                        <div style={{
                          ...styles.activityTypeIcon,
                          background: item.type === 'registration'
                            ? 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)'
                            : 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
                          border: item.type === 'registration' ? '2px solid #d1fae5' : '2px solid #dbeafe'
                        }}>
                          {item.type === 'registration' ? <UserCheck size={20} color="#00D563" strokeWidth={2.5} /> : <Gift size={20} color="#3b82f6" strokeWidth={2.5} />}
                        </div>
                        <div style={styles.activityInfo}>
                          <div style={styles.activityDesc}>{item.description}</div>
                          <div style={styles.activityTime}>
                            <Clock size={12} style={{ marginRight: "4px" }} />
                            {item.time_label}
                          </div>
                        </div>
                        <div style={{
                          ...styles.activityStatus,
                          background: (item.status === 'pending' || item.status === 'pending_admin' || item.status === 'not-verified')
                            ? 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)'
                            : 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)',
                          color: (item.status === 'pending' || item.status === 'pending_admin' || item.status === 'not-verified') ? '#d97706' : '#059669'
                        }}>
                          {(item.status || 'pending').replace('_admin', '').toUpperCase()}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={styles.emptyState}>
                    <div style={styles.emptyIcon}>
                      <Clock size={48} color="#00D563" strokeWidth={2} />
                    </div>
                    <h3 style={styles.emptyTitle}>No Activity Yet</h3>
                    <p style={styles.emptyText}>Latest actions on the platform will appear here once users start interacting.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    height: "100vh",
    background: "linear-gradient(135deg, #f0fdf4 0%, #dcfce7 50%, #bbf7d0 100%)",
    fontFamily: "'Outfit', sans-serif",
    overflow: "hidden",
    position: "relative"
  },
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
  main: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    width: "100%",
    height: "100vh"
  },
  content: {
    flex: 1,
    overflowY: "auto",
    padding: "32px 40px 40px 40px",
    background: "transparent"
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
    gap: "24px",
    marginBottom: "40px"
  },
  statCard: {
    background: "#ffffff",
    padding: "28px",
    borderRadius: "24px",
    boxShadow: "0 8px 24px rgba(0, 213, 99, 0.1)",
    border: "1px solid rgba(0, 213, 99, 0.12)",
    transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
    position: "relative",
    overflow: "hidden"
  },
  statCardRed: {
    background: "linear-gradient(135deg, #ffffff 0%, #fefcfc 100%)",
  },
  statCardGreen: {
    background: "linear-gradient(135deg, #ffffff 0%, #fcfffe 100%)",
  },
  statCardBlue: {
    background: "linear-gradient(135deg, #ffffff 0%, #fcfdff 100%)",
  },
  statCardOrange: {
    background: "linear-gradient(135deg, #ffffff 0%, #fffefb 100%)",
  },
  statHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "20px"
  },
  statIconContainer: {
    width: "64px",
    height: "64px",
    borderRadius: "20px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    boxShadow: "0 8px 16px rgba(0, 0, 0, 0.08)"
  },
  statBadge: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "6px 12px",
    borderRadius: "12px",
    fontSize: "12px",
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: "0.5px"
  },
  statContent: {
    flex: 1,
    marginBottom: "16px"
  },
  statLabel: {
    fontSize: "13px",
    color: "#9ca3af",
    marginBottom: "8px",
    fontWeight: "700",
    letterSpacing: "1px",
    textTransform: "uppercase"
  },
  statValue: {
    fontSize: "42px",
    fontWeight: "900",
    color: "#111827",
    marginBottom: "8px",
    letterSpacing: "-2px",
    lineHeight: "1"
  },
  statChange: {
    fontSize: "14px",
    color: "#6b7280",
    fontWeight: "500",
    display: "flex",
    alignItems: "center",
    gap: "4px"
  },
  statProgress: {
    width: "100%",
    height: "6px",
    borderRadius: "10px",
    overflow: "hidden",
    marginTop: "4px"
  },
  statProgressBar: {
    height: "100%",
    borderRadius: "10px",
    transition: "width 1s ease-in-out"
  },
  section: {
    marginBottom: "40px"
  },
  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "24px",
    flexWrap: "wrap",
    gap: "16px"
  },
  sectionTitle: {
    fontSize: "28px",
    fontWeight: "800",
    color: "#111827",
    margin: "0 0 8px 0",
    letterSpacing: "-1px"
  },
  sectionSubtitle: {
    fontSize: "15px",
    color: "#6b7280",
    margin: 0,
    fontWeight: "500"
  },
  breakdownGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "20px",
    marginBottom: "32px"
  },
  breakdownCard: {
    background: "#ffffff",
    padding: "24px",
    borderRadius: "20px",
    boxShadow: "0 8px 24px rgba(0, 213, 99, 0.1)",
    border: "1px solid rgba(0, 213, 99, 0.12)",
    display: "flex",
    alignItems: "center",
    gap: "18px",
    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
    position: "relative",
    overflow: "hidden"
  },
  breakdownIcon: {
    width: "52px",
    height: "52px",
    borderRadius: "16px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)"
  },
  breakdownInfo: {
    flex: 1
  },
  breakdownLabel: {
    fontSize: "13px",
    color: "#6b7280",
    fontWeight: "700",
    marginBottom: "4px",
    textTransform: "uppercase",
    letterSpacing: "0.5px"
  },
  breakdownValue: {
    fontSize: "28px",
    fontWeight: "900",
    letterSpacing: "-1px"
  },
  activityCard: {
    background: "#ffffff",
    borderRadius: "24px",
    boxShadow: "0 8px 24px rgba(0, 213, 99, 0.1)",
    border: "1px solid rgba(0, 213, 99, 0.12)",
    minHeight: "200px",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden"
  },
  activityList: {
    padding: "0"
  },
  activityItem: {
    display: "flex",
    alignItems: "center",
    padding: "24px 32px",
    gap: "20px",
    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
    cursor: "pointer"
  },
  activityTypeIcon: {
    width: "52px",
    height: "52px",
    borderRadius: "16px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    transition: "all 0.3s ease"
  },
  activityInfo: {
    flex: 1
  },
  activityDesc: {
    fontSize: "15px",
    fontWeight: "600",
    color: "#111827",
    marginBottom: "6px",
    lineHeight: "1.4"
  },
  activityTime: {
    fontSize: "13px",
    color: "#9ca3af",
    display: "flex",
    alignItems: "center",
    fontWeight: "500"
  },
  activityStatus: {
    fontSize: "11px",
    fontWeight: "800",
    letterSpacing: "0.8px",
    padding: "8px 16px",
    borderRadius: "12px",
    whiteSpace: "nowrap"
  },
  loadingState: {
    padding: "80px",
    textAlign: "center",
    color: "#6b7280",
    fontWeight: "500",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center"
  },
  loadingSpinner: {
    width: "48px",
    height: "48px",
    borderRadius: "50%",
    background: "linear-gradient(135deg, #00D563 0%, #059669 100%)",
  },
  emptyState: {
    textAlign: "center",
    padding: "80px 40px",
    maxWidth: "400px",
    margin: "0 auto"
  },
  emptyIcon: {
    width: "96px",
    height: "96px",
    background: "linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto 24px",
    boxShadow: "0 8px 24px rgba(0, 213, 99, 0.15)"
  },
  emptyTitle: {
    fontSize: "22px",
    fontWeight: "800",
    color: "#111827",
    margin: "0 0 12px 0",
    letterSpacing: "-0.5px"
  },
  emptyText: {
    fontSize: "15px",
    color: "#6b7280",
    margin: 0,
    lineHeight: "1.6",
    fontWeight: "500"
  }
};

export default AdminDashboard;