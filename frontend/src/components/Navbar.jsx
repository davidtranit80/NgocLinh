import React, { useState, useContext } from 'react';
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

        <div className="navbar-menu">
          <Link to="/" className="nav-link">Home</Link>
          <Link to="/rooms" className="nav-link">Rooms</Link>
          <Link to="/booking" className="nav-link">Booking</Link>
          <Link to="/reviews" className="nav-link">Reviews</Link>
          <Link to="/contact" className="nav-link">Contact</Link>
        </div>

        <div className="navbar-controls">
          <button className="currency-badge">
            {getCurrency()}
          </button>
          <button className="language-toggle" onClick={toggleLanguage}>
            {i18n.language === 'en' ? 'VI' : 'EN'}
          </button>
          <Link to="/admin" className="admin-link">Admin</Link>
        </div>

        <div className="hamburger" onClick={() => setIsMenuOpen(!isMenuOpen)}>
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
