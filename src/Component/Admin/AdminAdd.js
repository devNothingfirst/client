import { useEffect, useState } from "react";
import "../Form.css";
import Urls from "../../utils/Api";
import axiosInstance from "../../utils/apiRequest";
import {jwtDecode} from "jwt-decode";

export default function AdminManagement() {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(false);
  const [render, setRender] = useState(false);
  const [add, setAdd] = useState(false);

  const role = jwtDecode(localStorage.token).role;

  const [adminDetails, setAdminDetails] = useState({
    username: "",
    email: "",
    password: "",
  });

  const handleInputs = (e) => {
    const { value, name } = e.target;
    setAdminDetails((prev) => ({ ...prev, [name]: value }));
  };

  // Fetch Admins
  const fetchAdmins = async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get(Urls.GETADMINS);
      if (res.status === 200) setAdmins(res.data.value);
    } catch (err) {
      alert(err?.response?.data?.msg || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdmins();
  }, [render]);

  // Delete Admin
  const handleDelete = async (id) => {
    if (!id) return alert("Admin ID required");
    if (!window.confirm("Are you sure you want to delete this admin?")) return;

    setLoading(true);
    try {
      const res = await axiosInstance.post(Urls.DELETEADMIN, { userId: id });
      if (res.status === 200) {
        alert(res.data.msg || "Admin deleted");
        setRender((prev) => !prev);
      }
    } catch (err) {
      alert(err?.response?.data?.msg || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  // Add Admin
  const addAdmin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axiosInstance.post(Urls.REGISTER, { ...adminDetails });
      if (res.status === 201) {
        alert(res.data.msg || "Admin added");
        setAdminDetails({ username: "", email: "", password: "" });
        setAdd(false);
        setRender((prev) => !prev);
      }
    } catch (err) {
      alert(err?.response?.data?.msg || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      {role === "superadmin" && (
        <div className="add_btn">
          <button onClick={() => setAdd(true)} disabled={loading}>
            Add User
          </button>
        </div>
      )}

      {add && (
        <form className="form flex flex-col" onSubmit={addAdmin}>
          <div className="add_btn">
            <button type="button" onClick={() => setAdd(false)}>
              X
            </button>
          </div>

          <div className="d-flex flex-col gap-1 w-full">
            <label>Admin Name</label>
            <input
              type="text"
              name="username"
              value={adminDetails.username}
              onChange={handleInputs}
              placeholder="Admin Name"
              required
            />
          </div>

          <div className="d-flex flex-col gap-1 w-full">
            <label>Admin Email</label>
            <input
              type="email"
              name="email"
              value={adminDetails.email}
              onChange={handleInputs}
              placeholder="Admin Email"
              required
            />
          </div>

          <div className="d-flex flex-col gap-1 w-full">
            <label>Admin Password</label>
            <input
              type="password"
              name="password"
              value={adminDetails.password}
              onChange={handleInputs}
              placeholder="Admin Password"
              required
            />
          </div>

          <button type="submit" disabled={loading}>
            {loading ? "Processing..." : "Add Admin"}
          </button>
        </form>
      )}

      <div>
        {admins.map((admin, i) => (
          <div key={admin._id || i} className="admin-item">
            <div>
              <strong>{admin.username}</strong>
              <br />
              <span>{admin.email}</span>
            </div>

            {role === "superadmin" && (
              <div>
                <button className="blue_btn" onClick={() => handleDelete(admin._id)} disabled={loading}>
                  Delete
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
