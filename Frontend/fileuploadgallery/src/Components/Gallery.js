import React, { useEffect, useState } from "react";
import FileCard from "./Filecard";

const API_BASE = "http://localhost:5236";

function Gallery({ token, role, userName, setMessage }) {
  const [files, setFiles] = useState([]);

  const loadFiles = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/files`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (!res.ok) {
        setMessage("Failed to load images");
        return;
      }

      const data = await res.json();
      setFiles(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(error);
      setMessage("Failed to load images");
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/api/files/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (res.status === 204) {
        setFiles((old) => old.filter((f) => f.id !== id));
        setMessage("File deleted");
      } else if (res.status === 403) {
        setMessage("You are not allowed to delete this file");
      } else {
        setMessage("Delete failed");
      }
    } catch (error) {
      console.error(error);
      setMessage("Delete failed");
    }
  };

  useEffect(() => {
    loadFiles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      <div className="gallery-header">
        <h2>
          Gallery{" "}
          <span className="count-badge">
            {files.length} {files.length === 1 ? "item" : "items"}
          </span>
        </h2>
        <p className="sub-text">
          View and manage all files you have uploaded.
        </p>
      </div>

      {files.length === 0 ? (
        <p className="sub-text">No files yet. Upload something above to get started!</p>
      ) : (
        <div className="gallery-grid">
          {files.map((file) => (
            <FileCard
              key={file.id}
              file={file}
              role={role}
              userName={userName}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default Gallery;
