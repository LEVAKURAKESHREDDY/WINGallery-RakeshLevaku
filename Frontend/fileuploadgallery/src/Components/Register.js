import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const API_BASE = "http://localhost:5236";

function Register({ setMessage }) {
  const [userName, setUserName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();

    // Check passwords match
    if (password !== confirmPassword) {
      setMessage("Passwords do not match");
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/api/user/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userName,
          email,
          password,
          role: "User"
        })
      });

      if (!response.ok) {
        const msg = await response.text();
        setMessage(msg || "Registration failed");
        return;
      }

      setMessage("Registration successful. Please login.");
      navigate("/login");

    } catch (error) {
      console.error(error);
      setMessage("Registration failed");
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-left" />

      <div className="auth-right">
        <div className="auth-card">
      <h2>Register</h2>

      <form onSubmit={handleRegister} className="form-vertical">

        <input
          type="text"
          placeholder="Username"
          value={userName}
          onChange={(e) => setUserName(e.target.value)}
          required
        />

        <input
          type="email"
          placeholder="Email Address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Confirm Password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
        />

        <button type="submit" className="btn btn-primary">
          Register
        </button>
      </form>
    </div>
    </div>
    </div>
  );
}

export default Register;
