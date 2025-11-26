import { useState, useEffect } from "react";
import "./Annoncement.css";
import Urls from "../../utils/Api";
import axiosInstance from "../../utils/apiRequest";

const AnnouncementBar = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false); // global loader
  const [adding, setAdding] = useState(false); // for add button
  const [deleting, setDeleting] = useState(null); // id of deleting item

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  // 🟢 Fetch all announcements
  const fetchAnnouncements = async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get(Urls.GETANNOUNCEMENTS);
      if (res.status === 200) {
        setAnnouncements(res.data || []);
      }
    } catch (error) {
      console.error("Fetch error:", error);
    } finally {
      setLoading(false);
    }
  };

  // 🟢 Add new announcement
  const addAnnouncement = async () => {
    if (!message.trim()) return;
    setAdding(true);
    try {
      const res = await axiosInstance.post(Urls.ADDANNOUNCEMENT, { message });
      if (res.status === 201) {
        setMessage("");
        fetchAnnouncements();
      }
    } catch (error) {
      console.error("Add error:", error);
    } finally {
      setAdding(false);
    }
  };

  // 🔴 Delete an announcement
  const deleteAnnouncement = async (id) => {
    if (!window.confirm("Are you sure you want to delete this announcement?"))
      return;

    setDeleting(id);
    try {
      const res = await axiosInstance.post(Urls.DELETEANNOUNCEMENT, { id });
      if (res.status === 200) {
        fetchAnnouncements();
      }
    } catch (error) {
      console.error("Delete error:", error);
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div className="container">
      <h2>Announcements</h2>

      {/* Input & Add */}
      <div className="add_container">
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Enter announcement..."
          className="border px-2 py-1 rounded w-80"
          disabled={adding || loading}
        />
        <button
          onClick={addAnnouncement}
          className="blue_btn"
          disabled={adding || loading}
        >
          {adding ? "Adding..." : "Add"}
        </button>
      </div>

      {/* List */}
      {loading ? (
        <div className="loading-overlay">
          <div className="spinner"></div>
        </div>
      ) : (
        <ol className="annonce_list">
          {announcements.length > 0 ? (
            announcements.map((a) => (
              <li key={a._id} className="gap-1">
                <span>{a.message}</span>
                <button
                  onClick={() => deleteAnnouncement(a._id)}
                  className="blue_btn"
                  disabled={deleting === a._id || loading}
                >
                  {deleting === a._id ? "Deleting..." : "Delete"}
                </button>
              </li>
            ))
          ) : (
            <li>No announcements found.</li>
          )}
        </ol>
      )}
    </div>
  );
};

export default AnnouncementBar;
