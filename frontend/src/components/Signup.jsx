import { useState } from "react";
import { useNavigate } from "react-router-dom";

function Signup() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirm_password: "",
    first_name: "",
    last_name: "",
    phone: "",
    phone_country: "IN",
    address: "",
    role: "donor",
    aadhaar: "",
    organization_name: "",
  });

  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleChange = (e) => {
    const { name } = e.target;
    let value = e.target.value;

    if (name === "phone") {
      const countries = countryList;
      const max = (countries[formData.phone_country] && countries[formData.phone_country].max) || 10;
      value = value.replace(/\D/g, "").slice(0, max);
    }

    if (name === "aadhaar") {
      value = value.replace(/\D/g, "").slice(0, 12);
    }

    if (name === "phone_country") {
      const max = (countryList[value] && countryList[value].max) || 10;
      const nextPhone = (formData.phone || "").slice(0, max);
      setFormData({ ...formData, phone_country: value, phone: nextPhone });
    } else {
      setFormData({ ...formData, [name]: value });
    }

    setErrors((prev) => {
      const next = { ...prev };
      delete next[name];
      return next;
    });
  };

  const numericOnlyKeyDown = (e) => {
    const allowed = ["Backspace", "ArrowLeft", "ArrowRight", "Delete", "Tab"];
    if (allowed.includes(e.key)) return;
    if ((e.ctrlKey || e.metaKey) && (e.key === "v" || e.key === "c")) return;
    if (!/^[0-9]$/.test(e.key)) e.preventDefault();
  };

  const countryList = {
    IN: { dial: "+91", label: "India", max: 10 },
    US: { dial: "+1", label: "United States", max: 10 },
    UK: { dial: "+44", label: "United Kingdom", max: 10 },
    AU: { dial: "+61", label: "Australia", max: 9 },
  };

  const validateForm = () => {
    let err = {};

    if (!formData.first_name.trim())
      err.first_name = "First name required";

    if (!formData.last_name.trim())
      err.last_name = "Last name required";

    if (!formData.email || !formData.email.match(/^\S+@\S+\.\S+$/))
      err.email = "Valid email required";

    const phoneMax = (countryList[formData.phone_country] && countryList[formData.phone_country].max) || 10;
    if (!formData.phone || formData.phone.length !== phoneMax)
      err.phone = `Phone must be ${phoneMax} digits for ${countryList[formData.phone_country].label}`;

    if (!formData.address.trim())
      err.address = "Address required";

    const pwd = formData.password || "";
    const pwdRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>\/?]).{8,}$/;
    if (!pwd) {
      err.password = "Password required";
    } else if (!pwdRegex.test(pwd)) {
      err.password = "Password must be ≥8 chars, include an uppercase, number and symbol";
    }

    if (formData.password !== formData.confirm_password)
      err.confirm_password = "Passwords do not match";

    if (formData.role === "donor") {
      if (!formData.aadhaar || !formData.aadhaar.match(/^\d{12}$/))
        err.aadhaar = "Aadhaar must be 12 digits";
    }

    if (formData.role === "ngo") {
      if (!formData.organization_name.trim())
        err.organization_name = "Organization name required";
    }

    return err;
  };

  const inputStyle = (field) => ({
    ...styles.input,
    border: errors[field] ? "2px solid #ff6b6b" : styles.input.border,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    const validationErrors = validateForm();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      setMessage("Please fix the errors above");
      return;
    }

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/register/",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        }
      );

      const data = await response.json();

      if (response.ok) {
        setMessage("Registration successful — wait for admin approval");

        setErrors({});

        // Redirect to login after a short delay
        setTimeout(() => {
          navigate("/login");
        }, 2000);
      } else {
        setMessage(data.error || "Registration failed");
      }
    } catch {
      setMessage("Server error — backend not reachable");
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.leftPanel}>
        <div style={styles.logo}>
          <img src="/rebite_logo.png" alt="Rebite Logo" style={{ height: '60px' }} />
          <div style={styles.logoText}>Rebite</div>
        </div>
        <h1 style={styles.leftTitle}>
          Fighting Food Waste,<br />
          <span style={styles.greenText}>Feeding Communities</span>
        </h1>
        <p style={styles.leftSubtitle}>
          Connect surplus food from restaurants and stores with communities in need. Together, we can reduce waste and create a more sustainable future.
        </p>

      </div>

      <div style={styles.rightPanel}>
        <div style={styles.formWrapper}>
          <div style={styles.form}>
            <h2 style={styles.formTitle}>Create Account</h2>
            <p style={styles.formSubtitle}>Join us in fighting food waste</p>

            <div style={styles.inputGroup}>
              <select name="role" value={formData.role}
                onChange={handleChange} style={styles.select}>
                <option value="donor">Food Donor</option>
                <option value="ngo">Organization</option>
              </select>
            </div>

            {formData.role === "ngo" && (
              <div style={styles.inputGroup}>
                <input name="organization_name"
                  placeholder="Organization Name"
                  value={formData.organization_name}
                  onChange={handleChange}
                  style={inputStyle('organization_name')} />
                {errors.organization_name && <small style={styles.err}>{errors.organization_name}</small>}
              </div>
            )}

            <div style={{ display: "flex", gap: "12px" }}>
              <div style={{ flex: 1 }}>
                <div style={styles.inputGroup}>
                  <input name="first_name" placeholder="First Name"
                    value={formData.first_name}
                    onChange={handleChange}
                    style={inputStyle('first_name')} />
                  {errors.first_name && <small style={styles.err}>{errors.first_name}</small>}
                </div>
              </div>

              <div style={{ flex: 1 }}>
                <div style={styles.inputGroup}>
                  <input name="last_name" placeholder="Last Name"
                    value={formData.last_name}
                    onChange={handleChange}
                    style={inputStyle('last_name')} />
                  {errors.last_name && <small style={styles.err}>{errors.last_name}</small>}
                </div>
              </div>
            </div>

            <div style={styles.inputGroup}>
              <input name="email" placeholder="Email"
                value={formData.email}
                onChange={handleChange}
                style={inputStyle('email')} />
              {errors.email && <small style={styles.err}>{errors.email}</small>}
            </div>

            <div style={styles.inputGroup}>
              <div style={{ display: "flex", gap: "8px" }}>
                <select name="phone_country" value={formData.phone_country}
                  onChange={handleChange} style={{ ...styles.select, flex: "0 0 100px" }}>
                  {Object.keys(countryList).map((k) => (
                    <option key={k} value={k}>{countryList[k].dial}</option>
                  ))}
                </select>
                <input name="phone" placeholder="Phone"
                  value={formData.phone}
                  onChange={handleChange}
                  onKeyDown={numericOnlyKeyDown}
                  inputMode="numeric"
                  maxLength={countryList[formData.phone_country].max}
                  style={{ ...inputStyle('phone'), flex: 1 }} />
              </div>
              {errors.phone && <small style={styles.err}>{errors.phone}</small>}
            </div>

            <div style={styles.inputGroup}>
              <textarea name="address" placeholder="Address"
                value={formData.address}
                onChange={handleChange}
                style={{ ...inputStyle('address'), minHeight: "60px", resize: "vertical" }} />
              {errors.address && <small style={styles.err}>{errors.address}</small>}
            </div>

            {formData.role === "donor" && (
              <div style={styles.inputGroup}>
                <input name="aadhaar"
                  placeholder="Aadhaar Number"
                  value={formData.aadhaar}
                  onChange={handleChange}
                  onKeyDown={numericOnlyKeyDown}
                  inputMode="numeric"
                  maxLength={12}
                  style={inputStyle('aadhaar')} />
                {errors.aadhaar && <small style={styles.err}>{errors.aadhaar}</small>}
              </div>
            )}

            <div style={styles.inputGroup}>
              <div style={{ position: 'relative' }}>
                <input type={showPassword ? 'text' : 'password'} name="password"
                  placeholder="Password"
                  value={formData.password}
                  onChange={handleChange}
                  style={{ ...inputStyle('password'), paddingRight: "44px" }} />
                <button type="button" onClick={() => setShowPassword(s => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  style={styles.eyeButton}>
                  {showPassword ? (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" stroke="#6c757d" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                      <circle cx="12" cy="12" r="3" stroke="#6c757d" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M3 3l18 18" stroke="#6c757d" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M10.58 10.58A3 3 0 0 0 13.42 13.42" stroke="#6c757d" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M9.2 5.2C11.1 4.5 12.9 4 15 4c4 0 7 4 7 8s-3 8-7 8c-2.1 0-3.9-.5-5.8-1.2" stroke="#6c757d" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </button>
              </div>
              {errors.password && <small style={styles.err}>{errors.password}</small>}
            </div>

            <div style={styles.inputGroup}>
              <div style={{ position: 'relative' }}>
                <input type={showConfirm ? 'text' : 'password'} name="confirm_password"
                  placeholder="Confirm Password"
                  value={formData.confirm_password}
                  onChange={handleChange}
                  style={{ ...inputStyle('confirm_password'), paddingRight: "44px" }} />
                <button type="button" onClick={() => setShowConfirm(s => !s)}
                  aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                  style={styles.eyeButton}>
                  {showConfirm ? (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" stroke="#6c757d" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                      <circle cx="12" cy="12" r="3" stroke="#6c757d" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M3 3l18 18" stroke="#6c757d" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M10.58 10.58A3 3 0 0 0 13.42 13.42" stroke="#6c757d" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M9.2 5.2C11.1 4.5 12.9 4 15 4c4 0 7 4 7 8s-3 8-7 8c-2.1 0-3.9-.5-5.8-1.2" stroke="#6c757d" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </button>
              </div>
              {errors.confirm_password && <small style={styles.err}>{errors.confirm_password}</small>}
            </div>

            <button onClick={handleSubmit} style={styles.button}>Sign Up</button>

            {message && (
              <p style={message.includes('successful') ? styles.successMessage : styles.errorMessage}>
                {message}
              </p>
            )}

            <p style={styles.signupText}>
              Already have an account? <a href="/login" style={styles.signupLink}>Login</a>
            </p>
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
    background: "#f8f9fa",
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    overflow: "hidden",
  },
  leftPanel: {
    flex: "1",
    background: "linear-gradient(135deg, #1a2332 0%, #0f1419 100%)",
    padding: "60px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    color: "#fff",
    overflow: "hidden",
  },
  logo: {
    display: "flex",
    alignItems: "center",
    marginBottom: "40px",
    gap: "0px",
  },
  logoText: {
    fontSize: "32px",
    fontWeight: "500",
    letterSpacing: "-0.5px",
    marginLeft: "-8px",
    color: "#00D563",
    fontFamily: "'Outfit', sans-serif"
  },
  leftTitle: {
    fontSize: "38px",
    fontWeight: "bold",
    lineHeight: "1.3",
    marginBottom: "20px",
  },
  greenText: {
    color: "#00D563",
  },
  leftSubtitle: {
    fontSize: "16px",
    color: "#a8b3c1",
    lineHeight: "1.6",
    maxWidth: "450px",
    marginBottom: "50px",
  },
  statsContainer: {
    display: "flex",
    gap: "40px",
    flexWrap: "wrap",
  },
  stat: {
    display: "flex",
    flexDirection: "column",
  },
  statNumber: {
    fontSize: "32px",
    fontWeight: "bold",
    color: "#00D563",
    marginBottom: "8px",
  },
  statLabel: {
    fontSize: "14px",
    color: "#a8b3c1",
  },
  rightPanel: {
    flex: "1",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "40px",
    overflow: "auto",
    backgroundColor: "#f8f9fa",
  },
  formWrapper: {
    width: "100%",
    maxWidth: "480px",
    maxHeight: "100%",
    overflowY: "auto",
  },
  form: {
    background: "#fff",
    padding: "50px",
    width: "100%",
    borderRadius: "12px",
    boxShadow: "0 4px 24px rgba(0, 0, 0, 0.08)",
  },
  formTitle: {
    fontSize: "32px",
    fontWeight: "bold",
    color: "#1a2332",
    marginBottom: "8px",
  },
  formSubtitle: {
    fontSize: "14px",
    color: "#6c757d",
    marginBottom: "35px",
  },
  inputGroup: {
    marginBottom: "20px",
  },
  input: {
    width: "100%",
    padding: "14px 16px",
    fontSize: "14px",
    border: "2px solid #e1e8ed",
    borderRadius: "8px",
    outline: "none",
    transition: "all 0.3s ease",
    backgroundColor: "#fff",
    boxSizing: "border-box",
  },
  select: {
    width: "100%",
    padding: "14px 16px",
    fontSize: "14px",
    border: "2px solid #e1e8ed",
    borderRadius: "8px",
    outline: "none",
    transition: "all 0.3s ease",
    backgroundColor: "#fff",
    boxSizing: "border-box",
  },
  eyeButton: {
    position: 'absolute',
    right: '12px',
    top: '50%',
    transform: 'translateY(-50%)',
    border: 'none',
    background: 'transparent',
    padding: '6px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  button: {
    width: "100%",
    padding: "14px",
    fontSize: "16px",
    fontWeight: "600",
    color: "#fff",
    background: "#00D563",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    transition: "all 0.3s ease",
    marginTop: "10px",
  },
  successMessage: {
    marginTop: "20px",
    padding: "12px",
    backgroundColor: "#d4edda",
    color: "#155724",
    borderRadius: "8px",
    fontSize: "14px",
    textAlign: "center",
  },
  errorMessage: {
    marginTop: "20px",
    padding: "12px",
    backgroundColor: "#f8d7da",
    color: "#721c24",
    borderRadius: "8px",
    fontSize: "14px",
    textAlign: "center",
  },
  signupText: {
    marginTop: "25px",
    textAlign: "center",
    fontSize: "14px",
    color: "#6c757d",
  },
  signupLink: {
    color: "#00D563",
    textDecoration: "none",
    fontWeight: "600",
  },
  err: {
    color: "#ff6b6b",
    fontSize: "12px",
    display: "block",
    marginTop: "4px",
  }
};

export default Signup;