import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import '../styles/navbar.less';

const Navbar = () => {
  const { i18n } = useTranslation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'vi' : 'en';
    i18n.changeLanguage(newLang);
    localStorage.setItem('language', newLang);
  };

  const getCurrency = () => {
    return i18n.language === 'en' ? 'USD' : 'VND';
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          <span className="logo-text">NgocLinh Hotel</span>
        </Link>

        <div className={`navbar-menu ${isMenuOpen ? 'open' : ''}`}>
          <Link to="/" className="nav-link" onClick={() => setIsMenuOpen(false)}>
            🏠 Home
          </Link>
          <Link to="/rooms" className="nav-link" onClick={() => setIsMenuOpen(false)}>
            🏨 Rooms
          </Link>
          <Link to="/booking" className="nav-link" onClick={() => setIsMenuOpen(false)}>
            📅 Booking
          </Link>
          <Link to="/contact" className="nav-link" onClick={() => setIsMenuOpen(false)}>
            ✉️ Contact
          </Link>
        </div>

        <div className="navbar-controls">
          <button className="currency-badge" title="Current Currency">
            {getCurrency()}
          </button>
          <button className="language-toggle" onClick={toggleLanguage} title="Toggle Language">
            {i18n.language === 'en' ? 'VI' : 'EN'}
          </button>
          <Link to="/admin/login" className="admin-link" title="Admin Panel">
            🔐 Admin
          </Link>
        </div>

        <button
          className={`hamburger ${isMenuOpen ? 'open' : ''}`}
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
