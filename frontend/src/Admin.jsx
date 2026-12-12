
import React, { useEffect, useState } from "react";
import "./Admin.css";

const ADMIN_API = "http://localhost:5000/api/admin";

function Admin() {
  // Authentication states
  const [token, setToken] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  // Dashboard states
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0
  });

  const [reports, setReports] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // Locality, search and sorting states
  const [areaFilter, setAreaFilter] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState("newest");

  // Get unique localities from reports
  const availableAreas = [
    ...new Set(
      reports
        .map((report) => report.area?.trim())
        .filter(Boolean)
    )
  ].sort();

  // Filter reports by locality
  const filteredReports =
    areaFilter === "All"
      ? reports
      : reports.filter(
          (report) => report.area?.trim() === areaFilter
        );

  // Search complaints within selected locality
  const searchedReports = filteredReports.filter((report) => {
    const search = searchTerm.trim().toLowerCase();

    return (
      report.citizenName?.toLowerCase().includes(search) ||
      report.area?.toLowerCase().includes(search) ||
      report.issueType?.toLowerCase().includes(search) ||
      report.description?.toLowerCase().includes(search) ||
      report.status?.toLowerCase().includes(search)
    );
  });

  // Sort complaints by date
  const sortedReports = [...searchedReports].sort((a, b) => {
    const dateA = new Date(a.createdAt).getTime();
    const dateB = new Date(b.createdAt).getTime();

    return sortOrder === "newest"
      ? dateB - dateA
      : dateA - dateB;
  });

  // Calculate issue-type statistics
  const issueTypeCounts = reports.reduce((counts, report) => {
    counts[report.issueType] =
      (counts[report.issueType] || 0) + 1;

    return counts;
  }, {});

  const issueTypeEntries = Object.entries(issueTypeCounts);

  const maxIssueCount = Math.max(
    1,
    ...issueTypeEntries.map(([, count]) => count)
  );

  // Admin login
  const login = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(`${ADMIN_API}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ username, password })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed.");
      }

      setToken(data.token);
      setPassword("");
      setMessage("");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Load dashboard statistics and complaints
  const loadDashboard = async (activeToken) => {
    setLoading(true);
    setMessage("");

    try {
      const headers = {
        Authorization: `Bearer ${activeToken}`
      };

      const [statsResponse, reportsResponse] = await Promise.all([
        fetch(`${ADMIN_API}/stats`, { headers }),
        fetch(`${ADMIN_API}/reports`, { headers })
      ]);

      const statsData = await statsResponse.json();
      const reportsData = await reportsResponse.json();

      if (!statsResponse.ok) {
        throw new Error(
          statsData.message || "Could not load statistics."
        );
      }

      if (!reportsResponse.ok) {
        throw new Error(
          reportsData.message || "Could not load reports."
        );
      }

      setStats(statsData.stats);
      setReports(reportsData.reports);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Load dashboard after successful login
  useEffect(() => {
    if (token) {
      loadDashboard(token);
    }
  }, [token]);

  // Update complaint status
  const updateStatus = async (reportId, status) => {
    try {
      const response = await fetch(
        `${ADMIN_API}/reports/${reportId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ status })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Status update failed."
        );
      }

      await loadDashboard(token);

      setMessage("Complaint status updated successfully.");
    } catch (error) {
      setMessage(error.message);
    }
  };

  // Admin logout
  const logout = () => {
    setToken("");
    setReports([]);

    setStats({
      total: 0,
      pending: 0,
      inProgress: 0,
      resolved: 0
    });

    setAreaFilter("All");
    setSearchTerm("");
    setSortOrder("newest");

    setUsername("");
    setPassword("");
    setMessage("");
  };

  // Admin login screen
  if (!token) {
    return (
      <div className="admin-page">
        <form className="admin-login-card" onSubmit={login}>
          <div className="admin-icon">💧</div>

          <p className="admin-eyebrow">
            WATERWATCH ADMIN
          </p>

          <h2>Welcome Back</h2>

          <p className="admin-subtitle">
            Sign in to manage community water reports.
          </p>

          <label>Username</label>

          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter admin username"
            required
          />

          <label>Password</label>

          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter admin password"
            required
          />

          {message && (
            <p className="admin-message">{message}</p>
          )}

          <button
            className="admin-primary-btn"
            type="submit"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Login to Dashboard"}
          </button>
        </form>
      </div>
    );
  }

  // Admin dashboard
  return (
    <div className="admin-dashboard">

      {/* Dashboard Header */}

      <div className="admin-dashboard-header">
        <div>
          <p className="admin-eyebrow">
            WATERWATCH CONTROL CENTER
          </p>

          <h2>Admin Dashboard</h2>

          <p>
            Monitor and manage community water complaints.
          </p>
        </div>

        <div className="admin-header-actions">
          <button
            className="admin-refresh-btn"
            onClick={() => loadDashboard(token)}
          >
            Refresh
          </button>

          <button
            className="admin-logout-btn"
            onClick={logout}
          >
            Logout
          </button>
        </div>
      </div>

      {message && (
        <p className="admin-message">{message}</p>
      )}

      {/* Dashboard Statistics */}

      <div className="admin-stats-grid">

        <div className="admin-stat-card">
          <span>Total Reports</span>
          <strong>{stats.total}</strong>
        </div>

        <div className="admin-stat-card">
          <span>Pending</span>
          <strong>{stats.pending}</strong>
        </div>

        <div className="admin-stat-card">
          <span>In Progress</span>
          <strong>{stats.inProgress}</strong>
        </div>

        <div className="admin-stat-card">
          <span>Resolved</span>
          <strong>{stats.resolved}</strong>
        </div>

      </div>

      {/* Dashboard Analytics */}

      <section className="admin-analytics">

        <h3>WaterWatch Analytics</h3>

        <div className="admin-charts-grid">

          {/* Complaint Status Chart */}

          <div className="admin-chart-card">
            <h4>Complaint Status Overview</h4>

            {[
              { label: "Pending", value: stats.pending },
              { label: "In Progress", value: stats.inProgress },
              { label: "Resolved", value: stats.resolved }
            ].map((item) => {
              const percentage = stats.total
                ? (item.value / stats.total) * 100
                : 0;

              return (
                <div
                  className="admin-chart-row"
                  key={item.label}
                >
                  <div className="admin-chart-label">
                    <span>{item.label}</span>
                    <strong>{item.value}</strong>
                  </div>

                  <div className="admin-bar-background">
                    <div
                      className="admin-bar-fill"
                      style={{
                        width: `${percentage}%`
                      }}
                    />
                  </div>

                  <small>
                    {percentage.toFixed(1)}%
                  </small>
                </div>
              );
            })}
          </div>

          {/* Issue Type Chart */}

          <div className="admin-chart-card">
            <h4>Reports by Issue Type</h4>

            {issueTypeEntries.length === 0 ? (
              <p>No issue data available yet.</p>
            ) : (
              issueTypeEntries.map(([issue, count]) => {
                const percentage =
                  reports.length > 0
                    ? (count / reports.length) * 100
                    : 0;

                return (
                  <div
                    className="admin-chart-row"
                    key={issue}
                  >
                    <div className="admin-chart-label">
                      <span>{issue}</span>
                      <strong>{count}</strong>
                    </div>

                    <div className="admin-bar-background">
                      <div
                        className="admin-bar-fill"
                        style={{
                          width: `${(count / maxIssueCount) * 100}%`
                        }}
                      />
                    </div>

                    <small>
                      {percentage.toFixed(1)}%
                    </small>
                  </div>
                );
              })
            )}
          </div>

        </div>
      </section>

      {/* Community Complaints */}

      <section className="admin-reports-section">

        <div className="admin-filter-header">

          <h3>Community Complaints</h3>

          {/* Locality, Search and Sorting */}

          <div className="admin-table-controls">

            <div className="admin-filter">
              <label htmlFor="areaFilter">
                Locality
              </label>

              <select
                id="areaFilter"
                value={areaFilter}
                onChange={(e) => setAreaFilter(e.target.value)}
              >
                <option value="All">
                  All Localities
                </option>

                {availableAreas.map((area) => (
                  <option key={area} value={area}>
                    {area}
                  </option>
                ))}
              </select>
            </div>

            <div className="admin-filter">
              <label htmlFor="reportSearch">
                Search
              </label>

              <input
                id="reportSearch"
                type="text"
                placeholder="Search complaints..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="admin-filter">
              <label htmlFor="sortReports">
                Sort by
              </label>

              <select
                id="sortReports"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
              >
                <option value="newest">
                  Newest First
                </option>

                <option value="oldest">
                  Oldest First
                </option>
              </select>
            </div>

          </div>
        </div>

        {/* Complaint Table */}

        {loading ? (
          <p>Loading dashboard...</p>
        ) : sortedReports.length === 0 ? (
          <p>No complaints match your search or selected locality.</p>
        ) : (
          <div className="admin-table-wrapper">

            <table className="admin-table">

              <thead>
                <tr>
                  <th>Issue</th>
                  <th>Citizen</th>
                  <th>Area</th>
                  <th>Phone</th>
                  <th>Description</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {sortedReports.map((report) => (
                  <tr key={report._id}>

                    <td>{report.issueType}</td>

                    <td>{report.citizenName}</td>

                    <td>{report.area}</td>

                    <td>{report.phone}</td>

                    <td>{report.description}</td>

                    <td>
                      {new Date(
                        report.createdAt
                      ).toLocaleDateString()}
                    </td>

                    <td>
                      <select
                        value={report.status}
                        onChange={(e) =>
                          updateStatus(
                            report._id,
                            e.target.value
                          )
                        }
                      >
                        <option value="Pending">
                          Pending
                        </option>

                        <option value="In Progress">
                          In Progress
                        </option>

                        <option value="Resolved">
                          Resolved
                        </option>
                      </select>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default Admin;
