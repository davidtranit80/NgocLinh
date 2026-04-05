import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import '../styles/pages/contact.less';

export default function ContactPage() {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // In a real implementation, you'd have a contact endpoint
      // For now, we'll just simulate success
      console.log('Contact form submitted:', formData);
      
      setSuccess(true);
      setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
      
      setTimeout(() => setSuccess(false), 5000);
    } catch (err) {
      setError(t('error_sending_message'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="contact-page">
      <div className="page-header">
        <h1>{t('contact_us')}</h1>
        <p>{t('contact_description')}</p>
      </div>

      <div className="contact-container">
        <section className="contact-info">
          <div className="info-card">
            <div className="icon">📍</div>
            <h3>{t('location')}</h3>
            <p>NgocLinh Hotel</p>
            <p>123 Luxury Street</p>
            <p>Ho Chi Minh City, Vietnam</p>
          </div>

          <div className="info-card">
            <div className="icon">📞</div>
            <h3>{t('phone')}</h3>
            <p className="highlight">+84 (0) 123 456 789</p>
            <p className="highlight">+84 (0) 987 654 321</p>
            <p>{t('available_24_7')}</p>
          </div>

          <div className="info-card">
            <div className="icon">✉️</div>
            <h3>{t('email')}</h3>
            <p className="highlight">info@ngoclinhhotel.com</p>
            <p className="highlight">reservations@ngoclinhhotel.com</p>
            <p>{t('response_within_24_hours')}</p>
          </div>

          <div className="info-card">
            <div className="icon">🕐</div>
            <h3>{t('business_hours')}</h3>
            <p>{t('monday_friday')}: 08:00 - 20:00</p>
            <p>{t('saturday_sunday')}: 09:00 - 18:00</p>
            <p>{t('holidays')}: 10:00 - 17:00</p>
          </div>
        </section>

        <section className="contact-form-section">
          <h2>{t('send_us_message')}</h2>
          
          {success && (
            <div className="success-message">
              {t('message_sent_successfully')}
            </div>
          )}
          
          {error && (
            <div className="error-message">{error}</div>
          )}

          <form onSubmit={handleSubmit} className="contact-form">
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="name">{t('full_name')}</label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder={t('enter_your_name')}
                  required
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label htmlFor="email">{t('email')}</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder={t('enter_your_email')}
                  required
                  disabled={loading}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="phone">{t('phone')}</label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder={t('enter_your_phone')}
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label htmlFor="subject">{t('subject')}</label>
                <input
                  id="subject"
                  name="subject"
                  type="text"
                  value={formData.subject}
                  onChange={handleChange}
                  placeholder={t('enter_subject')}
                  required
                  disabled={loading}
                />
              </div>
            </div>

            <div className="form-group full-width">
              <label htmlFor="message">{t('message')}</label>
              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                placeholder={t('enter_your_message')}
                rows="6"
                required
                disabled={loading}
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? `${t('sending')}...` : t('send_message')}
            </button>
          </form>

          <div className="follow-us">
            <h3>{t('follow_us')}</h3>
            <div className="social-links">
              <a href="#facebook" className="social-link">
                👍 Facebook
              </a>
              <a href="#twitter" className="social-link">
                🐦 Twitter
              </a>
              <a href="#instagram" className="social-link">
                📷 Instagram
              </a>
              <a href="#youtube" className="social-link">
                ▶️ YouTube
              </a>
            </div>
          </div>
        </section>
      </div>

      <section className="map-section">
        <h2>{t('find_us')}</h2>
        <div className="map-placeholder">
          <p>🗺️ {t('map_coming_soon')}</p>
        </div>
      </section>
    </div>
  );
}
