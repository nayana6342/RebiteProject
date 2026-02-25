import React, { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import { Users, Building2, Bell, Settings, Menu, X, UserCheck, Search, Filter, CheckCircle, XCircle, Mail, Phone, MapPin, AlertTriangle, Clock, TrendingUp, Zap } from "lucide-react";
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

  @keyframes centeredFadeInUp {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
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

  @keyframes colorCycle {
    0%   { background-position: 0% 50%; }
    50%  { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
  }

  @keyframes borderGlow {
    0%   { box-shadow: 0 0 0 2px rgba(0, 213, 99, 0.3), 0 8px 24px rgba(0, 213, 99, 0.12); }
    33%  { box-shadow: 0 0 0 2px rgba(5, 150, 105, 0.5), 0 8px 32px rgba(5, 150, 105, 0.2); }
    66%  { box-shadow: 0 0 0 2px rgba(16, 185, 129, 0.4), 0 8px 28px rgba(16, 185, 129, 0.15); }
    100% { box-shadow: 0 0 0 2px rgba(0, 213, 99, 0.3), 0 8px 24px rgba(0, 213, 99, 0.12); }
  }

  @keyframes statBoxColorCycle {
    0%   { background: linear-gradient(135deg, #ffffff 0%, #f0fdf4 100%); }
    25%  { background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%); }
    50%  { background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%); }
    75%  { background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%); }
    100% { background: linear-gradient(135deg, #ffffff 0%, #f0fdf4 100%); }
  }

  .user-card-enhanced {
    animation: fadeInUp 0.6s cubic-bezier(0.4, 0, 0.2, 1) both;
    transition: all 0.4s cubic-bezier(0.165, 0.84, 0.44, 1);
    position: relative;
    overflow: hidden;
    z-index: 1;
  }

  .user-card-enhanced::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(0, 213, 99, 0.15), transparent);
    z-index: 2;
    pointer-events: none;
  }

  .user-card-enhanced:hover::before {
    animation: shine 0.8s ease-in-out;
  }

  .user-card-enhanced:hover {
    transform: translateY(-6px) scale(1.01);
    animation: borderGlow 2s ease-in-out infinite !important;
    background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%) !important;
    background-size: 200% 200% !important;
  }

  .stat-box-enhanced {
    animation: fadeInUp 0.6s cubic-bezier(0.4, 0, 0.2, 1) both;
    transition: all 0.4s cubic-bezier(0.165, 0.84, 0.44, 1);
    position: relative;
    overflow: hidden;
    z-index: 1;
  }

  .stat-box-enhanced::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(0, 213, 99, 0.15), transparent);
    z-index: 2;
    pointer-events: none;
  }

  .stat-box-enhanced:hover::before {
    animation: shine 0.8s ease-in-out;
  }

  .stat-box-enhanced:hover {
    transform: translateY(-4px);
    animation: statBoxColorCycle 3s ease infinite, borderGlow 2s ease-in-out infinite !important;
  }

  .stat-badge-pulse {
    animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
  }

  .search-input-enhanced:focus {
    box-shadow: 0 0 0 4px rgba(0, 213, 99, 0.1), 0 8px 20px rgba(0, 0, 0, 0.1) !important;
    border-color: #00D563 !important;
  }

  .filter-tab-enhanced:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 213, 99, 0.15);
  }

  .approve-btn-enhanced:hover {
    transform: scale(1.05);
    box-shadow: 0 8px 24px rgba(0, 213, 99, 0.4) !important;
  }

  .reject-btn-enhanced:hover {
    transform: scale(1.05);
    box-shadow: 0 8px 24px rgba(239, 68, 68, 0.3) !important;
  }

  .floating-shape {
    animation: float 6s ease-in-out infinite;
  }

  .dialog-content-enhanced {
    animation: centeredFadeInUp 0.3s cubic-bezier(0.4, 0, 0.2, 1) both;
  }

  .notification-enhanced {
    animation: slideInRight 0.3s ease;
  }
