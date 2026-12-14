import { useEffect, useState } from "react";

import "./App.css";

const styles = {

  container: {

    minHeight: "100vh",

    background: "#f4f7fb",

    display: "flex",

    alignItems: "center",

    justifyContent: "center",

    padding: "40px 20px",

  },

  card: {

    width: "100%",

    maxWidth: "480px",

    background: "#ffffff",

    borderRadius: "16px",

    padding: "36px",

    boxShadow: "0 12px 35px rgba(15, 23, 42, 0.12)",

    border: "1px solid #e2e8f0",

  },

  input: {

    width: "100%",

    padding: "13px 14px",

    marginTop: "7px",

    marginBottom: "18px",

    border: "1px solid #cbd5e1",

    borderRadius: "8px",

    fontSize: "15px",

    outline: "none",

    background: "#ffffff",

    color: "#0f172a",

  },

  primaryButton: {

    width: "100%",

    padding: "13px 18px",

    border: "none",

    borderRadius: "8px",

    background: "#1769aa",

    color: "#ffffff",

    fontSize: "15px",

    fontWeight: "700",

    cursor: "pointer",

    marginTop: "8px",

  },

  linkButton: {

    border: "none",

    background: "transparent",

    color: "#1769aa",

    fontWeight: "700",

    cursor: "pointer",

    padding: "0",

  },

  backButton: {

    border: "1px solid #cbd5e1",

    background: "#ffffff",

    color: "#334155",

    borderRadius: "8px",

    padding: "10px 18px",

    cursor: "pointer",

    fontWeight: "600",

  },

};

const AUTH_URL = "http://localhost:8081/api/auth";

const COMPLAINT_URL = "http://127.0.0.1:8080/api/complaints";

const AI_URL = "http://127.0.0.1:5000";

