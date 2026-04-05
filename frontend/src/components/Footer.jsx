import React from 'react';
import '../styles/footer.less';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-section">
          <h3>NgocLinh Hotel</h3>
          <p>Experience luxury and comfort at our premium hotel</p>
        </div>

        <div className="footer-section">
          <h4>Quick Links</h4>
          <ul>
            <li><a href="/">Home</a></li>
            <li><a href="/rooms">Rooms</a></li>
            <li><a href="/booking">Booking</a></li>
            <li><a href="/reviews">Reviews</a></li>
          </ul>
        </div>

        <div className="footer-section">
          <h4>Contact</h4>
          <p>Email: info@ngoclinhhotel.com</p>
          <p>Phone: +84 1234 5678</p>
          <p>Address: 123 Hotel Street, City</p>
        </div>

        <div className="footer-section">
          <h4>Follow Us</h4>
          <div className="social-links">
            <a href="#facebook">Facebook</a>
            <a href="#instagram">Instagram</a>
            <a href="#twitter">Twitter</a>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <p>&copy; 2026 NgocLinh Hotel. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;
