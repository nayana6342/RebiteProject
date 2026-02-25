import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { X } from "lucide-react";
import UserContext from '../contexts/UserContext';

function Login() {

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [message, setMessage] = useState("");
  const [reason, setReason] = useState("");
  const [isError, setIsError] = useState(false);

  const navigate = useNavigate();
  const { setUser } = useContext(UserContext);
  const [isHovered, setIsHovered] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setReason("");
    setIsError(false);

    try {
      const response = await fetch("http://127.0.0.1:8000/api/login/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        if (data.token) {
          localStorage.setItem('authToken', data.token);
        }

        setUser({
          id: data.id,
          email: data.email,
          name: data.name,
          phone: data.phone,
          role: data.role,
          profile_picture: data.profile_picture
        });

        if (data.role === "admin") {
          navigate("/admin-dashboard");
        } else if (data.role === "donor") {
          navigate("/donor-dashboard");
        } else if (data.role === "ngo") {
          navigate("/ngo-dashboard");
        }
      } else {
        setMessage(data.error);
        setReason(data.reason || "");
        setIsError(true);
      }

    } catch (err) {
      setMessage("Server error");
      setIsError(true);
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
            <h2 style={styles.formTitle}>Login</h2>
            <p style={styles.formSubtitle}>Welcome back! Please enter your details</p>

            <button
              onClick={() => navigate("/")}
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
              style={{
                ...styles.closeButton,
                ...(isHovered ? styles.closeButtonHover : {})
              }}
              aria-label="Close and return to home"
            >
              <X size={20} />
            </button>

            <div style={styles.inputGroup}>
              <input
                type="email"
                name="email"
                placeholder="Email"
                value={formData.email}
                onChange={handleChange}
                required
                style={styles.input}
              />
            </div>

            <div style={styles.inputGroup}>
              <input
                type="password"
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
                required
                style={styles.input}
              />
            </div>

            <button onClick={handleSubmit} style={styles.button}>Login</button>

            {message && (
              <div style={isError ? styles.errorMessage : styles.successMessage}>
                <div style={{ fontWeight: '700', marginBottom: reason ? '4px' : '0' }}>{message}</div>
                {reason && (
                  <div style={styles.reasonContainer}>
                    <span style={styles.reasonLabel}>Reason:</span> {reason}
                  </div>
                )}
                {reason && (
                  <div style={styles.registerAgain}>
                    Please register again with corrected details.
                  </div>
                )}
              </div>
            )}

            <p style={styles.signupText}>
              Don't have an account? <a href="/signup" style={styles.signupLink}>Sign Up</a>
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
    overflow: "hidden",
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
    position: "relative",
  },
  closeButton: {
    position: "absolute",
    top: "20px",
    right: "20px",
    background: "none",
    border: "none",
    color: "#6c757d",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "8px",
    borderRadius: "50%",
    transition: "all 0.2s ease",
  },
  closeButtonHover: {
    background: "#f8f9fa",
    color: "#1a2332",
    transform: "rotate(90deg)",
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
  rememberForgot: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "25px",
  },
  rememberLabel: {
    display: "flex",
    alignItems: "center",
    cursor: "pointer",
  },
  checkbox: {
    width: "16px",
    height: "16px",
    marginRight: "8px",
    cursor: "pointer",
  },
  rememberText: {
    fontSize: "14px",
    color: "#6c757d",
  },
  forgotLink: {
    fontSize: "14px",
    color: "#00D563",
    textDecoration: "none",
    fontWeight: "600",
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
    padding: "16px",
    backgroundColor: "#fff5f5",
    color: "#c53030",
    borderRadius: "12px",
    fontSize: "14px",
    textAlign: "center",
    border: "1px solid #feb2b2",
    display: "flex",
    flexDirection: "column",
    gap: "4px"
  },
  reasonContainer: {
    fontSize: "13px",
    color: "#742a2a",
    background: "rgba(254, 178, 178, 0.2)",
    padding: "8px 12px",
    borderRadius: "8px",
    marginTop: "8px",
    fontWeight: "500"
  },
  reasonLabel: {
    fontWeight: "700",
    color: "#c53030",
    marginRight: "4px"
  },
  registerAgain: {
    fontSize: "12px",
    color: "#9b2c2c",
    marginTop: "4px",
    fontStyle: "italic"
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
};

export default Login;