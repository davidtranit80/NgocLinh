import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import '../styles/admin/bookings.less';

export default function AdminBookingsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [editingBooking, setEditingBooking] = useState(null);
  const [filter, setFilter] = useState('all'); // all, pending, confirmed, checked-in, checked-out

  useEffect(() => {
    const adminToken = localStorage.getItem('adminToken');
    if (!adminToken) {
      navigate('/admin/login');
      return;
    }
    fetchBookings();
  }, [navigate, filter]);

  const fetchBookings = async () => {
    setLoading(true);
    setError('');
    try {
      const adminToken = localStorage.getItem('adminToken');
      const response = await axios.get(`${process.env.REACT_APP_API_URL}/api/bookings/`, {
        headers: {
          Authorization: `Bearer ${adminToken}`,
        },
        params: filter !== 'all' ? { status: filter } : {},
      });
      setBookings(response.data.results || response.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (bookingId, newStatus) => {
    try {
      const adminToken = localStorage.getItem('adminToken');
      await axios.patch(
        `${process.env.REACT_APP_API_URL}/api/bookings/${bookingId}/update-status/`,
        { status: newStatus },
        {
          headers: {
            Authorization: `Bearer ${adminToken}`,
          },
        }
      );
      fetchBookings();
      setSelectedBooking(null);
    } catch (err) {
      setError('Failed to update booking status');
    }
  };

  const handleDeleteBooking = async (bookingId) => {
    if (window.confirm(t('confirm_delete_booking'))) {
      try {
        const adminToken = localStorage.getItem('adminToken');
        await axios.delete(
          `${process.env.REACT_APP_API_URL}/api/bookings/${bookingId}/`,
          {
            headers: {
              Authorization: `Bearer ${adminToken}`,
            },
          }
        );
        fetchBookings();
        setSelectedBooking(null);
      } catch (err) {
        setError('Failed to delete booking');
      }
    }
  };

  const getStatusBadge = (status) => {
    const statusClass = `status-${status}`;
    return <span className={`status-badge ${statusClass}`}>{status}</span>;
  };

  return (
    <div className="admin-bookings">
      <div className="page-header">
        <h1>{t('bookings_management')}</h1>
        <a href="/admin/bookings/new" className="btn btn-primary">
          ➕ {t('new_booking')}
        </a>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="filter-section">
        <div className="filter-buttons">
          {['all', 'pending', 'confirmed', 'checked-in', 'checked-out'].map((status) => (
            <button
              key={status}
              className={`filter-btn ${filter === status ? 'active' : ''}`}
              onClick={() => setFilter(status)}
            >
              {t(`status_${status}`)}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="loading">{t('loading')}...</div>
      ) : (
        <div className="bookings-table-wrapper">
          <table className="bookings-table">
            <thead>
              <tr>
                <th>{t('confirmation_number')}</th>
                <th>{t('guest_name')}</th>
                <th>{t('check_in')}</th>
                <th>{t('check_out')}</th>
                <th>{t('rooms')}</th>
                <th>{t('total_price')}</th>
                <th>{t('status')}</th>
                <th>{t('actions')}</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
                <tr key={booking.id}>
                  <td>{booking.confirmation_number}</td>
                  <td>{booking.guest?.name}</td>
                  <td>{new Date(booking.check_in_date).toLocaleDateString()}</td>
                  <td>{new Date(booking.check_out_date).toLocaleDateString()}</td>
                  <td>{booking.rooms?.length || 0}</td>
                  <td>${booking.total_price?.toFixed(2)}</td>
                  <td>{getStatusBadge(booking.status)}</td>
                  <td>
                    <button
                      className="btn-small"
                      onClick={() => setSelectedBooking(booking)}
                    >
                      {t('view')}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedBooking && (
        <div className="modal-overlay" onClick={() => setSelectedBooking(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{t('booking_details')}</h2>
              <button className="close-btn" onClick={() => setSelectedBooking(null)}>
                ✕
              </button>
            </div>

            <div className="modal-body">
              <div className="detail-row">
                <label>{t('confirmation_number')}:</label>
                <span>{selectedBooking.confirmation_number}</span>
              </div>

              <div className="detail-row">
                <label>{t('guest_name')}:</label>
                <span>{selectedBooking.guest?.name}</span>
              </div>

              <div className="detail-row">
                <label>{t('guest_email')}:</label>
                <span>{selectedBooking.guest?.email}</span>
              </div>

              <div className="detail-row">
                <label>{t('guest_phone')}:</label>
                <span>{selectedBooking.guest?.phone}</span>
              </div>

              <div className="detail-row">
                <label>{t('check_in')}:</label>
                <span>{new Date(selectedBooking.check_in_date).toLocaleDateString()}</span>
              </div>

              <div className="detail-row">
                <label>{t('check_out')}:</label>
                <span>{new Date(selectedBooking.check_out_date).toLocaleDateString()}</span>
              </div>

              <div className="detail-row">
                <label>{t('rent_type')}:</label>
                <span>{selectedBooking.rent_type}</span>
              </div>

              <div className="detail-row">
                <label>{t('total_price')}:</label>
                <span>${selectedBooking.total_price?.toFixed(2)}</span>
              </div>

              <div className="detail-row">
                <label>{t('status')}:</label>
                <select
                  value={selectedBooking.status}
                  onChange={(e) =>
                    handleUpdateStatus(selectedBooking.id, e.target.value)
                  }
                  className="status-select"
                >
                  <option value="pending">{t('status_pending')}</option>
                  <option value="confirmed">{t('status_confirmed')}</option>
                  <option value="checked-in">{t('status_checked_in')}</option>
                  <option value="checked-out">{t('status_checked_out')}</option>
                  <option value="cancelled">{t('status_cancelled')}</option>
                </select>
              </div>

              <div className="detail-row">
                <label>{t('special_requests')}:</label>
                <textarea
                  defaultValue={selectedBooking.special_requests || ''}
                  className="requests-textarea"
                  placeholder={t('enter_special_requests')}
                />
              </div>

              <div className="rooms-list">
                <h3>{t('rooms')}</h3>
                {selectedBooking.rooms?.map((room) => (
                  <div key={room.id} className="room-item">
                    <p>
                      <strong>{t('room')} {room.number}</strong> - {room.room_type}
                    </p>
                    <p>{room.capacity} {t('guests')}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="modal-footer">
              <button
                className="btn btn-danger"
                onClick={() => handleDeleteBooking(selectedBooking.id)}
              >
                {t('delete_booking')}
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => setSelectedBooking(null)}
              >
                {t('close')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
