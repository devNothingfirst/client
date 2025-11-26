import { useEffect, useState } from "react";
import axiosInstance from "../../utils/apiRequest";
import Urls from "../../utils/Api";

const Gallery = () => {
  const [gallery, setGallery] = useState([]);
  const [openForm, setOpenForm] = useState(false);
  const [image, setImage] = useState(null);
  const [refresh, setRefresh] = useState(false);

  const [loading, setLoading] = useState({ upload: false, delete: null, fetch: false });

  const handleAlert = (msg) => alert(msg);

  const handleChangeInput = (e) => {
    const { files } = e.target;
    setImage(files?.[0] || null);
  };

  const fetchGallery = async (signal) => {
    setLoading((prev) => ({ ...prev, fetch: true }));
    try {
      const res = await axiosInstance.get(Urls.GETLANDINGGALLERYIMAGE, { signal });
      if (res.status === 200) setGallery(res.data.images || []);
    } catch (err) {
      if (err.name !== "CanceledError") handleAlert(err?.response?.data?.msg || "Failed to load gallery");
    } finally {
      setLoading((prev) => ({ ...prev, fetch: false }));
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    fetchGallery(controller.signal);
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps 
  }, [refresh]);

  const refreshGallery = () => setRefresh((r) => !r);

  // 📤 Upload image
  const uploadImage = async (e) => {
    e.preventDefault();
    if (!image) return handleAlert("Please select an image");

    setLoading((prev) => ({ ...prev, upload: true }));
    try {
      const formData = new FormData();
      formData.append("image", image);

      const res = await axiosInstance.post(Urls.UPLANDINGIMAGE, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (res.status === 200) {
        handleAlert(res.data.msg || "Image uploaded");
        setOpenForm(false);
        setImage(null);
        refreshGallery();
      }
    } catch (err) {
      handleAlert(err?.response?.data?.msg || "Upload failed");
    } finally {
      setLoading((prev) => ({ ...prev, upload: false }));
    }
  };

  // 🗑️ Delete image
  const handleDelete = async (id) => {
    if (!id) return handleAlert("Invalid image ID");

    setLoading((prev) => ({ ...prev, delete: id }));
    try {
      const res = await axiosInstance.post(Urls.DELETELANDINGIMAGE, { imageId: id });
      if (res.status === 200) {
        handleAlert(res.data.msg || "Image deleted");
        refreshGallery();
      }
    } catch (err) {
      handleAlert(err?.response?.data?.msg || "Delete failed");
    } finally {
      setLoading((prev) => ({ ...prev, delete: null }));
    }
  };

  return (
    <div className="container">
      <h2>Gallery</h2>

      <div className="add_btn">
        <button onClick={() => setOpenForm(true)} disabled={loading.upload}>
          Add Images
        </button>
      </div>

      {/* 🌀 Fetch loading */}
      {loading.fetch && (
        <div className="loading-overlay">
          <div className="spinner"></div>
        </div>
      )}

      {/* 🖼️ Gallery grid */}
      <div className="gallery-grid">
        {gallery.length > 0 ? (
          gallery.map((img, index) => (
            <div key={img.id || index} className="gallery-item">
              <img src={img?.url} alt={`gallery-${index}`} />
              <div className="overlay">
                <button
                  onClick={() => handleDelete(img?.id)}
                  className="btn delete-btn"
                  disabled={loading.delete === img?.id}
                >
                  {loading.delete === img?.id ? "Deleting..." : "Delete"}
                </button>
              </div>
            </div>
          ))
        ) : (
          !loading.fetch && <p className="no-images">No images found</p>
        )}
      </div>

      {/* Upload form */}
      {openForm && (
        <div className="form">
          <div className="d-flex">
            <h2>Add Gallery Image</h2>
            <div className="add_btn">
              <button onClick={() => setOpenForm(false)}>X</button>
            </div>
          </div>

          <form onSubmit={uploadImage}>
            <input type="file" name="image" accept="image/*" onChange={handleChangeInput} />
            <button type="submit" disabled={loading.upload}>
              {loading.upload ? "Uploading..." : "Upload"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default Gallery;
