import React, { useRef } from "react";

const API_BASE = "http://localhost:5236";

function FileCard({ file, role, onDelete }) {
  const downloadLink = useRef(null);
  const token = localStorage.getItem("token");

  // Build image URL
  const imageUrl = `${API_BASE}/api/files/${file.id}/content`;

  // Hide broken images
  const hideBrokenImage = (e) => {
    e.target.style.display = "none";
  };

  // User can delete if Admin or User
  const canDelete = role === "Admin" || role === "User";

  // Simple download function
  const downloadFile = async () => {
    try {
      const res = await fetch(imageUrl, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        console.log("Download failed");
        return;
      }

      const fileBlob = await res.blob();
      const url = URL.createObjectURL(fileBlob);

      downloadLink.current.href = url;
      downloadLink.current.download = file.fileName;
      downloadLink.current.click();

      URL.revokeObjectURL(url);
    } catch (err) {
      console.log("Error downloading:", err);
    }
  };

  return (
    <div className="gallery-card">

      <img
        src={imageUrl}
        className="gallery-image"
        onError={hideBrokenImage}
        alt={file.fileName}
      />

      <strong>{file.fileName}</strong>
      <div>Type: {file.contentType}</div>
      <div>By: {file.uploadedBy}</div>
      <div>{new Date(file.uploadedOn).toLocaleString()}</div>

      {/* Buttons */}
      <div className="gallery-actions">
        <button className="btn-download" onClick={downloadFile}>
          Download
        </button>

        {canDelete && (
          <button
            className="btn-delete"
            onClick={() => onDelete(file.id)}
          >
            Delete
          </button>
        )}
      </div>

      {/* Hidden link for triggering download */}
      <a ref={downloadLink} style={{ display: "none" }}>download</a>
    </div>
  );
}

export default FileCard;
