import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const API_BASE = "http://localhost:5236";

function Login({ onLoginSuccess, setMessage }) {
  const [loginName, setLoginName] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(`${API_BASE}/api/user/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userName: loginName,
          password: loginPassword
        })
      });

      if (!response.ok) {
        alert("Invalid username or password");
        return;
      }

      const data = await response.json();

      // Save login info
      localStorage.setItem("token", data.token);
      localStorage.setItem("role", data.role);
      localStorage.setItem("userName", data.userName);

      if (onLoginSuccess) {
        onLoginSuccess({
          token: data.token,
          role: data.role,
          userName: data.userName
        });
      }

      navigate("/app");
    } catch (error) {
      console.error(error);
      setMessage("Login failed");
    }
  };

  return (


    <div className="auth-container">
      
        <div className="auth-card">
          <h2 className="k1">Login</h2>
          <form onSubmit={handleLogin} className="form-vertical">
            <input
              type="text"
              placeholder="Username"
              value={loginName}
              onChange={(e) => setLoginName(e.target.value)}
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              required
            />
            <button type="submit" className="btn btn-primary">
              Login
            </button>
          </form>
        </div>
      </div>

    


  );
}

export default Login;
