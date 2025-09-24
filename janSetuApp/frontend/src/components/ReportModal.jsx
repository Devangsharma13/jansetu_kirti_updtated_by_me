import React, { useState, useRef, useEffect } from "react";
import { FaCamera, FaMicrophone, FaTrash } from "react-icons/fa";
import { MdClose } from "react-icons/md";
import axios from "axios";
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "../styles/ReportModal.css";

// Fix Leaflet marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

const defaultCenter = [20.5937, 78.9629]; // India fallback

// Reverse geocoding
const fetchAddress = async (lat, lng) => {
  try {
    const res = await axios.get(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
    );
    return res.data.display_name || `${lat}, ${lng}`;
  } catch (err) {
    console.error("Reverse geocoding error:", err);
    return `${lat}, ${lng}`;
  }
};

// 📍 Marker handler
const LocationMarker = ({ setCoords, setLocation }) => {
  useMapEvents({
    async click(e) {
      const { lat, lng } = e.latlng;
      setCoords([lat, lng]);
      const address = await fetchAddress(lat, lng);
      setLocation(address);
    },
  });
  return null;
};

// 🖱 Smarter map zoom: enable scroll zoom on click & auto-disable after 4s
const EnableZoomOnClick = () => {
  const map = useMap();
  useEffect(() => {
    map.scrollWheelZoom.disable();
    map.on("click", () => {
      map.scrollWheelZoom.enable();
      setTimeout(() => map.scrollWheelZoom.disable(), 4000);
    });
  }, [map]);
  return null;
};

const ReportModal = ({ onClose, onReportSubmitted }) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [coords, setCoords] = useState(null);

  // Photo
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [photoTimestamp, setPhotoTimestamp] = useState("");

  // Voice
  const [voice, setVoice] = useState(null);
  const [audioURL, setAudioURL] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef(null);

  // Auto detect location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const { latitude, longitude } = pos.coords;
          setCoords([latitude, longitude]);
          const address = await fetchAddress(latitude, longitude);
          setLocation(address);
        },
        (err) => console.log("Geolocation error:", err)
      );
    }
  }, []);

  // Photo
  const handlePhotoSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPhoto(file);
      setPhotoPreview(URL.createObjectURL(file));
      setPhotoTimestamp(new Date().toLocaleString());
    }
  };

  // Voice
  const handleVoiceRecord = async () => {
    if (isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaRecorderRef.current = new MediaRecorder(stream);
        const chunks = [];
        mediaRecorderRef.current.ondataavailable = (e) => chunks.push(e.data);
        mediaRecorderRef.current.onstop = () => {
          const blob = new Blob(chunks, { type: "audio/webm" });
          setVoice(blob);
          setAudioURL(URL.createObjectURL(blob));
          stream.getTracks().forEach((track) => track.stop());
        };
        mediaRecorderRef.current.start();
        setIsRecording(true);
      } catch (err) {
        console.error("Mic access denied:", err);
      }
    }
  };

  const handleDeleteVoice = () => {
    setVoice(null);
    setAudioURL("");
  };

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("title", title);
    formData.append("description", description);
    formData.append("location", location);
    if (coords) {
      formData.append("latitude", coords[0]);
      formData.append("longitude", coords[1]);
    }
    if (photo) formData.append("photo", photo);
    if (voice) formData.append("voice", voice, "voice.webm");

    try {
      const response = await axios.post("http://localhost:5000/api/report", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      if (onReportSubmitted) onReportSubmitted(response.data.report);
      onClose();
    } catch (err) {
      console.error("Error submitting report:", err);
      alert("Error submitting report");
    }
  };

  return (
    <div className="modal-overlay">
      <form className="modal-card" onSubmit={handleSubmit}>
        
        {/* Header */}
        <div className="modal-header">
          <h2>Report a Problem</h2>
          <button type="button" className="close-btn" onClick={onClose}>
            <MdClose size={22} />
          </button>
        </div>

        {/* Body: Two-column balanced */}
        <div className="modal-body">
          
          {/* Column Left: Photo + Voice */}
          <div className="column equal-col">
            <div className="section-card fade-in">
              <h3>Photo</h3>
              <label htmlFor="photo-input" className="photo-upload">
                {photoPreview ? (
                  <img src={photoPreview} alt="Preview" className="photo-preview" />
                ) : (
                  <>
                    <FaCamera size={30} />
                    <p>Tap to take photo or upload</p>
                  </>
                )}
              </label>
              <input
                id="photo-input"
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handlePhotoSelect}
                hidden
              />
              {photoTimestamp && <span className="photo-timestamp">{photoTimestamp}</span>}
            </div>

            <div className="section-card fade-in stretch">
              <h3>Record Voice</h3>
              {!audioURL ? (
                <button
                  type="button"
                  className={`voice-btn ${isRecording ? "recording" : ""}`}
                  onClick={handleVoiceRecord}
                >
                  <FaMicrophone /> {isRecording ? "Stop Recording" : "Start Recording"}
                </button>
              ) : (
                <div className="audio-controls">
                  <audio controls src={audioURL} className="audio-player" />
                  <button type="button" className="delete-btn" onClick={handleDeleteVoice}>
                    <FaTrash /> Delete
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Column Right: Details + Map */}
          <div className="column equal-col">
            <div className="section-card fade-in">
              <h3>Details</h3>
              <input
                type="text"
                placeholder="Problem Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
              <textarea
                placeholder="Detailed description..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>

            <div className="section-card fade-in stretch">
              <h3>Pick Location on Map</h3>
              <MapContainer
                center={coords || defaultCenter}
                zoom={coords ? 15 : 5}
                className="map-container"
                key={coords ? coords.join(",") : "default"}
                scrollWheelZoom={false}
                dragging={true}
                doubleClickZoom={false}
                touchZoom={true}
              >
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution="&copy; OpenStreetMap contributors"
                />
                {coords && <Marker position={coords} />}
                <LocationMarker setCoords={setCoords} setLocation={setLocation} />
                <EnableZoomOnClick />
              </MapContainer>

              <div className="location-wrapper">
                <label className="location-label">📍 Location</label>
                <input
                  type="text"
                  className="location-input"
                  placeholder="Exact address (auto‑filled, editable)"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  required
                />
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="modal-actions">
          <button type="button" className="cancel-btn" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="submit-btn">
            Submit Report
          </button>
        </div>
      </form>
    </div>
  );
};

export default ReportModal;