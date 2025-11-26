import { useEffect, useState } from "react";
import "../Form.css";
import Urls from "../../utils/Api";
import dateFun from "../../utils/dateFun";
import GalleryGrid from "./GalleryGrid.js";
import axiosInstance from "../../utils/apiRequest.js";
import AppendForm from "../../utils/Forms.js";
import empty from "../../assets/landSecondBg.png";

export default function EventForm() {
  const [add, setAdd] = useState(false);
  const [events, setEvents] = useState([]);
  const [eveId, setEveId] = useState("");
  const [openGallery, setOpenGallery] = useState(false);
  const [refresh, setRefresh] = useState(false);

  // Loading states
  const [loading, setLoading] = useState({ create: false, delete: null, fetch: false });

  const [eventDetails, setEventDetails] = useState({
    title: "",
    date: "",
    description: "",
    time: "",
    image: "",
  });

  const handleInputs = (e) => {
    const { name, value, files } = e.target;
    setEventDetails((prev) => ({ ...prev, [name]: files ? files[0] : value }));
  };

  const handleAlert = (msg) => alert(msg);

  const resetForm = () => {
    setEventDetails({ title: "", date: "", description: "", time: "", image: "" });
    setAdd(false);
  };

  // 🟢 Create Event
  const AddEventFun = async (e) => {
    e.preventDefault();
    setLoading((prev) => ({ ...prev, create: true }));
    try {
      const formData = AppendForm(eventDetails);
      const res = await axiosInstance.post(Urls.ADDEVENT, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      if (res.status === 201) {
        handleAlert("Event added successfully");
        resetForm();
        setRefresh((r) => !r);
      }
    } catch (err) {
      handleAlert(err?.response?.data?.msg || "Failed to create event");
    } finally {
      setLoading((prev) => ({ ...prev, create: false }));
    }
  };

  // 🔴 Delete Event
  const deleteEveFun = async (e, id) => {
    e.preventDefault();
    setLoading((prev) => ({ ...prev, delete: id }));
    try {
      const res = await axiosInstance.post(Urls.DELETEEVENT, { eventId: id });
      if (res.status === 200) {
        handleAlert("Event deleted successfully");
        setRefresh((r) => !r);
      }
    } catch (err) {
      handleAlert(err?.response?.data?.msg || "Failed to delete event");
    } finally {
      setLoading((prev) => ({ ...prev, delete: null }));
    }
  };

  // 🟣 Fetch Events
  useEffect(() => {
    const controller = new AbortController();
    const loadEvents = async () => {
      setLoading((prev) => ({ ...prev, fetch: true }));
      try {
        const res = await axiosInstance.get(Urls.GETEVENTS, { signal: controller.signal });
        if (res.status === 200) setEvents(res.data || []);
      } catch (err) {
        if (err.name !== "CanceledError") handleAlert(err?.response?.data?.msg || "Failed to load events");
      } finally {
        setLoading((prev) => ({ ...prev, fetch: false }));
      }
    };
    loadEvents();
    return () => controller.abort();
  }, [refresh]);

  return (
    <div className="container">
      <h2>Events</h2>

      <div className="add_btn">
        <button onClick={() => setAdd(true)} disabled={loading.create}>
          Add Event
        </button>
      </div>

      {/* 🟢 Add Event Form */}
      {add && (
        <form className="form" onSubmit={AddEventFun}>
          <div className="add_btn">
            <button type="button" onClick={() => setAdd(false)}>
              X
            </button>
          </div>

          <label>Title</label>
          <input
            type="text"
            name="title"
            placeholder="Event Title"
            value={eventDetails.title}
            onChange={handleInputs}
            required
          />

          <label>Description</label>
          <textarea
            name="description"
            placeholder="Event Description"
            value={eventDetails.description}
            onChange={handleInputs}
            required
          ></textarea>

          <label>Date</label>
          <input
            type="date"
            name="date"
            value={eventDetails.date}
            onChange={handleInputs}
            required
          />

          <label>Time</label>
          <input
            type="time"
            name="time"
            value={eventDetails.time}
            onChange={handleInputs}
            required
          />

          <label>Image</label>
          <input type="file" name="image" accept="image/*" onChange={handleInputs} />

          <button type="submit" disabled={loading.create}>
            {loading.create ? "Creating..." : "Create Event"}
          </button>
        </form>
      )}

      {/* 🔵 Event Cards */}
      <div className="eventcard_container">
        {events.length > 0 ? (
          events.map((eve, i) => (
            <div className="card" key={i}>
              <img className="event_card_img" src={eve?.eventImage || empty} alt="event" />
              <div className="eventcard_content">
                <h2>{eve?.title}</h2>
                <div className="eventcard_date_content">
                  <p>Date: {dateFun(eve?.date)}</p>
                  <p>Time: {eve?.time}</p>
                </div>
                <p className="event_des">{eve?.description}</p>

                <div className="two_flex_btn">
                  <button onClick={() => { setEveId(eve._id); setOpenGallery(true); }} disabled={loading.delete === eve._id}>
                    View Gallery
                  </button>
                  <button onClick={(e) => deleteEveFun(e, eve._id)} disabled={loading.delete === eve._id}>
                    {loading.delete === eve._id ? "Deleting..." : "Delete Event"}
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          !loading.fetch && <p className="no-images">No events found</p>
        )}
      </div>

      {openGallery && <GalleryGrid EventId={eveId} setOpenGallery={setOpenGallery} />}

      {/* 🌀 Show global overlay while creating/fetching */}
      {(loading.create || loading.fetch) && (
        <div className="loading-overlay">
          <div className="spinner"></div>
        </div>
      )}
    </div>
  );
}
