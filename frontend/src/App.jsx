
import { useEffect, useState } from "react";
import "./App.css";
import Admin from "./Admin";
import Navbar from "./Navbar";

const API = "http://localhost:5000/api/reports";

const LOCALITIES = [
  "Hubli-Gadag Road Railway Colony",
  "Bhavani Nagar",
  "Suvidha Colony",
  "Ram Nagar"
];

function App() {
  const [page, setPage] = useState("home");
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [myPhone, setMyPhone] = useState("");
  const [myReports, setMyReports] = useState([]);

  const [form, setForm] = useState({
    citizenName: "",
    phone: "",
    area: "",
    issueType: "Water Shortage",
    description: ""
  });

  // Find reports submitted by a citizen
  const findMyReports = async (e) => {
    e.preventDefault();
    setMessage("");
    setMyReports([]);

    if (!/^[0-9]{10}$/.test(myPhone.trim())) {
      setMessage("Please enter a valid 10-digit phone number.");
      return;
    }

    try {
      const response = await fetch(
        `${API}/my?phone=${encodeURIComponent(myPhone.trim())}`
      );

      const data = await response.json();

      if (response.ok) {
        setMyReports(data.reports);

        if (data.reports.length === 0) {
          setMessage("No complaints found for this phone number.");
        }
      } else {
        setMessage(data.message || "Unable to find your reports.");
      }
    } catch {
      setMessage("Unable to connect to the server.");
    }
  };

  // Load community reports
  const loadReports = async () => {
    setLoading(true);

    try {
      const response = await fetch(API);
      const data = await response.json();

      if (response.ok && data.success) {
        setReports(data.reports);
      } else {
        setMessage(data.message || "Unable to load reports.");
      }
    } catch {
      setMessage("Cannot connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  // Handle form input changes
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // Submit a new water problem report
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    const name = form.citizenName.trim();
    const phone = form.phone.trim();
    const area = form.area.trim();
    const description = form.description.trim();

    // Validate citizen name
    if (name.length < 3 || name.length > 50) {
      setMessage("Name must contain 3 to 50 characters.");
      return;
    }

    // Validate phone number
    if (!/^[0-9]{10}$/.test(phone)) {
      setMessage("Phone number must contain exactly 10 digits.");
      return;
    }

    // Validate selected locality
    if (!LOCALITIES.includes(area)) {
      setMessage("Please select a valid locality.");
      return;
    }

    // Validate issue type
    const validIssueTypes = [
      "Water Shortage",
      "Pipeline Leakage",
      "Irregular Water Supply",
      "Water Quality Concern"
    ];

    if (!validIssueTypes.includes(form.issueType)) {
      setMessage("Please select a valid water issue type.");
      return;
    }

    // Validate description
    if (description.length < 10 || description.length > 500) {
      setMessage("Description must contain 10 to 500 characters.");
      return;
    }

    // Prepare validated report data
    const reportData = {
      citizenName: name,
      phone,
      area,
      issueType: form.issueType,
      description
    };

    try {
      const response = await fetch(API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(reportData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to submit your complaint.");
      }

      setMessage(
        data.message || "Your water complaint was submitted successfully!"
      );

      // Clear the form after successful submission
      setForm({
        citizenName: "",
        phone: "",
        area: "",
        issueType: "Water Shortage",
        description: ""
      });

      // Refresh community reports
      await loadReports();

    } catch (error) {
      setMessage(
        error.message === "Failed to fetch"
          ? "Server connection failed. Please check your backend."
          : error.message
      );
    }
  };

  // Navigate between pages
  const navigate = (nextPage) => {
    setPage(nextPage);
    setMessage("");

    if (nextPage === "community") {
      loadReports();
    }

    if (nextPage === "myreports") {
      setMyReports([]);
      setMyPhone("");
    }

    window.scrollTo(0, 0);
  };

  return (
    <div className="app">
      <Navbar navigate={navigate} />

      <main>

        {/* Admin Page */}
        {page === "admin" && <Admin />}

        {/* My Reports Page */}
        {page === "myreports" && (
          <section className="form-section">

            <div className="section-heading">
              <span className="eyebrow">TRACK YOUR COMPLAINTS</span>
              <h1>My Reports</h1>
              <p>
                Enter your registered phone number to find your complaints.
              </p>
            </div>

            <form className="report-form" onSubmit={findMyReports}>
              <label>
                Phone Number

                <input
                  type="tel"
                  value={myPhone}
                  onChange={(e) =>
                    setMyPhone(
                      e.target.value.replace(/[^0-9]/g, "").slice(0, 10)
                    )
                  }
                  placeholder="Enter your 10-digit phone number"
                  pattern="[0-9]{10}"
                  maxLength={10}
                  inputMode="numeric"
                  required
                />
              </label>

              <button className="primary-btn" type="submit">
                Find My Reports →
              </button>

              {message && <p className="feedback">{message}</p>}
            </form>

            <div className="report-list">
              {myReports.map((report) => (
                <article className="report-card" key={report._id}>
                  <span className="issue-tag">{report.issueType}</span>

                  <h3>{report.area}</h3>

                  <p>{report.description}</p>

                  <strong>Status: {report.status}</strong>

                  <p>
                    Submitted: {new Date(report.createdAt).toLocaleDateString()}
                  </p>
                </article>
              ))}
            </div>

          </section>
        )}

        {/* Home Page */}
        {page === "home" && (
          <>
            <section className="hero">

              <div className="hero-content">
                <span className="eyebrow">EVERY DROP MATTERS</span>

                <h1>
                  Let's protect our water, <span>together.</span>
                </h1>

                <p>
                  Report water problems in your community, follow their
                  progress, and help build a better tomorrow.
                </p>

                <div className="hero-actions">
                  <button
                    className="primary-btn"
                    onClick={() => navigate("report")}
                  >
                    Report Water Issue →
                  </button>

                  <button
                    className="secondary-btn"
                    onClick={() => navigate("community")}
                  >
                    View Community Reports
                  </button>
                </div>
              </div>

              <div className="hero-art">
                <div className="water-circle">
                  <span>💧</span>
                  <div className="leaf leaf-one">🌿</div>
                  <div className="leaf leaf-two">🍃</div>
                </div>

                <p>
                  Small actions. Cleaner water. Stronger communities.
                </p>
              </div>

            </section>

            <section className="stats">
              <div>
                <strong>{reports.length}</strong>
                <span>Community Reports</span>
              </div>

              <div>
                <strong>
                  {reports.filter(r => r.status === "Pending").length}
                </strong>
                <span>Pending Issues</span>
              </div>

              <div>
                <strong>
                  {reports.filter(r => r.status === "Resolved").length}
                </strong>
                <span>Resolved Issues</span>
              </div>
            </section>

            <section className="section-block">
              <span className="eyebrow">HOW IT WORKS</span>

              <h2>Make a difference in three steps</h2>

              <div className="steps">
                <article>
                  <span>01</span>
                  <h3>Report an issue</h3>
                  <p>
                    Tell us about water shortages, leaks, or quality concerns.
                  </p>
                </article>

                <article>
                  <span>02</span>
                  <h3>Track progress</h3>
                  <p>
                    Check the status of reported community problems.
                  </p>
                </article>

                <article>
                  <span>03</span>
                  <h3>Build awareness</h3>
                  <p>
                    Help your community understand local water challenges.
                  </p>
                </article>
              </div>
            </section>
          </>
        )}

        {/* Report Issue Page */}
        {page === "report" && (
          <section className="form-section">

            <div className="section-heading">
              <span className="eyebrow">YOUR VOICE MATTERS</span>

              <h1>Report a Water Issue</h1>

              <p>
                Share the details below so your community's water concern
                can be recorded.
              </p>
            </div>

            <form className="report-form" onSubmit={handleSubmit}>

              <div className="form-grid">

                <label>
                  Your Name

                  <input
                    name="citizenName"
                    value={form.citizenName}
                    onChange={handleChange}
                    placeholder="Enter your name"
                    minLength={3}
                    maxLength={50}
                    required
                  />
                </label>

                <label>
                  Phone Number

                  <input
                    name="phone"
                    type="tel"
                    value={form.phone}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        phone: e.target.value.replace(/[^0-9]/g, "").slice(0, 10)
                      })
                    }
                    placeholder="Enter your phone number"
                    pattern="[0-9]{10}"
                    maxLength={10}
                    inputMode="numeric"
                    title="Enter a 10-digit phone number"
                    required
                  />
                </label>

                {/* Corrected Locality Dropdown */}
                <label>
                  Area / Location

                  <select
                    name="area"
                    value={form.area}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select your locality</option>

                    {LOCALITIES.map((locality) => (
                      <option key={locality} value={locality}>
                        {locality}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Type of Issue

                  <select
                    name="issueType"
                    value={form.issueType}
                    onChange={handleChange}
                    required
                  >
                    <option>Water Shortage</option>
                    <option>Pipeline Leakage</option>
                    <option>Irregular Water Supply</option>
                    <option>Water Quality Concern</option>
                  </select>
                </label>

              </div>

              <label>
                Describe the Problem

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows="5"
                  minLength={10}
                  maxLength={500}
                  placeholder="Explain what is happening and where..."
                  required
                />
              </label>

              <button className="primary-btn submit-btn" type="submit">
                Submit Complaint →
              </button>

              {message && <p className="feedback">{message}</p>}

            </form>
          </section>
        )}

        {/* Community Reports Page */}
        {page === "community" && (
          <section className="section-block community">

            <div className="section-heading">
              <span className="eyebrow">OUR COMMUNITY</span>

              <h1>Community Reports</h1>

              <p>
                See water issues shared by people in the community.
              </p>
            </div>

            <button
              className="secondary-btn refresh-btn"
              onClick={loadReports}
            >
              ↻ Refresh Reports
            </button>

            {loading ? (
              <p>Loading reports...</p>
            ) : (
              <div className="report-list">

                {reports.length === 0 ? (
                  <p>No complaints have been submitted yet.</p>
                ) : (
                  reports.map((report) => (
                    <article className="report-card" key={report._id}>

                      <div className="card-top">
                        <span className="issue-tag">
                          {report.issueType}
                        </span>

                        <span
                          className={`status ${report.status?.toLowerCase().replace(" ", "-")}`}
                        >
                          {report.status}
                        </span>
                      </div>

                      <h3>{report.area}</h3>

                      <p>{report.description}</p>

                      <small>
                        Reported by {report.citizenName} ·{" "}
                        {new Date(report.createdAt).toLocaleDateString()}
                      </small>

                    </article>
                  ))
                )}

              </div>
            )}

          </section>
        )}

      </main>

      {/* Footer */}
      <footer>
        <div className="footer-brand">💧 WaterWatch</div>

        <p>Working together for a water-aware community.</p>

        <small>
          © 2026 WaterWatch · Community Water Reporting Prototype
        </small>
      </footer>

    </div>
  );
}

export default App;
