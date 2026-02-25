import React, { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import { Gift, Link2, Bell, Menu, Search, CheckCircle, MapPin, Calendar, Info, Building2, User, X, Clock, TrendingUp } from "lucide-react";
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

  .donation-card-enhanced {
    animation: fadeInUp 0.6s cubic-bezier(0.4, 0, 0.2, 1) both;
    transition: all 0.4s cubic-bezier(0.165, 0.84, 0.44, 1);
    position: relative;
    overflow: hidden;
    z-index: 1;
  }

  .donation-card-enhanced::before {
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

  .donation-card-enhanced:hover::before {
    animation: shine 0.8s ease-in-out;
  }

  .donation-card-enhanced:hover {
    transform: translateY(-4px) scale(1.01);
    box-shadow: 0 12px 32px rgba(0, 213, 99, 0.2), 0 0 20px rgba(0, 213, 99, 0.1) !important;
    background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%) !important;
    border-color: rgba(0, 213, 99, 0.3) !important;
  }

  .assign-btn-enhanced:hover:not(:disabled) {
    transform: scale(1.05);
    box-shadow: 0 8px 24px rgba(0, 213, 99, 0.4) !important;
  }

  .search-input-enhanced:focus {
    box-shadow: 0 0 0 4px rgba(0, 213, 99, 0.1), 0 8px 20px rgba(0, 0, 0, 0.1) !important;
    border-color: #00D563 !important;
  }

  .floating-shape {
    animation: float 6s ease-in-out infinite;
  }

  .stat-box-enhanced {
    animation: fadeInUp 0.6s cubic-bezier(0.4, 0, 0.2, 1) both;
  }

  .stat-box-enhanced:hover {
    transform: translateY(-4px);
    box-shadow: 0 12px 32px rgba(0, 213, 99, 0.15) !important;
  }

  .loading-pulse {
    animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
  }

  .notification-enhanced {
    animation: slideInRight 0.3s ease;
  }

  .dialog-content-enhanced {
    animation: fadeInUp 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }
`;

function AssignNgoPage() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [donations, setDonations] = useState([]);
    const [ngos, setNgos] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [notification, setNotification] = useState({ show: false, message: '', type: '' });
    const [activePage, setActivePage] = useState("assign-ngos");
    const [selectedNgo, setSelectedNgo] = useState({});
    const navigate = useNavigate();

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
        return navigate('/admin-dashboard');
    };

    const showNotification = (message, type) => {
        setNotification({ show: true, message, type });
        setTimeout(() => setNotification({ show: false, message: '', type: '' }), 3000);
    };

    useEffect(() => {
        const style = document.createElement('style');
        style.textContent = premiumAdminStyles;
        document.head.appendChild(style);
        return () => document.head.removeChild(style);
    }, []);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        setError("");
        try {

            const donationsRes = await fetch('http://127.0.0.1:8000/api/admin/donations/', {
                headers: { 'Authorization': `Token ${localStorage.getItem('authToken')}` }
            });

            if (!donationsRes.ok) throw new Error('Failed to fetch donations');

            const donationsData = await donationsRes.json();
            const verifiedDonations = donationsData.filter(d => d.status === 'verified' && !d.assigned_ngo);

            const donationsWithNgos = await Promise.all(
                verifiedDonations.map(async (donation) => {
                    try {
                        const ngosRes = await fetch(
                            `http://127.0.0.1:8000/api/admin/active-ngos/?donation_id=${donation.id}`,
                            {
                                headers: { 'Authorization': `Token ${localStorage.getItem('authToken')}` }
                            }
                        );

                        if (ngosRes.ok) {
                            const ngosData = await ngosRes.json();
                            return { ...donation, ngos: ngosData };
                        }
                        return { ...donation, ngos: [] };
                    } catch {
                        return { ...donation, ngos: [] };
                    }
                })
            );

            setDonations(donationsWithNgos);

            const ngosRes = await fetch('http://127.0.0.1:8000/api/admin/active-ngos/', {
                headers: { 'Authorization': `Token ${localStorage.getItem('authToken')}` }
            });
            if (ngosRes.ok) {
                const ngosData = await ngosRes.json();
                setNgos(ngosData || []);
            }
        } catch (err) {
            setError("Could not load data. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleAssign = async (donationId) => {
        const ngoId = selectedNgo[donationId];
        if (!ngoId) {
            showNotification("Please select an NGO first", "error");
            return;
        }

        try {
            const res = await fetch(`http://127.0.0.1:8000/api/admin/assign-donation/${donationId}/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Token ${localStorage.getItem('authToken')}`
                },
                body: JSON.stringify({ ngo_id: ngoId })
            });

            if (!res.ok) throw new Error('Assignment failed');

            const data = await res.json();
            showNotification(data.message, 'success');

            setDonations(prev => prev.filter(d => d.id !== donationId));
        } catch (err) {
            showNotification('Failed to assign NGO', 'error');
        }
    };

    const filteredDonations = donations.filter(d => {
        const q = searchQuery.toLowerCase();
        return d.food_type.toLowerCase().includes(q) || d.pickup_location.toLowerCase().includes(q);
    });

    return (
        <div style={styles.container}>
            { }
            {notification.show && (
                <div className="notification-enhanced" style={{
                    ...styles.notification,
                    background: notification.type === 'success'
                        ? 'linear-gradient(135deg, rgba(0, 213, 99, 0.95) 0%, rgba(0, 181, 80, 0.95) 100%)'
                        : 'linear-gradient(135deg, rgba(239, 68, 68, 0.95) 0%, rgba(220, 38, 38, 0.95) 100%)',
                    border: notification.type === 'success'
                        ? '1px solid rgba(0, 213, 99, 0.3)'
                        : '1px solid rgba(239, 68, 68, 0.3)'
                }}>
                    <div style={styles.notificationContent}>
                        {notification.type === 'success' ? (
                            <CheckCircle size={20} color="#fff" strokeWidth={2.5} />
                        ) : (
                            <Info size={20} color="#fff" strokeWidth={2.5} />
                        )}
                        <span style={styles.notificationText}>{notification.message}</span>
                    </div>
                </div>
            )}

            <Sidebar
                activePage={activePage}
                onNavigate={handleNavigation}
                sidebarOpen={sidebarOpen}
                setSidebarOpen={setSidebarOpen}
            />

            <div style={styles.main}>
                <AdminHeader
                    title="Assign NGOs"
                    subtitle="Connect verified donations with active NGOs"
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
                        <div style={styles.statsRow}>
                            <div className="stat-box-enhanced" style={{ ...styles.statBox, zIndex: 2 }}>
                                <div style={{ ...styles.statBoxIcon, position: 'relative', zIndex: 2 }}>
                                    <Gift size={28} color="#00D563" strokeWidth={2.5} />
                                </div>
                                <div style={{ ...styles.statBoxContent, position: 'relative', zIndex: 2 }}>
                                    <div style={styles.statBoxLabel}>Verified Donations</div>
                                    <div style={{ ...styles.statBoxValue, background: "linear-gradient(135deg, #00D563 0%, #059669 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                                        {filteredDonations.length}
                                    </div>
                                </div>
                            </div>

                            <div className="stat-box-enhanced" style={styles.statBox}>
                                <div style={styles.statBoxGlow}></div>
                                <div style={{ ...styles.statBoxIcon, background: "linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)" }}>
                                    <Building2 size={28} color="#3b82f6" strokeWidth={2.5} />
                                </div>
                                <div style={styles.statBoxContent}>
                                    <div style={styles.statBoxLabel}>Active NGOs</div>
                                    <div style={{ ...styles.statBoxValue, background: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                                        {ngos.length}
                                    </div>
                                </div>
                            </div>

                            <div className="stat-box-enhanced" style={styles.statBox}>
                                <div style={styles.statBoxGlow}></div>
                                <div style={{ ...styles.statBoxIcon, background: "linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)" }}>
                                    <Link2 size={28} color="#f59e0b" strokeWidth={2.5} />
                                </div>
                                <div style={styles.statBoxContent}>
                                    <div style={styles.statBoxLabel}>Pending Assignment</div>
                                    <div style={{ ...styles.statBoxValue, background: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                                        {donations.length}
                                    </div>
                                </div>
                            </div>
                        </div>

                        { }
                        <div style={styles.controls}>
                            <div style={styles.searchContainer}>
                                <Search size={20} color="#a8b3c1" style={styles.searchIcon} />
                                <input
                                    type="text"
                                    placeholder="Search verified food donations..."
                                    className="search-input-enhanced"
                                    style={styles.searchInput}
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

                        { }
                        <div style={styles.sectionHeader}>
                            <div>
                                <h2 style={styles.sectionTitle}>
                                    <span style={{ background: "linear-gradient(135deg, #00D563 0%, #059669 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                                        Verified Donations
                                    </span>
                                </h2>
                                <p style={styles.sectionSubtitle}>
                                    Assign active NGOs to verified food donations for collection
                                </p>
                            </div>
                        </div>

                        {loading ? (
                            <div style={styles.loadingState}>
                                <div style={styles.loadingSpinner} className="loading-pulse"></div>
                                <p style={{ marginTop: "16px", color: "#6b7280", fontWeight: "600" }}>Loading verified donations...</p>
                            </div>
                        ) : error ? (
                            <div style={styles.errorState}>
                                <div style={styles.errorIcon}>
                                    <Info size={56} color="#ef4444" strokeWidth={2} />
                                </div>
                                <h3 style={styles.errorTitle}>Error Loading Data</h3>
                                <p style={styles.errorText}>{error}</p>
                            </div>
                        ) : filteredDonations.length === 0 ? (
                            <div style={styles.emptyState}>
                                <div style={styles.emptyIcon}>
                                    <Gift size={56} color="#00D563" strokeWidth={2} />
                                </div>
                                <h3 style={styles.emptyTitle}>No Verified Donations</h3>
                                <p style={styles.emptyText}>
                                    {searchQuery
                                        ? `No donations match your search "${searchQuery}"`
                                        : "Verify more food donations in the Food Approvals section first."}
                                </p>
                            </div>
                        ) : (
                            <div style={styles.grid}>
                                {filteredDonations.map((donation, index) => (
                                    <div
                                        key={donation.id}
                                        className="donation-card-enhanced"
                                        style={{
                                            ...styles.card,
                                            animationDelay: `${index * 0.1}s`
                                        }}
                                    >
                                        <div style={styles.cardGlow}></div>

                                        <div style={styles.cardHeader}>
                                            <div style={styles.foodInfo}>
                                                <div style={styles.foodIcon}>
                                                    {donation.food_image ? (
                                                        <img
                                                            src={donation.food_image.startsWith('http') ? donation.food_image : `http://127.0.0.1:8000${donation.food_image}`}
                                                            alt="Food"
                                                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                                        />
                                                    ) : (
                                                        "🍗"
                                                    )}
                                                </div>
                                                <div>
                                                    <h3 style={styles.foodName}>{donation.food_type}</h3>
                                                    <span style={styles.qtyTag}>{donation.quantity}</span>
                                                </div>
                                            </div>
                                            <div style={styles.verifiedBadge}>
                                                <CheckCircle size={14} strokeWidth={2.5} />
                                                <span>Verified</span>
                                            </div>
                                        </div>

                                        <div style={styles.cardBody}>
                                            <div style={styles.infoRow}>
                                                <MapPin size={16} color="#00D563" strokeWidth={2.5} />
                                                <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                    <span>{donation.pickup_location}</span>
                                                    <span style={{ fontSize: '12px', color: '#6b7280', fontWeight: '500' }}>
                                                        {donation.pickup_city}, {donation.pickup_area} - {donation.pickup_pincode}
                                                    </span>
                                                </div>
                                            </div>
                                            <div style={styles.infoRow}>
                                                <Calendar size={16} color="#00D563" strokeWidth={2.5} />
                                                <span>Expiry: {donation.expiry_date}</span>
                                            </div>
                                            <div style={styles.infoRow}>
                                                <User size={16} color="#00D563" strokeWidth={2.5} />
                                                <span>Donor: {donation.donor_name}</span>
                                            </div>
                                            { }
                                            {donation.requests && donation.requests.length > 0 && (
                                                <div style={styles.requestsContainer}>
                                                    <div style={styles.requestLabel}>
                                                        <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#f59e0b', display: 'inline-block', marginRight: '6px' }}></span>
                                                        Requested by:
                                                    </div>
                                                    <div style={styles.requestBadges}>
                                                        {donation.requests.map(req => (
                                                            <span
                                                                key={req.id}
                                                                style={styles.requestBadge}
                                                                onClick={() => setSelectedNgo(prev => ({ ...prev, [donation.id]: req.ngo }))}
                                                                title="Click to select this NGO"
                                                            >
                                                                {req.ngo_name}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        <div style={styles.cardFooter}>
                                            <div style={styles.ngoSelector}>
                                                <Building2 size={18} color="#00D563" strokeWidth={2.5} />
                                                <select
                                                    style={{
                                                        ...styles.select,
                                                        borderColor: donation.ngos && donation.ngos.some(n => n.location_match) ? '#00D563' : 'rgba(0, 213, 99, 0.2)',
                                                        boxShadow: donation.ngos && donation.ngos.some(n => n.location_match) ? '0 0 0 4px rgba(0, 213, 99, 0.15)' : 'none',
                                                        width: '100%',
                                                        maxWidth: 'calc(100% - 30px)'
                                                    }}
                                                    title={selectedNgo[donation.id] ? donation.ngos.find(n => n.id === parseInt(selectedNgo[donation.id]))?.organization_name : "Select NGO"}
                                                    value={selectedNgo[donation.id] || ""}
                                                    onChange={(e) => setSelectedNgo(prev => ({ ...prev, [donation.id]: e.target.value }))}
                                                >
                                                    <option value="">Select NGO to assign</option>
                                                    {donation.ngos && donation.ngos.length > 0 ? (
                                                        <>
                                                            { }
                                                            {donation.ngos.filter(ngo => ngo.location_match).length > 0 && (
                                                                <optgroup label="✨ Recommended (Nearby)">
                                                                    {donation.ngos
                                                                        .filter(ngo => ngo.location_match)
                                                                        .map(ngo => (
                                                                            <option key={ngo.id} value={ngo.id}>
                                                                                {ngo.availability_status === 'available' ? '🟢' : '🔴'} {ngo.organization_name} {ngo.match_details ? `(${ngo.match_details})` : ''} [{ngo.availability_status}]
                                                                            </option>
                                                                        ))
                                                                    }
                                                                </optgroup>
                                                            )}
                                                            { }
                                                            {donation.ngos.filter(ngo => !ngo.location_match).length > 0 && (
                                                                <optgroup label="🌐 Other NGOs">
                                                                    {donation.ngos
                                                                        .filter(ngo => !ngo.location_match)
                                                                        .map(ngo => (
                                                                            <option key={ngo.id} value={ngo.id}>
                                                                                {ngo.availability_status === 'available' ? '🟢' : '🔴'} {ngo.organization_name} [{ngo.availability_status}]
                                                                            </option>
                                                                        ))
                                                                    }
                                                                </optgroup>
                                                            )}
                                                        </>
                                                    ) : (

                                                        ngos.map(ngo => (
                                                            <option key={ngo.id} value={ngo.id}>
                                                                🏢 {ngo.organization_name}
                                                            </option>
                                                        ))
                                                    )}
                                                </select>
                                            </div>
                                            <button
                                                className="assign-btn-enhanced"
                                                style={styles.assignBtn}
                                                onClick={() => handleAssign(donation.id)}
                                                disabled={!selectedNgo[donation.id]}
                                            >
                                                <Link2 size={16} strokeWidth={2.5} />
                                                <span>Assign Now</span>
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
        padding: "32px 40px 40px 40px",
        overflowY: "auto",
        position: "relative"
    },
    statsRow: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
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
    statBoxGlow: {
        position: "absolute",
        top: "-50%",
        right: "-50%",
        width: "100%",
        height: "100%",
        background: "radial-gradient(circle, rgba(0, 213, 99, 0.1) 0%, rgba(16, 185, 129, 0.05) 50%, transparent 70%)",
        pointerEvents: "none"
    },
    statBoxIcon: {
        width: "64px",
        height: "64px",
        borderRadius: "18px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)",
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
    controls: {
        marginBottom: "32px",
    },
    searchContainer: {
        position: "relative",
        maxWidth: "500px",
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
        borderRadius: "16px",
        border: "2px solid #e5e7eb",
        background: "#fff",
        fontSize: "15px",
        color: "#111827",
        outline: "none",
        boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
        fontFamily: "'Outfit', sans-serif",
        fontWeight: "500",
        transition: "all 0.3s ease"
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
        background: "linear-gradient(135deg, #00D563 0%, #059669 100%)",
        WebkitBackgroundClip: "text",
        WebkitTextFillColor: "transparent",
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
    grid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(360px, 1fr))",
        gap: "24px",
    },
    card: {
        background: "#fff",
        borderRadius: "20px",
        padding: "24px",
        border: "1px solid rgba(0, 213, 99, 0.15)",
        boxShadow: "0 4px 20px rgba(0,0,0,0.06)",
        display: "flex",
        flexDirection: "column",
        gap: "20px",
        position: "relative",
        overflow: "hidden",
        transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)"
    },
    cardGlow: {
        position: "absolute",
        top: "-50%",
        right: "-50%",
        width: "100%",
        height: "100%",
        background: "radial-gradient(circle, rgba(0, 213, 99, 0.12) 0%, rgba(0, 213, 99, 0.05) 50%, transparent 70%)",
        pointerEvents: "none"
    },
    cardHeader: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
    },
    foodInfo: {
        display: "flex",
        gap: "12px",
        alignItems: "center",
    },
    foodIcon: {
        width: "52px",
        height: "52px",
        background: "linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)",
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "24px",
        boxShadow: "0 4px 12px rgba(0, 213, 99, 0.15)",
        overflow: "hidden",
        border: "2px solid #fff"
    },
    foodName: {
        fontSize: "18px",
        fontWeight: "800",
        margin: 0,
        color: "#111827",
        letterSpacing: "-0.3px"
    },
    qtyTag: {
        fontSize: "12px",
        color: "#059669",
        fontWeight: "800",
        background: "linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)",
        padding: "4px 10px",
        borderRadius: "8px",
        display: "inline-block",
        marginTop: "4px"
    },
    verifiedBadge: {
        background: "linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)",
        color: "#059669",
        padding: "8px 14px",
        borderRadius: "12px",
        fontSize: "12px",
        fontWeight: "800",
        display: "flex",
        alignItems: "center",
        gap: "6px",
        border: "1px solid rgba(0, 213, 99, 0.2)",
        letterSpacing: "0.3px"
    },
    cardBody: {
        display: "flex",
        flexDirection: "column",
        gap: "12px",
    },
    infoRow: {
        display: "flex",
        alignItems: "center",
        gap: "10px",
        fontSize: "14px",
        color: "#6b7280",
        fontWeight: "500"
    },
    requestsContainer: {
        marginTop: "8px",
        padding: "12px",
        background: "#fffbeb",
        borderRadius: "12px",
        border: "1px solid #fcd34d"
    },
    requestLabel: {
        fontSize: "12px",
        color: "#92400e",
        fontWeight: "700",
        marginBottom: "8px",
        display: "flex",
        alignItems: "center"
    },
    requestBadges: {
        display: "flex",
        flexWrap: "wrap",
        gap: "6px"
    },
    requestBadge: {
        fontSize: "11px",
        background: "#fef3c7",
        color: "#b45309",
        padding: "4px 8px",
        borderRadius: "6px",
        fontWeight: "600",
        border: "1px solid #fcd34d",
        cursor: "pointer",
        transition: "all 0.2s ease"
    },
    cardFooter: {
        marginTop: "10px",
        paddingTop: "20px",
        borderTop: "1px solid #f3f4f6",
        display: "flex",
        flexDirection: "column",
        gap: "16px",
    },
    ngoSelector: {
        display: "flex",
        alignItems: "center",
        gap: "12px",
        background: "linear-gradient(135deg, #ffffff 0%, #ecfdf5 100%)",
        padding: "14px 18px",
        borderRadius: "16px",
        border: "1px solid rgba(0, 213, 99, 0.2)",
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        boxShadow: "0 4px 12px rgba(0, 213, 99, 0.05)",
        cursor: "pointer",
        position: "relative"
    },
    select: {
        flex: 1,
        background: "transparent",
        border: "none",
        fontSize: "14px",
        color: "#065f46",
        fontWeight: "800",
        outline: "none",
        cursor: "pointer",
        fontFamily: "'Outfit', sans-serif",
        appearance: "none",
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2300D563' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`,
        backgroundRepeat: "no-repeat",
        backgroundPosition: "right center",
        paddingRight: "28px"
    },
    assignBtn: {
        width: "100%",
        padding: "14px",
        background: "linear-gradient(135deg, #00D563 0%, #00b050 100%)",
        color: "#fff",
        border: "none",
        borderRadius: "14px",
        fontWeight: "800",
        fontSize: "14px",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "10px",
        boxShadow: "0 6px 16px rgba(0,213,99,0.3)",
        transition: "all 0.3s ease",
        fontFamily: "'Outfit', sans-serif"
    },
    notification: {
        position: "fixed",
        top: "24px",
        right: "24px",
        padding: "18px 28px",
        borderRadius: "16px",
        color: "#fff",
        fontWeight: "600",
        zIndex: 2000,
        boxShadow: "0 12px 40px rgba(0,0,0,0.3), 0 0 0 1px rgba(255,255,255,0.1)",
        backdropFilter: "blur(12px)",
        animation: "slideInRight 0.4s cubic-bezier(0.4, 0, 0.2, 1)"
    },
    notificationContent: {
        display: "flex",
        alignItems: "center",
        gap: "14px",
    },
    notificationText: {
        color: '#fff',
        fontSize: '15px',
        fontWeight: '700',
        fontFamily: "'Outfit', sans-serif"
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
    errorState: {
        textAlign: "center",
        padding: "80px 40px",
        maxWidth: "500px",
        margin: "0 auto",
        background: "#ffffff",
        borderRadius: "24px",
        boxShadow: "0 8px 28px rgba(0,0,0,0.08)",
        border: "1px solid rgba(239, 68, 68, 0.15)"
    },
    errorIcon: {
        width: "112px",
        height: "112px",
        background: "linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)",
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        margin: "0 auto 28px",
        boxShadow: "0 12px 32px rgba(239, 68, 68, 0.15)"
    },
    errorTitle: {
        fontSize: "24px",
        fontWeight: "800",
        color: "#111827",
        margin: "0 0 12px 0",
        letterSpacing: "-0.5px"
    },
    errorText: {
        fontSize: "15px",
        color: "#6b7280",
        margin: 0,
        lineHeight: "1.7",
        fontWeight: "500"
    },
    emptyState: {
        textAlign: "center",
        padding: "80px 40px",
        background: "#fff",
        borderRadius: "24px",
        border: "1px solid rgba(0, 213, 99, 0.1)",
        boxShadow: "0 8px 28px rgba(0,0,0,0.08)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "16px",
    },
    emptyIcon: {
        width: "112px",
        height: "112px",
        background: "linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)",
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        margin: "0 auto 8px",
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
    }
};

export default AssignNgoPage;