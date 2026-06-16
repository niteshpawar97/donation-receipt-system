import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false); // controls the mobile menu

  const close = () => setOpen(false);

  const handleLogout = () => {
    close();
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar navbar-expand-lg app-navbar navbar-dark px-3 no-print">
      <div className="container-fluid">
        <span className="navbar-brand fw-bold">
          🐄 पीर बाबा रामदेव गौशाला
        </span>
        <button
          className="navbar-toggler"
          type="button"
          aria-controls="navItems"
          aria-expanded={open}
          aria-label="Toggle navigation"
          onClick={() => setOpen((o) => !o)}
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* `show` is toggled by React state instead of Bootstrap's JS. */}
        <div className={`collapse navbar-collapse${open ? ' show' : ''}`} id="navItems">
          <ul className="navbar-nav me-auto">
            <li className="nav-item"><NavLink className="nav-link" to="/" onClick={close}>डैशबोर्ड</NavLink></li>
            <li className="nav-item"><NavLink className="nav-link" to="/new" onClick={close}>नई रसीद</NavLink></li>
            <li className="nav-item"><NavLink className="nav-link" to="/donors" onClick={close}>दानदाता</NavLink></li>
            <li className="nav-item"><NavLink className="nav-link" to="/reports" onClick={close}>रिपोर्ट</NavLink></li>
            {user?.role === 'admin' && (
              <li className="nav-item"><NavLink className="nav-link" to="/users" onClick={close}>उपयोगकर्ता</NavLink></li>
            )}
          </ul>
          <span className="text-light me-3 my-2 my-lg-0">
            {user?.name} <span className="badge bg-light text-dark">{user?.role}</span>
          </span>
          <button className="btn btn-gold btn-sm" onClick={handleLogout}>लॉगआउट</button>
        </div>
      </div>
    </nav>
  );
}