function App() {

  // =========================================================

  // PAGE / AUTH STATE

  // =========================================================

  const [page, setPage] = useState("home");

  const [user, setUser] = useState(

    JSON.parse(localStorage.getItem("citizenUser")) || null

  );

  // =========================================================

  // LOGIN / REGISTER STATE

  // =========================================================

  const [loginEmail, setLoginEmail] = useState("");

  const [loginPassword, setLoginPassword] = useState("");

  const [showLoginPassword, setShowLoginPassword] = useState(false);

  const [registerName, setRegisterName] = useState("");

  const [registerEmail, setRegisterEmail] = useState("");

  const [registerPassword, setRegisterPassword] = useState("");

  // =========================================================

  // COMPLAINT STATE

  // =========================================================

  const [title, setTitle] = useState("");

  const [description, setDescription] = useState("");

  const [address, setAddress] = useState("");

  const [latitude, setLatitude] = useState("");

  const [longitude, setLongitude] = useState("");

  const [image, setImage] = useState(null);

  const [imagePreviewUrl, setImagePreviewUrl] = useState("");


  // Create a temporary URL so the selected image can be previewed.
  useEffect(() => {
    if (!image) {
      setImagePreviewUrl("");
      return undefined;
    }

    const previewUrl = URL.createObjectURL(image);
    setImagePreviewUrl(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [image]);

  const [aiAnalysis, setAiAnalysis] = useState(null);

  const [analyzingImage, setAnalyzingImage] = useState(false);

  const [gettingLocation, setGettingLocation] = useState(false);

  const [locationAddress, setLocationAddress] = useState("");

  const [locationError, setLocationError] = useState("");

  const [complaints, setComplaints] = useState([]);

  const [loadingComplaints, setLoadingComplaints] = useState(false);

  // =========================================================

  // LOGIN

  // =========================================================

  const handleLogin = async (e, loginType) => {

    e.preventDefault();

    try {

      const response = await fetch(`${AUTH_URL}/login`, {

        method: "POST",

        headers: {

          "Content-Type": "application/json",

        },

        body: JSON.stringify({

          email: loginEmail,

          password: loginPassword,

        }),

      });

      const result = await response.json();

      if (!response.ok) {

        throw new Error(result.message || "Login failed");

      }

      // Government Admin

      if (loginType === "GOVERNMENT") {

        if (result.role !== "GOVERNMENT_ADMIN") {

          alert("This account is not a Government Admin account.");

          return;

        }

        localStorage.setItem("governmentUser", JSON.stringify(result));

        window.location.href = "http://localhost:5174";

        return;

      }

      // Citizen

      if (loginType === "CITIZEN") {

        if (result.role !== "CITIZEN") {

          alert("Please use the Government Admin login.");

          return;

        }

        localStorage.setItem("citizenUser", JSON.stringify(result));

        setUser(result);

        setPage("citizen-home");

        setLoginEmail("");

        setLoginPassword("");

      }

    } catch (error) {

      console.error("Login failed:", error);

      alert(error.message || "Login failed. Please check your credentials.");

    }

  };

  // =========================================================

  // CITIZEN REGISTER

  // =========================================================

  const handleRegister = async (e) => {

    e.preventDefault();

    try {

      const response = await fetch(`${AUTH_URL}/register`, {

        method: "POST",

        headers: {

          "Content-Type": "application/json",

        },

        body: JSON.stringify({

          name: registerName,

          email: registerEmail,

          password: registerPassword,

        }),

      });

      const result = await response.json();

      if (!response.ok) {

        throw new Error(result.message || "Registration failed");

      }

      alert("Citizen registration successful! Please login.");

      setRegisterName("");

      setRegisterEmail("");

      setRegisterPassword("");

      setPage("citizen-login");

    } catch (error) {

      console.error("Registration failed:", error);

      alert(error.message || "Registration failed.");

    }

  };

  // =========================================================

  // LOGOUT

  // =========================================================

  const handleLogout = () => {

    localStorage.removeItem("citizenUser");

    setUser(null);

    setPage("home");

  };

  // =========================================================

  // SUBMIT COMPLAINT

  // =========================================================

  //&#x20;

  const handleAnalyzeImage = async (selectedImage = image) => {

    if (!selectedImage) return;



    setAnalyzingImage(true);

    setAiAnalysis(null);



    try {

      const formData = new FormData();

      formData.append("image", selectedImage);



      const response = await fetch(`${AI_URL}/analyze-image`, {

        method: "POST",

        body: formData,

      });



      const result = await response.json().catch(() => ({}));



      if (!response.ok) {

        throw new Error(

          result.error || result.message || `AI service returned HTTP ${response.status}`

        );

      }



      setAiAnalysis(result);



      if (result.prediction_status === "RECAPTURE_REQUIRED") {

        alert("The image is too dark, small, or unclear. Please capture a clearer image.");

        return;

      }



      if (result.complaint_draft) {

        setTitle(result.complaint_draft.title || "");

        setDescription(result.complaint_draft.description || "");

      }



      if (result.needs_human_review) {

        alert("The AI suggestion may be uncertain. Please verify and edit the complaint before submitting.");

      }

    } catch (error) {

      console.error("AI image analysis failed:", error);

      alert(

        `Unable to analyze the image: ${error.message}. Confirm the Flask AI service is running on port 5000 and check the browser console if needed.`

      );

    } finally {

      setAnalyzingImage(false);

    }

  };



  const handleImageSelected = (selectedImage) => {

    setImage(selectedImage);

    setAiAnalysis(null);



    if (selectedImage) {

      // Analyze the selected/captured image automatically.

      handleAnalyzeImage(selectedImage);

    }

  };



  const handleGetLocation = () => {

    if (!navigator.geolocation) {

      setLocationError("Geolocation is not supported by this browser.");

      return;

    }



    setGettingLocation(true);

    setLocationError("");



    navigator.geolocation.getCurrentPosition(

      async (position) => {

        const lat = position.coords.latitude;

        const lon = position.coords.longitude;

        setLatitude(String(lat));

        setLongitude(String(lon));



        try {

          const url = new URL("https://nominatim.openstreetmap.org/reverse");

          url.search = new URLSearchParams({

            format: "jsonv2",

            lat: String(lat),

            lon: String(lon),

            zoom: "18",

            addressdetails: "1",

          }).toString();



          const response = await fetch(url.toString());

          if (!response.ok) {

            throw new Error(`Address lookup returned HTTP ${response.status}`);

          }



          const result = await response.json();

          const readableAddress = result.display_name || "";

          if (readableAddress) {

            setAddress(readableAddress);

            setLocationAddress(readableAddress);

            setLocationError("");

          } else {

            setLocationError(

              "GPS coordinates were captured, but no readable address was found. Please enter the address manually."

            );

          }

        } catch (error) {

          console.error("Reverse geocoding failed:", error);

          setLocationError(

            "GPS coordinates were captured, but address lookup failed. Enter the address manually or use the Maps link."

          );

        } finally {

          setGettingLocation(false);

        }

      },

      (error) => {

        setGettingLocation(false);

        const messages = {

          1: "Location permission was denied. Please allow location access in your browser.",

          2: "Your location could not be determined. Please try again.",

          3: "Location request timed out. Please try again.",

        };

        setLocationError(messages[error.code] || "Unable to retrieve your location.");

      },

      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 }

    );

  };



  const handleSubmit = async (e) => {

    e.preventDefault();

    if (!user) {

      alert("Please login before submitting a complaint.");

      setPage("citizen-login");

      return;

    }

    try {

      const complaint = {

        title: title,

        description: description,

        address: address,

        latitude: latitude ? Number(latitude) : null,

        longitude: longitude ? Number(longitude) : null,

        citizenEmail: user.email,

      };

      const formData = new FormData();

      formData.append(

        "complaint",

        new Blob([JSON.stringify(complaint)], {

          type: "application/json",

        })

      );

      if (image) {

        formData.append("image", image);

      }

      const response = await fetch(`${COMPLAINT_URL}/with-image`, {

        method: "POST",

        body: formData,

      });

      if (!response.ok) {

        throw new Error(`Server returned ${response.status}`);

      }

      const result = await response.json();

      console.log("Complaint submitted successfully:", result);

      alert(

        `Complaint submitted successfully!\n\n` +

          `Complaint ID: ${result.id}\n` +

          `Category: ${result.category}\n` +

          `Severity: ${result.severity}\n` +

          `Priority: ${result.priorityScore}`

      );

      setTitle("");

      setDescription("");

      setAddress("");

      setLatitude("");

      setLongitude("");

      setImage(null);

      setAiAnalysis(null);

      setLocationAddress("");

      setLocationError("");

      setPage("my-complaints");

    } catch (error) {

      console.error("Complaint submission failed:", error);

      alert("Complaint submission failed. Check the browser console.");

    }

  };

  // =========================================================

  // LOAD COMPLAINTS

  // =========================================================

  const loadMyComplaints = async () => {

    if (!user?.email) {

      return;

    }

    setLoadingComplaints(true);

    try {

      const response = await fetch(

        `${COMPLAINT_URL}/citizen?email=${encodeURIComponent(user.email)}`

      );

      if (!response.ok) {

        throw new Error(`Server returned ${response.status}`);

      }

      const data = await response.json();

      setComplaints(data);

    } catch (error) {

      console.error("Failed to load citizen complaints:", error);

      alert("Unable to load complaint history.");

    } finally {

      setLoadingComplaints(false);

    }

  };

  useEffect(() => {

    if (page === "my-complaints" && user) {

      loadMyComplaints();

    }

  }, [page, user]);

  // =========================================================

  // PUBLIC HEADER

  // =========================================================

  const PublicHeader = () => (

    <header className="gov-header">

      <div className="gov-header-inner">

        <div

          className="brand"

          onClick={() => setPage(user ? "citizen-home" : "home")}

        >

          <div className="brand-emblem">🏛️</div>

          <div className="brand-text">

            <span className="brand-small">DIGITAL CIVIC SERVICES</span>

            <strong>Public Complaint Portal</strong>

          </div>

        </div>

        <nav className="public-nav">

          <button onClick={() => setPage("home")}>Home</button>

          {!user && (

            <>

              <button onClick={() => setPage("citizen-login")}>

                Citizen Login

              </button>

              <button

              className="nav-government-login"

              onClick={() => setPage("government-login")}

              >

                Government Admin Login

              </button>

              <button

                className="nav-register"

                onClick={() => setPage("citizen-register")}

              >

                Register

              </button>

            </>

          )}

          {user && (

            <button onClick={() => setPage("citizen-home")}>

              Citizen Portal

            </button>

          )}

        </nav>

      </div>

    </header>

  );

  // =========================================================

  // CITIZEN HEADER

  // =========================================================

  const CitizenHeader = () => (

    <header className="gov-header citizen-header">

      <div className="gov-header-inner">

        <div className="brand" onClick={() => setPage("citizen-home")}>

          <div className="brand-emblem">🏛️</div>

          <div className="brand-text">

            <span className="brand-small">DIGITAL CIVIC SERVICES</span>

            <strong>Citizen Portal</strong>

          </div>

        </div>

        <nav className="public-nav">

          <button onClick={() => setPage("citizen-home")}>Dashboard</button>

          <button onClick={() => setPage("submit-complaint")}>

            Report Issue

          </button>

          <button onClick={() => setPage("my-complaints")}>

            My Complaints

          </button>

          <button onClick={() => setPage("contact")}>Support</button>

          <button className="nav-logout" onClick={handleLogout}>

            Logout

          </button>

        </nav>

      </div>

    </header>

  );

  // =========================================================

  // HOME PAGE

  // =========================================================

  if (page === "home") {

    return (

      <div className="app-shell">

        <PublicHeader />

        <main>

          <section className="hero-section">

            <div className="hero-overlay">

              <div className="hero-content">

                <div className="hero-badge">

                  <span>●</span> SMART GOVERNANCE PLATFORM

                </div>

                <h1>

                  Report. Track.

                  <br />

                  <span>Improve Your Community.</span>

                </h1>

                <p>

                  A digital public complaint platform that uses Artificial

                  Intelligence to classify, analyze and prioritize civic

                  complaints for faster government action.

                </p>

                <div className="hero-actions">

                  <button

                    className="btn btn-primary btn-large"

                    onClick={() => setPage("citizen-login")}

                  >

                    Report a Civic Issue

                    <span>→</span>

                  </button>

                  <button

                    className="btn btn-outline btn-large"

                    onClick={() => setPage("citizen-register")}

                  >

                    Create Citizen Account

                  </button>

                </div>

                <div className="hero-trust">

                  <span>✓ AI-assisted prioritization</span>

                  <span>✓ Complaint tracking</span>

                  <span>✓ Secure citizen access</span>

                </div>

              </div>

            </div>

          </section>

          <section className="stats-strip">

            <div className="stat-item">

              <div className="stat-icon">📝</div>

              <div>

                <strong>Easy Reporting</strong>

                <span>Submit civic issues online</span>

              </div>

            </div>

            <div className="stat-item">

              <div className="stat-icon">🤖</div>

              <div>

                <strong>AI-Powered</strong>

                <span>Smart complaint analysis</span>

              </div>

            </div>

            <div className="stat-item">

              <div className="stat-icon">📍</div>

              <div>

                <strong>Location Support</strong>

                <span>Help identify issue locations</span>

              </div>

            </div>

            <div className="stat-item">

              <div className="stat-icon">📊</div>

              <div>

                <strong>Track Progress</strong>

                <span>Monitor your complaints</span>

              </div>

            </div>

          </section>

          <section className="section-container">

            <div className="section-heading">

              <span>HOW IT WORKS</span>

              <h2>Making civic reporting simpler</h2>

              <p>

                Report local problems digitally and allow the system to help

                government teams prioritize them efficiently.

              </p>

            </div>

            <div className="process-grid">

              <div className="process-card">

                <div className="process-number">01</div>

                <div className="process-icon">📝</div>

                <h3>Submit Complaint</h3>

                <p>

                  Describe the civic issue and optionally provide an image and

                  location.

                </p>

              </div>

              <div className="process-card">

                <div className="process-number">02</div>

                <div className="process-icon">🤖</div>

                <h3>AI Analysis</h3>

                <p>

                  AI analyzes the complaint category, severity, duplicate

                  status and priority.

                </p>

              </div>

              <div className="process-card">

                <div className="process-number">03</div>

                <div className="process-icon">🏢</div>

                <h3>Department Routing</h3>

                <p>

                  Complaints are associated with the appropriate civic

                  department.

                </p>

              </div>

              <div className="process-card">

                <div className="process-number">04</div>

                <div className="process-icon">📊</div>

                <h3>Track Progress</h3>

                <p>

                  Citizens can view submitted complaints and their current

                  status.

                </p>

              </div>

            </div>

          </section>

          <section className="ai-section">

            <div className="ai-content">

              <div className="ai-label">ARTIFICIAL INTELLIGENCE</div>

              <h2>Smarter prioritization for civic complaints</h2>

              <p>

                The platform uses AI-based text and image analysis to help

                identify complaint categories, estimate severity and support

                intelligent prioritization.

              </p>

              <div className="ai-features">

                <span>✓ Complaint Classification</span>

                <span>✓ Severity Prediction</span>

                <span>✓ Duplicate Detection</span>

                <span>✓ Image Analysis</span>

              </div>

            </div>

            <div className="ai-visual">

              <div className="ai-circle">

                <span>AI</span>

              </div>

              <div className="ai-mini-card ai-card-one">

                <span>Category</span>

                <strong>Analyzed</strong>

              </div>

              <div className="ai-mini-card ai-card-two">

                <span>Severity</span>

                <strong>Predicted</strong>

              </div>

              <div className="ai-mini-card ai-card-three">

                <span>Priority</span>

                <strong>Calculated</strong>

              </div>

            </div>

          </section>

          <section className="cta-section">

            <div>

              <span className="cta-label">BE A PART OF SMART GOVERNANCE</span>

              <h2>Have a civic issue to report?</h2>

              <p>

                Create an account and submit your complaint through the digital

                public complaint portal.

              </p>

            </div>

            <button

              className="btn btn-white"

              onClick={() => setPage("citizen-register")}

            >

              Get Started →

            </button>

          </section>

        </main>

        <Footer />

      </div>

    );

  }

  // =========================================================

  // CITIZEN REGISTER

  // =========================================================

  if (page === "citizen-register") {

    return (

      <div className="app-shell auth-shell">

        <PublicHeader />

        <main className="auth-page">

          <div className="auth-info">

            <div className="auth-emblem">🏛️</div>

            <span className="auth-kicker">CITIZEN SERVICES</span>

            <h1>Create your citizen account</h1>

            <p>

              Register once to report civic issues, monitor complaint progress

              and access your complaint history.

            </p>

            <div className="auth-benefits">

              <div>

                <span>✓</span>

                Submit civic complaints online

              </div>

              <div>

                <span>✓</span>

                Track complaint status

              </div>

              <div>

                <span>✓</span>

                Access your complaint history

              </div>

            </div>

          </div>

          <div className="auth-card">

            <div className="auth-card-header">

              <span className="form-icon">👤</span>

              <div>

                <span>NEW ACCOUNT</span>

                <h2>Citizen Registration</h2>

              </div>

            </div>

            <form onSubmit={handleRegister} className="modern-form">

              <div className="form-group">

                <label>Full Name</label>

                <input

                  type="text"

                  value={registerName}

                  onChange={(e) => setRegisterName(e.target.value)}

                  placeholder="Enter your full name"

                  required

                />

              </div>

              <div className="form-group">

                <label>Email Address</label>

                <input

                  type="email"

                  value={registerEmail}

                  onChange={(e) => setRegisterEmail(e.target.value)}

                  placeholder="you@example.com"

                  required

                />

              </div>

              <div className="form-group">

                <label>Password</label>

                <input

                  type="password"

                  value={registerPassword}

                  onChange={(e) => setRegisterPassword(e.target.value)}

                  placeholder="Create a secure password"

                  required

                />

              </div>

              <button type="submit" className="btn btn-primary btn-full">

                Create Account →

              </button>

            </form>

            <div className="auth-switch">

              Already registered?

              <button onClick={() => setPage("citizen-login")}>

                Sign in

              </button>

            </div>

            <button

              className="text-back"

              onClick={() => setPage("home")}

            >

              ← Back to home

            </button>

          </div>

        </main>

        <Footer />

      </div>

    );

  }

  // =========================================================

  // CITIZEN LOGIN

  // =========================================================

  if (page === "citizen-login") {

    return (

      <div className="app-shell auth-shell">

        <PublicHeader />

        <main className="auth-page">

          <div className="auth-info">

            <div className="auth-emblem">🔐</div>

            <span className="auth-kicker">SECURE CITIZEN ACCESS</span>

            <h1>Welcome back</h1>

            <p>

              Sign in to access your citizen dashboard, submit complaints and

              track existing requests.

            </p>

            <div className="security-box">

              <span>🔒</span>

              <div>

                <strong>Secure Access</strong>

                <p>Your account information is protected.</p>

              </div>

            </div>

          </div>

          <div className="auth-card">

            <div className="auth-card-header">

              <span className="form-icon">🔑</span>

              <div>

                <span>CITIZEN PORTAL</span>

                <h2>Sign In</h2>

              </div>

            </div>

            <form

              onSubmit={(e) => handleLogin(e, "CITIZEN")}

              className="modern-form"

            >

              <div className="form-group">

                <label>Email Address</label>

                <input

                  type="email"

                  value={loginEmail}

                  onChange={(e) => setLoginEmail(e.target.value)}

                  placeholder="Enter your email"

                  required

                />

              </div>

              <div className="form-group">

                <label>Password</label>

                <div className="password-field">

                  <input

                  style={styles.input}

                  type={showLoginPassword ? "text" : "password"}

                  value={loginPassword}

                  onChange={(e) => setLoginPassword(e.target.value)}

                  required

                  />

                  <button

                  type="button"

                  className="show-password-button"

                  onClick={() =>

                    setShowLoginPassword((current) => !current)

                  }

                  >

                    {showLoginPassword ? "Hide" : "Show"}

                  </button>

                </div>

              </div>

              <button type="submit" className="btn btn-primary btn-full">

                Sign In →

              </button>

            </form>

            <div className="auth-switch">

              New citizen?

              <button onClick={() => setPage("citizen-register")}>

                Create account

              </button>

            </div>

            <button

              className="text-back"

              onClick={() => setPage("home")}

            >

              ← Back to home

            </button>

          </div>

        </main>

        <Footer />

      </div>

    );

  }

  // =========================================================

  // GOVERNMENT LOGIN

  // =========================================================

  if (page === "government-login") {

    return (

      <div className="app-shell auth-shell">

        <PublicHeader />

        <main className="auth-page government-auth">

          <div className="auth-info">

            <div className="auth-emblem">🏛️</div>

            <span className="auth-kicker">AUTHORIZED ACCESS</span>

            <h1>Government Administration</h1>

            <p>

              Authorized government personnel can access the complaint

              management dashboard and monitor civic service requests.

            </p>

            <div className="security-box">

              <span>🛡️</span>

              <div>

                <strong>Restricted Access</strong>

                <p>Authorized government personnel only.</p>

              </div>

            </div>

          </div>

          <div className="auth-card">

            <div className="auth-card-header">

              <span className="form-icon">🏢</span>

              <div>

                <span>ADMINISTRATION</span>

                <h2>Government Login</h2>

              </div>

            </div>

            <form

              onSubmit={(e) => handleLogin(e, "GOVERNMENT")}

              className="modern-form"

            >

              <div className="form-group">

                <label>Email Address</label>

                <input

                  type="email"

                  value={loginEmail}

                  onChange={(e) => setLoginEmail(e.target.value)}

                  placeholder="Government email"

                  required

                />

              </div>

              <div className="form-group">

                <label>Password</label>

                <div className="password-field">

                  <input

                  style={styles.input}

                  type={showLoginPassword ? "text" : "password"}

                  value={loginPassword}

                  onChange={(e) => setLoginPassword(e.target.value)}

                  required

                  />

                  <button

                  type="button"

                  className="show-password-button"

                  onClick={() =>

                    setShowLoginPassword((current) => !current)

                  }

                  >

                    {showLoginPassword ? "Hide" : "Show"}

                  </button>

                </div>

              </div>

              <button

                type="submit"

                className="btn btn-government btn-full"

              >

                Access Dashboard →

              </button>

            </form>

            <button

              className="text-back"

              onClick={() => setPage("home")}

            >

              ← Back to home

            </button>

          </div>

        </main>

        <Footer />

      </div>

    );

  }

  // =========================================================

  // CITIZEN HOME

  // =========================================================

  if (page === "citizen-home") {

    return (

      <div className="app-shell dashboard-shell">

        <CitizenHeader />

        <main className="citizen-dashboard">

          <section className="dashboard-welcome">

            <div>

              <span className="dashboard-kicker">CITIZEN DASHBOARD</span>

              <h1>

                Welcome back, {user?.name || "Citizen"}

              </h1>

              <p>

                Manage your civic complaints and stay informed about their

                progress.

              </p>

            </div>

            <div className="profile-chip">

              <div className="profile-avatar">

                {(user?.name || "C").charAt(0).toUpperCase()}

              </div>

              <div>

                <strong>{user?.name}</strong>

                <span>{user?.email}</span>

              </div>

            </div>

          </section>

          <section className="quick-actions">

            <button

              className="action-card action-primary"

              onClick={() => setPage("submit-complaint")}

            >

              <div className="action-icon">📝</div>

              <div>

                <span>REPORT AN ISSUE</span>

                <strong>Submit Complaint</strong>

                <small>Report a new civic problem</small>

              </div>

              <b>→</b>

            </button>

            <button

              className="action-card"

              onClick={() => setPage("my-complaints")}

            >

              <div className="action-icon">📋</div>

              <div>

                <span>YOUR REQUESTS</span>

                <strong>My Complaints</strong>

                <small>Track submitted complaints</small>

              </div>

              <b>→</b>

            </button>

            <button

              className="action-card"

              onClick={() => setPage("contact")}

            >

              <div className="action-icon">🎧</div>

              <div>

                <span>NEED ASSISTANCE?</span>

                <strong>Support Centre</strong>

                <small>Contact public complaint support</small>

              </div>

              <b>→</b>

            </button>

          </section>

          <section className="dashboard-info-grid">

            <div className="info-panel">

              <div className="panel-title">

                <span>🤖</span>

                <div>

                  <span>SMART ANALYSIS</span>

                  <h3>AI-assisted complaint processing</h3>

                </div>

              </div>

              <p>

                Every submitted complaint can be analyzed by the platform to

                identify its category, severity, duplicate status and priority

                for efficient civic service management.

              </p>

              <div className="tag-row">

                <span>Classification</span>

                <span>Severity</span>

                <span>Duplicate Detection</span>

                <span>Priority</span>

              </div>

            </div>

            <div className="info-panel">

              <div className="panel-title">

                <span>📍</span>

                <div>

                  <span>LOCATION SUPPORT</span>

                  <h3>Provide accurate issue details</h3>

                </div>

              </div>

              <p>

                Add the location or coordinates of a civic issue to help

                government teams understand where assistance is required.

              </p>

              <button

                className="panel-link"

                onClick={() => setPage("submit-complaint")}

              >

                Report an issue →

              </button>

            </div>

          </section>

        </main>

        <Footer />

      </div>

    );

  }

  // =========================================================

  // SUBMIT COMPLAINT

  // =========================================================

  if (page === "submit-complaint") {

    return (

      <div className="app-shell dashboard-shell">

        <CitizenHeader />

        <main className="form-page">

          <div className="page-heading">

            <div>

              <span className="dashboard-kicker">CITIZEN SERVICES</span>

              <h1>Report a Civic Issue</h1>

              <p>

                Provide accurate information so the complaint can be analyzed

                and routed efficiently.

              </p>

            </div>

            <div className="secure-indicator">🔒 Secure Submission</div>

          </div>

          <div className="complaint-layout">

            <section className="complaint-form-card">

              <div className="form-section-heading">

                <span className="section-icon">01</span>

                <div>

                  <h2>Complaint Details</h2>

                  <p>Tell us about the civic issue.</p>

                </div>

              </div>

              <form onSubmit={handleSubmit} className="modern-form">

                <div className="form-group">

                  <label>Complaint Title *</label>

                  <input

                    type="text"

                    value={title}

                    onChange={(e) => setTitle(e.target.value)}

                    placeholder="Example: Street light not working"

                    required

                  />

                </div>

                <div className="form-group">

                  <label>Complaint Description *</label>

                  <textarea

                    value={description}

                    onChange={(e) => setDescription(e.target.value)}

                    placeholder="Describe the issue clearly. Include important details such as the problem, duration and impact."

                    rows="6"

                    required

                  />

                </div>

                <div className="form-section-heading form-section-small">

                  <span className="section-icon">02</span>

                  <div>

                    <h2>Evidence</h2>

                    <p>Upload an image if available.</p>

                  </div>

                </div>

                <div className="upload-box">

                  <div className="upload-icon">📷</div>

                  <div>

                    <strong>

                      {image ? image.name : "Upload supporting image"}

                    </strong>

                    <p>

                      {image

                        ? "Image selected successfully."

                        : "JPG, JPEG or PNG images are supported."}

                    </p>

                  </div>



                  <div className="ai-image-actions" aria-live="polite">

                    {!image && <p>Select an image or use your camera to begin.</p>}



                    {image && analyzingImage && (

                      <p>🤖 AI is analyzing your image. Please wait...</p>

                    )}



                    {image && !analyzingImage && aiAnalysis && (

                      <p>✓ Image analysis completed. Review the suggested complaint details.</p>

                    )}

                  </div>



                  {aiAnalysis && (

                    <div className="ai-result-panel" aria-live="polite">

                      <h3>AI Image Analysis</h3>

                      <p>

                        <strong>Detected problem:</strong>{" "}

                        {aiAnalysis.problem_type || "Unknown"}

                      </p>

                      <p>

                        <strong>Category:</strong>{" "}

                        {aiAnalysis.category || "Unknown"}

                      </p>

                      {typeof aiAnalysis.score === "number" && (

                        <p>

                          <strong>Model score:</strong>{" "}

                          {(aiAnalysis.score * 100).toFixed(2)}%

                        </p>

                      )}

                      <p>

                        <strong>Image quality:</strong>{" "}

                        {aiAnalysis.image_quality?.usable

                        ? "Passed basic checks"

                        : "Needs attention"}

                      </p>

                      {aiAnalysis.image_quality?.warnings?.length > 0 && (

                        <p>

                          <strong>Warnings:</strong>{" "}

                          {aiAnalysis.image_quality.warnings.join(", ")}

                        </p>

                      )}

                      {aiAnalysis.needs_human_review && (

                        <p className="ai-review-warning">

                          Please verify the AI prediction before submitting.

                        </p>

                      )}

                      {aiAnalysis.complaint_draft && (

                        <p>

                          The complaint title and description have been filled in.

                          Review and edit them before submission.

                        </p>

                      )}

                      {!aiAnalysis.complaint_draft && (

                        <p className="ai-review-warning">

                          No complaint draft was generated. Please use a clearer,

                          relevant image or enter the complaint details manually.

                        </p>

                      )}

                  </div>

                )}

                <div className="upload-actions">

                  <label className="upload-button">

                    Browse Image

                  <input

                  type="file"

                  accept="image/jpeg,image/png,image/webp"

                  onChange={(e) => {

                      handleImageSelected(e.target.files?.[0] || null);

                      e.target.value = "";

                    }}

                  />

                  </label>

                  <label className="upload-button">

                    Use Camera

                    <input

                    type="file"

                    accept="image/*"

                    capture="environment"

                    onChange={(e) => {

                        handleImageSelected(e.target.files?.[0] || null);

                        e.target.value = "";

                      }}

                    />

                  </label>

                </div>

                {imagePreviewUrl && (
                  <div className="image-preview">
                    <h3>Selected Complaint Image</h3>
                    <img
                      src={imagePreviewUrl}
                      alt="Preview of the complaint evidence"
                      className="complaint-image-preview"
                    />
                    <button
                      type="button"
                      className="upload-button"
                      onClick={() => {
                        setImage(null);
                        setAiAnalysis(null);
                      }}
                    >
                      Remove Image
                    </button>
                  </div>
                )}

                </div>

                <div className="form-section-heading form-section-small">

                  <span className="section-icon">03</span>

                  <div>

                    <h2>Location</h2>

                    <p>Help identify where the issue is located.</p>

                  </div>

                </div>

                <button

                type="button"

                className="btn btn-primary"

                onClick={handleGetLocation}

                disabled={gettingLocation}

                >

                  {gettingLocation ? "Getting Location..." : "📍 Get My Current Location"}

                </button>

                <div className="form-group">

                  <label>Address / Location</label>

                  <input

                    type="text"

                    value={address}

                    onChange={(e) => setAddress(e.target.value)}

                    placeholder="Enter street, area or landmark"

                  />

                </div>

                <div className="two-column">

                  {locationAddress && (

                    <p className="location-success">

                      <strong>Detected address:</strong> {locationAddress}

                    </p>

                  )}

                  {locationError && (

                    <p className="ai-review-warning" role="status">{locationError}</p>

                  )}

                  {latitude && longitude && (

                    <p className="location-map-link">

                      <a

                        href={`https://www.google.com/maps?q=${latitude},${longitude}`}

                        target="_blank"

                        rel="noopener noreferrer"

                      >

                        📍 Open captured location in Google Maps

                      </a>

                      {" · "}

                      <button

                        type="button"

                        className="panel-link"

                        onClick={() => {

                          const mapsUrl = `https://www.google.com/maps?q=${latitude},${longitude}`;

                          if (navigator.clipboard?.writeText) {

                            navigator.clipboard.writeText(mapsUrl)

                              .then(() => alert("Google Maps link copied."))

                              .catch(() => alert("Unable to copy automatically. Please open the Maps link and copy it."));

                          } else {

                            alert(mapsUrl);

                          }

                        }}

                      >

                        Copy Maps link

                      </button>

                    </p>

                  )}

                  <div className="form-group">

                    <label>Latitude</label>

                    <input

                      type="number"

                      step="any"

                      value={latitude}

                      onChange={(e) => setLatitude(e.target.value)}

                      placeholder="e.g. 13.0827"

                    />

                  </div>

                  <div className="form-group">

                    <label>Longitude</label>

                    <input

                      type="number"

                      step="any"

                      value={longitude}

                      onChange={(e) => setLongitude(e.target.value)}

                      placeholder="e.g. 80.2707"

                    />

                  </div>

                </div>

                <div className="submission-note">

                  <span>ℹ️</span>

                  <p>

                    Your complaint will be analyzed by the AI system after

                    submission. Category, severity and priority will be

                    automatically determined.

                  </p>

                </div>

                <button

                  type="submit"

                  className="btn btn-primary btn-submit"

                >

                  Submit Complaint

                  <span>→</span>

                </button>

              </form>

              <button

                className="text-back"

                onClick={() => setPage("citizen-home")}

              >

                ← Back to Citizen Dashboard

              </button>

            </section>

            <aside className="form-side-panel">

              <div className="side-panel-top">

                <span>AI PROCESSING</span>

                <div className="ai-status-dot">●</div>

              </div>

              <h3>What happens after submission?</h3>

              <div className="timeline">

                <div className="timeline-item">

                  <div className="timeline-dot">1</div>

                  <div>

                    <strong>Complaint Received</strong>

                    <p>Your complaint is securely submitted.</p>

                  </div>

                </div>

                <div className="timeline-item">

                  <div className="timeline-dot">2</div>

                  <div>

                    <strong>AI Analysis</strong>

                    <p>

                      Text and image information can be analyzed.

                    </p>

                  </div>

                </div>

                <div className="timeline-item">

                  <div className="timeline-dot">3</div>

                  <div>

                    <strong>Priority Assessment</strong>

                    <p>

                      Severity and other factors contribute to priority.

                    </p>

                  </div>

                </div>

                <div className="timeline-item">

                  <div className="timeline-dot">4</div>

                  <div>

                    <strong>Department Assignment</strong>

                    <p>

                      The complaint is associated with the relevant civic

                      department.

                    </p>

                  </div>

                </div>

              </div>

            </aside>

          </div>

        </main>

        <Footer />

      </div>

    );

  }

  // =========================================================

  // MY COMPLAINTS

  // =========================================================

  if (page === "my-complaints") {

    return (

      <div className="app-shell dashboard-shell">

        <CitizenHeader />

        <main className="complaints-page">

          <div className="page-heading complaints-heading">

            <div>

              <span className="dashboard-kicker">CITIZEN SERVICES</span>

              <h1>My Complaints</h1>

              <p>

                View and track complaints submitted from your citizen account.

              </p>

            </div>

            <button

              className="btn btn-primary"

              onClick={loadMyComplaints}

            >

              ↻ Refresh

            </button>

          </div>

          {loadingComplaints && (

            <div className="loading-state">

              <div className="loading-spinner"></div>

              <h3>Loading your complaints...</h3>

              <p>Please wait while we retrieve your complaint history.</p>

            </div>

          )}

          {!loadingComplaints && complaints.length === 0 && (

            <div className="empty-state">

              <div className="empty-icon">📋</div>

              <h2>No complaints yet</h2>

              <p>

                You have not submitted any complaints from this citizen

                account.

              </p>

              <button

                className="btn btn-primary"

                onClick={() => setPage("submit-complaint")}

              >

                Report Your First Issue →

              </button>

            </div>

          )}

          {!loadingComplaints && complaints.length > 0 && (

            <div className="complaints-list">

              {complaints.map((complaint) => {

                const status = (

                  complaint.status || "SUBMITTED"

                ).toUpperCase();

                const severity = (

                  complaint.severity || "UNKNOWN"

                ).toUpperCase();

                return (

                  <article className="complaint-item" key={complaint.id}>

                    {complaint.imageContentType && (
                      <div className="saved-complaint-image">
                        <img
                          src={`${COMPLAINT_URL}/${complaint.id}/image`}
                          alt={`Evidence for complaint ${complaint.id}`}
                          loading="lazy"
                          onError={(event) => {
                            event.currentTarget.style.display = "none";
                          }}
                        />
                      </div>
                    )}

                    <div className="complaint-main">

                      <div className="complaint-number">

                        #{complaint.id}

                      </div>

                      <div className="complaint-title-area">

                        <h2>{complaint.title}</h2>

                        <p className="complaint-meta">

                          Submitted through Citizen Portal

                        </p>

                        <div className="complaint-tags">

                          <span className="category-tag">

                            {complaint.category || "Pending Analysis"}

                          </span>

                          <span

                            className={`severity-tag severity-${severity.toLowerCase()}`}

                          >

                            {severity}

                          </span>

                          <span

                            className={`status-tag status-${status

                              .toLowerCase()

                              .replace(/\s+/g, "-")}`}

                          >

                            {status.replace(/_/g, " ")}

                          </span>

                        </div>

                      </div>

                    </div>

                    <div className="complaint-details">

                      <div>

                        <span>DEPARTMENT</span>

                        <strong>

                          {complaint.department || "Not assigned"}

                        </strong>

                      </div>

                      <div>

                        <span>PRIORITY SCORE</span>

                        <strong className="priority-number">

                          {complaint.priorityScore ?? "—"}

                        </strong>

                      </div>

                      <div>

                        <span>SEVERITY</span>

                        <strong>{severity}</strong>

                      </div>

                    </div>

                  </article>

                );

              })}

            </div>

          )}

          <button

            className="text-back"

            onClick={() => setPage("citizen-home")}

          >

            ← Back to Citizen Dashboard

          </button>

        </main>

        <Footer />

      </div>

    );

  }

  // =========================================================

  // CONTACT US

  // =========================================================

  if (page === "contact") {

    return (

      <div className="app-shell dashboard-shell">

        <CitizenHeader />

        <main className="contact-page">

          <section className="contact-hero">

            <div>

              <span className="dashboard-kicker">SUPPORT CENTRE</span>

              <h1>How can we help?</h1>

              <p>

                For assistance regarding public complaints or civic services,

                contact the support team.

              </p>

            </div>

            <div className="contact-hero-icon">🎧</div>

          </section>

          <section className="contact-grid">

            <div className="contact-card">

              <div className="contact-icon">✉️</div>

              <span>EMAIL SUPPORT</span>

              <h3>Public Complaint Support</h3>

              <p>support@publiccomplaints.gov</p>

            </div>

            <div className="contact-card">

              <div className="contact-icon">☎️</div>

              <span>HELPLINE</span>

              <h3>Citizen Support</h3>

              <p>1800-XXX-XXXX</p>

            </div>

            <div className="contact-card">

              <div className="contact-icon">🕘</div>

              <span>WORKING HOURS</span>

              <h3>Support Availability</h3>

              <p>Monday - Friday</p>

              <small>9:00 AM - 5:00 PM</small>

            </div>

          </section>

          <section className="contact-note">

            <div className="note-icon">ℹ️</div>

            <div>

              <h3>Before contacting support</h3>

              <p>

                If you have already submitted a complaint, keep your complaint

                ID available so the support team can assist you more quickly.

              </p>

            </div>

          </section>

          <button

            className="text-back"

            onClick={() => setPage("citizen-home")}

          >

            ← Back to Citizen Dashboard

          </button>

        </main>

        <Footer />

      </div>

    );

  }

  return null;

}

// =========================================================

// FOOTER

// =========================================================

function Footer() {

  return (

    <footer className="gov-footer">

      <div className="footer-main">

        <div className="footer-brand">

          <div className="brand-emblem footer-emblem">🏛️</div>

          <div>

            <strong>Public Complaint Portal</strong>

            <p>

              AI-powered digital platform for smarter civic service management.

            </p>

          </div>

        </div>

        <div className="footer-links">

          <div>

            <span>PLATFORM</span>

            <p>Citizen Services</p>

            <p>Complaint Management</p>

            <p>AI Analysis</p>

          </div>

          <div>

            <span>SUPPORT</span>

            <p>Public Complaint Support</p>

            <p>Citizen Help Centre</p>

            <p>Working Hours: 9 AM - 5 PM</p>

          </div>

        </div>

      </div>

      <div className="footer-bottom">

        <span>© 2026 Public Complaint Portal</span>

        <span>Digital Civic Services</span>

      </div>

    </footer>

  );

}

export default App;
