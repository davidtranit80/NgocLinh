import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router-dom';
import { bookingService, roomService, exchangeRateService } from '../services/api';
import '../styles/pages/booking.less';

const BookingPage = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({
    guest_name: '',
    guest_email: '',
    guest_phone: '',
    room_type: location.state?.selectedRoom?.room_type || 'double',
    room_count: 1,
    check_in_date: '',
    check_out_date: '',
    rent_type: 'full_day',
    check_in_time: '14:00',
    duration_hours: 1,
    language_preference: i18n.language,
    notes: '',
  });

  const [availableRooms, setAvailableRooms] = useState([]);
  const [exchangeRate, setExchangeRate] = useState(25000);
  const [totalPrice, setTotalPrice] = useState(0);
  const [loading, setLoading] = useState(false);
  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const [confirmationData, setConfirmationData] = useState(null);

  useEffect(() => {
    fetchExchangeRate();
  }, []);

  useEffect(() => {
    if (formData.check_in_date && formData.check_out_date) {
      checkAvailability();
      calculatePrice();
    }
  }, [formData.check_in_date, formData.check_out_date, formData.room_count, formData.rent_type]);

  const fetchExchangeRate = async () => {
    try {
      const response = await exchangeRateService.getAll();
      const usdToVnd = response.data.find(
        (rate) => rate.from_currency === 'USD' && rate.to_currency === 'VND'
      );
      if (usdToVnd) {
        setExchangeRate(usdToVnd.rate);
      }
    } catch (error) {
      console.error('Error fetching exchange rate:', error);
    }
  };

  const checkAvailability = async () => {
    try {
      const response = await roomService.getAvailability(
        formData.check_in_date,
        formData.check_out_date,
        formData.room_type
      );
      setAvailableRooms(response.data);
    } catch (error) {
      console.error('Error checking availability:', error);
    }
  };

  const calculatePrice = () => {
    const checkIn = new Date(formData.check_in_date);
    const checkOut = new Date(formData.check_out_date);
    let nights = (checkOut - checkIn) / (1000 * 60 * 60 * 24);

    if (formData.rent_type === 'hourly') {
      nights = formData.duration_hours / 24;
    }

    const pricePerNight = 100; // Base price in USD
    let totalUSD = pricePerNight * nights * formData.room_count;
    const total = i18n.language === 'en' ? totalUSD : totalUSD * exchangeRate;
    setTotalPrice(Math.round(total));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
      language_preference: i18n.language,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.guest_name || !formData.guest_email || !formData.guest_phone) {
      alert('Please fill in all required fields');
      return;
    }

    setLoading(true);

    try {
      const response = await bookingService.create(formData);
      setConfirmationData(response.data);
      setBookingConfirmed(true);
    } catch (error) {
      console.error('Booking error:', error);
      alert('Error creating booking. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (bookingConfirmed && confirmationData) {
    return (
      <div className="booking-confirmation">
        <div className="confirmation-card">
          <h1 className="success-title">{t('booking.bookingConfirmed')}</h1>
          <div className="confirmation-details">
            <p><strong>{t('booking.confirmationNumber')}:</strong> {confirmationData.confirmation_number}</p>
            <p><strong>Guest:</strong> {confirmationData.guest.name}</p>
            <p><strong>Email:</strong> {confirmationData.guest.email}</p>
            <p><strong>Phone:</strong> {confirmationData.guest.phone}</p>
            <p><strong>{t('booking.checkInDate')}:</strong> {confirmationData.check_in_date}</p>
            <p><strong>{t('booking.checkOutDate')}:</strong> {confirmationData.check_out_date}</p>
            <p><strong>{t('booking.totalPrice')}:</strong> {confirmationData.total_price} {confirmationData.currency}</p>
          </div>
          <button
            className="back-home-btn"
            onClick={() => navigate('/')}
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="booking-page">
      <div className="container">
        <h1>{t('booking.title')}</h1>

        <form className="booking-form" onSubmit={handleSubmit}>
          <section className="form-section">
            <h2>{t('booking.guestInformation')}</h2>
            <input
              type="text"
              name="guest_name"
              placeholder={t('booking.name')}
              value={formData.guest_name}
              onChange={handleInputChange}
              required
            />
            <input
              type="email"
              name="guest_email"
              placeholder={t('booking.email')}
              value={formData.guest_email}
              onChange={handleInputChange}
              required
            />
            <input
              type="tel"
              name="guest_phone"
              placeholder={t('booking.phone')}
              value={formData.guest_phone}
              onChange={handleInputChange}
              required
            />
          </section>

          <section className="form-section">
            <h2>{t('booking.roomSelection')}</h2>
            <select
              name="room_type"
              value={formData.room_type}
              onChange={handleInputChange}
            >
              <option value="single">Single Room</option>
              <option value="double">Double Room</option>
              <option value="suite">Suite</option>
              <option value="deluxe">Deluxe Suite</option>
              <option value="presidential">Presidential Suite</option>
            </select>

            <input
              type="date"
              name="check_in_date"
              value={formData.check_in_date}
              onChange={handleInputChange}
              required
            />
            <input
              type="date"
              name="check_out_date"
              value={formData.check_out_date}
              onChange={handleInputChange}
              required
            />

            <div className="rent-type-group">
              <label>
                <input
                  type="radio"
                  name="rent_type"
                  value="full_day"
                  checked={formData.rent_type === 'full_day'}
                  onChange={handleInputChange}
                />
                {t('booking.fullDay')}
              </label>
              <label>
                <input
                  type="radio"
                  name="rent_type"
                  value="hourly"
                  checked={formData.rent_type === 'hourly'}
                  onChange={handleInputChange}
                />
                {t('booking.hourly')}
              </label>
            </div>

            {formData.rent_type === 'hourly' && (
              <>
                <input
                  type="time"
                  name="check_in_time"
                  value={formData.check_in_time}
                  onChange={handleInputChange}
                />
                <input
                  type="number"
                  name="duration_hours"
                  min="1"
                  value={formData.duration_hours}
                  onChange={handleInputChange}
                  placeholder={t('booking.durationHours')}
                />
              </>
            )}

            <input
              type="number"
              name="room_count"
              min="1"
              value={formData.room_count}
              onChange={handleInputChange}
              placeholder={t('booking.roomCount')}
            />
          </section>

          <section className="form-section">
            <h2>Additional Information</h2>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleInputChange}
              placeholder={t('booking.notes')}
              rows="4"
            ></textarea>
          </section>

          <section className="price-summary">
            <h3>{t('booking.totalPrice')}</h3>
            <div className="price-display">
              <span className="amount">
                {totalPrice} {i18n.language === 'en' ? 'USD' : 'VND'}
              </span>
            </div>
          </section>

          <button
            type="submit"
            className="submit-btn"
            disabled={loading}
          >
            {loading ? t('common.loading') : t('booking.confirmBooking')}
          </button>
        </form>
      </div>
    </div>
  );
};

export default BookingPage;
