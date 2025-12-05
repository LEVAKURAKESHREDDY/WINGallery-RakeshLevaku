import React, { useEffect } from "react";

function Message({ text, onClose }) {

  useEffect(() => {
    if (!text) return;

    const timeout = setTimeout(() => {
      onClose(); 
    }, 3000);

    return () => clearTimeout(timeout);
  }, [text, onClose]);

  if (!text) return null;

  const boxStyle = {
    position: "fixed",
    top: "20px",
    right: "20px",
    backgroundColor: "#4CAF50",
    color: "white",
    padding: "12px 18px",
    borderRadius: "8px",
    fontSize: "16px",
    boxShadow: "0 4px 10px rgba(0,0,0,0.2)",
    zIndex: 2000
  };

  return <div style={boxStyle}>{text}</div>;
}

export default Message;
