import React, { useState } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom'
import Login from './pages/Login'
import DiseaseDetection from './pages/DiseaseDetection'
import Dashboard from './pages/Dashboard'

function App() {
    const [user, setUser] = useState(null);

    const handleLogin = (username) => {
        setUser(username);
    };

    const handleLogout = () => {
        setUser(null);
    };

    return (
        <Router>
            <AppContent
                user={user}
                onLogin={handleLogin}
                onLogout={handleLogout}
            />
        </Router>
    );
}

const AppContent = ({ user, onLogin, onLogout }) => {
    const location = useLocation();

    const styles = {
        nav: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '16px 40px',
            background: 'rgba(255, 255, 255, 0.08)',
            backdropFilter: 'blur(10px)',
            boxShadow: '0 4px 30px rgba(0, 0, 0, 0.1)',
            position: 'sticky',
            top: 0,
            zIndex: 1000,
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        },
        leftSection: {
            display: 'flex',
            alignItems: 'center',
            minWidth: '200px', // Ensure space allocation
        },
        centerSection: {
            display: 'flex',
            justifyContent: 'center',
            flex: 1, // Takes up available space to center itself
        },
        rightSection: {
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            gap: '24px',
            minWidth: '200px', // Ensure space allocation
        },
        logo: {
            color: '#fff',
            fontWeight: '800',
            fontSize: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            textDecoration: 'none',
            letterSpacing: '-0.5px',
        },
        logoIcon: {
            fontSize: '2rem',
            filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.2))',
        },
        navLinks: {
            display: 'flex',
            gap: '40px',
            padding: '0 20px',
        },
        link: {
            textDecoration: 'none',
            fontSize: '1.05rem',
            fontWeight: '500',
            color: 'rgba(255, 255, 255, 0.7)', // Default color
            padding: '8px 0',
            position: 'relative',
            transition: 'color 0.3s ease',
        },
        greeting: {
            color: 'rgba(255, 255, 255, 0.8)',
            fontSize: '0.9rem',
            fontWeight: '400',
        },
        logoutBtn: {
            background: 'rgba(255, 255, 255, 0.15)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            color: '#fff',
            padding: '10px 24px',
            borderRadius: '50px',
            cursor: 'pointer',
            fontWeight: '600',
            fontSize: '0.9rem',
            backdropFilter: 'blur(5px)',
            transition: 'all 0.3s ease',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        }
    };

    return (
        <>
            <style>
                {`
          .nav-link {
             position: relative;
          }
          .nav-link::after {
             content: '';
             position: absolute;
             width: 0;
             height: 2px;
             bottom: 0;
             left: 0;
             background-color: #34d399;
             transition: width 0.3s ease;
          }
          .nav-link:hover::after, .nav-link.active::after {
             width: 100%;
          }
          .nav-link.active {
             color: #fff !important;
          }
          .nav-link:hover {
             color: #fff !important;
          }
          .logout-btn:hover {
             background: rgba(255, 255, 255, 0.25) !important;
             transform: translateY(-2px);
             box-shadow: 0 6px 12px rgba(0, 0, 0, 0.15) !important;
          }
        `}
            </style>

            {user && (
                <nav style={styles.nav}>
                    {/* LEFT: Logo */}
                    <div style={styles.leftSection}>
                        <Link to="/detect" style={styles.logo}>
                            <span style={styles.logoIcon}>🌱</span>
                            AGRO VISION
                        </Link>
                    </div>

                    {/* CENTER: Navigation Links */}
                    <div style={styles.centerSection}>
                        <div style={styles.navLinks}>
                            <Link
                                to="/detect"
                                style={styles.link}
                                className={`nav-link ${location.pathname.includes('detect') ? 'active' : ''}`}
                            >
                                Detect
                            </Link>
                            <Link
                                to="/dashboard"
                                style={styles.link}
                                className={`nav-link ${location.pathname.includes('dashboard') ? 'active' : ''}`}
                            >
                                Dashboard
                            </Link>
                        </div>
                    </div>

                    {/* RIGHT: User Greeting & Logout */}
                    <div style={styles.rightSection}>
                        <span style={styles.greeting}>Hi, {user}</span>
                        <button
                            style={styles.logoutBtn}
                            className="logout-btn"
                            onClick={onLogout}
                        >
                            Logout
                        </button>
                    </div>
                </nav>
            )}

            <Routes>
                <Route
                    path="/"
                    element={!user ? <Login onLogin={onLogin} /> : <Navigate to="/detect" />}
                />
                <Route
                    path="/detect"
                    element={user ? <DiseaseDetection /> : <Navigate to="/" />}
                />
                <Route
                    path="/dashboard"
                    element={user ? <Dashboard /> : <Navigate to="/" />}
                />
            </Routes>
        </>
    );
};

export default App;
