import React, { useEffect, useState } from "react";

const API_BASE = "http://localhost:5236";

function AdminUserTable({ token, setMessage }) {
  const [users, setUsers] = useState([]);
  const [editUser, setEditUser] = useState(null);
  const [currentFiles, setCurrentFiles] = useState([]);
  const [currentUserName, setCurrentUserName] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  

  const loadUsers = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/admin/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        setMessage("Failed to load users");
        return;
      }

      const data = await res.json();
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setMessage("Failed to load users");
    }
  };

  useEffect(() => {
    loadUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleViewUploads = async (user) => {
    const userId = user.id;
    setCurrentUserName(user.userName);

    try {
      const res = await fetch(`${API_BASE}/api/admin/users/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        setMessage("Failed to load uploads");
        setCurrentFiles([]);
        return;
      }

      const data = await res.json();

      const files = Array.isArray(data.photos)
        ? data.photos
        : data.photos
        ? [data.photos]
        : [];

      setCurrentFiles(files);
    } catch (err) {
      console.error(err);
      setMessage("Failed to load uploads");
    }
  };

  const handleEditUser = (user) => {
    setEditUser({ ...user });
  };

  const handleEditChange = (field, value) => {
    setEditUser((prev) => ({ ...prev, [field]: value }));
  };

  const handleSaveUser = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch(`${API_BASE}/api/admin/users/${editUser.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(editUser),
      });

      if (!res.ok) {
        setMessage("Failed to update user");
        return;
      }

      const updatedUser = await res.json();

      setUsers((prev) =>
        prev.map((u) => (u.id === updatedUser.id ? updatedUser : u))
      );

      setEditUser(null);
      setMessage("User updated successfully");
    } catch (err) {
      console.error(err);
      setMessage("Error updating user");
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm("Are you sure?")) return;

    try {
      const res = await fetch(`${API_BASE}/api/admin/users/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 204) {
        setUsers((prev) => prev.filter((u) => u.id !== id));
        setMessage("User deleted");
      } else {
        setMessage("Failed to delete user");
      }
    } catch (err) {
      console.error(err);
      setMessage("Failed to delete user");
    }
  };

  const filteredUsers = users.filter((u) =>
    u.userName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <div className="admin-table-top">
        <input
          type="text"
          className="admin-search"
          placeholder="Search by username"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <table className="table">
        <thead>
          <tr>
            <th>User Id</th>
            <th>User Name</th>
            <th>Email</th>
            <th>Password</th>
            <th>Role</th>
            <th>View Uploads</th>
            <th>Update</th>
            <th>Delete</th>
          </tr>
        </thead>

        <tbody>
          {filteredUsers.map((u) => (
            <tr key={u.id}>
              <td>{u.id}</td>
              <td>{u.userName}</td>
              <td>{u.email}</td>
              <td>{u.password}</td>
              <td>{u.role}</td>

              <td>
                <button
                  className="admin-btn admin-btn-view"
                  onClick={() => handleViewUploads(u)}
                >
                  View
                </button>
              </td>

              <td>
                <button
                  className="admin-btn admin-btn-update"
                  onClick={() => handleEditUser(u)}
                >
                  Update
                </button>
              </td>

              <td>
                <button
                  className="admin-btn admin-btn-delete"
                  onClick={() => handleDeleteUser(u.id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {editUser && (
        <div className="edit-box">
          <h3>Edit User (Id: {editUser.id})</h3>

          <form onSubmit={handleSaveUser} className="edit-form">
            <input
              type="text"
              value={editUser.userName}
              onChange={(e) => handleEditChange("userName", e.target.value)}
              placeholder="Username"
            />

            <input
              type="email"
              value={editUser.email || ""}
              onChange={(e) => handleEditChange("email", e.target.value)}
              placeholder="Email"
            />

            <input
              type="text"
              value={editUser.password}
              onChange={(e) => handleEditChange("password", e.target.value)}
              placeholder="Password"
            />

            <button className="btn btn-primary" type="submit">
              Save
            </button>

            <button
              className="btn btn-danger"
              type="button"
              onClick={() => setEditUser(null)}
            >
              Cancel
            </button>
          </form>
        </div>
      )}

      {currentUserName && (
        <div className="card-box">
          <h3>Uploads by: {currentUserName}</h3>

          {currentFiles.length === 0 ? (
            <p>No uploads found.</p>
          ) : (
            <div className="gallery-grid">
              {currentFiles.map((f) => {
                const imageUrl = `${API_BASE}/api/files/${f.id}/content`;

                return (
                  <div key={f.id} className="gallery-card">
                    <img
                      src={imageUrl}
                      className="gallery-image"
                      onError={(e) => (e.target.style.display = "none")}
                      alt={f.fileName}
                    />
                    <div className="gallery-info">
                      {f.fileName}
                      <br />
                      <small>
                        {f.contentType} –{" "}
                        {f.uploadedOn &&
                          new Date(f.uploadedOn).toLocaleString()}
                      </small>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default AdminUserTable;
