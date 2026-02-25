import React, { useState, useEffect } from "react";
import { TrendingUp, Users, Gift, Calendar, ArrowUpRight, ArrowDownRight, Activity, Download, Menu, Bell, Package, CheckCircle, Clock, BarChart3, PieChart, LineChart } from "lucide-react";
import Sidebar from "./Sidebar";
import AdminHeader from "./AdminHeader";
import { useNavigate } from "react-router-dom";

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

  .stat-card-enhanced {
    animation: fadeInUp 0.6s cubic-bezier(0.4, 0, 0.2, 1) both;
    transition: all 0.4s cubic-bezier(0.165, 0.84, 0.44, 1);
    position: relative;
    overflow: hidden;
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
    transform: translateY(-4px) scale(1.01);
    box-shadow: 0 12px 32px rgba(0, 213, 99, 0.2), 0 0 20px rgba(0, 213, 99, 0.1) !important;
    background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%) !important;
    border-color: rgba(0, 213, 99, 0.3) !important;
  }

  .chart-card-enhanced {
    animation: fadeInUp 0.7s cubic-bezier(0.4, 0, 0.2, 1) both;
    transition: all 0.4s cubic-bezier(0.165, 0.84, 0.44, 1);
    position: relative;
    overflow: hidden;
  }

  .chart-card-enhanced::before {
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

  .chart-card-enhanced:hover::before {
    animation: shine 0.8s ease-in-out;
  }

  .chart-card-enhanced:hover {
    transform: translateY(-4px);
    box-shadow: 0 12px 32px rgba(0, 213, 99, 0.2) !important;
    background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%) !important;
    border-color: rgba(0, 213, 99, 0.3) !important;
  }

  .floating-shape {
    animation: float 6s ease-in-out infinite;
  }

  .loading-pulse {
    animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
  }

  .export-btn-enhanced:hover {
    transform: translateY(-2px) scale(1.05);
    box-shadow: 0 12px 24px rgba(0, 213, 99, 0.4) !important;
  }

  .status-item-enhanced:hover {
    background: #f0fdf4 !important;
    transform: translateX(4px);
  }

  .legend-item:hover {
    background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%) !important;
    transform: translateX(4px);
  }

  @media print {
    /* Critical for printing/PDF background colors */
    * {
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
    }

    /* Hide non-essential UI elements */
    aside,
    button,
    .no-print,
    .floating-shape,
    .export-btn-enhanced {
        display: none !important;
    }

    /* Reset layout constraints for PDF */
    body, html, #root {
        height: auto !important;
        overflow: visible !important;
        background: white !important;
        margin: 0 !important;
        padding: 0 !important;
        width: 100% !important;
    }

    .container {
        display: block !important;
        height: auto !important;
        background: white !important;
        position: static !important;
        overflow: visible !important;
    }

    .main {
        margin: 0 !important;
        padding: 0 !important;
        overflow: visible !important;
        height: auto !important;
        display: block !important;
    }

    .content {
        padding: 20px !important;
        overflow: visible !important;
        height: auto !important;
    }

    /* Ensure cards don't break awkwardly */
    .reportCard, .chartCard, .stat-card-enhanced, .chart-card-enhanced {
        break-inside: avoid;
        page-break-inside: avoid;
        border: 1px solid #e5e7eb !important;
        box-shadow: none !important;
        margin-bottom: 20px !important;
        transform: none !important;
        animation: none !important;
    }

    /* Improve chart visibility in print */
    .pieChart {
        max-width: 150px !important;
        max-height: 150px !important;
    }

    .pieChartContainer {
        display: flex !important;
        flex-direction: row !important;
        align-items: center !important;
        justify-content: center !important;
        gap: 20px !important;
    }

    .pieLegend {
        display: grid !important;
        grid-template-columns: 1fr 1fr !important;
    }
  }

  @page {
    margin: 1cm;
  }
