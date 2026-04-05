import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import '../styles/pages/room-details.less';

export default function RoomDetailsPage() {
  const { t, i18n } = useTranslation();
  const { roomId } = useParams();
  const [room, setRoom] = useState(null);
  const [exchangeRate, setExchangeRate] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  useEffect(() => {
    fetchRoom();
    fetchExchangeRate();
  }, [roomId]);

  const fetchRoom = async () => {
    try {
      const response = await axios.get(
        `${process.env.REACT_APP_API_URL}/api/rooms/${roomId || 1}/`
      );
      setRoom(response.data);
    } catch (err) {
      setError(t('error_loading_room'));
    } finally {
      setLoading(false);
    }
  };

  const fetchExchangeRate = async () => {
    try {
      const response = await axios.get(
        `${process.env.REACT_APP_API_URL}/api/exchange-rates/`
      );
      const rates = response.data.results || response.data;
      if (rates.length > 0) {
        setExchangeRate(rates[0].rate);
      }
    } catch (err) {
      console.log('Could not fetch exchange rate');
    }
  };

  const getPrice = () => {
    if (!room) return 0;
    return i18n.language === 'vi' ? room.base_price * exchangeRate : room.base_price;
  };

  const getPriceLabel = () => {
    return i18n.language === 'vi' ? 'VND' : 'USD';
  };

  if (loading) {
    return <div className="room-details-page">{t('loading')}...</div>;
  }

  if (error || !room) {
    return <div className="room-details-page error">{error || t('room_not_found')}</div>;
  }

  const images = [
    '/placeholder-room-1.jpg',
    '/placeholder-room-2.jpg',
    '/placeholder-room-3.jpg',
  ];

  return (
    <div className="room-details-page">
      <div className="breadcrumb">
        <a href="/">{t('home')}</a>
        <span>/</span>
        <a href="/rooms">{t('rooms')}</a>
        <span>/</span>
        <span>{room.number}</span>
      </div>

      <div className="details-container">
        <section className="gallery-section">
          <div className="main-image">
            <img src={images[selectedImageIndex]} alt={`Room ${room.number}`} />
            <div className="image-counter">
              {selectedImageIndex + 1} / {images.length}
            </div>
          </div>

          <div className="thumbnail-gallery">
            {images.map((img, index) => (
              <button
                key={index}
                className={`thumbnail ${index === selectedImageIndex ? 'active' : ''}`}
                onClick={() => setSelectedImageIndex(index)}
              >
                <img src={img} alt={`View ${index + 1}`} />
              </button>
            ))}
          </div>
        </section>

        <section className="info-section">
          <div className="header">
            <h1>{t('room')} {room.number}</h1>
            <div className="type-badge">{room.room_type}</div>
          </div>

          <div className="rating">
            <span className="stars">⭐⭐⭐⭐⭐</span>
            <span className="reviews">(248 {t('reviews')})</span>
          </div>

          <div className="price-box">
            <div className="price">
              <span className="amount">{getPrice().toLocaleString()}</span>
              <span className="currency">{getPriceLabel()}</span>
            </div>
            <p className="price-note">{t('per_night')}</p>
          </div>

          <div className="quick-info">
            <div className="info-item">
              <span className="label">{t('capacity')}:</span>
              <span className="value">{room.capacity} {t('guests')}</span>
            </div>
            <div className="info-item">
              <span className="label">{t('size')}:</span>
              <span className="value">45 m²</span>
            </div>
            <div className="info-item">
              <span className="label">{t('bed_type')}:</span>
              <span className="value">King Size</span>
            </div>
            <div className="info-item">
              <span className="label">{t('floor')}:</span>
              <span className="value">{Math.floor(Math.random() * 10) + 1}</span>
            </div>
          </div>

          <a href={`/booking?roomId=${room.id}`} className="btn btn-primary btn-large">
            {t('book_now')}
          </a>

          <div className="share-buttons">
            <p>{t('share')}:</p>
            <a href="#facebook" className="share-btn">📱</a>
            <a href="#twitter" className="share-btn">🐦</a>
            <a href="#whatsapp" className="share-btn">💬</a>
          </div>
        </section>
      </div>

      <section className="amenities-section">
        <h2>{t('amenities')}</h2>
        <div className="amenities-grid">
          {room.amenities?.map((amenity) => (
            <div key={amenity.id} className="amenity-item">
              <span className="amenity-icon">✓</span>
              <span className="amenity-name">{amenity.name}</span>
            </div>
          )) || (
            <>
              <div className="amenity-item">
                <span className="amenity-icon">📶</span>
                <span className="amenity-name">WiFi</span>
              </div>
              <div className="amenity-item">
                <span className="amenity-icon">❄️</span>
                <span className="amenity-name">{t('air_conditioning')}</span>
              </div>
              <div className="amenity-item">
                <span className="amenity-icon">📺</span>
                <span className="amenity-name">{t('television')}</span>
              </div>
              <div className="amenity-item">
                <span className="amenity-icon">🚿</span>
                <span className="amenity-name">{t('bathroom')}</span>
              </div>
              <div className="amenity-item">
                <span className="amenity-icon">🧴</span>
                <span className="amenity-name">{t('toiletries')}</span>
              </div>
              <div className="amenity-item">
                <span className="amenity-icon">☕</span>
                <span className="amenity-name">{t('coffee_maker')}</span>
              </div>
            </>
          )}
        </div>
      </section>

      <section className="reviews-section">
        <h2>{t('guest_reviews')}</h2>
        <div className="reviews-list">
          <div className="review-item">
            <div className="reviewer-info">
              <h4>John Doe</h4>
              <span className="date">2 weeks ago</span>
            </div>
            <div className="review-rating">⭐⭐⭐⭐⭐</div>
            <p className="review-text">
              {t('excellent_room')} - {t('very_clean')} {t('comfortable_stay')}
            </p>
          </div>

          <div className="review-item">
            <div className="reviewer-info">
              <h4>Jane Smith</h4>
              <span className="date">1 month ago</span>
            </div>
            <div className="review-rating">⭐⭐⭐⭐</div>
            <p className="review-text">
              {t('great_experience')} - {t('would_recommend')}
            </p>
          </div>
        </div>
      </section>

      <section className="policies-section">
        <h2>{t('room_policies')}</h2>
        <div className="policies-grid">
          <div className="policy-item">
            <h3>🏠 {t('check_in')}</h3>
            <p>14:00</p>
          </div>
          <div className="policy-item">
            <h3>🚪 {t('check_out')}</h3>
            <p>12:00</p>
          </div>
          <div className="policy-item">
            <h3>🐕 {t('pets')}</h3>
            <p>{t('pets_allowed')}</p>
          </div>
          <div className="policy-item">
            <h3>🚭 {t('smoking')}</h3>
            <p>{t('no_smoking')}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
