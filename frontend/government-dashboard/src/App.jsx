import { useEffect, useMemo, useState } from "react";
import "./App.css";

const COMPLAINT_URL = "http://127.0.0.1:8080/api/complaints";

const CATEGORY_LABELS = {
  ROAD: "Roads",
  WATER: "Water Supply",
  STREET_LIGHT: "Street Lighting",
  SANITATION: "Sanitation",
  ELECTRICITY: "Electricity",
  DRAINAGE: "Drainage",
  TRAFFIC: "Traffic",
};

const STATUS_LABELS = {
  SUBMITTED: "Submitted",
  IN_PROGRESS: "In Progress",
  RESOLVED: "Resolved",
};

function App() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [severityFilter, setSeverityFilter] = useState("ALL");
  const [sortOrder, setSortOrder] = useState("HIGH_TO_LOW");
  const [categoryFilter, setCategoryFilter] = useState("ALL");

  const loadComplaints = async () => {
    try {
      setError("");

      const response = await fetch(COMPLAINT_URL);

      if (!response.ok) {
        throw new Error("Unable to load complaints");
      }

      const data = await response.json();
      setComplaints(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setError(
        "Unable to connect to the complaint service. Please make sure the backend is running."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadComplaints();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    loadComplaints();
  };

  const counts = useMemo(() => {
    return {
      total: complaints.length,
      high: complaints.filter((c) => c.severity === "HIGH").length,
      medium: complaints.filter((c) => c.severity === "MEDIUM").length,
      low: complaints.filter((c) => c.severity === "LOW").length,
    };
  }, [complaints]);

  const statusCounts = useMemo(() => {
    return {
      submitted: complaints.filter((c) => c.status === "SUBMITTED").length,
      inProgress: complaints.filter((c) => c.status === "IN_PROGRESS").length,
      resolved: complaints.filter((c) => c.status === "RESOLVED").length,
    };
  }, [complaints]);

  const analytics = useMemo(() => {
    const total = complaints.length;

    const averagePriority =
      total === 0
        ? 0
        : complaints.reduce(
            (sum, complaint) => sum + Number(complaint.priorityScore || 0),
            0
          ) / total;

    const resolutionRate =
      total === 0 ? 0 : (statusCounts.resolved / total) * 100;

    const highPriorityPercentage =
      total === 0 ? 0 : (counts.high / total) * 100;

    const categoryCounts = {};
    const departmentCounts = {};

    complaints.forEach((complaint) => {
      const category = complaint.category || "OTHER";
      const department = complaint.department || "General Civic Services";

      categoryCounts[category] = (categoryCounts[category] || 0) + 1;
      departmentCounts[department] =
        (departmentCounts[department] || 0) + 1;
    });

    return {
      averagePriority,
      resolutionRate,
      highPriorityPercentage,
      categoryCounts,
      departmentCounts,
    };
  }, [complaints, counts.high, statusCounts.resolved]);

  const categoryCards = [
  {
    key: "ROAD",
    label: "Road Problems",
    shortLabel: "Road",
    icon: "🛣️",
  },
  {
    key: "WATER",
    label: "Water Problems",
    shortLabel: "Water",
    icon: "💧",
  },
  {
    key: "SANITATION",
    label: "Sanitation Problems",
    shortLabel: "Sanitation",
    icon: "♻️",
  },
  {
    key: "STREET_LIGHT",
    label: "Street Light Problems",
    shortLabel: "Street Light",
    icon: "💡",
  },
  {
    key: "DRAINAGE",
    label: "Drainage Problems",
    shortLabel: "Drainage",
    icon: "🌊",
  },
  {
    key: "ELECTRICITY",
    label: "Electricity Problems",
    shortLabel: "Electricity",
    icon: "⚡",
  },
  {
    key: "TRAFFIC",
    label: "Traffic Problems",
    shortLabel: "Traffic",
    icon: "🚦",
  },
  ];

  const filteredComplaints = useMemo(() => {
    return complaints.filter((complaint) => {
      const severityMatch =
        severityFilter === "ALL" ||
        complaint.severity === severityFilter;

      const categoryMatch =
        categoryFilter === "ALL" ||
        complaint.category === categoryFilter;

      return severityMatch && categoryMatch;
    });
  }, [complaints, severityFilter, categoryFilter]);

  const sortedComplaints = useMemo(() => {
    return [...filteredComplaints].sort((a, b) => {
      const aScore = Number(a.priorityScore || 0);
      const bScore = Number(b.priorityScore || 0);

      return sortOrder === "HIGH_TO_LOW"
        ? bScore - aScore
        : aScore - bScore;
    });
  }, [filteredComplaints, sortOrder]);

  const updateComplaintStatus = async (id, status) => {
    try {
      const response = await fetch(
        `${COMPLAINT_URL}/${id}/status?status=${status}`,
        {
          method: "PUT",
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update complaint status");
      }

      const updatedComplaint = await response.json();

      setComplaints((current) =>
        current.map((complaint) =>
          complaint.id === id ? updatedComplaint : complaint
        )
      );
    } catch (err) {
      console.error(err);
      alert("Unable to update complaint status.");
    }
  };

  const getCategoryLabel = (category) => {
    return CATEGORY_LABELS[category] || category || "Other";
  };

  const getStatusLabel = (status) => {
    return STATUS_LABELS[status] || status || "Unknown";
  };

  const formatDate = (date) => {
    if (!date) return "Not available";

    try {
      return new Date(date).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return date;
    }
  };

  const getSeverityClass = (severity) => {
    if (severity === "HIGH") return "severity-high";
    if (severity === "MEDIUM") return "severity-medium";
    return "severity-low";
  };

  const getPriorityClass = (score) => {
    const value = Number(score || 0);

    if (value >= 70) return "priority-high";
    if (value >= 40) return "priority-medium";
    return "priority-low";
  };

  const getConsistencyClass = (status) => {
    if (!status) return "";

    const value = status.toUpperCase();

    if (value.includes("MATCH")) return "consistency-match";
    if (value.includes("MISMATCH")) return "consistency-mismatch";
    return "consistency-related";
  };

  const getConsistencyLabel = (status) => {
    if (!status) return "Not available";

    return status.replaceAll("_", " ");
  };

  return (
    <div className="gov-app">
      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-emblem">🏛</div>

          <div>
            <div className="brand-title">SMART CIVIC</div>
            <div className="brand-subtitle">GOVERNANCE PORTAL</div>
          </div>
        </div>

        <div className="sidebar-divider" />

        <div className="sidebar-section-label">MAIN MENU</div>

        <nav className="sidebar-nav">
          <a href="#overview" className="nav-item active">
            <span className="nav-icon">▦</span>
            <span>Dashboard</span>
          </a>

          <a href="#complaints" className="nav-item">
            <span className="nav-icon">▤</span>
            <span>Complaints</span>
            <span className="nav-count">{counts.total}</span>
          </a>

          <a href="#analytics" className="nav-item">
            <span className="nav-icon">◫</span>
            <span>Analytics</span>
          </a>
        </nav>

        <div className="sidebar-section-label system-label">
          SYSTEM
        </div>

        <div className="system-status">
          <span className="status-dot online" />
          <div>
            <strong>All Systems Operational</strong>
            <span>Complaint services online</span>
          </div>
        </div>

        <div className="sidebar-footer">
          <div className="sidebar-footer-icon">AI</div>
          <div>
            <strong>AI-Powered Platform</strong>
            <span>Intelligent prioritization</span>
          </div>
        </div>
      </aside>

      {/* MAIN AREA */}
      <main className="main-content">
        {/* TOP HEADER */}
        <header className="top-header">
          <div>
            <div className="breadcrumb">
              Government Portal <span>/</span> Dashboard
            </div>
            <h1>Complaint Management</h1>
            <p className="header-description">
              AI-powered monitoring and prioritization of public complaints
            </p>
          </div>

          <div className="header-actions">
            <div className="admin-profile">
              <div className="admin-avatar">GA</div>
              <div className="admin-info">
                <strong>Government Admin</strong>
                <span>Administrator</span>
              </div>
            </div>

            <button
              className="refresh-button"
              onClick={handleRefresh}
              disabled={refreshing}
            >
              <span className={refreshing ? "spin" : ""}>↻</span>
              {refreshing ? "Refreshing..." : "Refresh Data"}
            </button>
          </div>
        </header>

        <div className="dashboard-body">
          {/* LOADING */}
          {loading && (
            <div className="loading-panel">
              <div className="loader" />
              <h3>Loading government dashboard</h3>
              <p>Retrieving the latest complaint information...</p>
            </div>
          )}

          {/* ERROR */}
          {!loading && error && (
            <div className="error-panel">
              <div className="error-icon">!</div>
              <div>
                <strong>Service connection problem</strong>
                <p>{error}</p>
              </div>
              <button onClick={handleRefresh}>Try Again</button>
            </div>
          )}

          {!loading && !error && (
            <>
              {/* OVERVIEW */}
              <section id="overview">
                <div className="section-heading">
                  <div>
                    <span className="eyebrow">OVERVIEW</span>
                    <h2>Government Complaint Overview</h2>
                    <p>
                      Current status of complaints received through the civic
                      service portal.
                    </p>
                  </div>
                </div>

                {/* KPI CARDS */}
                <div className="kpi-grid">
                  <div className="kpi-card total-card">
                    <div className="kpi-top">
                      <div className="kpi-icon blue-icon">▤</div>
                      <span className="kpi-label">TOTAL COMPLAINTS</span>
                    </div>

                    <div className="kpi-value">{counts.total}</div>

                    <div className="kpi-footer">
                      <span className="kpi-indicator blue" />
                      All registered complaints
                    </div>
                  </div>

                  <div className="kpi-card high-card">
                    <div className="kpi-top">
                      <div className="kpi-icon red-icon">!</div>
                      <span className="kpi-label">HIGH PRIORITY</span>
                    </div>

                    <div className="kpi-value">{counts.high}</div>

                    <div className="kpi-footer">
                      <span className="kpi-indicator red" />
                      Requires immediate attention
                    </div>
                  </div>

                  <div className="kpi-card medium-card">
                    <div className="kpi-top">
                      <div className="kpi-icon orange-icon">◐</div>
                      <span className="kpi-label">MEDIUM PRIORITY</span>
                    </div>

                    <div className="kpi-value">{counts.medium}</div>

                    <div className="kpi-footer">
                      <span className="kpi-indicator orange" />
                      Requires monitoring
                    </div>
                  </div>

                  <div className="kpi-card low-card">
                    <div className="kpi-top">
                      <div className="kpi-icon green-icon">✓</div>
                      <span className="kpi-label">LOW PRIORITY</span>
                    </div>

                    <div className="kpi-value">{counts.low}</div>

                    <div className="kpi-footer">
                      <span className="kpi-indicator green" />
                      Standard processing
                    </div>
                  </div>
                </div>

                {/* CATEGORY-WISE COMPLAINT OVERVIEW */}
                <div className="category-overview">
                  <div className="category-overview-header">
                    <div>
                      <span className="eyebrow">
                        CATEGORY MONITORING
                      </span>
                      <h3>
                        Complaint Distribution by Category
                      </h3>
                      
                      <p>
                        Select a category to view only complaints related
                        to that civic issue.
                      </p>
                    </div>
                    
                    <button
                    className={`view-all-button ${
                      categoryFilter === "ALL" ? "active" : ""
                    }`}
                    onClick={() => setCategoryFilter("ALL")}
                    >
                      View All ({counts.total})
                    </button>
                  </div>
                  
                  <div className="category-card-grid">
                    {categoryCards.map((category) => {
                      
                      const count =
                        analytics.categoryCounts[category.key] || 0;
                      
                      const selected =
                        categoryFilter === category.key;
                        
                      return (
                      <button
                      key={category.key}
                      className={`category-card ${
                        selected ? "selected" : ""
                      }`}
                      onClick={() => {
                        setCategoryFilter(category.key);
                        
                        setTimeout(() => {
                          document
                          .getElementById("complaints")
                          ?.scrollIntoView({
                            behavior: "smooth",
                            block: "start",
                          });
                        }, 50);
                      }}
                      >
                      
                      <div className="category-card-icon">
                        {category.icon}
                      </div>
                      
                      <div className="category-card-content">
                        <span>
                          {category.shortLabel}
                        </span>
                        
                        <strong>
                          {count}
                        </strong>
                        
                        <small>
                          {count === 1
                          ? "Complaint"
                          : "Complaints"}
                        </small>
                      </div>
                    
                    <div className="category-card-arrow">
                      →
                    </div>
                  </button>
                );
              })}
            </div>
            </div>

                {/* STATUS STRIP */}
                <div className="status-strip">
                  <div className="status-strip-title">
                    <span className="status-strip-icon">◌</span>
                    <div>
                      <strong>Complaint Processing Status</strong>
                      <span>Current workflow distribution</span>
                    </div>
                  </div>

                  <div className="status-metrics">
                    <div className="status-metric">
                      <span className="status-marker submitted" />
                      <div>
                        <strong>{statusCounts.submitted}</strong>
                        <span>Submitted</span>
                      </div>
                    </div>

                    <div className="status-metric">
                      <span className="status-marker progress" />
                      <div>
                        <strong>{statusCounts.inProgress}</strong>
                        <span>In Progress</span>
                      </div>
                    </div>

                    <div className="status-metric">
                      <span className="status-marker resolved" />
                      <div>
                        <strong>{statusCounts.resolved}</strong>
                        <span>Resolved</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* HIGH PRIORITY ALERT */}
                {counts.high > 0 && (
                  <div className="priority-alert">
                    <div className="alert-symbol">!</div>

                    <div className="alert-content">
                      <strong>High-priority complaints require attention</strong>
                      <span>
                        {counts.high} complaint
                        {counts.high !== 1 ? "s" : ""} currently classified as
                        high priority by the prioritization engine.
                      </span>
                    </div>

                    <a href="#complaints" className="alert-action">
                      Review Complaints →
                    </a>
                  </div>
                )}
              </section>

              {/* ANALYTICS */}
              <section id="analytics" className="analytics-section-new">
                <div className="section-heading analytics-heading">
                  <div>
                    <span className="eyebrow">INTELLIGENCE & ANALYTICS</span>
                    <h2>Government Analytics</h2>
                    <p>
                      Data-driven insights generated from the complaint
                      management system.
                    </p>
                  </div>

                  <div className="analytics-badge">
                    <span className="status-dot online" />
                    Live Data
                  </div>
                </div>

                <div className="analytics-kpi-grid">
                  <div className="analytics-kpi">
                    <span>AVERAGE PRIORITY</span>
                    <strong>
                      {analytics.averagePriority.toFixed(1)}
                    </strong>
                    <small>Out of 100</small>
                  </div>

                  <div className="analytics-kpi">
                    <span>RESOLUTION RATE</span>
                    <strong>
                      {analytics.resolutionRate.toFixed(1)}%
                    </strong>
                    <small>Complaints resolved</small>
                  </div>

                  <div className="analytics-kpi">
                    <span>HIGH PRIORITY RATE</span>
                    <strong>
                      {analytics.highPriorityPercentage.toFixed(1)}%
                    </strong>
                    <small>Of total complaints</small>
                  </div>

                  <div className="analytics-kpi">
                    <span>TOTAL RECORDS</span>
                    <strong>{counts.total}</strong>
                    <small>Complaint records</small>
                  </div>
                </div>

                <div className="analytics-panels">
                  {/* CATEGORY */}
                  <div className="analytics-panel-new">
                    <div className="panel-title">
                      <div className="panel-icon">▤</div>
                      <div>
                        <h3>Complaints by Category</h3>
                        <span>Distribution by civic issue</span>
                      </div>
                    </div>

                    {Object.keys(analytics.categoryCounts).length === 0 ? (
                      <div className="no-data">No category data available</div>
                    ) : (
                      Object.entries(analytics.categoryCounts)
                        .sort(([, a], [, b]) => b - a)
                        .map(([category, count]) => {
                          const percentage =
                            counts.total > 0
                              ? (count / counts.total) * 100
                              : 0;

                          return (
                            <div className="analytics-bar-row" key={category}>
                              <div className="bar-label">
                                <span>{getCategoryLabel(category)}</span>
                                <strong>{count}</strong>
                              </div>

                              <div className="bar-track">
                                <div
                                  className="bar-fill blue-fill"
                                  style={{ width: `${percentage}%` }}
                                />
                              </div>
                            </div>
                          );
                        })
                    )}
                  </div>

                  {/* DEPARTMENT */}
                  <div className="analytics-panel-new">
                    <div className="panel-title">
                      <div className="panel-icon teal-panel-icon">⌘</div>
                      <div>
                        <h3>Department Workload</h3>
                        <span>Complaints assigned by department</span>
                      </div>
                    </div>

                    {Object.keys(analytics.departmentCounts).length === 0 ? (
                      <div className="no-data">No department data available</div>
                    ) : (
                      Object.entries(analytics.departmentCounts)
                        .sort(([, a], [, b]) => b - a)
                        .map(([department, count]) => {
                          const percentage =
                            counts.total > 0
                              ? (count / counts.total) * 100
                              : 0;

                          return (
                            <div
                              className="analytics-bar-row"
                              key={department}
                            >
                              <div className="bar-label">
                                <span>{department}</span>
                                <strong>{count}</strong>
                              </div>

                              <div className="bar-track">
                                <div
                                  className="bar-fill teal-fill"
                                  style={{ width: `${percentage}%` }}
                                />
                              </div>
                            </div>
                          );
                        })
                    )}
                  </div>

                  {/* STATUS */}
                  <div className="analytics-panel-new">
                    <div className="panel-title">
                      <div className="panel-icon green-panel-icon">✓</div>
                      <div>
                        <h3>Resolution Status</h3>
                        <span>Current complaint workflow</span>
                      </div>
                    </div>

                    <div className="status-chart-list">
                      <div className="status-chart-item">
                        <div className="chart-status-name">
                          <span className="status-marker submitted" />
                          Submitted
                        </div>
                        <strong>{statusCounts.submitted}</strong>
                      </div>

                      <div className="status-chart-item">
                        <div className="chart-status-name">
                          <span className="status-marker progress" />
                          In Progress
                        </div>
                        <strong>{statusCounts.inProgress}</strong>
                      </div>

                      <div className="status-chart-item">
                        <div className="chart-status-name">
                          <span className="status-marker resolved" />
                          Resolved
                        </div>
                        <strong>{statusCounts.resolved}</strong>
                      </div>
                    </div>

                    <div className="resolution-progress">
                      <div className="resolution-progress-header">
                        <span>Resolution progress</span>
                        <strong>
                          {analytics.resolutionRate.toFixed(1)}%
                        </strong>
                      </div>

                      <div className="resolution-track">
                        <div
                          className="resolution-fill"
                          style={{
                            width: `${Math.min(
                              analytics.resolutionRate,
                              100
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* COMPLAINT MANAGEMENT */}
              <section id="complaints" className="complaints-section">
                <div className="section-heading">
                  <div>
                    <span className="eyebrow">CASE MANAGEMENT</span>
                    <h2>Complaint Management</h2>
                    <p>
                      Review, prioritize and update public complaints.
                    </p>
                  </div>

                  <div className="result-count">
                    
                    {categoryFilter !== "ALL" ? (
                      <>
                      <strong>
                        {getCategoryLabel(categoryFilter)}
                      </strong>{" "}
                    complaints:{" "}
                    </>
                    ) : (
                    <>
                    All complaints:{" "}
                    </>
                    )}
                    <strong>
                      {sortedComplaints.length}
                    </strong>
                    
                    {" "}of{" "}
                    
                    <strong>
                      {counts.total}
                    </strong>
                  
                  </div>
                
                </div>

                {/* FILTER BAR */}
                <div className="filter-card">
                  <div className="filter-card-header">
                    <div>
                      <h3>Filter & Sort Complaints</h3>
                      <span>
                        Narrow the list based on severity, category or
                        priority.
                      </span>
                    </div>

                    {(severityFilter !== "ALL" ||
                      categoryFilter !== "ALL" ||
                      sortOrder !== "HIGH_TO_LOW") && (
                      <button
                        className="clear-filter"
                        onClick={() => {
                          setSeverityFilter("ALL");
                          setCategoryFilter("ALL");
                          setSortOrder("HIGH_TO_LOW");
                        }}
                      >
                        Reset Filters
                      </button>
                    )}
                  </div>

                  <div className="filter-controls">
                    <div className="filter-control">
                      <label>Severity</label>
                      <select
                        value={severityFilter}
                        onChange={(e) => setSeverityFilter(e.target.value)}
                      >
                        <option value="ALL">All Severity Levels</option>
                        <option value="HIGH">High Priority</option>
                        <option value="MEDIUM">Medium Priority</option>
                        <option value="LOW">Low Priority</option>
                      </select>
                    </div>

                    <div className="filter-control">
                      <label>Category</label>
                      <select
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                      >
                        <option value="ALL">All Categories</option>
                        <option value="ROAD">Roads</option>
                        <option value="WATER">Water Supply</option>
                        <option value="STREET_LIGHT">
                          Street Lighting
                        </option>
                        <option value="SANITATION">Sanitation</option>
                        <option value="ELECTRICITY">Electricity</option>
                        <option value="DRAINAGE">Drainage</option>
                        <option value="TRAFFIC">Traffic</option>
                      </select>
                    </div>

                    <div className="filter-control">
                      <label>Priority Order</label>
                      <select
                        value={sortOrder}
                        onChange={(e) => setSortOrder(e.target.value)}
                      >
                        <option value="HIGH_TO_LOW">
                          Highest Priority First
                        </option>
                        <option value="LOW_TO_HIGH">
                          Lowest Priority First
                        </option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* EMPTY */}
                {sortedComplaints.length === 0 && (
                  <div className="empty-state">
                    <div className="empty-icon">⌕</div>
                    <h3>No complaints found</h3>
                    <p>
                      No complaints match the selected filters.
                      Try changing the filter options.
                    </p>
                  </div>
                )}

                {/* COMPLAINT CARDS */}
                <div className="complaint-list">
                  {sortedComplaints.map((complaint) => (
                    <article
                      className="complaint-card-new"
                      key={complaint.id}
                    >
                      {/* CARD HEADER */}
                      <div className="complaint-card-header">
                        <div className="complaint-title-area">
                          <div className="complaint-reference">
                            COMPLAINT #{complaint.id}
                          </div>

                          <h3>{complaint.title}</h3>

                          <div className="complaint-meta-line">
                            <span>
                              Submitted{" "}
                              {formatDate(
                                complaint.createdAt || complaint.updatedAt
                              )}
                            </span>

                            {complaint.citizenEmail && (
                              <>
                                <span className="meta-divider">•</span>
                                <span>{complaint.citizenEmail}</span>
                              </>
                            )}
                          </div>
                        </div>

                        <div className="complaint-priority-area">
                          <span
                            className={`severity-badge-new ${getSeverityClass(
                              complaint.severity
                            )}`}
                          >
                            {complaint.severity || "UNKNOWN"}
                          </span>

                          <div
                            className={`priority-score-new ${getPriorityClass(
                              complaint.priorityScore
                            )}`}
                          >
                            <span>Priority</span>
                            <strong>
                              {Number(
                                complaint.priorityScore || 0
                              ).toFixed(0)}
                            </strong>
                            <small>/100</small>
                          </div>
                        </div>
                      </div>

                      {/* DESCRIPTION */}
                      <div className="complaint-description-new">
                        <span className="field-label">DESCRIPTION</span>
                        <p>{complaint.description || "No description provided."}</p>
                      </div>

                      {/* INFORMATION GRID */}
                      <div className="complaint-info-grid">
                        <div className="info-item">
                          <span className="info-label">CATEGORY</span>
                          <strong>
                            {getCategoryLabel(complaint.category)}
                          </strong>
                        </div>

                        <div className="info-item">
                          <span className="info-label">DEPARTMENT</span>
                          <strong>
                            {complaint.department ||
                              "General Civic Services"}
                          </strong>
                        </div>

                        <div className="info-item">
                          <span className="info-label">DUPLICATE STATUS</span>
                          <strong
                            className={
                              complaint.isDuplicate
                                ? "duplicate-text"
                                : "unique-text"
                            }
                          >
                            {complaint.isDuplicate
                              ? "Duplicate Detected"
                              : "Original Complaint"}
                          </strong>
                        </div>

                        <div className="info-item status-item">
                          <span className="info-label">CASE STATUS</span>

                          <select
                            className={`case-status-select ${
                              complaint.status?.toLowerCase() || ""
                            }`}
                            value={complaint.status || "SUBMITTED"}
                            onChange={(e) =>
                              updateComplaintStatus(
                                complaint.id,
                                e.target.value
                              )
                            }
                          >
                            <option value="SUBMITTED">Submitted</option>
                            <option value="IN_PROGRESS">
                              In Progress
                            </option>
                            <option value="RESOLVED">Resolved</option>
                          </select>
                        </div>
                      </div>

                      {/* IMAGE */}
                      {(
                        complaint.imageContentType ||
                        complaint.imageData ||
                        complaint.imageProblemType ||
                        complaint.imageModelLabel ||
                        complaint.imageScore
                      ) && (
                        <div className="detail-panel image-panel">
                          <div className="detail-panel-header">
                            <div>
                              <span className="panel-eyebrow">EVIDENCE</span>
                              <h4>Submitted Image</h4>
                            </div>
                          </div>

                          <img
                          className="complaint-image-new"
                          src={`${COMPLAINT_URL}/${complaint.id}/image`}
                          alt={`Evidence for complaint ${complaint.id}`}
                          onError={(event) => {
                            event.currentTarget.style.display = "none";
                            
                            const message =
                            event.currentTarget.parentElement.querySelector(
                              ".image-error-message"
                            );
                            
                            if (message) {
                              message.style.display = "block";
                            }
                          }}
                        />
                        
                        <div
                        className="image-error-message"
                        style={{ display: "none" }}
                        >
                          Unable to load the submitted image from the complaint
                          service.
                        </div>
                        </div>
                      )}

                      {/* AI ANALYSIS */}
                      <div className="detail-panel ai-panel">
                        <div className="detail-panel-header">
                          <div className="detail-panel-title">
                            <div className="ai-icon">AI</div>
                            <div>
                              <span className="panel-eyebrow">
                                ARTIFICIAL INTELLIGENCE
                              </span>
                              <h4>Image Analysis</h4>
                            </div>
                          </div>

                          {complaint.imageProblemType && (
                            <span className="ai-type-badge">
                              {complaint.imageProblemType}
                            </span>
                          )}
                        </div>

                        {complaint.imageProblemType ? (
                          <div className="ai-metrics">
                            <div className="ai-metric">
                              <span>Problem Type</span>
                              <strong>
                                {complaint.imageProblemType}
                              </strong>
                            </div>

                            <div className="ai-metric">
                              <span>Model Score</span>
                              <strong>
                                {Number(
                                  complaint.imageScore || 0
                                ).toFixed(4)}
                              </strong>
                            </div>

                            <div className="ai-metric">
                              <span>Score Margin</span>
                              <strong>
                                {Number(
                                  complaint.imageScoreMargin || 0
                                ).toFixed(4)}
                              </strong>
                            </div>

                            <div className="ai-metric">
                              <span>Model Label</span>
                              <strong>
                                {complaint.imageModelLabel || "N/A"}
                              </strong>
                            </div>
                          </div>
                        ) : (
                          <div className="ai-not-available">
                            <span>○</span>
                            <div>
                              <strong>Image analysis not available</strong>
                              <p>
                                No image analysis result is associated with
                                this complaint.
                              </p>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* CONSISTENCY */}
                      {complaint.aiConsistencyStatus && (
                        <div
                          className={`detail-panel consistency-panel ${getConsistencyClass(
                            complaint.aiConsistencyStatus
                          )}`}
                        >
                          <div className="detail-panel-header">
                            <div>
                              <span className="panel-eyebrow">
                                AI VALIDATION
                              </span>
                              <h4>Text + Image Consistency</h4>
                            </div>

                            <span className="consistency-status">
                              {getConsistencyLabel(
                                complaint.aiConsistencyStatus
                              )}
                            </span>
                          </div>

                          {complaint.aiConsistencyReason && (
                            <p className="consistency-reason">
                              {complaint.aiConsistencyReason}
                            </p>
                          )}
                        </div>
                      )}

                      {/* LOCATION */}
                      {(complaint.address ||
                        complaint.latitude ||
                        complaint.longitude) && (
                        <div className="detail-panel location-panel">
                          <div className="detail-panel-header">
                            <div>
                              <span className="panel-eyebrow">
                                GEOGRAPHIC INFORMATION
                              </span>
                              <h4>Complaint Location</h4>
                            </div>

                            <span className="location-icon">⌖</span>
                          </div>

                          {complaint.address && (
                            <div className="location-address">
                              {complaint.address}
                            </div>
                          )}

                          {(complaint.latitude ||
                            complaint.longitude) && (
                            <div className="location-bottom">
                              <span className="coordinates">
                                Coordinates:{" "}
                                {complaint.latitude ?? "N/A"},{" "}
                                {complaint.longitude ?? "N/A"}
                              </span>

                              {complaint.latitude &&
                                complaint.longitude && (
                                  <a
                                    className="map-link"
                                    href={`https://www.google.com/maps?q=${complaint.latitude},${complaint.longitude}`}
                                    target="_blank"
                                    rel="noreferrer"
                                  >
                                    Open in Google Maps ↗
                                  </a>
                                )}
                            </div>
                          )}
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              </section>
            </>
          )}
        </div>

        {/* FOOTER */}
        <footer className="dashboard-footer">
          <div>
            <strong>Smart Civic Governance Platform</strong>
            <span>AI-Based Public Complaint Prioritization & Resolution</span>
          </div>

          <div className="footer-right">
            <span>
              <span className="status-dot online" /> System Operational
            </span>
            <span>Government Administration Portal</span>
          </div>
        </footer>
      </main>
    </div>
  );
}

export default App;