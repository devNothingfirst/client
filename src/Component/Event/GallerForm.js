import React, { useState } from "react";
import axiosInstance from "../../utils/apiRequest";
import Urls from "../../utils/Api";

const GalleryForm = ({ id, eveName, setOpenForm, setRender, render }) => {
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChangeInput = (e) => {
    const { files } = e.target;
    if (files && files[0]) setImage(files[0]);
  };

  const uploadImage = async (e) => {
    e.preventDefault();

    if (!image || !id) {
      return alert("Please select an image and make sure event ID is valid.");
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("eventId", id);
      formData.append("image", image);

      const res = await axiosInstance.post(Urls.UPLOADIMGE, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (res.status === 200) {
        alert("Image uploaded successfully!");
        setRender(!render);
        setOpenForm(false);
        setImage(null);
      }
    } catch (err) {
      alert(err?.response?.data?.msg || "Failed to upload image");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form">
      <div className="d-flex">
        <h2>Add Gallery Image</h2>
        <div className="add_btn">
          <button type="button" onClick={() => setOpenForm(false)}>
            X
          </button>
        </div>
      </div>

      <h2 className="capital">{eveName}</h2>

      <form onSubmit={uploadImage}>
        <input type="file" name="image" accept="image/*" onChange={handleChangeInput} />
        <button type="submit" disabled={loading}>
          {loading ? "Uploading..." : "Upload"}
        </button>
      </form>

      {loading && (
        <div className="loading-overlay">
          <div className="spinner"></div>
        </div>
      )}
    </div>
  );
};

export default React.memo(GalleryForm);