`;

function Approveusers() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [filterType, setFilterType] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [pending, setPending] = useState([]);
  const [rejected, setRejected] = useState([]);
  const [viewMode, setViewMode] = useState("pending");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [confirmDialog, setConfirmDialog] = useState({ show: false, type: '', user: null });
  const [notification, setNotification] = useState({ show: false, message: '', type: '' });
  const [activePage, setActivePage] = useState("approve-users");
  const [rejectionReason, setRejectionReason] = useState("Invalid Aadhaar");
  const navigate = useNavigate();

  const REJECTION_REASONS = [
    "Invalid Aadhaar",
    "Incomplete Information",
    "Duplicate Account",
    "Other"
  ];

  const handleNavigation = (page) => {
    setActivePage(page);
    setSidebarOpen(false);
    if (page === 'overview') return navigate('/admin-dashboard');
    if (page === 'approve-users') return navigate('/approve-users');
    if (page === 'food-approvals') return navigate('/food-approvals');
    if (page === 'assign-ngos') return navigate('/assign-ngos');
    if (page === 'manage-users') return navigate('/manage-users');
    if (page === 'donations') return navigate('/admin-donations');
    if (page === 'reports') return navigate('/system-reports');
    return navigate('/admin-dashboard');
  };

  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = premiumAdminStyles;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  const showNotification = (message, type) => {
    setNotification({ show: true, message, type });
    setTimeout(() => {
      setNotification({ show: false, message: '', type: '' });
    }, 3000);
  };

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch('http://127.0.0.1:8000/api/pending-users/', {
          headers: {
            'Authorization': `Token ${localStorage.getItem('authToken')}`
          }
        });
        if (!res.ok) throw new Error('Failed to fetch');
        const data = await res.json();
        setPending(data.pending || []);
      } catch (err) {
        setError('Could not load users');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const approveUser = async (id) => {
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/approve-user/${id}/`, {
        method: 'POST',
        headers: {
          'Authorization': `Token ${localStorage.getItem('authToken')}`
        }
      });
      if (!res.ok) throw new Error('Approve failed');
      setPending(p => p.filter(u => u.id !== id));
      setConfirmDialog({ show: false, type: '', user: null });
      showNotification('User approved successfully!', 'success');
    } catch (err) {
      showNotification('Failed to approve user', 'error');
    }
  };

  const rejectUser = async (id) => {
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/reject-user/${id}/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Token ${localStorage.getItem('authToken')}`
        },
        body: JSON.stringify({ rejection_reason: rejectionReason })
      });
      if (!res.ok) throw new Error('Reject failed');

      setPending(p => p.filter(u => u.id !== id));
      setConfirmDialog({ show: false, type: '', user: null });
      showNotification('User rejected successfully!', 'reject');
    } catch (err) {
      showNotification('Failed to reject user', 'error');
    }
  };

  const filteredUsers = pending
    .filter(u => filterType === 'all' ? true : (filterType === 'donors' ? u.role === 'donor' : u.role === 'ngo'))
    .filter(u => {
      const q = searchQuery.trim().toLowerCase();
      if (!q) return true;
      return (u.first_name + ' ' + u.last_name).toLowerCase().includes(q)
        || (u.email || '').toLowerCase().includes(q)
        || (u.organization_name || '').toLowerCase().includes(q);
    });

  return (
    <div style={styles.container}>
      { }
      {notification.show && (
        <div className="notification-enhanced" style={{
          ...styles.notification,
          background: notification.type === 'success'
            ? 'linear-gradient(135deg, rgba(0, 213, 99, 0.95) 0%, rgba(0, 181, 80, 0.95) 100%)'
            : notification.type === 'reject'
              ? 'linear-gradient(135deg, rgba(239, 68, 68, 0.95) 0%, rgba(220, 38, 38, 0.95) 100%)'
              : 'linear-gradient(135deg, rgba(239, 68, 68, 0.95) 0%, rgba(220, 38, 38, 0.95) 100%)',
          border: notification.type === 'success'
            ? '1px solid rgba(0, 213, 99, 0.3)'
            : '1px solid rgba(239, 68, 68, 0.3)'
        }}>
          <div style={styles.notificationContent}>
            {notification.type === 'success' ? (
              <CheckCircle size={20} color="#fff" />
            ) : (
              <XCircle size={20} color="#fff" />
            )}
            <span style={styles.notificationText}>{notification.message}</span>
          </div>
        </div>
      )}

      { }
      {confirmDialog.show && (
        <>
          <div style={styles.dialogOverlay} onClick={() => setConfirmDialog({ show: false, type: '', user: null })} />
          <div className="dialog-content-enhanced" style={styles.dialogContainer}>
            <div style={styles.dialogContent}>
              <div style={{
                ...styles.dialogIcon,
                background: confirmDialog.type === 'approve'
                  ? 'linear-gradient(135deg, rgba(0, 213, 99, 0.2) 0%, rgba(0, 213, 99, 0.1) 100%)'
                  : 'linear-gradient(135deg, rgba(239, 68, 68, 0.2) 0%, rgba(239, 68, 68, 0.1) 100%)'
              }}>
                {confirmDialog.type === 'approve' ? (
                  <CheckCircle size={40} color="#00D563" strokeWidth={2.5} />
                ) : (
                  <XCircle size={40} color="#ef4444" strokeWidth={2.5} />
                )}
              </div>
              <h3 style={styles.dialogTitle}>
                {confirmDialog.type === 'approve' ? 'Approve User?' : 'Reject User?'}
              </h3>
              <p style={styles.dialogMessage}>
                {confirmDialog.type === 'approve'
                  ? `Are you sure you want to approve ${confirmDialog.user?.first_name} ${confirmDialog.user?.last_name}? They will gain access to the platform.`
                  : `Are you sure you want to reject ${confirmDialog.user?.first_name} ${confirmDialog.user?.last_name}? Please select a reason below.`
                }
              </p>
              {confirmDialog.type === 'reject' && (
                <div style={{ marginBottom: '24px' }}>
                  <label style={styles.dropdownLabel}>Rejection Reason</label>
                  <select
                    style={styles.dropdown}
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                  >
                    {REJECTION_REASONS.map(reason => (
                      <option key={reason} value={reason}>{reason}</option>
                    ))}
                  </select>
                </div>
              )}
              <div style={styles.dialogActions}>
                <button
                  style={{
                    ...styles.dialogConfirmBtn,
                    background: confirmDialog.type === 'approve'
                      ? 'linear-gradient(135deg, #00D563 0%, #00b050 100%)'
                      : 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)'
                  }}
                  onClick={() => {
                    if (confirmDialog.type === 'approve') {
                      approveUser(confirmDialog.user.id);
                    } else {
                      rejectUser(confirmDialog.user.id);
                    }
                  }}
                >
                  {confirmDialog.type === 'approve' ? 'Yes, Approve' : 'Yes, Reject'}
                </button>
                <button
                  style={styles.dialogCancelBtn}
                  onClick={() => setConfirmDialog({ show: false, type: '', user: null })}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      <Sidebar
        activePage={activePage}
        onNavigate={handleNavigation}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

      { }
      <div style={styles.main}>
        <AdminHeader
          title="User Approvals"
          subtitle="Review and manage new donor and NGO registrations"
          onMenuClick={() => setSidebarOpen(true)}
        />

        { }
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
            <div style={styles.statsRow}>
              <div className="stat-box-enhanced" style={{ ...styles.statBox, zIndex: 2 }}>
                <div style={{ ...styles.statBoxIcon, position: 'relative', zIndex: 2 }}>
                  <Clock size={28} color="#f59e0b" strokeWidth={2.5} />
                </div>
                <div style={{ ...styles.statBoxContent, position: 'relative', zIndex: 2 }}>
                  <div style={styles.statBoxLabel}>Pending</div>
                  <div style={{ ...styles.statBoxValue, background: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                    {filteredUsers.length}
                  </div>
                </div>
              </div>

              <div className="stat-box-enhanced" style={{ ...styles.statBox, zIndex: 2 }}>
                <div style={{ ...styles.statBoxIcon, background: "linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)", position: 'relative', zIndex: 2 }}>
                  <Users size={28} color="#00D563" strokeWidth={2.5} />
                </div>
                <div style={{ ...styles.statBoxContent, position: 'relative', zIndex: 2 }}>
                  <div style={styles.statBoxLabel}>Donors</div>
                  <div style={{ ...styles.statBoxValue, background: "linear-gradient(135deg, #00D563 0%, #059669 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                    {pending.filter(u => u.role === 'donor').length}
                  </div>
                </div>
              </div>

              <div className="stat-box-enhanced" style={{ ...styles.statBox, zIndex: 2 }}>
                <div style={{ ...styles.statBoxIcon, background: "linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)", position: 'relative', zIndex: 2 }}>
                  <Building2 size={28} color="#3b82f6" strokeWidth={2.5} />
                </div>
                <div style={{ ...styles.statBoxContent, position: 'relative', zIndex: 2 }}>
                  <div style={styles.statBoxLabel}>NGOs</div>
                  <div style={{ ...styles.statBoxValue, background: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                    {pending.filter(u => u.role === 'ngo').length}
                  </div>
                </div>
              </div>
            </div>

            { }
            <div style={styles.filterSection}>
              <div style={styles.filterLeft}>
                <div style={styles.searchContainer}>
                  <Search size={20} color="#a8b3c1" style={styles.searchIcon} />
                  <input
                    type="text"
                    placeholder="Search by name, email, or organization..."
                    style={styles.searchInput}
                    className="search-input-enhanced"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  {searchQuery && (
                    <button
                      style={styles.clearSearchBtn}
                      onClick={() => setSearchQuery('')}
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>
              </div>

              <div style={styles.filterRight}>
                <div style={styles.filterTabs}>
                  <button
                    className="filter-tab-enhanced"
                    style={{ ...styles.filterTab, ...(filterType === "all" ? styles.filterTabActive : {}) }}
                    onClick={() => setFilterType("all")}
                  >
                    <Users size={18} />
                    <span>All Roles</span>
                    {filterType === "all" && <div style={styles.filterBadge}>{filteredUsers.length}</div>}
                  </button>
                  <button
                    className="filter-tab-enhanced"
                    style={{ ...styles.filterTab, ...(filterType === "donors" ? styles.filterTabActive : {}) }}
                    onClick={() => setFilterType("donors")}
                  >
                    <Users size={18} />
                    <span>Donors</span>
                    {filterType === "donors" && <div style={styles.filterBadge}>{filteredUsers.length}</div>}
                  </button>
                  <button
                    className="filter-tab-enhanced"
                    style={{ ...styles.filterTab, ...(filterType === "ngos" ? styles.filterTabActive : {}) }}
                    onClick={() => setFilterType("ngos")}
                  >
                    <Building2 size={18} />
                    <span>NGOs</span>
                    {filterType === "ngos" && <div style={styles.filterBadge}>{filteredUsers.length}</div>}
                  </button>
                </div>
              </div>
            </div>

            { }
            <div style={styles.section}>
              <div style={styles.sectionHeader}>
                <div>
                  <h2 style={styles.sectionTitle}>
                    <span style={{ background: "linear-gradient(135deg, #00D563 0%, #059669 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                      Pending Approvals
                    </span>
                  </h2>
                  <p style={styles.sectionSubtitle}>
                    Review and approve pending {filterType === 'all' ? '' : filterType} registrations
                  </p>
                </div>
              </div>

              {loading && (
                <div style={styles.loadingState}>
                  <div style={styles.loadingSpinner} className="stat-badge-pulse"></div>
                  <p style={{ marginTop: "16px", color: "#6b7280", fontWeight: "600" }}>Loading pending users...</p>
                </div>
              )}
              {error && <div style={{ padding: 24, color: '#f87171', textAlign: 'center', fontWeight: '600' }}>{error}</div>}

              {!loading && filteredUsers.length === 0 && !searchQuery && (
                <div style={styles.emptyState}>
                  <div style={styles.emptyIcon}>
                    <UserCheck size={56} color="#00D563" strokeWidth={2} />
                  </div>
                  <h3 style={styles.emptyTitle}>No Pending Approvals</h3>
                  <p style={styles.emptyText}>
                    There are no {filterType === 'all' ? '' : filterType} users waiting for approval
                  </p>
                </div>
              )}

              {!loading && filteredUsers.length === 0 && searchQuery && (
                <div style={styles.emptyState}>
                  <div style={styles.emptyIcon}>
                    <Search size={56} color="#00D563" strokeWidth={2} />
                  </div>
                  <h3 style={styles.emptyTitle}>No Results Found</h3>
                  <p style={styles.emptyText}>
                    No users match your search "{searchQuery}". Try different keywords.
                  </p>
                </div>
              )}

              {!loading && filteredUsers.length > 0 && (
                <div style={styles.userGrid}>
                  {filteredUsers.map((user, index) => (
                    <div
                      key={user.id}
                      className="user-card-enhanced"
                      style={{
                        ...styles.userCard,
                        animationDelay: `${index * 0.1}s`
                      }}
                    >

                      { }
                      <div style={styles.userCardHeader}>
                        <div style={{
                          ...styles.userAvatar,
                          background: user.role === 'donor'
                            ? 'linear-gradient(135deg, #00D563 0%, #059669 100%)'
                            : 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)'
                        }}>
                          {user.role === 'donor' ? (
                            <Users size={20} color="#fff" strokeWidth={2.5} />
                          ) : (
                            <Building2 size={20} color="#fff" strokeWidth={2.5} />
                          )}
                        </div>
                        <div style={styles.userRoleBadge}>
                          <span style={{ textTransform: 'capitalize', fontSize: 11, fontWeight: 800, letterSpacing: '0.5px' }}>
                            {user.role}
                          </span>
                        </div>
                      </div>

                      { }
                      <div style={styles.userInfo}>
                        <div style={styles.userName}>{user.first_name} {user.last_name}</div>

                        <div style={styles.userMetaGrid}>
                          <div style={styles.userMeta}>
                            <Mail size={14} color="#00D563" strokeWidth={2.5} />
                            <span>{user.email}</span>
                          </div>

                          {user.phone && (
                            <div style={styles.userMeta}>
                              <Phone size={14} color="#00D563" strokeWidth={2.5} />
                              <span>{user.phone}</span>
                            </div>
                          )}

                          {user.role === 'donor' && user.aadhaar && (
                            <div style={styles.userMeta}>
                              <span style={{ color: '#00D563', fontWeight: 700, fontSize: 12 }}>Aadhaar:</span>
                              <span>{user.aadhaar}</span>
                            </div>
                          )}

                          {user.role === 'ngo' && user.organization_name && (
                            <div style={{ ...styles.userMeta, gridColumn: '1 / -1' }}>
                              <Building2 size={14} color="#00D563" strokeWidth={2.5} />
                              <span style={{ fontWeight: 600 }}>{user.organization_name}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      { }
                      <div style={styles.userActions}>
                        <button
                          className="approve-btn-enhanced"
                          style={styles.approveBtn}
                          onClick={() => setConfirmDialog({ show: true, type: 'approve', user })}
                        >
                          <CheckCircle size={16} strokeWidth={2.5} />
                          <span>Approve</span>
                        </button>
                        <button
                          className="reject-btn-enhanced"
                          style={styles.rejectBtn}
                          onClick={() => setConfirmDialog({ show: true, type: 'reject', user })}
                        >
                          <XCircle size={16} strokeWidth={2.5} />
                          <span>Reject</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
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
  dialogOverlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: "rgba(0,0,0,0.5)",
    zIndex: 1000,
    backdropFilter: "blur(8px)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  },
  dialogContainer: {
    position: "fixed",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    zIndex: 1001,
    maxWidth: "500px",
    width: "90%"
  },
  dialogContent: {
    background: "#ffffff",
    borderRadius: "24px",
    padding: "40px",
    boxShadow: "0 25px 70px rgba(0,0,0,0.15), 0 0 0 1px rgba(0,0,0,0.05)",
    border: "1px solid #f3f4f6"
  },
  dialogIcon: {
    width: "96px",
    height: "96px",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto 24px",
    boxShadow: "0 8px 24px rgba(0,0,0,0.08)"
  },
  dialogTitle: {
    fontSize: "28px",
    fontWeight: "900",
    color: "#111827",
    margin: "0 0 16px 0",
    textAlign: "center",
    letterSpacing: "-1px"
  },
  dialogMessage: {
    fontSize: "15px",
    color: "#6b7280",
    lineHeight: "1.7",
    margin: "0 0 32px 0",
    textAlign: "center",
    fontWeight: "500"
  },
  dropdownLabel: {
    display: "block",
    fontSize: "14px",
    fontWeight: "700",
    color: "#4b5563",
    marginBottom: "10px",
    textAlign: "left"
  },
  dropdown: {
    width: "100%",
    padding: "14px 16px",
    borderRadius: "12px",
    border: "1px solid #e5e7eb",
    fontSize: "15px",
    color: "#1f2937",
    outline: "none",
    background: "#fff",
    fontFamily: "'Outfit', sans-serif",
    fontWeight: "500",
    transition: "all 0.3s ease"
  },
  dialogActions: {
    display: "flex",
    gap: "12px",
    justifyContent: "center"
  },
  dialogCancelBtn: {
    padding: "14px 32px",
    background: "#f9fafb",
    border: "1px solid #e5e7eb",
    color: "#6b7280",
    borderRadius: "14px",
    fontSize: "15px",
    fontWeight: "700",
    cursor: "pointer",
    transition: "all 0.3s ease",
    fontFamily: "'Outfit', sans-serif"
  },
  dialogConfirmBtn: {
    padding: "14px 32px",
    border: "none",
    color: "#fff",
    borderRadius: "14px",
    fontSize: "15px",
    fontWeight: "800",
    cursor: "pointer",
    transition: "all 0.3s ease",
    boxShadow: "0 8px 20px rgba(0,0,0,0.15)",
    fontFamily: "'Outfit', sans-serif"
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
    background: "transparent",
    position: "relative"
  },
  statsRow: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "20px",
    marginBottom: "32px"
  },
  statBox: {
    background: "linear-gradient(135deg, #ffffff 0%, #fefefe 100%)",
    padding: "24px",
    borderRadius: "20px",
    boxShadow: "0 8px 24px rgba(0, 213, 99, 0.1)",
    border: "1px solid rgba(0, 213, 99, 0.12)",
    display: "flex",
    alignItems: "center",
    gap: "16px",
    position: "relative",
    overflow: "hidden",
    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)"
  },
  statBoxIcon: {
    width: "64px",
    height: "64px",
    borderRadius: "18px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)",
    boxShadow: "0 8px 16px rgba(0, 0, 0, 0.08)",
    flexShrink: 0
  },
  statBoxContent: {
    flex: 1
  },
  statBoxLabel: {
    fontSize: "13px",
    color: "#6b7280",
    fontWeight: "700",
    marginBottom: "6px",
    textTransform: "uppercase",
    letterSpacing: "0.5px"
  },
  statBoxValue: {
    fontSize: "32px",
    fontWeight: "900",
    letterSpacing: "-1px",
    lineHeight: "1"
  },
  filterSection: {
    display: "flex",
    gap: "20px",
    marginBottom: "32px",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between"
  },
  filterLeft: {
    flex: 1,
    minWidth: "300px"
  },
  searchContainer: {
    position: "relative",
    width: "100%"
  },
  searchIcon: {
    position: "absolute",
    left: "20px",
    top: "50%",
    transform: "translateY(-50%)",
    pointerEvents: "none"
  },
  searchInput: {
    width: "100%",
    padding: "16px 54px 16px 54px",
    background: "#ffffff",
    border: "2px solid #e5e7eb",
    borderRadius: "16px",
    color: "#111827",
    fontSize: "15px",
    outline: "none",
    transition: "all 0.3s ease",
    boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
    fontFamily: "'Outfit', sans-serif",
    fontWeight: "500"
  },
  clearSearchBtn: {
    position: "absolute",
    right: "16px",
    top: "50%",
    transform: "translateY(-50%)",
    background: "#f3f4f6",
    border: "none",
    color: "#6b7280",
    cursor: "pointer",
    padding: "8px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: "10px",
    transition: "all 0.2s ease"
  },
  filterRight: {
    display: "flex",
    gap: "12px"
  },
  filterTabs: {
    display: "flex",
    gap: "10px",
    background: "#ffffff",
    padding: "8px",
    borderRadius: "16px",
    border: "1px solid #f3f4f6",
    boxShadow: "0 4px 12px rgba(0,0,0,0.05)"
  },
  filterTab: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "12px 24px",
    background: "transparent",
    border: "none",
    color: "#6b7280",
    fontSize: "14px",
    fontWeight: "700",
    cursor: "pointer",
    borderRadius: "12px",
    transition: "all 0.3s ease",
    whiteSpace: "nowrap",
    position: "relative",
    fontFamily: "'Outfit', sans-serif"
  },
  filterTabActive: {
    background: "linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)",
    color: "#00D563",
    boxShadow: "0 4px 12px rgba(0, 213, 99, 0.15)"
  },
  filterBadge: {
    background: "#00D563",
    color: "#fff",
    fontSize: "11px",
    fontWeight: "800",
    padding: "4px 10px",
    borderRadius: "10px",
    marginLeft: "6px"
  },
  section: {
    marginBottom: "32px"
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
    fontWeight: "900",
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
  emptyState: {
    textAlign: "center",
    padding: "80px 40px",
    maxWidth: "500px",
    margin: "0 auto",
    background: "#ffffff",
    borderRadius: "24px",
    boxShadow: "0 8px 28px rgba(0,0,0,0.08)",
    border: "1px solid rgba(0, 213, 99, 0.1)"
  },
  loadingState: {
    padding: "80px",
    textAlign: "center",
    color: "#6b7280",
    fontWeight: "500",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    background: "#ffffff",
    borderRadius: "24px",
    boxShadow: "0 8px 28px rgba(0,0,0,0.08)",
    border: "1px solid rgba(0, 213, 99, 0.1)"
  },
  loadingSpinner: {
    width: "56px",
    height: "56px",
    borderRadius: "50%",
    background: "linear-gradient(135deg, #00D563 0%, #059669 100%)",
  },
  emptyIcon: {
    width: "112px",
    height: "112px",
    background: "linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto 28px",
    boxShadow: "0 12px 32px rgba(0, 213, 99, 0.15)"
  },
  emptyTitle: {
    fontSize: "24px",
    fontWeight: "800",
    color: "#111827",
    margin: "0 0 12px 0",
    letterSpacing: "-0.5px"
  },
  emptyText: {
    fontSize: "15px",
    color: "#6b7280",
    margin: 0,
    lineHeight: "1.7",
    fontWeight: "500"
  },
  userGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
    gap: 20,
    padding: '20px'
  },
  userCard: {
    background: '#ffffff',
    borderRadius: '20px',
    padding: '20px',
    border: '1px solid rgba(0, 213, 99, 0.15)',
    boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
    transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
    position: 'relative',
    overflow: 'hidden'
  },
  userCardGlow: {
    position: "absolute",
    top: "-50%",
    right: "-50%",
    width: "100%",
    height: "100%",
    background: "radial-gradient(circle, rgba(0, 213, 99, 0.12) 0%, rgba(0, 213, 99, 0.05) 50%, transparent 70%)",
    pointerEvents: "none"
  },
  userCardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '14px'
  },
  userAvatar: {
    width: '48px',
    height: '48px',
    borderRadius: '14px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 6px 16px rgba(0, 213, 99, 0.25)'
  },
  userRoleBadge: {
    padding: '6px 12px',
    background: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)',
    color: '#059669',
    borderRadius: '10px',
    border: '1px solid rgba(0, 213, 99, 0.2)'
  },
  userInfo: {
    marginBottom: '16px'
  },
  userName: {
    fontSize: 17,
    fontWeight: 800,
    color: '#111827',
    letterSpacing: '-0.4px',
    marginBottom: '12px'
  },
  userMetaGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: 12
  },
  userMeta: {
    fontSize: 13,
    color: '#6b7280',
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    fontWeight: '500'
  },
  userActions: {
    display: 'flex',
    gap: 10,
    paddingTop: '14px',
    borderTop: '1px solid #f3f4f6'
  },
  approveBtn: {
    flex: 1,
    padding: '10px 16px',
    background: 'linear-gradient(135deg, #00D563 0%, #00b050 100%)',
    color: '#fff',
    border: 'none',
    borderRadius: 12,
    cursor: 'pointer',
    fontWeight: 800,
    fontSize: 13,
    boxShadow: '0 6px 16px rgba(0, 213, 99, 0.3)',
    transition: 'all 0.3s ease',
    whiteSpace: 'nowrap',
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    justifyContent: 'center',
    fontFamily: "'Outfit', sans-serif"
  },
  rejectBtn: {
    flex: 1,
    padding: '10px 16px',
    background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.15) 0%, rgba(239, 68, 68, 0.1) 100%)',
    color: '#ef4444',
    border: '2px solid rgba(239, 68, 68, 0.3)',
    borderRadius: 12,
    cursor: 'pointer',
    fontWeight: 800,
    fontSize: 13,
    boxShadow: '0 4px 12px rgba(239, 68, 68, 0.15)',
    transition: 'all 0.3s ease',
    whiteSpace: 'nowrap',
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    justifyContent: 'center',
    fontFamily: "'Outfit', sans-serif"
  },
  notification: {
    position: 'fixed',
    top: '24px',
    right: '24px',
    zIndex: 1002,
    borderRadius: '16px',
    padding: '18px 28px',
    boxShadow: '0 12px 40px rgba(0,0,0,0.3), 0 0 0 1px rgba(255,255,255,0.1)',
    backdropFilter: 'blur(12px)',
    animation: 'slideInRight 0.4s cubic-bezier(0.4, 0, 0.2, 1)'
  },
  notificationContent: {
    display: 'flex',
    alignItems: 'center',
    gap: '14px'
  },
  notificationText: {
    color: '#fff',
    fontSize: '15px',
    fontWeight: '700',
    fontFamily: "'Outfit', sans-serif"
  }
};

export default Approveusers;