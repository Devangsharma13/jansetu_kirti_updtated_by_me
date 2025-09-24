import React from "react";
import "../styles/Footer.css";

const Footer = ({ setOpenModal }) => {
  return (
    <div className="footer-bar">
      <button className="report-btn" onClick={() => setOpenModal(true)}>
        📸 Report a Problem
      </button>
    </div>
  );
};

export default Footer;