`;

const SystemReportsPage = () => {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [activePage, setActivePage] = useState("reports");
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const style = document.createElement('style');
        style.textContent = premiumAdminStyles;
        document.head.appendChild(style);
        return () => document.head.removeChild(style);
    }, []);

    useEffect(() => {
        fetchReportData();
    }, []);

    const fetchReportData = async () => {
        try {
            const response = await fetch("http://127.0.0.1:8000/api/admin/system-report/", {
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
                const result = await response.json();
                setData(result);
            }
        } catch (error) {
            console.error("Error fetching report data:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDownloadReport = () => {

        const iframe = document.createElement('iframe');
        iframe.style.position = 'fixed';
        iframe.style.right = '0';
        iframe.style.bottom = '0';
        iframe.style.width = '0';
        iframe.style.height = '0';
        iframe.style.border = '0';
        document.body.appendChild(iframe);

        const reportDate = new Date().toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

        const reportHTML = `
    < !DOCTYPE html >
        <html>
            <head>
                <title>Rebite System Report - ${reportDate}</title>
                <style>
                    * {
                        margin: 0;
                    padding: 0;
                    box-sizing: border-box;
                    -webkit-print-color-adjust: exact !important;
                    print-color-adjust: exact !important;
        }

                    body {
                        font - family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                    background: white;
                    padding: 40px;
                    color: #1f2937;
        }

                    .report-header {
                        text - align: center;
                    margin-bottom: 40px;
                    padding-bottom: 30px;
                    border-bottom: 3px solid #00D563;
        }

                    .logo-section {
                        display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 0px;
                    margin-bottom: 20px;
        }

                    .logo {
                        height: 60px;
                    width: auto;
        }

                    .company-name {
                        font - size: 36px;
                    font-weight: 600;
                    color: #00D563;
                    letter-spacing: -0.5px;
                    margin-left: -8px;
                    font-family: 'Outfit', sans-serif;
        }

                    .report-title {
                        font - size: 28px;
                    font-weight: 700;
                    color: #374151;
                    margin: 15px 0 10px 0;
        }

                    .report-date {
                        font - size: 14px;
                    color: #6b7280;
                    font-weight: 600;
        }

                    .executive-summary {
                        background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
                    padding: 30px;
                    border-radius: 12px;
                    margin-bottom: 40px;
                    border-left: 4px solid #00D563;
        }

                    .summary-title {
                        font - size: 20px;
                    font-weight: 700;
                    color: #111827;
                    margin-bottom: 15px;
        }

                    .summary-text {
                        font - size: 14px;
                    line-height: 1.8;
                    color: #4b5563;
        }

                    .metrics-grid {
                        display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 20px;
                    margin-bottom: 40px;
        }

                    .metric-card {
                        background: white;
                    border: 2px solid #e5e7eb;
                    border-radius: 12px;
                    padding: 25px;
                    text-align: center;
        }

                    .metric-value {
                        font - size: 36px;
                    font-weight: 900;
                    color: #00D563;
                    margin-bottom: 8px;
        }

                    .metric-label {
                        font - size: 13px;
                    color: #6b7280;
                    font-weight: 600;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
        }

                    .section {
                        margin - bottom: 40px;
                    page-break-inside: avoid;
        }

                    .section-header {
                        font - size: 20px;
                    font-weight: 700;
                    color: #111827;
                    margin-bottom: 20px;
                    padding-bottom: 10px;
                    border-bottom: 2px solid #e5e7eb;
        }

                    .data-table {
                        width: 100%;
                    border-collapse: collapse;
                    margin-bottom: 20px;
        }

                    .data-table th {
                        background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
                    color: #111827;
                    font-weight: 700;
                    padding: 15px;
                    text-align: left;
                    border: 1px solid #e5e7eb;
                    font-size: 13px;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
        }

                    .data-table td {
                        padding: 12px 15px;
                    border: 1px solid #e5e7eb;
                    font-size: 14px;
                    color: #4b5563;
        }

                    .data-table tr:nth-child(even) {
                        background: #f9fafb;
        }

                    .status-badge {
                        display: inline-block;
                    padding: 6px 12px;
                    border-radius: 6px;
                    font-size: 12px;
                    font-weight: 700;
        }

                    .status-success {
                        background: #dcfce7;
                    color: #059669;
        }

                    .status-pending {
                        background: #fef3c7;
                    color: #d97706;
        }

                    .status-rejected {
                        background: #fee2e2;
                    color: #dc2626;
        }

                    .chart-section {
                        background: #f9fafb;
                    padding: 25px;
                    border-radius: 12px;
                    margin-bottom: 30px;
        }

                    .footer {
                        margin - top: 60px;
                    padding-top: 20px;
                    border-top: 2px solid #e5e7eb;
                    text-align: center;
                    font-size: 12px;
                    color: #9ca3af;
        }

                    .insights-box {
                        background: #fffbeb;
                    border-left: 4px solid #f59e0b;
                    padding: 20px;
                    margin: 20px 0;
                    border-radius: 8px;
        }

                    .insights-title {
                        font - weight: 700;
                    color: #92400e;
                    margin-bottom: 10px;
                    font-size: 14px;
        }

                    .insights-text {
                        font - size: 13px;
                    color: #78350f;
                    line-height: 1.6;
        }

                    @page {
                        margin: 1cm;
                    size: A4;
        }

                    @media print {
                        body {
                        padding: 20px;
            }

                    .metric-card {
                break-inside: avoid;
            }

                    .section {
                break-inside: avoid;
            }
        }
                </style>
            </head>
            <body>
                <div class="report-header">
                    <div class="logo-section">
                        <img src="/rebite_logo.png" class="logo" alt="Rebite Logo" />
                        <div class="company-name">Rebite</div>
                    </div>
                    <div class="report-title">System Performance Report</div>
                    <div class="report-date">Generated on ${reportDate}</div>
                </div>

                <div class="metrics-grid">
                    <div class="metric-card">
                        <div class="metric-value">${data?.user_stats?.total || 0}</div>
                        <div class="metric-label">Total Users</div>
                    </div>
                    <div class="metric-card">
                        <div class="metric-value">${data?.donation_stats?.total || 0}</div>
                        <div class="metric-label">Total Donations</div>
                    </div>
                    <div class="metric-card">
                        <div class="metric-value">${data?.summary?.success_rate || 0}%</div>
                        <div class="metric-label">Success Rate</div>
                    </div>
                </div>

                <div class="section">
                    <div class="section-header">User Demographics</div>
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>User Type</th>
                                <th>Count</th>
                                <th>Percentage</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>Food Donors</td>
                                <td>${data?.user_stats?.donors || 0}</td>
                                <td>${((data?.user_stats?.donors / data?.user_stats?.total) * 100).toFixed(1)}%</td>
                            </tr>
                            <tr>
                                <td>NGO Partners</td>
                                <td>${data?.user_stats?.ngos || 0}</td>
                                <td>${((data?.user_stats?.ngos / data?.user_stats?.total) * 100).toFixed(1)}%</td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <div class="section">
                    <div class="section-header">Donation Status Breakdown</div>
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Status</th>
                                <th>Count</th>
                                <th>Percentage</th>
                                <th>Classification</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${Object.entries(data?.donation_stats || {})
                .filter(([k]) => k !== 'total')
                .map(([key, value]) => {
                    const percentage = ((value / data.donation_stats.total) * 100).toFixed(1);
                    const statusClass = (key === 'distributed' || key === 'collected' || key === 'verified') ? 'status-success' :
                        (key === 'pending_admin' || key === 'pending') ? 'status-pending' : 'status-rejected';
                    const classification = (key === 'distributed' || key === 'collected' || key === 'verified') ? 'Completed' :
                        (key === 'pending_admin' || key === 'pending') ? 'In Progress' : 'Cancelled';

                    return `
                            <tr>
                                <td>${key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</td>
                                <td><strong>${value}</strong></td>
                                <td>${percentage}%</td>
                                <td><span class="status-badge ${statusClass}">${classification}</span></td>
                            </tr>
                        `;
                }).join('')}
                        </tbody>
                    </table>
                </div>

                <div class="section">
                    <div class="section-header">Weekly Activity Trends</div>
                    <div class="chart-section">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Donations</th>
                                    <th>Trend</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${data?.trends?.map((item, index) => {
                    const prevCount = index > 0 ? data.trends[index - 1].count : item.count;
                    const trend = item.count > prevCount ? '↑ Increase' :
                        item.count < prevCount ? '↓ Decrease' : '→ Stable';
                    return `
                            <tr>
                                <td>${item.date}</td>
                                <td><strong>${item.count}</strong></td>
                                <td>${trend}</td>
                            </tr>
                        `;
                }).join('') || '<tr><td colspan="3">No trend data available</td></tr>'}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div class="insights-box">
                    <div class="insights-title">Key Insights & Recommendations</div>
                    <div class="insights-text">
                        • Platform efficiency is strong with a ${data?.summary?.success_rate || 0}% success rate<br>
                            • Total of ${data?.donation_stats?.distributed || 0} successful deliveries completed<br>
                                • ${data?.donation_stats?.pending || data?.donation_stats?.pending_admin || 0} donations currently pending action<br>
                                    • User base shows balanced participation between donors (${data?.user_stats?.donors || 0}) and NGO partners (${data?.user_stats?.ngos || 0})
                                </div>
                            </div>

                            <div class="footer">
                                <p><strong>Rebite - Fighting Food Waste, Feeding Communities</strong></p>
                                <p>This report is confidential and intended for internal use only.</p>
                                <p>© ${new Date().getFullYear()} Rebite. All rights reserved.</p>
                            </div>
                        </body>
                    </html>
                    `;

        const printDoc = iframe.contentWindow.document;
        printDoc.write(reportHTML);
        printDoc.close();

        iframe.onload = function () {
            setTimeout(() => {
                iframe.contentWindow.focus();
                iframe.contentWindow.print();

                setTimeout(() => {
                    document.body.removeChild(iframe);
                }, 1000);
            }, 500);
        };
    };

    const handleNavigation = (page) => {
        setActivePage(page);
        setSidebarOpen(false);
        if (page === 'overview') navigate('/admin-dashboard');
        else if (page === 'manage-users') navigate('/manage-users');
        else if (page === 'approve-users') navigate('/approve-users');
        else if (page === 'food-approvals') navigate('/food-approvals');
        else if (page === 'assign-ngos') navigate('/assign-ngos');
        else if (page === 'donations') navigate('/admin-donations');
        else if (page === 'reports') navigate('/system-reports');
        else navigate('/admin-dashboard');
    };

    if (loading) {
        return (
            <div style={styles.loadingContainer}>
                <div style={styles.loadingSpinner} className="loading-pulse"></div>
                <p style={styles.loadingText}>Generating System Report...</p>
            </div>
        );
    }

    return (
        <div style={styles.container}>
            <Sidebar
                activePage={activePage}
                onNavigate={handleNavigation}
                sidebarOpen={sidebarOpen}
                setSidebarOpen={setSidebarOpen}
            />

            <div style={styles.main}>
                <AdminHeader
                    title="System Reports"
                    subtitle="In-depth analytics and platform performance metrics"
                    onMenuClick={() => setSidebarOpen(true)}
                    extraHeaderContent={
                        <button
                            style={styles.exportBtn}
                            className="export-btn-enhanced no-print"
                            onClick={handleDownloadReport}
                        >
                            <Download size={18} />
                            <span>Download Report</span>
                        </button>
                    }
                />

                { }
                <div style={{
                    position: 'absolute',
                    top: '10%',
                    right: '5%',
                    width: '300px',
                    height: '300px',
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
                        width: '250px',
                        height: '250px',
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
                        width: '200px',
                        height: '200px',
                        background: 'radial-gradient(circle, rgba(16, 185, 129, 0.08) 0%, transparent 70%)',
                        borderRadius: '50%',
                        pointerEvents: 'none',
                        zIndex: 0,
                        transform: 'translate(-50%, -50%)',
                        animationDelay: '4s'
                    }}
                />

                <div style={styles.content} className="scrollbar-hide">
                    <div style={{ position: 'relative', zIndex: 1 }}>
                        { }
                        <div style={styles.statsGrid}>
                            <div
                                className="stat-card-enhanced"
                                style={{
                                    ...styles.reportCard,
                                    animationDelay: '0s'
                                }}
                            >
                                <div style={{ ...styles.cardHeader, position: 'relative', zIndex: 2 }}>
                                    <div style={{ ...styles.iconBox, background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)', color: '#00D563' }}>
                                        <Users size={28} strokeWidth={2.5} />
                                    </div>
                                    <span style={styles.trendUp}>+12% <ArrowUpRight size={14} /></span>
                                </div>
                                <div style={{ ...styles.cardInfo, position: 'relative', zIndex: 2 }}>
                                    <h3 style={styles.cardValue}>{data?.user_stats?.total || 0}</h3>
                                    <p style={styles.cardLabel}>Active Community Members</p>
                                    <div style={styles.userBreakdown}>
                                        <span>Donors: {data?.user_stats?.donors}</span>
                                        <span style={styles.dot}>•</span>
                                        <span>NGOs: {data?.user_stats?.ngos}</span>
                                    </div>
                                </div>
                            </div>

                            <div
                                className="stat-card-enhanced"
                                style={{
                                    ...styles.reportCard,
                                    animationDelay: '0.1s'
                                }}
                            >
                                <div style={{ ...styles.cardHeader, position: 'relative', zIndex: 2 }}>
                                    <div style={{ ...styles.iconBox, background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)', color: '#3b82f6' }}>
                                        <Gift size={28} strokeWidth={2.5} />
                                    </div>
                                    <span style={styles.trendUp}>+8% <ArrowUpRight size={14} /></span>
                                </div>
                                <div style={styles.cardInfo}>
                                    <h3 style={styles.cardValue}>{data?.donation_stats?.total || 0}</h3>
                                    <p style={styles.cardLabel}>All-time Donations</p>
                                    <div style={styles.progressBar}>
                                        <div style={{
                                            ...styles.progressFill,
                                            width: `${data?.summary?.success_rate}%`,
                                            background: 'linear-gradient(90deg, #3b82f6 0%, #2563eb 100%)'
                                        }}></div>
                                    </div>
                                </div>
                            </div>

                            <div
                                className="stat-card-enhanced"
                                style={{
                                    ...styles.reportCard,
                                    animationDelay: '0.2s'
                                }}
                            >
                                <div style={{ ...styles.cardHeader, position: 'relative', zIndex: 2 }}>
                                    <div style={{ ...styles.iconBox, background: 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)', color: '#ef4444' }}>
                                        <TrendingUp size={28} strokeWidth={2.5} />
                                    </div>
                                    <span style={styles.trendDown}>-3% <ArrowDownRight size={14} /></span>
                                </div>
                                <div style={styles.cardInfo}>
                                    <h3 style={styles.cardValue}>{data?.summary?.success_rate || 0}%</h3>
                                    <p style={styles.cardLabel}>Completion Success Rate</p>
                                    <p style={styles.subtext}>Target: 85%</p>
                                </div>
                            </div>
                        </div>

                        { }
                        <div style={styles.twoColumnGrid}>
                            <div
                                className="chart-card-enhanced"
                                style={{
                                    ...styles.chartCard,
                                    animationDelay: '0.3s'
                                }}
                            >
                                <div style={{ ...styles.cardHeader, position: 'relative', zIndex: 2 }}>
                                    <div style={styles.headerLeft}>
                                        <div style={styles.chartIconBox}>
                                            <PieChart size={20} strokeWidth={2.5} />
                                        </div>
                                        <h2 style={styles.sectionTitle}>Donation Overview</h2>
                                    </div>
                                    <div style={styles.chartBadge}>
                                        <Activity size={14} />
                                        <span>Live Data</span>
                                    </div>
                                </div>
                                <div style={styles.pieChartContainer}>
                                    {data?.donation_stats?.total > 0 ? (
                                        <>
                                            <svg style={styles.pieChart} viewBox="0 0 200 200">
                                                {(() => {
                                                    const statusDataEntries = Object.entries(data?.donation_stats || {})
                                                        .filter(([k, v]) => k !== 'total' && v > 0);

                                                    const validTotal = statusDataEntries.reduce((sum, [, value]) => sum + value, 0);

                                                    const statusData = statusDataEntries
                                                        .map(([key, value]) => ({
                                                            key,
                                                            value,
                                                            percentage: (value / validTotal) * 100,
                                                            color: (key === 'distributed' || key === 'collected' || key === 'verified') ? '#00D563' :
                                                                (key === 'pending_admin' || key === 'pending') ? '#f59e0b' :
                                                                    (key === 'rejected' || key === 'cancelled') ? '#ef4444' : '#3b82f6'
                                                        }));

                                                    let currentAngle = 0;
                                                    return statusData.map((item, index) => {
                                                        const angle = (item.percentage / 100) * 360;
                                                        const startAngle = currentAngle;
                                                        const endAngle = currentAngle + angle;
                                                        currentAngle = endAngle;

                                                        const startRad = (startAngle - 90) * Math.PI / 180;
                                                        const endRad = (endAngle - 90) * Math.PI / 180;

                                                        if (statusData.length === 1) {
                                                            return (
                                                                <circle key={index} cx="100" cy="100" r="80" fill={item.color} />
                                                            );
                                                        }

                                                        const x1 = 100 + 80 * Math.cos(startRad);
                                                        const y1 = 100 + 80 * Math.sin(startRad);
                                                        const x2 = 100 + 80 * Math.cos(endRad);
                                                        const y2 = 100 + 80 * Math.sin(endRad);

                                                        const largeArcFlag = angle > 180 ? 1 : 0;

                                                        const path = `M 100 100 L ${x1} ${y1} A 80 80 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;

                                                        return (
                                                            <g key={index} className="pie-slice">
                                                                <path
                                                                    d={path}
                                                                    fill={item.color}
                                                                    opacity="0.9"
                                                                    style={{
                                                                        cursor: 'pointer',
                                                                        transition: 'all 0.3s ease'
                                                                    }}
                                                                    onMouseEnter={(e) => {
                                                                        e.target.style.opacity = '1';
                                                                        e.target.style.filter = 'brightness(1.1)';
                                                                    }}
                                                                    onMouseLeave={(e) => {
                                                                        e.target.style.opacity = '0.9';
                                                                        e.target.style.filter = 'brightness(1)';
                                                                    }}
                                                                />
                                                            </g>
                                                        );
                                                    });
                                                })()}
                                                <circle cx="100" cy="100" r="45" fill="white" />
                                                <text x="100" y="95" textAnchor="middle" style={styles.pieChartCenterText}>
                                                    {data.donation_stats.total}
                                                </text>
                                                <text x="100" y="110" textAnchor="middle" style={styles.pieChartCenterSubtext}>
                                                    Total
                                                </text>
                                            </svg>
                                            <div style={styles.pieLegend}>
                                                {Object.entries(data?.donation_stats || {})
                                                    .filter(([k]) => k !== 'total')
                                                    .map(([key, value]) => (
                                                        <div key={key} style={styles.legendItem} className="legend-item">
                                                            <div style={{
                                                                ...styles.legendDot,
                                                                background: (key === 'distributed' || key === 'collected') ? '#00D563' :
                                                                    (key === 'pending_admin' || key === 'pending') ? '#f59e0b' :
                                                                        (key === 'rejected' || key === 'cancelled') ? '#ef4444' : '#3b82f6'
                                                            }}></div>
                                                            <span style={styles.legendLabel}>
                                                                {key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                                            </span>
                                                            <span style={styles.legendValue}>{value}</span>
                                                        </div>
                                                    ))}
                                            </div>
                                        </>
                                    ) : (
                                        <div style={styles.emptyTrends}>
                                            <div style={styles.emptyChartIcon}>
                                                <Activity size={32} strokeWidth={2.5} />
                                            </div>
                                            <p style={styles.emptyChartText}>No donation data available</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div
                                className="chart-card-enhanced"
                                style={{
                                    ...styles.chartCard,
                                    animationDelay: '0.4s'
                                }}
                            >
                                <div style={{ ...styles.sectionHeader, position: 'relative', zIndex: 2 }}>
                                    <div style={styles.headerLeft}>
                                        <div style={styles.chartIconBox}>
                                            <BarChart3 size={20} strokeWidth={2.5} />
                                        </div>
                                        <h2 style={styles.sectionTitle}>Weekly Activity</h2>
                                    </div>
                                    <div style={styles.chartBadge}>
                                        <Calendar size={14} />
                                        <span>Last 7 Days</span>
                                    </div>
                                </div>
                                <div style={styles.chartArea}>
                                    {(!data?.trends || data.trends.every(t => t.count === 0)) ? (
                                        <div style={styles.emptyTrends}>
                                            <div style={styles.emptyChartIcon}>
                                                <Activity size={32} strokeWidth={2.5} />
                                            </div>
                                            <p style={styles.emptyChartText}>No donation activity recorded for this period</p>
                                        </div>
                                    ) : (
                                        data.trends.map((item, index) => {
                                            const maxCount = Math.max(...data.trends.map(t => t.count), 1);
                                            const height = (item.count / maxCount) * 100;
                                            return (
                                                <div key={index} style={styles.barContainer} className="bar-item">
                                                    <div
                                                        style={{
                                                            ...styles.bar,
                                                            height: `${height}%`,
                                                            minHeight: item.count > 0 ? '8px' : '0px'
                                                        }}
                                                        onMouseEnter={(e) => {
                                                            e.currentTarget.style.transform = 'scaleX(1.15) scaleY(1.05)';
                                                            e.currentTarget.style.boxShadow = '0 8px 24px rgba(0, 213, 99, 0.4)';
                                                            const tooltip = e.currentTarget.querySelector('.bar-tooltip');
                                                            if (tooltip) tooltip.style.opacity = '1';
                                                        }}
                                                        onMouseLeave={(e) => {
                                                            e.currentTarget.style.transform = 'scaleX(1) scaleY(1)';
                                                            e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 213, 99, 0.2)';
                                                            const tooltip = e.currentTarget.querySelector('.bar-tooltip');
                                                            if (tooltip) tooltip.style.opacity = '0';
                                                        }}
                                                    >
                                                        <div className="bar-tooltip" style={styles.barTooltip}>{item.count} donations</div>
                                                    </div>
                                                    <span style={styles.barLabel}>{item.date}</span>
                                                </div>
                                            );
                                        })
                                    )}
                                </div>
                            </div>
                        </div>

                        { }
                        <div style={styles.additionalAnalytics}>
                            <div
                                className="chart-card-enhanced"
                                style={{
                                    ...styles.analyticsCard,
                                    animationDelay: '0.5s'
                                }}
                            >
                                <div style={{ ...styles.sectionHeader, position: 'relative', zIndex: 2 }}>
                                    <div style={styles.headerLeft}>
                                        <div style={styles.chartIconBox}>
                                            <Activity size={20} strokeWidth={2.5} />
                                        </div>
                                        <h2 style={styles.sectionTitle}>Donation Status Breakdown</h2>
                                    </div>
                                    <div style={styles.chartBadge}>
                                        <TrendingUp size={14} />
                                        <span>Real-time</span>
                                    </div>
                                </div>
                                <div style={styles.statusList}>
                                    {Object.entries(data?.donation_stats || {}).filter(([k]) => k !== 'total').map(([key, value]) => (
                                        <div
                                            key={key}
                                            style={styles.statusItem}
                                            className="status-item-enhanced"
                                            onMouseEnter={(e) => {
                                                e.currentTarget.style.background = 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)';
                                                e.currentTarget.style.transform = 'translateX(8px)';
                                                e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 213, 99, 0.15)';
                                            }}
                                            onMouseLeave={(e) => {
                                                e.currentTarget.style.background = 'transparent';
                                                e.currentTarget.style.transform = 'translateX(0)';
                                                e.currentTarget.style.boxShadow = 'none';
                                            }}
                                        >
                                            <div style={styles.statusInfo}>
                                                <div style={styles.statusLeft}>
                                                    <div style={{
                                                        ...styles.statusDot,
                                                        background: (key === 'distributed' || key === 'collected') ? '#00D563' :
                                                            (key === 'pending_admin' || key === 'pending') ? '#f59e0b' :
                                                                (key === 'rejected' || key === 'cancelled') ? '#ef4444' : '#3b82f6'
                                                    }}></div>
                                                    <span style={styles.statusName}>{key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</span>
                                                </div>
                                                <div style={styles.statusRight}>
                                                    <span style={styles.statusPercentage}>
                                                        {((value / data.donation_stats.total) * 100).toFixed(1)}%
                                                    </span>
                                                    <span style={styles.statusValue}>{value}</span>
                                                </div>
                                            </div>
                                            <div style={styles.progressBar}>
                                                <div style={{
                                                    ...styles.progressFill,
                                                    width: `${(value / data.donation_stats.total) * 100}%`,
                                                    background: (key === 'distributed' || key === 'collected') ? 'linear-gradient(90deg, #00D563 0%, #059669 100%)' :
                                                        (key === 'pending_admin' || key === 'pending') ? 'linear-gradient(90deg, #f59e0b 0%, #d97706 100%)' :
                                                            (key === 'rejected' || key === 'cancelled') ? 'linear-gradient(90deg, #ef4444 0%, #dc2626 100%)' : 'linear-gradient(90deg, #3b82f6 0%, #2563eb 100%)'
                                                }}></div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div
                                className="chart-card-enhanced"
                                style={{
                                    ...styles.analyticsCard,
                                    animationDelay: '0.6s'
                                }}
                            >
                                <div style={{ ...styles.sectionHeader, position: 'relative', zIndex: 2 }}>
                                    <div style={styles.headerLeft}>
                                        <div style={styles.chartIconBox}>
                                            <LineChart size={20} strokeWidth={2.5} />
                                        </div>
                                        <h2 style={styles.sectionTitle}>Platform Performance</h2>
                                    </div>
                                </div>
                                <div style={styles.performanceGrid}>
                                    <div
                                        style={styles.performanceItem}
                                        onMouseEnter={(e) => {
                                            e.currentTarget.style.background = 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)';
                                            e.currentTarget.style.transform = 'translateY(-4px)';
                                            e.currentTarget.style.boxShadow = '0 8px 20px rgba(0, 213, 99, 0.15)';
                                        }}
                                        onMouseLeave={(e) => {
                                            e.currentTarget.style.background = 'linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%)';
                                            e.currentTarget.style.transform = 'translateY(0)';
                                            e.currentTarget.style.boxShadow = 'none';
                                        }}
                                    >
                                        <div style={styles.performanceIcon}>
                                            <CheckCircle size={24} strokeWidth={2.5} color="#00D563" />
                                        </div>
                                        <div style={styles.performanceInfo}>
                                            <p style={styles.performanceLabel}>Successful Deliveries</p>
                                            <p style={styles.performanceValue}>{data?.donation_stats?.distributed || 0}</p>
                                        </div>
                                    </div>
                                    <div
                                        style={styles.performanceItem}
                                        onMouseEnter={(e) => {
                                            e.currentTarget.style.background = 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)';
                                            e.currentTarget.style.transform = 'translateY(-4px)';
                                            e.currentTarget.style.boxShadow = '0 8px 20px rgba(245, 158, 11, 0.15)';
                                        }}
                                        onMouseLeave={(e) => {
                                            e.currentTarget.style.background = 'linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%)';
                                            e.currentTarget.style.transform = 'translateY(0)';
                                            e.currentTarget.style.boxShadow = 'none';
                                        }}
                                    >
                                        <div style={styles.performanceIcon}>
                                            <Clock size={24} strokeWidth={2.5} color="#f59e0b" />
                                        </div>
                                        <div style={styles.performanceInfo}>
                                            <p style={styles.performanceLabel}>Pending Actions</p>
                                            <p style={styles.performanceValue}>{data?.donation_stats?.pending ?? data?.donation_stats?.pending_admin ?? 0}</p>
                                        </div>
                                    </div>
                                    <div
                                        style={styles.performanceItem}
                                        onMouseEnter={(e) => {
                                            e.currentTarget.style.background = 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)';
                                            e.currentTarget.style.transform = 'translateY(-4px)';
                                            e.currentTarget.style.boxShadow = '0 8px 20px rgba(59, 130, 246, 0.15)';
                                        }}
                                        onMouseLeave={(e) => {
                                            e.currentTarget.style.background = 'linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%)';
                                            e.currentTarget.style.transform = 'translateY(0)';
                                            e.currentTarget.style.boxShadow = 'none';
                                        }}
                                    >
                                        <div style={styles.performanceIcon}>
                                            <Package size={24} strokeWidth={2.5} color="#3b82f6" />
                                        </div>
                                        <div style={styles.performanceInfo}>
                                            <p style={styles.performanceLabel}>In Transit</p>
                                            <p style={styles.performanceValue}>{data?.donation_stats?.collected || 0}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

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
        overflow: "hidden"
    },
    exportBtn: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '12px 24px',
        background: '#00D563',
        border: 'none',
        borderRadius: '14px',
        color: '#fff',
        fontWeight: '700',
        fontSize: '14px',
        cursor: 'pointer',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        boxShadow: '0 4px 12px rgba(0, 213, 99, 0.3)'
    },
    content: {
        flex: 1,
        padding: "32px 40px 40px 40px",
        overflowY: "auto",
        position: "relative"
    },
    statsGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '24px',
        marginBottom: '32px'
    },
    reportCard: {
        background: '#fff',
        padding: '28px',
        borderRadius: '20px',
        border: '1px solid rgba(0, 213, 99, 0.15)',
        boxShadow: '0 8px 24px rgba(0, 213, 99, 0.1)',
        position: 'relative',
        overflow: 'hidden',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
    },
    statCardGlow: {
        position: "absolute",
        top: "-50%",
        right: "-50%",
        width: "100%",
        height: "100%",
        background: "radial-gradient(circle, rgba(0, 213, 99, 0.1) 0%, rgba(16, 185, 129, 0.05) 50%, transparent 70%)",
        pointerEvents: "none"
    },
    chartCardGlow: {
        position: "absolute",
        top: "-30%",
        right: "-30%",
        width: "80%",
        height: "80%",
        background: "radial-gradient(circle, rgba(0, 213, 99, 0.08) 0%, rgba(16, 185, 129, 0.03) 50%, transparent 70%)",
        pointerEvents: "none"
    },
    cardHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '24px'
    },
    iconBox: {
        width: '56px',
        height: '56px',
        borderRadius: '16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 8px 16px rgba(0, 0, 0, 0.08)'
    },
    trendUp: {
        color: '#00D563',
        fontWeight: '800',
        fontSize: '13px',
        display: 'flex',
        alignItems: 'center',
        gap: '4px',
        background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
        padding: '6px 12px',
        borderRadius: '20px',
        border: '1px solid rgba(0, 213, 99, 0.2)'
    },
    trendDown: {
        color: '#ef4444',
        fontWeight: '800',
        fontSize: '13px',
        display: 'flex',
        alignItems: 'center',
        gap: '4px',
        background: 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)',
        padding: '6px 12px',
        borderRadius: '20px',
        border: '1px solid rgba(239, 68, 68, 0.2)'
    },
    cardValue: {
        fontSize: '40px',
        fontWeight: '900',
        color: '#111827',
        margin: '0 0 8px 0',
        letterSpacing: '-1.5px',
        lineHeight: 1
    },
    cardLabel: {
        fontSize: '14px',
        color: '#6b7280',
        fontWeight: '700',
        margin: '0 0 16px 0',
        textTransform: 'uppercase',
        letterSpacing: '0.5px'
    },
    userBreakdown: {
        fontSize: '13px',
        color: '#9ca3af',
        display: 'flex',
        gap: '8px',
        alignItems: 'center',
        fontWeight: '600'
    },
    dot: {
        fontSize: '10px',
        color: '#d1d5db'
    },
    progressBar: {
        width: '100%',
        height: '10px',
        background: '#f3f4f6',
        borderRadius: '10px',
        overflow: 'hidden',
        boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.05)'
    },
    progressFill: {
        height: '100%',
        borderRadius: '10px',
        transition: 'width 0.8s cubic-bezier(0.4, 0, 0.2, 1)',
        boxShadow: '0 2px 8px rgba(0, 213, 99, 0.3)'
    },
    subtext: {
        fontSize: '12px',
        color: '#9ca3af',
        margin: '12px 0 0 0',
        fontWeight: '600'
    },
    twoColumnGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))',
        gap: '20px',
        marginBottom: '20px'
    },
    chartCard: {
        background: '#fff',
        padding: '24px',
        borderRadius: '20px',
        border: '1px solid rgba(0, 213, 99, 0.15)',
        minHeight: '340px',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 8px 28px rgba(0, 213, 99, 0.1)',
        position: 'relative',
        overflow: 'hidden',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
    },
    sectionHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '32px'
    },
    headerLeft: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
    },
    chartIconBox: {
        width: '40px',
        height: '40px',
        borderRadius: '12px',
        background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#00D563',
        boxShadow: '0 4px 12px rgba(0, 213, 99, 0.1)'
    },
    sectionTitle: {
        fontSize: '20px',
        fontWeight: '800',
        color: '#111827',
        margin: 0,
        letterSpacing: '-0.5px'
    },
    chartBadge: {
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        padding: '8px 14px',
        background: 'linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%)',
        borderRadius: '12px',
        fontSize: '12px',
        fontWeight: '700',
        color: '#6b7280',
        border: '1px solid #e5e7eb'
    },
    chartArea: {
        flex: 1,
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        padding: '0 10px',
        gap: '12px',
        minHeight: '200px'
    },
    barContainer: {
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '12px'
    },
    bar: {
        width: '100%',
        background: 'linear-gradient(180deg, #00D563 0%, #059669 100%)',
        borderRadius: '10px 10px 6px 6px',
        maxWidth: '45px',
        position: 'relative',
        cursor: 'pointer',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        boxShadow: '0 4px 12px rgba(0, 213, 99, 0.2)',
        ':hover': {
            opacity: 0.9,
            transform: 'scaleX(1.1)'
        }
    },
    barTooltip: {
        position: 'absolute',
        top: '-40px',
        left: '50%',
        transform: 'translateX(-50%)',
        background: '#111827',
        color: '#fff',
        padding: '6px 10px',
        borderRadius: '8px',
        fontSize: '12px',
        fontWeight: '800',
        opacity: 0,
        transition: 'opacity 0.2s',
        whiteSpace: 'nowrap',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)'
    },
    barLabel: {
        fontSize: '12px',
        color: '#6b7280',
        fontWeight: '700'
    },
    statusList: {
        display: 'flex',
        flexDirection: 'column',
        gap: '20px'
    },
    statusItem: {
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        padding: '12px',
        borderRadius: '12px',
        transition: 'all 0.3s ease'
    },
    statusInfo: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
    },
    statusLeft: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
    },
    statusDot: {
        width: '12px',
        height: '12px',
        borderRadius: '50%',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)'
    },
    statusName: {
        fontSize: '15px',
        fontWeight: '700',
        color: '#4b5563',
        letterSpacing: '-0.2px'
    },
    statusValue: {
        fontSize: '18px',
        fontWeight: '900',
        color: '#111827',
        letterSpacing: '-0.5px'
    },
    loadingContainer: {
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '20px',
        background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 50%, #bbf7d0 100%)'
    },
    loadingSpinner: {
        width: '56px',
        height: '56px',
        borderRadius: '50%',
        background: 'linear-gradient(135deg, #00D563 0%, #059669 100%)',
        boxShadow: '0 8px 24px rgba(0, 213, 99, 0.3)'
    },
    loadingText: {
        fontSize: '16px',
        fontWeight: '700',
        color: '#6b7280',
        letterSpacing: '-0.3px'
    },
    emptyTrends: {
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '16px'
    },
    emptyChartIcon: {
        width: '80px',
        height: '80px',
        borderRadius: '50%',
        background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#9ca3af',
        boxShadow: '0 8px 20px rgba(0, 213, 99, 0.1)'
    },
    emptyChartText: {
        color: '#9ca3af',
        fontSize: '14px',
        fontWeight: '600',
        textAlign: 'center',
        maxWidth: '280px'
    },
    additionalAnalytics: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))',
        gap: '24px'
    },
    analyticsCard: {
        background: '#fff',
        padding: '32px',
        borderRadius: '24px',
        border: '1px solid rgba(0, 213, 99, 0.15)',
        boxShadow: '0 8px 28px rgba(0, 213, 99, 0.1)',
        position: 'relative',
        overflow: 'hidden',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
    },
    performanceGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '24px'
    },
    performanceItem: {
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
        padding: '20px',
        background: 'linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%)',
        borderRadius: '16px',
        border: '1px solid #e5e7eb',
        transition: 'all 0.3s ease'
    },
    performanceIcon: {
        width: '56px',
        height: '56px',
        borderRadius: '14px',
        background: '#fff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)'
    },
    performanceInfo: {
        flex: 1
    },
    performanceLabel: {
        fontSize: '13px',
        color: '#6b7280',
        fontWeight: '700',
        margin: '0 0 6px 0',
        textTransform: 'uppercase',
        letterSpacing: '0.5px'
    },
    performanceValue: {
        fontSize: '28px',
        fontWeight: '900',
        color: '#111827',
        margin: 0,
        letterSpacing: '-1px'
    },
    pieChartContainer: {
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '20px',
        padding: '10px 0'
    },
    pieChart: {
        width: '180px',
        height: '180px',
        filter: 'drop-shadow(0 8px 16px rgba(0, 213, 99, 0.15))'
    },
    pieChartCenterText: {
        fontSize: '28px',
        fontWeight: '900',
        fill: '#111827',
        letterSpacing: '-1px'
    },
    pieChartCenterSubtext: {
        fontSize: '12px',
        fontWeight: '700',
        fill: '#6b7280',
        textTransform: 'uppercase',
        letterSpacing: '0.5px'
    },
    pieLegend: {
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px'
    },
    legendItem: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '12px 16px',
        borderRadius: '12px',
        transition: 'all 0.3s ease',
        cursor: 'pointer'
    },
    legendDot: {
        width: '14px',
        height: '14px',
        borderRadius: '50%',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
        flexShrink: 0
    },
    legendLabel: {
        flex: 1,
        fontSize: '14px',
        fontWeight: '700',
        color: '#4b5563',
        letterSpacing: '-0.2px'
    },
    legendValue: {
        fontSize: '16px',
        fontWeight: '900',
        color: '#111827',
        letterSpacing: '-0.5px'
    },
    statusRight: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
    },
    statusPercentage: {
        fontSize: '14px',
        fontWeight: '800',
        color: '#6b7280',
        letterSpacing: '-0.3px'
    }
};

export default SystemReportsPage;