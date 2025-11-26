import React, { useEffect, useState } from "react";
import GalleryForm from "./GallerForm.js";
import "./EventGallery.css";
import Urls from "../../utils/Api.js";
import axiosInstance from "../../utils/apiRequest.js";

const GalleryGrid = ({ EventId, setOpenGallery }) => {
  const [openForm, setOpenForm] = useState(false);
  const [eveName, setEveName] = useState("");
  const [render, setRender] = useState(false);
  const [eveImg, setEveImage] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch Event Images
  const fetchImages = async () => {
    if (!EventId) return;
    setLoading(true);
    try {
      const res = await axiosInstance.post(Urls.GETEVENTIMAGES, { eventId: EventId });
      if (res.status === 200) {
        setEveName(res?.data?.value?.title || "");
        setEveImage(res?.data?.value?.images || []);
      } else {
        alert("Failed to fetch images");
      }
    } catch (err) {
      alert(err?.response?.data?.msg || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchImages();
    //eslint-disable-next-line react-hooks/exhaustive-deps
  }, [render, EventId]);

  // Delete Image
  const handleDelete = async (id) => {
    if (!id || !EventId) return alert("Inputs required");

    if (!window.confirm("Are you sure you want to delete this image?")) return;

    setLoading(true);
    try {
      const res = await axiosInstance.post(Urls.DELETEIMAGE, {
        eventId: EventId,
        imageId: id,
      });
      if (res.status === 200) {
        alert(res.data.msg || "Image deleted successfully");
        setRender((prev) => !prev);
      } else {
        alert("Failed to delete image");
      }
    } catch (err) {
      alert(err?.response?.data?.msg || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="gallery_container">
      <h2 className="capital">{eveName}</h2>

      <div className="d-flex gap-1 justify-end">
        <button className="blue_btn" onClick={() => setOpenForm(true)} disabled={loading}>
          {loading ? "Please wait..." : "Add Images"}
        </button>
        <button className="blue_btn" onClick={() => setOpenGallery(false)} disabled={loading}>
          Close
        </button>
      </div>

      {/* Gallery Grid */}
      <div className="gallery-grid">
        {loading ? (
          <div className="loader-overlay">
            <div className="spinner"></div>
          </div>
        ) : eveImg.length > 0 ? (
          eveImg.map((img) => (
            <div className="gallery-item" key={img.id}>
              <img src={img?.url} alt="Gallery" />
              <div className="overlay">
                <button onClick={() => handleDelete(img.id)} className="btn delete-btn" disabled={loading}>
                  Delete
                </button>
                <a href={img?.url} download="EventImage.jpg" className="btn download-btn">
                  Download
                </a>
              </div>
            </div>
          ))
        ) : (
          <div className="empty-gallery">
            <h3>No images found. Add some!</h3>
          </div>
        )}
      </div>

      {/* Add Image Form */}
      {openForm && (
        <GalleryForm
          id={EventId}
          eveName={eveName}
          setOpenForm={setOpenForm}
          setRender={setRender}
          render={render}
        />
      )}

      {/* Optional Fullscreen Loader */}
      {loading && (
        <div className="loading-overlay">
          <div className="spinner"></div>
        </div>
      )}
    </div>
  );
};

export default React.memo(GalleryGrid);
