import React, { useState, useEffect } from "react"; // ✨ NEW: Import useEffect
import axios from "axios"; // ✨ NEW: Import axios
import ProblemStats from "../components/ProblemStats";
import ReportModal from "../components/ReportModal";
import Footer from "../components/Footer";
import "../styles/LandingPage.css";

// ✨ NEW: A component to display a single report
const ReportCard = ({ report }) => (
  <div className="report-card">
    {report.photoUrl && <img src={`http://localhost:5000/${report.photoUrl}`} alt={report.title} className="report-photo" />}
    <div className="report-card-content">
      <h3>{report.title}</h3>
      <p className="report-location">{report.location}</p>
      <p className="report-description">{report.description}</p>
      <span className="report-status">{report.status}</span>
      <small className="report-timestamp">{new Date(report.createdAt).toLocaleString()}</small>
    </div>
  </div>
);


const LandingPage = () => {
  const [openModal, setOpenModal] = useState(false);
  const [reports, setReports] = useState([]); // ✨ NEW: State to hold the list of reports

  // ✨ NEW: Function to fetch reports from the server when the page loads
  useEffect(() => {
    const fetchReports = async () => {
      try {
        const response = await axios.get("http://localhost:5000/api/reports");
        setReports(response.data);
      } catch (error) {
        console.error("Failed to fetch reports:", error);
      }
    };
    fetchReports();
  }, []); // Empty array means this runs once on component mount

  // ✨ NEW: Callback function to add the new report to our list
  const handleReportSubmitted = (newReport) => {
    setReports([newReport, ...reports]); // Add the new report to the top of the list
  };

  return (
    <div className="landing-container">
      <h1 className="app-title">JANSETU</h1>
      <p className="app-subtitle">Connecting People & Government</p>

      <ProblemStats />

      <h2 className="reported-title">Reported Problems</h2>

      {/* ✨ NEW: Section to display the list of reports */}
      <div className="reports-list">
        {reports.length > 0 ? (
          reports.map(report => <ReportCard key={report._id} report={report} />)
        ) : (
          <p>No problems reported yet. Be the first!</p>
        )}
      </div>

      {/* 🔧 MODIFIED: Pass the new callback function to the modal */}
      {openModal && <ReportModal onClose={() => setOpenModal(false)} onReportSubmitted={handleReportSubmitted} />}

      <Footer setOpenModal={setOpenModal} />
    </div>
  );
};

export default LandingPage;