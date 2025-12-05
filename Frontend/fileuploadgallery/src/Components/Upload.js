import React, { useState } from "react";

const API_BASE = "http://localhost:5236";

const ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".gif"];

function Upload({ token, setMessage }) {
  const [file, setFile] = useState(null);
  const [fileError, setFileError] = useState(""); 

  const validateFile = (selectedFile) => {
    if (!selectedFile) {
      setFile(null);
      setFileError("");
      return;
    }

    const fileName = selectedFile.name || "";
    const dotIndex = fileName.lastIndexOf(".");

    const ext = dotIndex !== -1 ? fileName.substring(dotIndex).toLowerCase() : "";

    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      setFile(null);
      setFileError(
        `Invalid file format. Allowed file extensions are: ${ALLOWED_EXTENSIONS.join( ", " )}`
      );
    } else {
      setFile(selectedFile);
      setFileError("");
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();

    if (fileError) {
      setMessage(fileError);
      return;
    }

    if (!file) {
      setMessage("Please choose a file");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);


    try {
      const response = await fetch(`${API_BASE}/api/files/upload`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: formData
      });

      if (response.ok) {
        setMessage("File uploaded successfully");
        setFile(null);

        setFileError("");
      } else {
        const text = await response.text();
        setMessage(text || "Upload failed");
      }
    } catch (error) {
      console.error(error);
      setMessage("Upload failed");
    }
  };
  const Reload = () => {
    setTimeout(() => {
      window.location.reload()
    }, 1000);
  }

  return (
    <div className="card-box">
      <h2>Upload File</h2>
      <form onSubmit={handleUpload} className="form-vertical">
        <div className="file-input-wrapper">
          <input
            type="file"
            onChange={(e) => validateFile(e.target.files[0] || null)}
          />

          {fileError && (
            <div className="file-error-popup">
              {fileError}
            </div>
          )}
        </div>
        <br></br>

        <button type="submit" onClick={Reload}>Upload</button>
      </form>
    </div>
  );
}

export default Upload;
