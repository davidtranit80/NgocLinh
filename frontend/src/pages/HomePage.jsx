import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { roomService } from '../services/api';
import RoomCard from '../components/RoomCard';
import '../styles/pages/home.less';

const HomePage = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [featuredRooms, setFeaturedRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFeaturedRooms();
  }, []);

  const fetchFeaturedRooms = async () => {
    try {
      const response = await roomService.getAll({ limit: 3 });
      setFeaturedRooms(response.data.results || response.data);
    } catch (error) {
      console.error('Error fetching rooms:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBookRoom = (room) => {
    navigate('/booking', { state: { selectedRoom: room } });
  };

  return (
    <div className="home-page">
      <section className="hero">
        <div className="hero-content">
          <h1>{t('home.welcome')}</h1>
          <p>{t('home.description')}</p>
          <button
            className="cta-button"
            onClick={() => navigate('/booking')}
          >
            {t('home.bookNow')}
          </button>
        </div>
      </section>

      <section className="featured-rooms">
        <div className="container">
          <h2>{t('home.featuredRooms')}</h2>
          {loading ? (
            <p>{t('common.loading')}</p>
          ) : (
            <div className="rooms-grid">
              {featuredRooms.map((room) => (
                <RoomCard
                  key={room.id}
                  room={room}
                  onBook={handleBookRoom}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="about">
        <div className="container">
          <h2>About NgocLinh Hotel</h2>
          <p>
            NgocLinh Hotel offers a premium hospitality experience with luxurious rooms,
            world-class service, and modern amenities designed for your comfort and convenience.
          </p>
        </div>
      </section>

      <section className="amenities">
        <div className="container">
          <h2>Our Services</h2>
          <div className="amenities-grid">
            <div className="amenity-item">
              <h3>24/7 Front Desk</h3>
              <p>Round-the-clock assistance</p>
            </div>
            <div className="amenity-item">
              <h3>Free WiFi</h3>
              <p>High-speed internet throughout</p>
            </div>
            <div className="amenity-item">
              <h3>Room Service</h3>
              <p>On-demand service available</p>
            </div>
            <div className="amenity-item">
              <h3>Fitness Center</h3>
              <p>Well-equipped gym facilities</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
