import React, { useEffect, useState } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  Link
} from "react-router-dom";
import Login from "./Components/Login";
import Upload from "./Components/Upload";
import Gallery from "./Components/Gallery";
import Message from "./Components/Message";
import Register from "./Components/Register";
import AdminUserTable from "./Components/AdminUserTable";
import logo from "./images/winwirelogo.png";

function App() {
  const [token, setToken] = useState("");
  const [role, setRole] = useState("");
  const [userName, setUserName] = useState("");
  const [message, setMessage] = useState("");

  // Load saved login when app starts
  useEffect(() => {
    setToken(localStorage.getItem("token") || "");
    setRole(localStorage.getItem("role") || "");
    setUserName(localStorage.getItem("userName") || "");
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    setToken("");
    setRole("");
    setUserName("");
    setMessage("Logged out successfully");
    window.location.href = "/login";
  };

  // Called by Login when user logs in successfully
  const handleLoginSuccess = (data) => {
    setToken(data.token);
    setRole(data.role);
    setUserName(data.userName);
    setMessage("Login successful");
  };

  const isLoggedIn = !!token;

  return (
    <Router>
      <div className="app-root">
        {/* NAVBAR */}
        <nav className="navbar">
          <div className="nav-left">
            <Link to={isLoggedIn ? "/app" : "/login"} className="logo-link">
              <img src={logo} alt="WinWire Gallery" className="nav-logo" />
            </Link>
          </div>

          <div className="nav-right">
            {!isLoggedIn && (
              <>
                <Link to="/login">Login</Link>
                <Link to="/register">Register</Link>
              </>
            )}

            {isLoggedIn && (
              <div className="nav-user-badge">
                <span className="nav-user-name">
                  Hi, <strong>{userName}</strong> ({role})
                </span>
                <button className="btn btn-logout" onClick={handleLogout}>
                  Logout
                </button>
              </div>
            )}
          </div>
        </nav>

        <Routes>
          {/* LOGIN PAGE – full width, no .page wrapper */}
          <Route
            path="/login"
            element={
              isLoggedIn ? (
                <Navigate to="/app" replace />
              ) : (
                <>
                  {message && <Message text={message} onClose={() => setMessage("")} />}

                  <Login
                    onLoginSuccess={handleLoginSuccess}
                    setMessage={setMessage}
                  />
                </>
              )
            }
          />

          {/* REGISTER PAGE – full width, no .page wrapper */}
          <Route
            path="/register"
            element={
              isLoggedIn ? (
                <Navigate to="/app" replace />
              ) : (
                <>
                  {message && <Message text={message} onClose={() => setMessage("")} />}

                  <Register setMessage={setMessage} />
                </>
              )
            }
          />

          {/* MAIN PAGE AFTER LOGIN – centered inside .page */}
          <Route
            path="/app"
            element={
              isLoggedIn ? (
                <main className="page app-page">
                  {message && <Message message={message} />}

                  {role === "Admin" ? (
                    // ADMIN: ONLY USER TABLE
                    <div className="card-box">
                      <h2>Admin – Manage Users</h2>
                      <AdminUserTable token={token} setMessage={setMessage} />
                    </div>
                  ) : (
                    // NORMAL USER: UPLOAD + GALLERY
                    <>
                      <div className="card-box">
                        <h2>Upload File</h2>
                        <p className="sub-text">
                          Upload your latest photos or documents to your
                          personal gallery.
                        </p>
                        <Upload token={token} setMessage={setMessage} />
                      </div>

                      <div className="card-box">
                        <Gallery
                          token={token}
                          role={role}
                          userName={userName}
                          setMessage={setMessage}
                        />
                      </div>
                    </>
                  )}
                </main>
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />

          {/* DEFAULT ROUTE */}
          <Route
            path="*"
            element={
              isLoggedIn ? (
                <Navigate to="/app" replace />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
