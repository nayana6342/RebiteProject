import { useState, useEffect } from "react";
import { Save, Globe, Image as ImageIcon, TrendingUp, Heart, Info, AlertCircle, CheckCircle, Upload, Eye, X, BarChart2, Leaf, Users2, Handshake, Building, Utensils } from "lucide-react";
import Sidebar from "./Sidebar";
import AdminHeader from "./AdminHeader";

const premiumAdminStyles = `
  @keyframes fadeInUp {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
  }

  @keyframes fadeInLeft {
    from { opacity: 0; transform: translateX(-20px); }
    to { opacity: 1; transform: translateX(0); }
  }

  @keyframes float {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-10px); }
  }

  @keyframes shine {
    0% { left: -100%; }
    100% { left: 100%; }
  }

  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }

  @keyframes borderGlow {
    0%   { box-shadow: 0 0 0 2px rgba(0, 213, 99, 0.3), 0 8px 24px rgba(0, 213, 99, 0.1); }
    50%  { box-shadow: 0 0 0 2px rgba(5, 150, 105, 0.5), 0 8px 32px rgba(5, 150, 105, 0.2); }
    100% { box-shadow: 0 0 0 2px rgba(0, 213, 99, 0.3), 0 8px 24px rgba(0, 213, 99, 0.1); }
  }

  .section-card-enhanced {
    animation: fadeInUp 0.6s cubic-bezier(0.4, 0, 0.2, 1) both;
    transition: all 0.4s cubic-bezier(0.165, 0.84, 0.44, 1);
    position: relative;
    overflow: hidden;
    z-index: 1;
  }

  .section-card-enhanced::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(0, 213, 99, 0.12), transparent);
    z-index: 2;
    pointer-events: none;
  }

  .section-card-enhanced:hover::before {
    animation: shine 0.8s ease-in-out;
  }

  .section-card-enhanced:hover {
    transform: translateY(-2px);
    box-shadow: 0 20px 48px rgba(0, 213, 99, 0.15) !important;
    border-color: rgba(0, 213, 99, 0.3) !important;
  }

  .image-slot-enhanced {
    animation: fadeInLeft 0.5s cubic-bezier(0.4, 0, 0.2, 1) both;
    transition: transform 0.3s cubic-bezier(0.165, 0.84, 0.44, 1), box-shadow 0.3s ease, border-color 0.3s ease;
  }

  .image-slot-enhanced:hover {
    transform: translateY(-4px);
    box-shadow: 0 0 0 2px rgba(0, 213, 99, 0.45), 0 12px 28px rgba(0, 213, 99, 0.18);
    border-color: rgba(0, 213, 99, 0.4) !important;
    background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%) !important;
  }

  .floating-shape {
    animation: float 6s ease-in-out infinite;
  }

  .save-btn-enhanced {
    transition: all 0.3s cubic-bezier(0.165, 0.84, 0.44, 1);
  }

  .save-btn-enhanced:hover {
    transform: translateY(-2px) scale(1.02);
    box-shadow: 0 12px 32px rgba(0, 213, 99, 0.5) !important;
  }

  .input-enhanced:focus {
    border-color: #00D563 !important;
    box-shadow: 0 0 0 4px rgba(0, 213, 99, 0.1) !important;
    outline: none;
  }

  .image-slot-enhanced:hover .image-preview-overlay {
    opacity: 1 !important;
    background: rgba(0,0,0,0.45) !important;
  }

  .upload-label-enhanced:hover {
    background: rgba(0, 213, 99, 0.08) !important;
    border-color: rgba(0, 213, 99, 0.6) !important;
  }

  .metric-card-enhanced {
    animation: fadeInUp 0.5s cubic-bezier(0.4, 0, 0.2, 1) both;
    transition: all 0.3s cubic-bezier(0.165, 0.84, 0.44, 1);
    position: relative;
    overflow: hidden;
  }

  .metric-card-enhanced:hover {
    transform: translateY(-3px);
    box-shadow: 0 12px 28px rgba(0, 213, 99, 0.18) !important;
    border-color: rgba(0, 213, 99, 0.35) !important;
    background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%) !important;
  }
`;

