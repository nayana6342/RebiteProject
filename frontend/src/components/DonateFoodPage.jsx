import { Gift, Award, Bell, Settings, Menu, Sparkles, AlertCircle, ChevronDown, X, Plus, Building2, CheckCircle2 } from "lucide-react";
import DonorSidebar from "./DonorSidebar";
import { useState, useContext, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import UserContext from '../contexts/UserContext'

function DonateFoodPage({ onNavigate }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const { user } = useContext(UserContext)
  const dropdownRef = useRef(null);
  const fileInputRef = useRef(null);

  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);

  const fetchNotifications = async () => {
    const token = localStorage.getItem('authToken');
    if (!token) return;

    try {
      const response = await fetch('http://127.0.0.1:8000/api/notifications/', {
        headers: { 'Authorization': `Token ${token}` }
      });
      if (response.ok) {
        setNotifications(await response.json());
      }
    } catch (err) {
      console.error("Error fetching notifications:", err);
    }
  };

  const markAllAsRead = async () => {
    try {
      const response = await fetch('http://127.0.0.1:8000/api/notifications/mark-all-read/', {
        method: 'POST',
        headers: { 'Authorization': `Token ${localStorage.getItem('authToken')}` }
      });
      if (response.ok) {
        setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
      } else {
        console.error('Failed to mark all notifications as read:', response.status);
      }
    } catch (err) {
      console.error('Error marking all notifications as read:', err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const [formData, setFormData] = useState({
    description: '',
    expiry_date: '',
    pickup_time: '',
    pickup_location: '',
    pickup_city: '',
    pickup_area: '',
    pickup_pincode: '',
    contact_number: '',
    special_instructions: '',
    food_image: null
  });

  const [imagePreview, setImagePreview] = useState(null);

  const [selectedFoodTypes, setSelectedFoodTypes] = useState([]);
  const [quantities, setQuantities] = useState({});
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const foodOptions = [
    "Veg Meals",
    "Non-Veg Meals",
    "Veg Biryani",
    "Non-Veg Biryani",
    "Chapatis",
    "Parathas",
    "Rice",
    "Curries",
    "Snacks",
    "Fruits",
    "Others"
  ];

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const [isPreview, setIsPreview] = useState(false);
  const [recentDonations, setRecentDonations] = useState([]);
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 5000);
  };

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchRecentDonations = async () => {
    try {
      const response = await fetch('http://127.0.0.1:8000/api/my-donations/', {
        headers: {
          'Authorization': `Token ${localStorage.getItem('authToken')}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setRecentDonations(data.slice(0, 10));
      }
    } catch (error) {
      console.error("Error fetching donations:", error);
    }
  };

  useEffect(() => {
    if (user && user.phone) {
      setFormData(prev => ({
        ...prev,
        contact_number: user.phone
      }));
      fetchRecentDonations();
    }
  }, [user]);

  const toggleFoodSelection = (foodItem) => {
    if (selectedFoodTypes.includes(foodItem)) {
      setSelectedFoodTypes(prev => prev.filter(item => item !== foodItem));
      const newQuantities = { ...quantities };
      delete newQuantities[foodItem];
      setQuantities(newQuantities);
    } else {
      setSelectedFoodTypes(prev => [...prev, foodItem]);
      setQuantities(prev => ({ ...prev, [foodItem]: '' }));
    }
  };

  const handleQuantityChange = (foodItem, value) => {
    setQuantities(prev => ({ ...prev, [foodItem]: value }));

    if (errors.quantity) {
      setErrors(prev => ({ ...prev, quantity: '' }));
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
    if (submitted) setSubmitted(false);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData(prev => ({ ...prev, food_image: file }));
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setFormData(prev => ({ ...prev, food_image: null }));
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched(prev => ({
      ...prev,
      [name]: true
    }));
  };

  const validatePhone = (phone) => {
    return /^[\d\s\-\+\(\)]{10,}$/.test(phone.replace(/\s/g, ''));
  };

  const validateForm = () => {
    const newErrors = {};
    const today = new Date().toISOString().split('T')[0];

    if (selectedFoodTypes.length === 0) {
      newErrors.food_type = 'Please select at least one food type';
    }

    let quantityMissing = false;
    selectedFoodTypes.forEach(type => {
      if (!quantities[type] || quantities[type].trim() === '') {
        quantityMissing = true;
      }
    });
    if (quantityMissing) {
      newErrors.quantity = 'Please specify quantity for all selected items';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    } else if (formData.description.trim().length < 10) {
      newErrors.description = 'Description must be at least 10 characters';
    }

    if (!formData.expiry_date) {
      newErrors.expiry_date = 'Expiry date is required';
    } else if (formData.expiry_date < today) {
      newErrors.expiry_date = 'Expiry date must be today or in the future';
    }

    if (!formData.pickup_time) {
      newErrors.pickup_time = 'Pickup time is required';
    }

    if (!formData.pickup_location.trim()) {
      newErrors.pickup_location = 'Pickup location is required';
    } else if (formData.pickup_location.trim().length < 5) {
      newErrors.pickup_location = 'Please enter a valid address';
    }

    if (!formData.pickup_city.trim()) {
      newErrors.pickup_city = 'City is required';
    }

    if (!formData.pickup_area.trim()) {
      newErrors.pickup_area = 'Area/Locality is required';
    }

    if (!formData.pickup_pincode.trim()) {
      newErrors.pickup_pincode = 'Pincode is required';
    } else if (!/^\d{6}$/.test(formData.pickup_pincode.trim())) {
      newErrors.pickup_pincode = 'Please enter a valid 6-digit pincode';
    }

    if (!formData.contact_number.trim()) {
      newErrors.contact_number = 'Contact number is required';
    } else if (!validatePhone(formData.contact_number)) {
      newErrors.contact_number = 'Please enter a valid phone number';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleCancel = () => {
    setSelectedFoodTypes([]);
    setQuantities({});
    setErrors({});
    setTouched({});
    setSubmitted(false);
    setSuccessMessage('');
    setIsPreview(false);
    setFormData({
      description: '',
      expiry_date: '',
      pickup_time: '',
      pickup_location: '',
      pickup_city: '',
      pickup_area: '',
      pickup_pincode: '',
      contact_number: '',
      special_instructions: '',
      food_image: null
    });
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);

    if (validateForm()) {
      setIsPreview(true);
    }
  };

  const submitDonationToBackend = async () => {
    setLoading(true);

    const foodTypeString = selectedFoodTypes.join(", ");
    const quantityString = selectedFoodTypes.map(type => `${type}: ${quantities[type]}`).join(", ");

    const fData = new FormData();
    fData.append('food_type', foodTypeString);
    fData.append('quantity', quantityString);
    fData.append('description', formData.description);
    fData.append('expiry_date', formData.expiry_date);
    fData.append('pickup_time', formData.pickup_time);
    fData.append('pickup_location', formData.pickup_location);
    fData.append('pickup_city', formData.pickup_city || '');
    fData.append('pickup_area', formData.pickup_area || '');
    fData.append('pickup_pincode', formData.pickup_pincode || '');
    fData.append('contact_number', formData.contact_number);
    fData.append('special_instructions', formData.special_instructions || '');

    if (formData.food_image) {
      fData.append('food_image', formData.food_image);
    }

    try {
      const response = await fetch('http://127.0.0.1:8000/api/donations/', {
        method: 'POST',
        headers: {
          'Authorization': `Token ${localStorage.getItem('authToken')}`,
        },
        body: fData
      });

      if (response.ok) {
        showToast('Donation submitted successfully!', 'success');
        handleCancel();
        fetchRecentDonations();
      } else {
        const errorData = await response.json();
        setErrors({ submit: errorData.message || 'Failed to submit donation' });
        setIsPreview(false);
      }
    } catch (error) {
      setErrors({ submit: 'Network error. Please try again.' });
      setIsPreview(false);
    } finally {
      setLoading(false);
    }
  };

  const handleNavigation = (page) => {
    if (page === "overview") navigate("/donor-dashboard");
    else if (page === "donate") navigate("/donate-food");
    else if (page === "donations") navigate("/donor-donations");
    else if (page === "tracking") navigate("/track-pickup");
    else if (page === "impact") navigate("/donor-dashboard/impact");
    setSidebarOpen(false);
  };

  return (
    <div style={styles.container}>
      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slideInRight {
          from {
            opacity: 0;
            transform: translateX(-20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes pulse {
          0%, 100% {
            transform: scale(1);
            opacity: 1;
          }
          50% {
            transform: scale(1.05);
            opacity: 0.9;
          }
        }

        @keyframes float {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-10px);
          }
        }

        @keyframes shimmer {
          0% {
            background-position: -1000px 0;
          }
          100% {
            background-position: 1000px 0;
          }
        }

        @keyframes glow {
          0%, 100% {
            opacity: 0.5;
          }
          50% {
            opacity: 1;
          }
        }

        .donate-card-animated {
          animation: fadeInUp 0.6s ease-out;
        }

        .tips-card-animated {
          animation: fadeInUp 0.6s ease-out 0.2s;
          opacity: 0;
          animation-fill-mode: forwards;
        }

        .floating-shape {
          animation: float 6s ease-in-out infinite;
        }

        .form-group-animated {
          animation: slideInRight 0.5s ease-out;
        }

        .submission-card-hover:hover {
          transform: translateX(6px);
          background: linear-gradient(135deg, #f7fee7 0%, #ecfccb 100%) !important;
          box-shadow: 0 8px 24px rgba(132, 204, 22, 0.12) !important;
          border-color: #d9f99d !important;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .tip-item-hover:hover {
          transform: translateX(4px);
          transition: all 0.3s ease;
        }

        .menu-btn:hover {
          transform: scale(1.08) rotate(-5deg);
          box-shadow: 0 8px 24px rgba(132, 204, 22, 0.2) !important;
          background: linear-gradient(135deg, #ecfccb 0%, #f7fee7 100%) !important;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .icon-btn:hover {
          transform: scale(1.12) rotate(-3deg);
          box-shadow: 0 8px 24px rgba(132, 204, 22, 0.15) !important;
          background: linear-gradient(135deg, #ecfccb 0%, #ffffff 100%) !important;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .donor-avatar:hover {
          transform: scale(1.15) rotate(-8deg);
          box-shadow: 0 12px 32px rgba(132, 204, 22, 0.4) !important;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .notification-item-hover {
          position: relative;
          transition: all 0.3s ease;
        }

        .notification-item-hover:hover {
          transform: translateX(6px);
          border-left: 4px solid #84cc16 !important;
          background: linear-gradient(90deg, #f7fee7 0%, #ecfccb 100%) !important;
          box-shadow: 0 4px 12px rgba(132, 204, 22, 0.1);
        }

        .notification-item-hover::after {
          content: '→';
          position: absolute;
          right: 18px;
          top: 50%;
          transform: translateY(-50%) translateX(-10px);
          opacity: 0;
          color: #84cc16;
          font-weight: bold;
          font-size: 18px;
          transition: all 0.3s ease;
        }

        .notification-item-hover:hover::after {
          opacity: 1;
          transform: translateY(-50%) translateX(0);
        }

        .primary-btn:hover {
          transform: translateY(-2px) scale(1.02);
          box-shadow: 0 12px 32px rgba(132, 204, 22, 0.5) !important;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .secondary-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
          background: linear-gradient(135deg, #f9fafb 0%, #ffffff 100%) !important;
          border-color: #d9f99d !important;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .input-field:focus {
          border-color: #84cc16 !important;
          box-shadow: 0 0 0 3px rgba(132, 204, 22, 0.1);
          transition: all 0.2s ease;
        }

        .dropdown-item-hover:hover {
          background: linear-gradient(135deg, #f7fee7 0%, #ecfccb 100%) !important;
          transform: translateX(4px);
          transition: all 0.2s ease;
        }

        .upload-placeholder:hover {
          border-color: #84cc16 !important;
          background: linear-gradient(135deg, #f7fee7 0%, #ecfccb 100%) !important;
          transform: scale(1.02);
          transition: all 0.3s ease;
        }

        .impact-box:hover {
          transform: translateY(-4px) scale(1.02);
          box-shadow: 0 12px 32px rgba(132, 204, 22, 0.2) !important;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .stats-box:hover {
          transform: translateY(-4px) scale(1.02);
          box-shadow: 0 12px 32px rgba(22, 101, 52, 0.3) !important;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .pulse-animation {
          animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }

        .glow-effect {
          animation: glow 2s ease-in-out infinite;
        }
      `}</style>

      <DonorSidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        activeTab="donate"
        onNavigate={handleNavigation}
      />

      {}
      <div style={styles.main}>
        {}
        <div style={styles.header}>
          <div style={styles.headerLeft}>
            <button
              className="menu-btn"
              style={styles.menuBtn}
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={24} />
            </button>
            <div>
              <h1 style={styles.pageTitle}>Donate Food</h1>
              <p style={styles.pageSubtitle}>Share your surplus food with those in need</p>
            </div>
          </div>
          <div style={styles.headerRight}>
            <div style={{ position: 'relative' }}>
              <button
                className="icon-btn"
                style={styles.iconBtn}
                onClick={() => setShowNotifications(!showNotifications)}
              >
                <Bell size={20} />
                {notifications.filter(n => !n.is_read).length > 0 && (
                  <span style={styles.notificationBadge} className="pulse-animation">
                    {notifications.filter(n => !n.is_read).length}
                  </span>
                )}
              </button>

              {showNotifications && (
                <>
                  <div
                    style={{
                      position: 'fixed',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      zIndex: 999
                    }}
                    onClick={() => setShowNotifications(false)}
                  />
                  <div style={styles.notificationDropdown}>
                    <div style={styles.dropdownHeader}>
                      <div>
                        <h3 style={styles.dropdownTitle}>Notifications</h3>
                        {notifications.filter(n => !n.is_read).length > 0 && (
                          <p style={styles.dropdownSubtitle}>
                            {notifications.filter(n => !n.is_read).length} unread message{notifications.filter(n => !n.is_read).length > 1 ? 's' : ''}
                          </p>
                        )}
                      </div>
                      {notifications.filter(n => !n.is_read).length > 0 && (
                        <button
                          onClick={markAllAsRead}
                          style={styles.markAllReadBtn}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.transform = "scale(1.05)";
                            e.currentTarget.style.boxShadow = "0 6px 20px rgba(132, 204, 22, 0.4)";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.transform = "scale(1)";
                            e.currentTarget.style.boxShadow = "0 4px 12px rgba(132, 204, 22, 0.2)";
                          }}
                        >
                          <CheckCircle2 size={14} strokeWidth={2.5} />
                          Mark all as read
                        </button>
                      )}
                    </div>
                    <div style={styles.notificationList}>
                      {notifications.length === 0 ? (
                        <div style={styles.emptyNotifications}>
                          <div style={styles.notificationEmptyIcon}>
                            <Bell size={32} color="#84cc16" strokeWidth={2} />
                          </div>
                          <p style={styles.emptyText}>No notifications yet</p>
                          <p style={styles.emptySubtext}>You're all caught up!</p>
                        </div>
                      ) : (
                        notifications.slice(0, 10).map(n => (
                          <div
                            key={n.id}
                            className="notification-item-hover"
                            style={{
                              ...styles.notificationItem,
                              background: n.is_read ? 'transparent' : 'linear-gradient(135deg, #f7fee7 0%, #ecfccb 100%)',
                            }}
                            onClick={() => !n.is_read && markAsRead(n.id)}
                          >
                            <div style={styles.notificationDot}>
                              {!n.is_read && <div style={styles.activeDot} className="glow-effect" />}
                            </div>
                            <div style={styles.notificationText}>
                              <p style={styles.notificationMsg}>{n.message}</p>
                              <span style={styles.notificationTime}>
                                {new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="donor-avatar" style={styles.donorAvatarSmall} onClick={() => navigate('/donor-profile')}>
              {user && user.profile_picture ? (
                <img
                  src={user.profile_picture.startsWith('http') ? user.profile_picture : `http://127.0.0.1:8000${user.profile_picture}`}
                  alt={user.name || 'Donor'}
                  style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }}
                />
              ) : (
                (user && user.name) ? user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : 'D'
              )}
            </div>
          </div>
        </div>

        <div style={styles.contentWrapper}>

          <div style={{
            position: 'absolute',
            top: '8%',
            right: '5%',
            width: '450px',
            height: '450px',
            background: 'radial-gradient(circle, rgba(132, 204, 22, 0.12) 0%, rgba(132, 204, 22, 0.04) 40%, transparent 70%)',
            borderRadius: '50%',
            pointerEvents: 'none',
            zIndex: 0
          }} className="floating-shape" />
          <div
            className="floating-shape"
            style={{
              position: 'absolute',
              bottom: '12%',
              left: '6%',
              width: '380px',
              height: '380px',
              background: 'radial-gradient(circle, rgba(132, 204, 22, 0.1) 0%, rgba(132, 204, 22, 0.03) 40%, transparent 70%)',
              borderRadius: '50%',
              pointerEvents: 'none',
              zIndex: 0,
              animationDelay: '2s'
            }}
          />

          <div style={styles.content}>
            <div style={styles.donateContainer}>
              <div className="donate-card-animated" style={styles.donateCard}>
                <div style={styles.cardHeader}>
                  <div>
                    <h2 style={styles.donateTitle}>Create New Donation</h2>
                    <p style={styles.donateSubtitle}>Fill in the details of the food you'd like to donate</p>
                  </div>
                  <div style={styles.sparkleIcon}>
                    <Sparkles size={28} color="#84cc16" />
                  </div>
                </div>

                {}
                {toast.show && (
                  <div style={{
                    ...styles.toast,
                    background: toast.type === 'success' ? 'linear-gradient(135deg, #84cc16 0%, #4d7c0f 100%)' : '#ef4444',
                    animation: 'slideInUp 0.3s ease-out'
                  }}>
                    {toast.type === 'success' ? '✓' : '✕'} {toast.message}
                  </div>
                )}

                {errors.submit && (
                  <div style={styles.errorMessage}>
                    <AlertCircle size={18} />
                    <span>{errors.submit}</span>
                  </div>
                )}

                <form style={styles.form} onSubmit={handleSubmit}>

                  {}
                  <div className="form-group-animated" style={styles.formGroup} ref={dropdownRef}>
                    <label style={styles.label}>Select Food Items *</label>
                    <div
                      style={{
                        ...styles.customSelectTrigger,
                        borderColor: errors.food_type ? '#ef4444' : '#d9f99d'
                      }}
                      onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    >
                      <span style={{ color: selectedFoodTypes.length > 0 ? '#111827' : '#9ca3af' }}>
                        {selectedFoodTypes.length > 0
                          ? `${selectedFoodTypes.length} Items Selected`
                          : "Select items from the list"}
                      </span>
                      <ChevronDown size={18} color="#9ca3af" />
                    </div>

                    {isDropdownOpen && (
                      <div style={styles.dropdownMenu}>
                        {foodOptions.map((option) => (
                          <div
                            key={option}
                            className="dropdown-item-hover"
                            style={{
                              ...styles.dropdownItem,
                              background: selectedFoodTypes.includes(option) ? 'linear-gradient(135deg, #f7fee7 0%, #ecfccb 100%)' : 'transparent',
                              color: selectedFoodTypes.includes(option) ? '#3f6212' : '#111827'
                            }}
                            onClick={() => toggleFoodSelection(option)}
                          >
                            <div style={{
                              ...styles.checkbox,
                              borderColor: selectedFoodTypes.includes(option) ? '#f97316' : '#d1d5db',
                              background: selectedFoodTypes.includes(option) ? '#f97316' : 'white'
                            }}>
                              {selectedFoodTypes.includes(option) && <Plus size={12} color="white" />}
                            </div>
                            {option}
                          </div>
                        ))}
                      </div>
                    )}
                    {errors.food_type && <span style={styles.errorText}>{errors.food_type}</span>}
                  </div>

                  {}
                  {selectedFoodTypes.length > 0 && (
                    <div className="form-group-animated" style={styles.dynamicQuantitiesContainer}>
                      <label style={styles.label}>Quantities *</label>
                      <div style={styles.quantitiesGrid}>
                        {selectedFoodTypes.map((type) => (
                          <div key={type} style={styles.quantityItem}>
                            <label style={styles.quantityLabel}>{type}</label>
                            <input
                              type="text"
                              placeholder="e.g. 5 kg / 10 pkts"
                              value={quantities[type] || ''}
                              onChange={(e) => handleQuantityChange(type, e.target.value)}
                              className="input-field"
                              style={{
                                ...styles.quantityInput,
                                borderColor: errors.quantity && (!quantities[type] || quantities[type].trim() === '') ? '#ef4444' : '#d9f99d'
                              }}
                            />
                          </div>
                        ))}
                      </div>
                      {errors.quantity && <span style={styles.errorText}>{errors.quantity}</span>}
                    </div>
                  )}

                  <div className="form-group-animated" style={styles.formGroup}>
                    <label style={styles.label}>Description *</label>
                    <textarea
                      name="description"
                      placeholder="Any additional details about the food..."
                      value={formData.description}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      className="input-field"
                      style={{
                        ...styles.input,
                        minHeight: "100px",
                        resize: "vertical",
                        borderColor: errors.description && (touched.description || submitted) ? '#ef4444' : '#d9f99d',
                        background: errors.description && (touched.description || submitted) ? '#fef2f2' : '#ffffff'
                      }}
                    />
                    <div style={styles.charCount}>{formData.description.length}/500</div>
                    {errors.description && (touched.description || submitted) && (
                      <span style={styles.errorText}>{errors.description}</span>
                    )}
                  </div>

                  <div className="form-group-animated" style={styles.formRow}>
                    <div style={styles.formGroup}>
                      <label style={styles.label}>Expiry Date *</label>
                      <input
                        type="date"
                        name="expiry_date"
                        value={formData.expiry_date}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        className="input-field"
                        style={{
                          ...styles.input,
                          borderColor: errors.expiry_date && (touched.expiry_date || submitted) ? '#ef4444' : '#d9f99d',
                          background: errors.expiry_date && (touched.expiry_date || submitted) ? '#fef2f2' : '#ffffff'
                        }}
                      />
                      {errors.expiry_date && (touched.expiry_date || submitted) && (
                        <span style={styles.errorText}>{errors.expiry_date}</span>
                      )}
                    </div>
                    <div style={styles.formGroup}>
                      <label style={styles.label}>Pickup Time *</label>
                      <input
                        type="time"
                        name="pickup_time"
                        value={formData.pickup_time}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        className="input-field"
                        style={{
                          ...styles.input,
                          borderColor: errors.pickup_time && (touched.pickup_time || submitted) ? '#ef4444' : '#d9f99d',
                          background: errors.pickup_time && (touched.pickup_time || submitted) ? '#fef2f2' : '#ffffff'
                        }}
                      />
                      {errors.pickup_time && (touched.pickup_time || submitted) && (
                        <span style={styles.errorText}>{errors.pickup_time}</span>
                      )}
                    </div>
                  </div>

                  <div className="form-group-animated" style={styles.formGroup}>
                    <label style={styles.label}>Pickup Location *</label>
                    <input
                      type="text"
                      name="pickup_location"
                      placeholder="Enter your address"
                      value={formData.pickup_location}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      className="input-field"
                      style={{
                        ...styles.input,
                        borderColor: errors.pickup_location && (touched.pickup_location || submitted) ? '#ef4444' : '#d9f99d',
                        background: errors.pickup_location && (touched.pickup_location || submitted) ? '#fef2f2' : '#ffffff'
                      }}
                    />
                    {errors.pickup_location && (touched.pickup_location || submitted) && (
                      <span style={styles.errorText}>{errors.pickup_location}</span>
                    )}
                  </div>

                  {}
                  <div className="form-group-animated" style={styles.formRow}>
                    <div style={styles.formGroup}>
                      <label style={styles.label}>City *</label>
                      <input
                        type="text"
                        name="pickup_city"
                        value={formData.pickup_city}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        className="input-field"
                        style={{
                          ...styles.input,
                          borderColor: errors.pickup_city && (touched.pickup_city || submitted) ? '#ef4444' : '#d9f99d',
                          background: errors.pickup_city && (touched.pickup_city || submitted) ? '#fef2f2' : '#ffffff'
                        }}
                      />
                      {errors.pickup_city && (touched.pickup_city || submitted) && (
                        <span style={styles.errorText}>{errors.pickup_city}</span>
                      )}
                    </div>
                    <div style={styles.formGroup}>
                      <label style={styles.label}>Area/Locality *</label>
                      <input
                        type="text"
                        name="pickup_area"
                        value={formData.pickup_area}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        className="input-field"
                        style={{
                          ...styles.input,
                          borderColor: errors.pickup_area && (touched.pickup_area || submitted) ? '#ef4444' : '#d9f99d',
                          background: errors.pickup_area && (touched.pickup_area || submitted) ? '#fef2f2' : '#ffffff'
                        }}
                      />
                      {errors.pickup_area && (touched.pickup_area || submitted) && (
                        <span style={styles.errorText}>{errors.pickup_area}</span>
                      )}
                    </div>
                  </div>

                  <div className="form-group-animated" style={styles.formGroup}>
                    <label style={styles.label}>Pincode *</label>
                    <input
                      type="text"
                      name="pickup_pincode"
                      value={formData.pickup_pincode}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      className="input-field"
                      style={{
                        ...styles.input,
                        borderColor: errors.pickup_pincode && (touched.pickup_pincode || submitted) ? '#ef4444' : '#d9f99d',
                        background: errors.pickup_pincode && (touched.pickup_pincode || submitted) ? '#fef2f2' : '#ffffff'
                      }}
                    />
                    {errors.pickup_pincode && (touched.pickup_pincode || submitted) && (
                      <span style={styles.errorText}>{errors.pickup_pincode}</span>
                    )}
                  </div>

                  <div className="form-group-animated" style={styles.formGroup}>
                    <label style={styles.label}>Contact Number *</label>
                    <input
                      type="tel"
                      name="contact_number"
                      placeholder="Enter your phone number"
                      value={formData.contact_number}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      readOnly
                      style={{
                        ...styles.input,
                        borderColor: errors.contact_number && (touched.contact_number || submitted) ? '#ef4444' : '#d9f99d',
                        background: '#f7fee7',
                        cursor: 'not-allowed',
                        color: '#3f6212'
                      }}
                    />
                    {errors.contact_number && (touched.contact_number || submitted) && (
                      <span style={styles.errorText}>{errors.contact_number}</span>
                    )}
                  </div>

                  <div className="form-group-animated" style={styles.formGroup}>
                    <label style={styles.label}>Special Instructions</label>
                    <textarea
                      name="special_instructions"
                      placeholder="Any special handling instructions or notes..."
                      value={formData.special_instructions}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      className="input-field"
                      style={{ ...styles.input, minHeight: "80px", resize: "vertical", borderColor: '#d9f99d' }}
                    />
                  </div>

                  {}
                  <div className="form-group-animated" style={styles.formGroup}>
                    <label style={styles.label}>Food Image (Optional)</label>
                    <div style={styles.imageUploadContainer}>
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        accept="image/*"
                        style={{ display: 'none' }}
                      />
                      {!imagePreview ? (
                        <div
                          className="upload-placeholder"
                          style={styles.uploadPlaceholder}
                          onClick={() => fileInputRef.current.click()}
                        >
                          <Plus size={24} color="#84cc16" />
                          <span>Upload Food Photo</span>
                        </div>
                      ) : (
                        <div style={styles.previewWrapper}>
                          <img src={imagePreview} alt="Selected Food" style={styles.imagePreview} />
                          <button
                            type="button"
                            style={styles.removeImageBtn}
                            onClick={removeImage}
                          >
                            <X size={14} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <div style={styles.formActions}>
                    <button
                      type="button"
                      className="secondary-btn"
                      style={styles.secondaryBtn}
                      onClick={handleCancel}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="primary-btn"
                      style={{
                        ...styles.primaryBtn,
                        opacity: loading ? 0.6 : 1,
                        cursor: loading ? 'not-allowed' : 'pointer'
                      }}
                      disabled={loading}
                    >
                      <Gift size={18} />
                      <span>{loading ? 'Submitting...' : 'Submit Donation'}</span>
                    </button>
                  </div>
                </form>
              </div>

              <div className="tips-card-animated" style={styles.tipsCard}>
                <h3 style={styles.tipsTitle}>💡 Donation Tips</h3>
                <ul style={styles.tipsList}>
                  <li className="tip-item-hover" style={styles.tipItem}>
                    <span style={styles.tipBullet}>✓</span>
                    Ensure food is fresh and within expiry date
                  </li>
                  <li className="tip-item-hover" style={styles.tipItem}>
                    <span style={styles.tipBullet}>✓</span>
                    Pack items properly to maintain quality
                  </li>
                  <li className="tip-item-hover" style={styles.tipItem}>
                    <span style={styles.tipBullet}>✓</span>
                    Provide accurate pickup timing
                  </li>
                  <li className="tip-item-hover" style={styles.tipItem}>
                    <span style={styles.tipBullet}>✓</span>
                    Include clear contact information
                  </li>
                  <li className="tip-item-hover" style={styles.tipItem}>
                    <span style={styles.tipBullet}>✓</span>
                    Specify any storage requirements
                  </li>
                </ul>

                <div className="impact-box" style={styles.impactBox}>
                  <Award size={28} color="#84cc16" />
                  <div>
                    <div style={styles.impactText}>Your impact matters!</div>
                    <div style={styles.impactSubtext}>Every donation helps feed those in need</div>
                  </div>
                </div>

                {}
                <div style={styles.recentSubmissionsSection}>
                  <h3 style={styles.recentSubmissionsTitle}>My Recent Donations</h3>
                  <div style={styles.submissionsList}>
                    {recentDonations.length > 0 ? (
                      recentDonations.map(donation => {

                        let statusText = 'Pending Approval';
                        let statusBg = '#fff7ed';
                        let statusColor = '#c2410c';
                        let statusBorder = '#fdba74';

                        if (donation.status === 'pending_admin') {
                          statusText = 'Pending Approval';
                          statusBg = '#fff7ed';
                          statusColor = '#c2410c';
                          statusBorder = '#fdba74';
                        } else if (donation.status === 'assigned_to_ngo') {
                          statusText = 'Assigned to NGO';
                          statusBg = '#f0f9ff';
                          statusColor = '#0369a1';
                          statusBorder = '#bae6fd';
                        } else if (donation.status === 'accepted_by_ngo') {
                          statusText = 'NGO Accepted';
                          statusBg = '#f5f3ff';
                          statusColor = '#7c3aed';
                          statusBorder = '#c4b5fd';
                        } else if (donation.status === 'ngo_on_the_way') {
                          statusText = 'In Transit';
                          statusBg = '#fdf4ff';
                          statusColor = '#a21caf';
                          statusBorder = '#f5d0fe';
                        } else if (donation.status === 'collected') {
                          statusText = 'Collected';
                          statusBg = '#f0fdf4';
                          statusColor = '#16a34a';
                          statusBorder = '#86efac';
                        } else if (donation.status === 'distributed') {
                          statusText = 'Distributed';
                          statusBg = '#ecfdf5';
                          statusColor = '#059669';
                          statusBorder = '#6ee7b7';
                        } else if (donation.status === 'cancelled') {
                          statusText = 'Cancelled';
                          statusBg = '#f9fafb';
                          statusColor = '#6b7280';
                          statusBorder = '#d1d5db';
                        }

                        return (
                          <div key={donation.id} className="submission-card-hover" style={styles.submissionCard}>
                            <div style={styles.submissionHeader}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                {donation.food_image && (
                                  <img
                                    src={donation.food_image.startsWith('/') ? `http://127.0.0.1:8000${donation.food_image}` : donation.food_image}
                                    alt="Food"
                                    style={{
                                      width: '32px',
                                      height: '32px',
                                      borderRadius: '50%',
                                      objectFit: 'cover',
                                      border: '1px solid #84cc16'
                                    }}
                                  />
                                )}
                                <span style={styles.submissionType}>{donation.food_type.split(',')[0]}</span>
                              </div>
                              <span style={{
                                ...styles.submissionStatus,
                                background: statusBg,
                                color: statusColor,
                                border: `1px solid ${statusBorder}`
                              }}>
                                {statusText}
                              </span>
                            </div>
                            <div style={styles.submissionMeta}>
                              <span>{new Date(donation.created_at).toLocaleDateString()}</span>
                              <span>•</span>
                              <span>{donation.quantity.split(',')[0]}</span>
                            </div>
                            {donation.assigned_ngo && (
                              <div style={{
                                marginTop: '8px',
                                fontSize: '11px',
                                color: '#1d4ed8',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '4px',
                                fontWeight: '600'
                              }}>
                                <Building2 size={12} />
                                <span>Matched with {donation.ngo_name}</span>
                              </div>
                            )}
                          </div>
                        );
                      })
                    ) : (
                      <p style={styles.emptyRecent}>No recent donations found.</p>
                    )}
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
        {}
        {isPreview && (
          <div style={styles.modalOverlay}>
            <div style={styles.modalContent}>
              <div style={styles.modalHeader}>
                <h3 style={styles.previewTitle}>Confirm Donation Details</h3>
                <button style={styles.closeModalBtn} onClick={() => setIsPreview(false)}>
                  <X size={20} />
                </button>
              </div>
              <div style={styles.previewGrid}>
                <div style={styles.previewItem}>
                  <span style={styles.previewLabel}>Food Items:</span>
                  <div style={styles.previewValue}>
                    {selectedFoodTypes.map(type => (
                      <div key={type} style={{ marginBottom: 4 }}>• {type} ({quantities[type]})</div>
                    ))}
                  </div>
                </div>
                <div style={styles.previewItem}>
                  <span style={styles.previewLabel}>Description:</span>
                  <span style={styles.previewValue}>{formData.description}</span>
                </div>
                <div style={styles.previewItem}>
                  <span style={styles.previewLabel}>Pickup:</span>
                  <span style={styles.previewValue}>{formData.expiry_date} at {formData.pickup_time}</span>
                </div>
                <div style={styles.previewItem}>
                  <span style={styles.previewLabel}>Location:</span>
                  <span style={styles.previewValue}>{formData.pickup_location}</span>
                </div>
                <div style={styles.previewItem}>
                  <span style={styles.previewLabel}>Contact:</span>
                  <span style={styles.previewValue}>{formData.contact_number}</span>
                </div>
                {imagePreview && (
                  <div style={styles.previewItem}>
                    <span style={styles.previewLabel}>Food Image:</span>
                    <div style={{ marginTop: '8px' }}>
                      <img
                        src={imagePreview}
                        alt="Food Preview"
                        style={{
                          width: '120px',
                          height: '120px',
                          borderRadius: '16px',
                          objectFit: 'cover',
                          border: '2px solid #f97316'
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>

              <div style={styles.previewActions}>
                <button
                  type="button"
                  className="secondary-btn"
                  style={styles.secondaryBtn}
                  onClick={() => setIsPreview(false)}
                >
                  Back to Edit
                </button>
                <button
                  type="button"
                  className="primary-btn"
                  style={styles.primaryBtn}
                  onClick={submitDonationToBackend}
                  disabled={loading}
                >
                  {loading ? 'Confirming...' : 'Confirm Donation'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div >
  );
}

const styles = {
  container: {
    display: "flex",
    height: "100vh",
    width: "100vw",
    background: "linear-gradient(135deg, #f7fee7 0%, #ecfccb 50%, #d9f99d 100%)",
    fontFamily: "'Outfit', sans-serif",
    overflow: "hidden",
    position: "fixed",
    top: 0,
    left: 0
  },
  main: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    width: "100%",
    height: "100vh"
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "28px 40px",
    background: "linear-gradient(135deg, #ffffff 0%, #f7fee7 50%, #ecfccb 100%)",
    borderBottom: "1px solid #d9f99d",
    boxShadow: "0 4px 20px rgba(132, 204, 22, 0.08)",
    flexShrink: 0,
    zIndex: 10
  },
  headerLeft: {
    display: "flex",
    alignItems: "center",
    gap: "20px"
  },
  menuBtn: {
    width: "48px",
    height: "48px",
    borderRadius: "14px",
    border: "2px solid #d9f99d",
    background: "linear-gradient(135deg, #ecfccb 0%, #ffffff 100%)",
    color: "#84cc16",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "all 0.3s ease",
    boxShadow: "0 4px 12px rgba(249, 115, 22, 0.1)"
  },
  pageTitle: {
    fontSize: "30px",
    fontWeight: "800",
    background: "linear-gradient(135deg, #4d7c0f 0%, #84cc16 100%)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    margin: "0 0 4px 0",
    letterSpacing: "-1px"
  },
  pageSubtitle: {
    fontSize: "14px",
    color: "#3f6212",
    margin: 0,
    fontWeight: "500"
  },
  headerRight: {
    display: "flex",
    gap: "12px",
    alignItems: "center"
  },
  iconBtn: {
    position: "relative",
    width: "48px",
    height: "48px",
    borderRadius: "14px",
    border: "2px solid #d9f99d",
    background: "linear-gradient(135deg, #ecfccb 0%, #ffffff 100%)",
    color: "#65a30d",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "all 0.3s ease",
    boxShadow: "0 4px 12px rgba(249, 115, 22, 0.1)"
  },
  notificationBadge: {
    position: "absolute",
    top: "-6px",
    right: "-6px",
    minWidth: "22px",
    height: "22px",
    borderRadius: "11px",
    background: "linear-gradient(135deg, #84cc16 0%, #4d7c0f 100%)",
    color: "#fff",
    fontSize: "10px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "800",
    border: "3px solid #fff",
    padding: "0 6px",
    boxShadow: "0 6px 16px rgba(132, 204, 22, 0.5)"
  },
  donorAvatarSmall: {
    width: "48px",
    height: "48px",
    background: "linear-gradient(135deg, #84cc16 0%, #4d7c0f 100%)",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "15px",
    fontWeight: "800",
    color: "#fff",
    boxShadow: "0 8px 24px rgba(249, 115, 22, 0.4)",
    cursor: "pointer",
    border: "2px solid rgba(255,255,255,0.3)",
    overflow: "hidden"
  },
  contentWrapper: {
    flex: 1,
    overflow: "hidden",
    position: "relative"
  },
  content: {
    height: "100%",
    overflowY: "auto",
    overflowX: "hidden",
    padding: "32px 40px",
    position: "relative",
    zIndex: 1
  },
  donateContainer: {
    display: "grid",
    gridTemplateColumns: "1.8fr 1fr",
    gap: "28px",
    alignItems: "start",
    maxWidth: "1400px",
    margin: "0 auto"
  },
  donateCard: {
    background: "#ffffff",
    padding: "40px",
    borderRadius: "24px",
    boxShadow: "0 8px 24px rgba(132, 204, 22, 0.1)",
    border: "1px solid rgba(132, 204, 22, 0.12)"
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "32px"
  },
  donateTitle: {
    fontSize: "24px",
    fontWeight: "800",
    color: "#111827",
    margin: "0 0 8px 0",
    letterSpacing: "-0.5px"
  },
  donateSubtitle: {
    fontSize: "14px",
    color: "#3f6212",
    margin: 0,
    lineHeight: "1.6"
  },
  sparkleIcon: {
    width: "48px",
    height: "48px",
    borderRadius: "12px",
    background: "linear-gradient(135deg, #f7fee7 0%, #ecfccb 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "20px"
  },
  formRow: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "20px"
  },
  formGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    position: "relative"
  },
  label: {
    fontSize: "14px",
    fontWeight: "600",
    color: "#3f6212"
  },
  customSelectTrigger: {
    padding: "14px 16px",
    border: "2px solid",
    background: "#ffffff",
    borderRadius: "12px",
    fontSize: "14px",
    cursor: "pointer",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    userSelect: "none",
    transition: "all 0.2s ease"
  },
  dropdownMenu: {
    position: "absolute",
    top: "calc(100% + 6px)",
    left: 0,
    right: 0,
    background: "#ffffff",
    borderRadius: "12px",
    border: "2px solid #d9f99d",
    boxShadow: "0 10px 25px -5px rgba(132, 204, 22, 0.15)",
    zIndex: 50,
    maxHeight: "300px",
    overflowY: "auto",
    padding: "8px"
  },
  dropdownItem: {
    padding: "10px 12px",
    borderRadius: "8px",
    fontSize: "14px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "10px",
    transition: "all 0.2s ease"
  },
  checkbox: {
    width: "18px",
    height: "18px",
    borderRadius: "4px",
    border: "2px solid",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "all 0.2s ease"
  },
  dynamicQuantitiesContainer: {
    padding: "16px",
    background: "linear-gradient(135deg, #f7fee7 0%, #ecfccb 100%)",
    borderRadius: "12px",
    border: "2px solid #d9f99d"
  },
  quantitiesGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
    gap: "16px"
  },
  quantityItem: {
    display: "flex",
    flexDirection: "column",
    gap: "6px"
  },
  quantityLabel: {
    fontSize: "13px",
    fontWeight: "600",
    color: "#3f6212"
  },
  quantityInput: {
    padding: "10px",
    border: "2px solid",
    borderRadius: "8px",
    fontSize: "13px",
    outline: "none",
    width: "100%",
    transition: "all 0.2s ease"
  },
  input: {
    padding: "14px",
    background: "#fff",
    border: "2px solid",
    borderRadius: "12px",
    fontSize: "14px",
    outline: "none",
    transition: "all 0.2s ease"
  },
  charCount: {
    textAlign: "right",
    fontSize: "11px",
    color: "#9ca3af",
    marginTop: "4px"
  },
  formActions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "16px",
    marginTop: "20px"
  },
  secondaryBtn: {
    padding: "12px 24px",
    background: "#fff",
    border: "2px solid #d9f99d",
    color: "#3f6212",
    borderRadius: "12px",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.2s ease"
  },
  primaryBtn: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "12px 32px",
    background: "linear-gradient(135deg, #84cc16 0%, #4d7c0f 100%)",
    border: "none",
    color: "#fff",
    borderRadius: "12px",
    fontSize: "14px",
    fontWeight: "700",
    cursor: "pointer",
    boxShadow: "0 6px 20px rgba(132, 204, 22, 0.4)",
    transition: "all 0.2s ease"
  },
  errorText: {
    fontSize: "12px",
    color: "#ef4444",
    marginTop: "4px",
    fontWeight: "500"
  },
  successMessage: {
    padding: "16px",
    borderRadius: "12px",
    background: "#f0fdf4",
    border: "1px solid #bbf7d0",
    color: "#166534",
    marginBottom: "20px",
    fontWeight: "600"
  },
  errorMessage: {
    padding: "16px",
    borderRadius: "12px",
    background: "#fef2f2",
    border: "1px solid #fee2e2",
    color: "#b91c1c",
    marginBottom: "20px",
    display: "flex",
    alignItems: "center",
    gap: "8px"
  },
  previewContainer: {
    animation: "fadeIn 0.3s ease-in-out"
  },
  previewTitle: {
    fontSize: "20px",
    fontWeight: "700",
    color: "#111827",
    margin: 0
  },
  previewGrid: {
    display: "grid",
    gridTemplateColumns: "1fr",
    gap: "16px",
    marginBottom: "28px"
  },
  previewItem: {
    display: "grid",
    gridTemplateColumns: "140px 1fr",
    gap: "12px",
    alignItems: "baseline"
  },
  previewLabel: {
    fontSize: "14px",
    color: "#3f6212",
    fontWeight: "500"
  },
  previewValue: {
    fontSize: "15px",
    color: "#111827",
    fontWeight: "600"
  },
  previewActions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "16px",
    marginTop: "24px"
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(17, 24, 39, 0.7)',
    backdropFilter: 'blur(4px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    animation: 'fadeIn 0.2s ease-out'
  },
  modalContent: {
    background: '#fff',
    borderRadius: '24px',
    padding: '32px',
    width: '90%',
    maxWidth: '550px',
    boxShadow: '0 25px 50px -12px rgba(132, 204, 22, 0.3)',
    position: 'relative',
    animation: 'slideInScale 0.3s ease-out'
  },
  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px'
  },
  closeModalBtn: {
    background: '#ecfccb',
    border: 'none',
    width: '36px',
    height: '36px',
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    color: '#365314',
    transition: 'all 0.2s ease'
  },
  toast: {
    position: 'fixed',
    bottom: '40px',
    right: '40px',
    padding: '16px 32px',
    borderRadius: '12px',
    color: '#fff',
    fontWeight: '700',
    fontSize: '15px',
    boxShadow: '0 10px 15px -3px rgba(132, 204, 22, 0.3)',
    zIndex: 2000,
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },
  recentSubmissionsSection: {
    marginTop: '32px'
  },
  recentSubmissionsTitle: {
    fontSize: '18px',
    fontWeight: '800',
    color: '#166534',
    marginBottom: '16px'
  },
  submissionsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    maxHeight: '450px',
    overflowY: 'auto',
    paddingRight: '4px'
  },
  submissionCard: {
    background: '#fff',
    borderRadius: '16px',
    padding: '16px',
    border: '2px solid #d9f99d',
    transition: 'all 0.3s ease',
    cursor: 'pointer'
  },
  submissionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '8px'
  },
  submissionType: {
    fontWeight: '700',
    fontSize: '14px',
    color: '#111827'
  },
  submissionStatus: {
    padding: '4px 8px',
    borderRadius: '8px',
    fontSize: '11px',
    fontWeight: '700',
    textTransform: 'uppercase'
  },
  submissionMeta: {
    display: 'flex',
    gap: '8px',
    fontSize: '12px',
    color: '#3f6212',
    fontWeight: '500'
  },
  emptyRecent: {
    fontSize: '14px',
    color: '#9ca3af',
    textAlign: 'center',
    padding: '20px'
  },
  tipsCard: {
    background: "linear-gradient(135deg, #f7fee7 0%, #ecfccb 100%)",
    borderRadius: "24px",
    padding: "32px",
    border: "2px solid #d9f99d",
    height: "fit-content"
  },
  tipsTitle: {
    fontSize: "18px",
    fontWeight: "800",
    color: "#4d7c0f",
    marginBottom: "20px"
  },
  tipsList: {
    listStyle: "none",
    padding: 0,
    margin: "0 0 32px 0",
    display: "flex",
    flexDirection: "column",
    gap: "16px"
  },
  tipItem: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    color: "#3f6212",
    fontSize: "14px",
    lineHeight: "1.5",
    transition: "all 0.3s ease"
  },
  tipBullet: {
    width: "24px",
    height: "24px",
    borderRadius: "50%",
    background: "#ffffff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "12px",
    color: "#84cc16",
    fontWeight: "bold",
    flexShrink: 0,
    border: "2px solid #d9f99d"
  },
  impactBox: {
    background: "#fff",
    borderRadius: "16px",
    padding: "20px",
    display: "flex",
    alignItems: "center",
    gap: "16px",
    boxShadow: "0 8px 24px rgba(132, 204, 22, 0.1)",
    marginBottom: "24px",
    border: "2px solid #d9f99d",
    transition: "all 0.3s ease"
  },
  impactText: {
    fontSize: "15px",
    fontWeight: "700",
    color: "#111827"
  },
  impactSubtext: {
    fontSize: "13px",
    color: "#3f6212"
  },
  statsBox: {
    display: "flex",
    background: "linear-gradient(135deg, #4d7c0f 0%, #84cc16 100%)",
    borderRadius: "16px",
    padding: "20px",
    color: "#fff",
    justifyContent: "space-around",
    alignItems: "center",
    transition: "all 0.3s ease",
    border: "1px solid rgba(255,255,255,0.2)"
  },
  statItem: {
    textAlign: "center"
  },
  statNumber: {
    fontSize: "20px",
    fontWeight: "800",
    marginBottom: "4px"
  },
  statLabel: {
    fontSize: "12px",
    opacity: 0.9
  },
  statDivider: {
    width: "1px",
    height: "40px",
    background: "rgba(255,255,255,0.2)"
  },
  notificationDropdown: {
    position: 'absolute',
    top: '100%',
    right: 0,
    marginTop: '12px',
    width: '340px',
    background: '#fff',
    borderRadius: '20px',
    boxShadow: '0 20px 60px rgba(132, 204, 22, 0.15)',
    border: '1px solid rgba(132, 204, 22, 0.12)',
    zIndex: 1000,
    overflow: 'hidden'
  },
  dropdownHeader: {
    padding: '20px',
    borderBottom: '2px solid #ecfccb',
    background: 'linear-gradient(135deg, #f7fee7, #ffffff)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  dropdownSubtitle: {
    margin: '4px 0 0 0',
    fontSize: '12px',
    color: '#3f6212',
    fontWeight: '600',
    opacity: 0.8
  },
  markAllReadBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '8px 14px',
    background: 'linear-gradient(135deg, #84cc16 0%, #4d7c0f 100%)',
    color: '#fff',
    border: 'none',
    borderRadius: '10px',
    fontSize: '12px',
    fontWeight: '700',
    cursor: 'pointer',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    boxShadow: '0 4px 12px rgba(132, 204, 22, 0.2)'
  },
  dropdownTitle: {
    margin: 0,
    fontSize: '16px',
    fontWeight: '800',
    background: "linear-gradient(135deg, #4d7c0f 0%, #84cc16 100%)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    letterSpacing: '-0.3px'
  },
  notificationList: {
    maxHeight: '400px',
    overflowY: 'auto'
  },
  notificationItem: {
    padding: '16px 18px',
    display: 'flex',
    gap: '14px',
    cursor: 'pointer',
    borderBottom: '1px solid #ecfccb',
    borderLeft: '3px solid transparent',
    transition: "all 0.3s ease"
  },
  notificationDot: {
    marginTop: '4px'
  },
  activeDot: {
    width: '10px',
    height: '10px',
    borderRadius: '50%',
    background: "linear-gradient(135deg, #84cc16, #4d7c0f)",
    boxShadow: '0 2px 8px rgba(132, 204, 22, 0.4)'
  },
  notificationText: {
    flex: 1
  },
  notificationMsg: {
    margin: '0 0 6px 0',
    fontSize: '13px',
    color: '#111827',
    lineHeight: '1.5',
    fontWeight: '600'
  },
  notificationTime: {
    fontSize: '11px',
    color: '#9ca3af',
    fontWeight: '500'
  },
  emptyNotifications: {
    padding: '40px 20px',
    textAlign: 'center'
  },
  notificationEmptyIcon: {
    width: "64px",
    height: "64px",
    background: "linear-gradient(135deg, #f7fee7, #ecfccb)",
    borderRadius: "20px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto 16px",
    border: "2px solid #d9f99d",
    boxShadow: "0 8px 20px rgba(132, 204, 22, 0.1)"
  },
  emptySubtext: {
    fontSize: "12px",
    color: "#9ca3af",
    margin: "4px 0 0 0",
    fontWeight: "500"
  },
  imageUploadContainer: {
    marginTop: '4px'
  },
  uploadPlaceholder: {
    height: '140px',
    border: '2px dashed #d9f99d',
    borderRadius: '16px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '12px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    background: '#ffffff',
    color: '#3f6212',
    fontSize: '14px',
    fontWeight: '600'
  },
  previewWrapper: {
    position: 'relative',
    width: 'fit-content'
  },
  imagePreview: {
    width: '140px',
    height: '140px',
    borderRadius: '16px',
    objectFit: 'cover',
    border: '2px solid #84cc16'
  },
  removeImageBtn: {
    position: 'absolute',
    top: '-10px',
    right: '-10px',
    width: '24px',
    height: '24px',
    borderRadius: '50%',
    background: '#ef4444',
    color: '#fff',
    border: '2px solid #fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    transition: 'all 0.2s ease'
  },
  donorAvatarSmall: {
    width: "48px",
    height: "48px",
    background: "linear-gradient(135deg, #84cc16 0%, #4d7c0f 100%)",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "15px",
    fontWeight: "800",
    color: "#fff",
    boxShadow: "0 8px 24px rgba(132, 204, 22, 0.4)",
    cursor: "pointer",
    border: "2px solid rgba(255,255,255,0.3)"
  }
};

export default DonateFoodPage;