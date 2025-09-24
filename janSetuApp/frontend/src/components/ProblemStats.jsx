import React from "react";
import "../styles/ProblemStats.css";

const ProblemStats = () => {
  return (
    <div className="stats-container">
      <div className="stat-box blue">Problems Reported: 0</div>
      <div className="stat-box orange">In Progress: 0</div>
      <div className="stat-box green">Solved: 0</div>
    </div>
  );
};

export default ProblemStats;