const AdminContentManagement = () => {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState({ type: "", text: "" });
    const [previewImage, setPreviewImage] = useState(null);

    // Same fallback images used in Home.jsx — shown when DB has no saved URL
    const DEFAULT_HERO_IMAGES = [
        "https://imageio.forbes.com/specials-images/imageserve/67e5214aae25f521f4794804/A-couple-is-taking-a-bag-of-food-at-the-food-and-clothes-bank/0x0.jpg?width=960&dpr=1.5",
        "https://images.unsplash.com/photo-1461354464878-ad92f492a5a0?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
        "https://images.unsplash.com/photo-1599059813005-11265ba4b4ce?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
        "https://plus.unsplash.com/premium_photo-1683140538884-07fb31428ca6?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
    ];

    const [content, setContent] = useState({
        hero_title: "Fighting Food Waste, Feeding Communities",
        hero_subtitle: "Connect surplus food from restaurants and stores with communities in need.",
        hero_image_1: DEFAULT_HERO_IMAGES[0],
        hero_image_2: DEFAULT_HERO_IMAGES[1],
        hero_image_3: DEFAULT_HERO_IMAGES[2],
        hero_image_4: DEFAULT_HERO_IMAGES[3],
        meals_saved_total: "",
        waste_prevented_total: "",
        impact_food_donated: "",
        impact_meals_provided: "",
        impact_co2_saved: "",
        impact_partner_orgs: "",
        // Partner fields
        partner_1_name: "Fresh Market", partner_1_type: "Grocery Chain",
        partner_2_name: "City Bistro", partner_2_type: "Restaurant Group",
        partner_3_name: "Hope Foundation", partner_3_type: "Non-Profit",
        partner_4_name: "Community Kitchen", partner_4_type: "Food Bank",
    });

    const [files, setFiles] = useState({
        hero_file_1: null,
        hero_file_2: null,
        hero_file_3: null,
        hero_file_4: null,
    });

    const [localPreviews, setLocalPreviews] = useState({
        hero_image_1: null,
        hero_image_2: null,
        hero_image_3: null,
        hero_image_4: null,
    });

    useEffect(() => {
        const style = document.createElement('style');
        style.textContent = premiumAdminStyles;
        document.head.appendChild(style);
        fetchContent();
        return () => document.head.removeChild(style);
    }, []);

    const fetchContent = async () => {
        try {
            const response = await fetch("http://127.0.0.1:8000/api/home-content/");
            if (response.ok) {
                const data = await response.json();
                console.log("[ContentMgmt] API response:", data);
                // Normalize file fields: convert relative /media/... paths to abs URLs
                const fileFields = ['hero_file_1', 'hero_file_2', 'hero_file_3', 'hero_file_4'];
                fileFields.forEach(field => {
                    if (data[field] && typeof data[field] === 'string' && data[field].startsWith('/')) {
                        data[field] = `http://127.0.0.1:8000${data[field]}`;
                    }
                });
                // Merge into defaults — treat null/undefined/"" as "use default"
                setContent(prev => ({
                    ...prev,
                    ...Object.fromEntries(
                        Object.entries(data).map(([k, v]) => [
                            k,
                            (v !== null && v !== undefined && v !== '') ? v : (prev[k] ?? '')
                        ])
                    )
                }));
            }
        } catch (err) {
            console.error("Error fetching content:", err);
            setMessage({ type: "error", text: "Failed to load current content." });
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        setMessage({ type: "", text: "" });

        const formData = new FormData();
        Object.keys(content).forEach(key => {
            if (content[key] !== null && content[key] !== undefined) {
                formData.append(key, content[key]);
            }
        });

        Object.keys(files).forEach(key => {
            if (files[key]) {
                formData.append(key, files[key]);
            }
        });

        try {
            const response = await fetch("http://127.0.0.1:8000/api/admin/home-content/update/", {
                method: "PATCH",
                headers: {
                    "Authorization": `Token ${localStorage.getItem("authToken")}`
                },
                body: formData
            });

            if (response.status === 401) {
                localStorage.removeItem('authToken');
                navigate('/login');
                return;
            }

            if (response.ok) {
                setMessage({ type: "success", text: "Home page content updated successfully!" });
                fetchContent();
                setFiles({ hero_file_1: null, hero_file_2: null, hero_file_3: null, hero_file_4: null });
                setLocalPreviews({ hero_image_1: null, hero_image_2: null, hero_image_3: null, hero_image_4: null });
                setTimeout(() => setMessage({ type: "", text: "" }), 5000);
            } else {
                const errorData = await response.json();
                setMessage({ type: "error", text: Object.values(errorData).flat().join(", ") || "Failed to update content." });
            }
        } catch (err) {
            console.error("Error updating content:", err);
            setMessage({ type: "error", text: "Connection error. Please try again." });
        } finally {
            setSaving(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setContent(prev => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e, imageKey) => {
        const { name, files: selectedFiles } = e.target;
        if (selectedFiles && selectedFiles[0]) {
            const file = selectedFiles[0];
            setFiles(prev => ({ ...prev, [name]: file }));
            // Create a local preview URL
            const reader = new FileReader();
            reader.onload = (ev) => {
                setLocalPreviews(prev => ({ ...prev, [imageKey]: ev.target.result }));
            };
            reader.readAsDataURL(file);
        }
    };

    const imageSlots = [
        { key: "hero_image_1", fileKey: "hero_file_1", label: "Slideshow Image 1" },
        { key: "hero_image_2", fileKey: "hero_file_2", label: "Slideshow Image 2" },
        { key: "hero_image_3", fileKey: "hero_file_3", label: "Slideshow Image 3" },
        { key: "hero_image_4", fileKey: "hero_file_4", label: "Slideshow Image 4" },
    ];

    const impactMetrics = [
        { key: "impact_food_donated", label: "Food Donated (lbs)", icon: Leaf, color: "#00D563", placeholder: "e.g. 847,293" },
        { key: "impact_meals_provided", label: "Meals Provided", icon: Heart, color: "#f59e0b", placeholder: "e.g. 1,269,440" },
        { key: "impact_co2_saved", label: "CO₂ Saved (tons)", icon: Globe, color: "#3b82f6", placeholder: "e.g. 423" },
        { key: "impact_partner_orgs", label: "Partner Organizations", icon: Handshake, color: "#8b5cf6", placeholder: "e.g. 2,500+" },
    ];

    const partnerSlots = [
        { nameKey: "partner_1_name", typeKey: "partner_1_type", label: "Partner 1" },
        { nameKey: "partner_2_name", typeKey: "partner_2_type", label: "Partner 2" },
        { nameKey: "partner_3_name", typeKey: "partner_3_type", label: "Partner 3" },
        { nameKey: "partner_4_name", typeKey: "partner_4_type", label: "Partner 4" },
    ];

    if (loading) {
        return (
            <div style={styles.loadingContainer}>
                <div style={styles.spinner} />
                <p style={{ color: "#059669", fontWeight: 700, marginTop: 16, fontSize: 16 }}>Loading Content Management...</p>
            </div>
        );
    }

    return (
        <div style={styles.container}>
            {/* Image Preview Modal */}
            {previewImage && (
                <>
                    <div style={styles.modalOverlay} onClick={() => setPreviewImage(null)} />
                    <div style={styles.modalContainer}>
                        <button style={styles.modalClose} onClick={() => setPreviewImage(null)}>
                            <X size={20} />
                        </button>
                        <img src={previewImage} alt="Preview" style={styles.modalImage} />
                    </div>
                </>
            )}

            <Sidebar activePage="content-management" onNavigate={() => { }} sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

            <div style={styles.main}>
                <AdminHeader
                    title="Content Management"
                    subtitle="Customize your platform's home page content and hero images"
                    onMenuClick={() => setSidebarOpen(true)}
                />

                <div style={styles.contentArea} className="scrollbar-hide">
                    {/* Floating background shapes */}
                    <div style={{ position: 'absolute', top: '10%', right: '5%', width: '400px', height: '400px', background: 'radial-gradient(circle, rgba(0, 213, 99, 0.12) 0%, transparent 70%)', borderRadius: '50%', pointerEvents: 'none', zIndex: 0 }} className="floating-shape" />
                    <div className="floating-shape" style={{ position: 'absolute', bottom: '15%', left: '8%', width: '300px', height: '300px', background: 'radial-gradient(circle, rgba(5, 150, 105, 0.1) 0%, transparent 70%)', borderRadius: '50%', pointerEvents: 'none', zIndex: 0, animationDelay: '2s' }} />

                    <div style={{ position: 'relative', zIndex: 1 }}>
                        <form onSubmit={handleSave} encType="multipart/form-data">
                            {/* Status message */}
                            {message.text && (
                                <div style={{ ...styles.message, background: message.type === "success" ? "rgba(22, 163, 74, 0.08)" : "rgba(220, 38, 38, 0.08)", border: `1.5px solid ${message.type === "success" ? "#16a34a" : "#dc2626"}`, color: message.type === "success" ? "#15803d" : "#991b1b" }}>
                                    {message.type === "success" ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
                                    <span style={{ fontWeight: 600 }}>{message.text}</span>
                                </div>
                            )}

                            {/* ── Section 1: Hero Text ── */}
                            <div className="section-card-enhanced" style={{ ...styles.sectionCard, animationDelay: '0.1s' }}>
                                <div style={styles.sectionHeader}>
                                    <div style={styles.sectionIconBox}>
                                        <Globe size={22} color="#00D563" strokeWidth={2.5} />
                                    </div>
                                    <div>
                                        <h3 style={styles.sectionTitle}>Hero Text</h3>
                                        <p style={styles.sectionSubtitle}>The headline and subtext shown on your home page banner</p>
                                    </div>
                                </div>
                                <div style={styles.inputGroup}>
                                    <label style={styles.label}>Hero Title</label>
                                    <div style={styles.inputWrapper}>
                                        <Info size={16} style={styles.inputIcon} color="#9ca3af" />
                                        <textarea
                                            name="hero_title"
                                            value={content.hero_title || ""}
                                            onChange={handleChange}
                                            placeholder={"Enter main headline...\n(Second line appears in green on the home page)"}
                                            style={styles.textarea}
                                            className="input-enhanced"
                                        />
                                    </div>

                                </div>
                                <div style={styles.inputGroup}>
                                    <label style={styles.label}>Hero Subtitle</label>
                                    <div style={styles.inputWrapper}>
                                        <Info size={16} style={styles.inputIcon} color="#9ca3af" />
                                        <textarea
                                            name="hero_subtitle"
                                            value={content.hero_subtitle || ""}
                                            onChange={handleChange}
                                            placeholder="Enter subtitle / tagline..."
                                            style={{ ...styles.textarea, height: 72 }}
                                            className="input-enhanced"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* ── Section 2: Slideshow Images ── */}
                            <div className="section-card-enhanced" style={{ ...styles.sectionCard, animationDelay: '0.2s' }}>
                                <div style={styles.sectionHeader}>
                                    <div style={styles.sectionIconBox}>
                                        <ImageIcon size={22} color="#00D563" strokeWidth={2.5} />
                                    </div>
                                    <div>
                                        <h3 style={styles.sectionTitle}>Slideshow Images</h3>
                                        <p style={styles.sectionSubtitle}>Upload or link the 4 images that rotate in the hero slideshow</p>
                                    </div>
                                </div>

                                <div style={styles.imageGrid}>
                                    {imageSlots.map((slot, idx) => {
                                        const currentUrl = localPreviews[slot.key] || content[slot.key] || content[slot.fileKey] || null;
                                        return (
                                            <div key={slot.key} className="image-slot-enhanced" style={{ ...styles.imageSlot, animationDelay: `${0.1 * (idx + 1)}s` }}>
                                                {/* Preview: localPreview > direct URL > uploaded file */}
                                                <div style={styles.imagePreviewContainer}>
                                                    {currentUrl ? (
                                                        <div style={styles.imagePreviewWrapper}>
                                                            <img src={currentUrl} alt={slot.label} style={styles.imagePreview} />
                                                            <div className="image-preview-overlay" style={{ ...styles.imageOverlay, transition: 'all 0.3s ease' }}>
                                                                <button type="button" style={styles.previewBtn} onClick={() => setPreviewImage(currentUrl)}>
                                                                    <Eye size={16} />
                                                                    <span>Preview</span>
                                                                </button>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <div style={styles.imagePlaceholder}>
                                                            <ImageIcon size={32} color="#d1d5db" />
                                                            <span style={{ fontSize: 12, color: '#9ca3af', marginTop: 8, fontWeight: 600 }}>No image set</span>
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Label */}
                                                <div style={styles.imageSlotLabel}>
                                                    <span style={styles.imageSlotBadge}>{idx + 1}</span>
                                                    <span style={styles.imageSlotTitle}>{slot.label}</span>
                                                </div>

                                                {/* URL Input */}
                                                <div style={styles.inputGroup}>
                                                    <label style={styles.labelSmall}>Image URL</label>
                                                    <div style={styles.inputWrapper}>
                                                        <Globe size={14} style={{ ...styles.inputIcon, top: '50%', transform: 'translateY(-50%)' }} color="#9ca3af" />
                                                        <input
                                                            type="text"
                                                            name={slot.key}
                                                            value={content[slot.key] || ""}
                                                            onChange={handleChange}
                                                            placeholder="https://..."
                                                            style={styles.inputSmall}
                                                            className="input-enhanced"
                                                        />
                                                    </div>
                                                </div>

                                                {/* File Upload */}
                                                <div style={styles.uploadArea}>
                                                    <label className="upload-label-enhanced" style={styles.uploadLabel} htmlFor={`file-${slot.fileKey}`}>
                                                        <Upload size={14} color="#00D563" />
                                                        <span>{files[slot.fileKey] ? files[slot.fileKey].name : "Upload new image"}</span>
                                                    </label>
                                                    <input
                                                        id={`file-${slot.fileKey}`}
                                                        type="file"
                                                        name={slot.fileKey}
                                                        onChange={(e) => handleFileChange(e, slot.key)}
                                                        accept="image/*"
                                                        style={{ display: 'none' }}
                                                    />
                                                    {files[slot.fileKey] && (
                                                        <div style={styles.uploadPending}>
                                                            <CheckCircle size={12} color="#16a34a" />
                                                            <span>Ready to upload</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* ── Section 3: Key Statistics ── */}
                            <div className="section-card-enhanced" style={{ ...styles.sectionCard, animationDelay: '0.3s' }}>
                                <div style={styles.sectionHeader}>
                                    <div style={styles.sectionIconBox}>
                                        <BarChart2 size={22} color="#00D563" strokeWidth={2.5} />
                                    </div>
                                    <div>
                                        <h3 style={styles.sectionTitle}>Key Statistics</h3>
                                        <p style={styles.sectionSubtitle}>The headline numbers shown in the stats bar</p>
                                    </div>
                                </div>
                                <div style={styles.statsRow}>
                                    <div style={styles.inputGroup}>
                                        <label style={styles.label}>Meals Saved</label>
                                        <div style={styles.inputWrapper}>
                                            <TrendingUp size={16} style={styles.inputIcon} color="#9ca3af" />
                                            <input type="text" name="meals_saved_total" value={content.meals_saved_total || ""} onChange={handleChange} placeholder="e.g. 125k+" style={styles.input} className="input-enhanced" />
                                        </div>
                                    </div>
                                    <div style={styles.inputGroup}>
                                        <label style={styles.label}>Waste Prevented (kg)</label>
                                        <div style={styles.inputWrapper}>
                                            <Leaf size={16} style={styles.inputIcon} color="#9ca3af" />
                                            <input type="text" name="waste_prevented_total" value={content.waste_prevented_total || ""} onChange={handleChange} placeholder="e.g. 423" style={styles.input} className="input-enhanced" />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* ── Section 4: Impact Metrics ── */}
                            <div className="section-card-enhanced" style={{ ...styles.sectionCard, animationDelay: '0.4s' }}>
                                <div style={styles.sectionHeader}>
                                    <div style={styles.sectionIconBox}>
                                        <Heart size={22} color="#00D563" strokeWidth={2.5} />
                                    </div>
                                    <div>
                                        <h3 style={styles.sectionTitle}>Impact Metrics</h3>
                                        <p style={styles.sectionSubtitle}>Figures shown in the platform's "Our Impact" section</p>
                                    </div>
                                </div>
                                <div style={styles.impactGrid}>
                                    {impactMetrics.map((metric, idx) => {
                                        const Icon = metric.icon;
                                        return (
                                            <div key={metric.key} className="metric-card-enhanced" style={{ ...styles.metricCard, animationDelay: `${0.05 * (idx + 1)}s` }}>
                                                <div style={{ ...styles.metricIconBox, background: `${metric.color}18`, border: `1.5px solid ${metric.color}30` }}>
                                                    <Icon size={20} color={metric.color} strokeWidth={2.5} />
                                                </div>
                                                <label style={styles.metricLabel}>{metric.label}</label>
                                                <input
                                                    type="text"
                                                    name={metric.key}
                                                    value={content[metric.key] || ""}
                                                    onChange={handleChange}
                                                    placeholder={metric.placeholder}
                                                    style={{ ...styles.metricInput, borderColor: `${metric.color}30`, '--focus-color': metric.color }}
                                                    className="input-enhanced"
                                                />
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* ── Section 5: Trusted Partners ── */}
                            <div className="section-card-enhanced" style={{ ...styles.sectionCard, animationDelay: '0.5s' }}>
                                <div style={styles.sectionHeader}>
                                    <div style={styles.sectionIconBox}>
                                        <Handshake size={22} color="#00D563" strokeWidth={2.5} />
                                    </div>
                                    <div>
                                        <h3 style={styles.sectionTitle}>Trusted Partners</h3>
                                        <p style={styles.sectionSubtitle}>Manage the organizations featured on the home page</p>
                                    </div>
                                </div>

                                <div style={styles.imageGrid}>
                                    {partnerSlots.map((slot, idx) => {
                                        return (
                                            <div key={slot.nameKey} className="image-slot-enhanced" style={{ ...styles.imageSlot, animationDelay: `${0.1 * (idx + 1)}s` }}>
                                                {/* Default Icon Preview */}
                                                <div style={styles.imagePreviewContainer}>
                                                    <div style={styles.imagePlaceholder}>
                                                        {(() => {
                                                            const Icon = idx === 0 ? Building : idx === 1 ? Utensils : idx === 2 ? Heart : Globe;
                                                            return <Icon size={32} color="#00D563" />;
                                                        })()}
                                                    
                                                    </div>
                                                </div>

                                                {/* Label */}
                                                <div style={styles.imageSlotLabel}>
                                                    <span style={styles.imageSlotBadge}>{idx + 1}</span>
                                                    <span style={styles.imageSlotTitle}>{slot.label}</span>
                                                </div>

                                                {/* Name Input */}
                                                <div style={styles.inputGroup}>
                                                    <label style={styles.labelSmall}>Partner Name</label>
                                                    <input
                                                        type="text"
                                                        name={slot.nameKey}
                                                        value={content[slot.nameKey] || ""}
                                                        onChange={handleChange}
                                                        placeholder="e.g. Fresh Market"
                                                        style={styles.inputSmall}
                                                        className="input-enhanced"
                                                    />
                                                </div>

                                                {/* Type Input */}
                                                <div style={styles.inputGroup}>
                                                    <label style={styles.labelSmall}>Organization Type</label>
                                                    <input
                                                        type="text"
                                                        name={slot.typeKey}
                                                        value={content[slot.typeKey] || ""}
                                                        onChange={handleChange}
                                                        placeholder="e.g. Grocery Chain"
                                                        style={styles.inputSmall}
                                                        className="input-enhanced"
                                                    />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* ── Save Button ── */}
                            <div style={styles.footer}>
                                <button type="submit" disabled={saving} style={styles.saveBtn} className="save-btn-enhanced">
                                    {saving ? <div style={styles.miniSpinner} /> : <Save size={20} />}
                                    <span>{saving ? "Saving Changes..." : "Save All Changes"}</span>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

const styles = {
    container: {
        display: "flex",
        minHeight: "100vh",
        background: "linear-gradient(135deg, #f0fdf4 0%, #dcfce7 50%, #bbf7d0 100%)",
        fontFamily: "'Outfit', sans-serif",
    },
    main: {
        flex: 1,
        display: "flex",
        flexDirection: "column",
        overflowX: "hidden",
    },
    contentArea: {
        padding: "0 40px 40px 40px",
        flex: 1,
        position: "relative",
        overflowY: "auto",
    },
    sectionCard: {
        background: "rgba(255, 255, 255, 0.85)",
        backdropFilter: "blur(16px)",
        borderRadius: "24px",
        padding: "32px",
        border: "1px solid rgba(0, 213, 99, 0.15)",
        boxShadow: "0 8px 32px rgba(0, 213, 99, 0.08)",
        marginBottom: "24px",
    },
    sectionHeader: {
        display: "flex",
        alignItems: "flex-start",
        gap: "16px",
        marginBottom: "28px",
        paddingBottom: "20px",
        borderBottom: "1px solid rgba(0, 213, 99, 0.1)",
    },
    sectionIconBox: {
        width: "48px",
        height: "48px",
        borderRadius: "14px",
        background: "linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)",
        border: "1px solid rgba(0, 213, 99, 0.2)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        boxShadow: "0 4px 12px rgba(0, 213, 99, 0.1)",
    },
    sectionTitle: {
        fontSize: "22px",
        fontWeight: "900",
        background: "linear-gradient(135deg, #111827 0%, #374151 100%)",
        WebkitBackgroundClip: "text",
        WebkitTextFillColor: "transparent",
        margin: "0 0 4px 0",
        letterSpacing: "-0.5px",
    },
    sectionSubtitle: {
        fontSize: "14px",
        color: "#6b7280",
        margin: 0,
        fontWeight: "500",
    },
    inputGroup: {
        marginBottom: "20px",
    },
    label: {
        display: "block",
        fontSize: "14px",
        fontWeight: "700",
        color: "#374151",
        marginBottom: "8px",
        letterSpacing: "-0.1px",
    },
    labelSmall: {
        display: "block",
        fontSize: "12px",
        fontWeight: "700",
        color: "#6b7280",
        marginBottom: "6px",
        textTransform: "uppercase",
        letterSpacing: "0.4px",
    },
    inputWrapper: {
        position: "relative",
    },
    inputIcon: {
        position: "absolute",
        left: "14px",
        top: "14px",
    },
    input: {
        width: "100%",
        padding: "13px 14px 13px 42px",
        background: "#ffffff",
        border: "1.5px solid #e5e7eb",
        borderRadius: "12px",
        fontSize: "15px",
        color: "#1f2937",
        transition: "all 0.2s ease",
        outline: "none",
        fontFamily: "'Outfit', sans-serif",
        boxSizing: "border-box",
    },
    inputSmall: {
        width: "100%",
        padding: "10px 12px 10px 36px",
        background: "#ffffff",
        border: "1.5px solid #e5e7eb",
        borderRadius: "10px",
        fontSize: "13px",
        color: "#1f2937",
        transition: "all 0.2s ease",
        outline: "none",
        fontFamily: "'Outfit', sans-serif",
        boxSizing: "border-box",
    },
    textarea: {
        width: "100%",
        height: "90px",
        padding: "13px 14px 13px 42px",
        background: "#ffffff",
        border: "1.5px solid #e5e7eb",
        borderRadius: "12px",
        fontSize: "15px",
        color: "#1f2937",
        transition: "all 0.2s ease",
        outline: "none",
        resize: "none",
        fontFamily: "'Outfit', sans-serif",
        lineHeight: "1.6",
        boxSizing: "border-box",
    },
    inputHint: {
        fontSize: "12px",
        color: "#9ca3af",
        marginTop: "6px",
        marginLeft: "2px",
        fontWeight: "500",
    },
    // Image Grid
    imageGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(4, 1fr)",
        gap: "20px",
    },
    imageSlot: {
        background: "rgba(255,255,255,0.7)",
        borderRadius: "16px",
        padding: "16px",
        border: "1.5px solid rgba(0, 213, 99, 0.15)",
        boxShadow: "0 4px 12px rgba(0,0,0,0.04)",
    },
    imageSlotLabel: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        marginBottom: "12px",
        marginTop: "12px",
    },
    imageSlotBadge: {
        width: "22px",
        height: "22px",
        borderRadius: "50%",
        background: "linear-gradient(135deg, #00D563 0%, #059669 100%)",
        color: "#fff",
        fontSize: "11px",
        fontWeight: "800",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
    },
    imageSlotTitle: {
        fontSize: "13px",
        fontWeight: "700",
        color: "#374151",
    },
    imagePreviewContainer: {
        width: "100%",
        aspectRatio: "16/9",
        borderRadius: "10px",
        overflow: "hidden",
        background: "#f9fafb",
        border: "1.5px dashed #d1d5db",
    },
    imagePreviewWrapper: {
        position: "relative",
        width: "100%",
        height: "100%",
    },
    imagePreview: {
        width: "100%",
        height: "100%",
        objectFit: "cover",
        display: "block",
    },
    imageOverlay: {
        position: "absolute",
        inset: 0,
        background: "rgba(0,0,0,0)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: 0,
        transition: "all 0.3s ease",
    },
    previewBtn: {
        display: "flex",
        alignItems: "center",
        gap: "6px",
        padding: "8px 16px",
        background: "rgba(0,0,0,0.7)",
        color: "#fff",
        border: "none",
        borderRadius: "8px",
        fontSize: "13px",
        fontWeight: "600",
        cursor: "pointer",
        backdropFilter: "blur(4px)",
    },
    imagePlaceholder: {
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
    },
    uploadArea: {
        marginTop: "8px",
    },
    uploadLabel: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        padding: "8px 12px",
        border: "1.5px dashed rgba(0, 213, 99, 0.4)",
        borderRadius: "8px",
        cursor: "pointer",
        fontSize: "12px",
        fontWeight: "600",
        color: "#059669",
        background: "rgba(0, 213, 99, 0.04)",
        transition: "all 0.2s ease",
    },
    uploadPending: {
        display: "flex",
        alignItems: "center",
        gap: "6px",
        marginTop: "6px",
        fontSize: "11px",
        color: "#16a34a",
        fontWeight: "600",
    },
    // Stats row
    statsRow: {
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "20px",
    },
    // Impact grid
    impactGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(4, 1fr)",
        gap: "16px",
    },
    metricCard: {
        background: "#ffffff",
        borderRadius: "16px",
        padding: "20px",
        border: "1.5px solid #f3f4f6",
        boxShadow: "0 4px 12px rgba(0,0,0,0.04)",
        display: "flex",
        flexDirection: "column",
        gap: "10px",
        cursor: "default",
    },
    metricIconBox: {
        width: "44px",
        height: "44px",
        borderRadius: "12px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
    },
    metricLabel: {
        fontSize: "13px",
        fontWeight: "700",
        color: "#374151",
        display: "block",
    },
    metricInput: {
        width: "100%",
        padding: "11px 14px",
        background: "#f9fafb",
        border: "1.5px solid #e5e7eb",
        borderRadius: "10px",
        fontSize: "14px",
        fontWeight: "700",
        color: "#111827",
        outline: "none",
        fontFamily: "'Outfit', sans-serif",
        transition: "all 0.2s ease",
        boxSizing: "border-box",
    },
    // Footer
    footer: {
        display: "flex",
        justifyContent: "flex-end",
        alignItems: "center",
        padding: "20px 0",
        background: "transparent",
        backdropFilter: "none",
        borderRadius: "0",
        border: "none",
        marginTop: "24px",
    },
    saveBtn: {
        display: "flex",
        alignItems: "center",
        gap: "10px",
        background: "linear-gradient(135deg, #00D563 0%, #059669 100%)",
        color: "#fff",
        border: "none",
        padding: "14px 32px",
        borderRadius: "14px",
        fontSize: "16px",
        fontWeight: "800",
        cursor: "pointer",
        boxShadow: "0 8px 24px rgba(0, 213, 99, 0.35)",
        letterSpacing: "-0.2px",
        fontFamily: "'Outfit', sans-serif",
    },
    message: {
        display: "flex",
        alignItems: "center",
        gap: "12px",
        padding: "16px 20px",
        borderRadius: "14px",
        marginBottom: "20px",
        fontSize: "15px",
        fontWeight: "500",
    },
    loadingContainer: {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        height: "100vh",
        background: "linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)",
        fontFamily: "'Outfit', sans-serif",
    },
    spinner: {
        width: "44px",
        height: "44px",
        border: "4px solid rgba(0, 213, 99, 0.15)",
        borderTop: "4px solid #00D563",
        borderRadius: "50%",
        animation: "spin 1s linear infinite",
    },
    miniSpinner: {
        width: "20px",
        height: "20px",
        border: "3px solid rgba(255,255,255,0.3)",
        borderTop: "3px solid #fff",
        borderRadius: "50%",
        animation: "spin 1s linear infinite",
    },
    // Modal
    modalOverlay: {
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.7)",
        backdropFilter: "blur(8px)",
        zIndex: 1000,
    },
    modalContainer: {
        position: "fixed",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        zIndex: 1001,
        maxWidth: "80vw",
        maxHeight: "80vh",
        borderRadius: "20px",
        overflow: "hidden",
        boxShadow: "0 32px 80px rgba(0,0,0,0.4)",
    },
    modalClose: {
        position: "absolute",
        top: "12px",
        right: "12px",
        background: "rgba(0,0,0,0.6)",
        border: "none",
        color: "#fff",
        borderRadius: "50%",
        width: "36px",
        height: "36px",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backdropFilter: "blur(4px)",
        zIndex: 10,
    },
    modalImage: {
        maxWidth: "80vw",
        maxHeight: "80vh",
        objectFit: "contain",
        display: "block",
    },
};

export default AdminContentManagement;
