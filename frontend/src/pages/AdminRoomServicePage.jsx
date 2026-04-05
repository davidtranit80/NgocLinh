import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import '../styles/admin/room-service.less';

export default function AdminRoomServicePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('pending'); // pending, completed, rejected
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [responseMessage, setResponseMessage] = useState('');

  useEffect(() => {
    const adminToken = localStorage.getItem('adminToken');
    if (!adminToken) {
      navigate('/admin/login');
      return;
    }
    fetchRequests();
  }, [navigate, filter]);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const adminToken = localStorage.getItem('adminToken');
      const response = await axios.get(
        `${process.env.REACT_APP_API_URL}/api/room-service/`,
        {
          headers: {
            Authorization: `Bearer ${adminToken}`,
          },
          params: filter !== 'all' ? { status: filter } : {},
        }
      );
      setRequests(response.data.results || response.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to load room service requests');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (requestId, newStatus) => {
    try {
      const adminToken = localStorage.getItem('adminToken');
      await axios.patch(
        `${process.env.REACT_APP_API_URL}/api/room-service/${requestId}/update-status/`,
        { status: newStatus },
        {
          headers: {
            Authorization: `Bearer ${adminToken}`,
          },
        }
      );
      fetchRequests();
      setSelectedRequest(null);
    } catch (err) {
      setError('Failed to update room service status');
    }
  };

  const handleSendNotification = async (requestId, type) => {
    try {
      const adminToken = localStorage.getItem('adminToken');
      await axios.post(
        `${process.env.REACT_APP_API_URL}/api/room-service/${requestId}/send-notification/`,
        { notification_type: type },
        {
          headers: {
            Authorization: `Bearer ${adminToken}`,
          },
        }
      );
      setResponseMessage(`${t('notification_sent_via')} ${type}`);
      setTimeout(() => setResponseMessage(''), 3000);
    } catch (err) {
      setError('Failed to send notification');
    }
  };

  const getPriorityBadge = (priority) => {
    return (
      <span className={`priority-badge priority-${priority}`}>
        {t(`priority_${priority}`)}
      </span>
    );
  };

  const getServiceIcon = (serviceType) => {
    const icons = {
      food: '🍽️',
      cleaning: '🧹',
      maintenance: '🔧',
      inquiry: '❓',
    };
    return icons[serviceType] || '📞';
  };

  return (
    <div className="admin-room-service">
      <div className="page-header">
        <h1>{t('room_service_alerts')}</h1>
      </div>

      {error && <div className="error-message">{error}</div>}
      {responseMessage && <div className="success-message">{responseMessage}</div>}

      <div className="filter-section">
        <div className="filter-buttons">
          {['pending', 'completed', 'rejected'].map((status) => (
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
      ) : requests.length === 0 ? (
        <div className="no-data">
          <p>{t('no_room_service_requests')}</p>
        </div>
      ) : (
        <div className="requests-list">
          {requests.map((req) => (
            <div key={req.id} className="request-card">
              <div className="request-header">
                <div className="request-title">
                  <span className="service-icon">{getServiceIcon(req.service_type)}</span>
                  <h3>{t(`service_${req.service_type}`)}</h3>
                  {getPriorityBadge(req.priority)}
                  <span className={`status-badge status-${req.status}`}>
                    {t(`status_${req.status}`)}
                  </span>
                </div>
                <div className="request-meta">
                  <small>{new Date(req.created_at).toLocaleString()}</small>
                </div>
              </div>

              <div className="request-body">
                <div className="detail-row">
                  <label>{t('room_number')}:</label>
                  <span>{req.booking?.rooms?.[0]?.number || 'N/A'}</span>
                </div>

                <div className="detail-row">
                  <label>{t('guest_name')}:</label>
                  <span>{req.booking?.guest?.name}</span>
                </div>

                <div className="detail-row">
                  <label>{t('guest_phone')}:</label>
                  <span>{req.booking?.guest?.phone}</span>
                </div>

                {req.description && (
                  <div className="detail-row">
                    <label>{t('description')}:</label>
                    <p className="description-text">{req.description}</p>
                  </div>
                )}
              </div>

              <div className="request-footer">
                <div className="action-buttons">
                  <button
                    className="btn btn-small btn-primary"
                    onClick={() => setSelectedRequest(req)}
                  >
                    {t('view_details')}
                  </button>

                  {req.status === 'pending' && (
                    <>
                      <button
                        className="btn btn-small btn-success"
                        onClick={() => handleUpdateStatus(req.id, 'completed')}
                      >
                        {t('mark_completed')}
                      </button>
                      <button
                        className="btn btn-small btn-danger"
                        onClick={() => handleUpdateStatus(req.id, 'rejected')}
                      >
                        {t('reject')}
                      </button>
                    </>
                  )}
                </div>

                <div className="notification-buttons">
                  <button
                    className="btn btn-small btn-secondary"
                    onClick={() => handleSendNotification(req.id, 'email')}
                    title={t('send_email_notification')}
                  >
                    ✉️ {t('email')}
                  </button>
                  <button
                    className="btn btn-small btn-secondary"
                    onClick={() => handleSendNotification(req.id, 'sms')}
                    title={t('send_sms_notification')}
                  >
                    📱 SMS
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedRequest && (
        <div className="modal-overlay" onClick={() => setSelectedRequest(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{t('request_details')}</h2>
              <button className="close-btn" onClick={() => setSelectedRequest(null)}>
                ✕
              </button>
            </div>

            <div className="modal-body">
              <div className="detail-section">
                <h3>{t('service_information')}</h3>
                <div className="detail-row">
                  <label>{t('service_type')}:</label>
                  <span>
                    {getServiceIcon(selectedRequest.service_type)} {t(`service_${selectedRequest.service_type}`)}
                  </span>
                </div>
                <div className="detail-row">
                  <label>{t('priority')}:</label>
                  <span>{getPriorityBadge(selectedRequest.priority)}</span>
                </div>
                <div className="detail-row">
                  <label>{t('status')}:</label>
                  <span className={`status-badge status-${selectedRequest.status}`}>
                    {t(`status_${selectedRequest.status}`)}
                  </span>
                </div>
                <div className="detail-row">
                  <label>{t('created_at')}:</label>
                  <span>{new Date(selectedRequest.created_at).toLocaleString()}</span>
                </div>
              </div>

              <div className="detail-section">
                <h3>{t('guest_information')}</h3>
                <div className="detail-row">
                  <label>{t('guest_name')}:</label>
                  <span>{selectedRequest.booking?.guest?.name}</span>
                </div>
                <div className="detail-row">
                  <label>{t('guest_email')}:</label>
                  <span>{selectedRequest.booking?.guest?.email}</span>
                </div>
                <div className="detail-row">
                  <label>{t('guest_phone')}:</label>
                  <span>{selectedRequest.booking?.guest?.phone}</span>
                </div>
              </div>

              <div className="detail-section">
                <h3>{t('booking_information')}</h3>
                <div className="detail-row">
                  <label>{t('confirmation_number')}:</label>
                  <span>{selectedRequest.booking?.confirmation_number}</span>
                </div>
                <div className="detail-row">
                  <label>{t('room_number')}:</label>
                  <span>{selectedRequest.booking?.rooms?.[0]?.number || 'N/A'}</span>
                </div>
                <div className="detail-row">
                  <label>{t('check_in')}:</label>
                  <span>{new Date(selectedRequest.booking?.check_in_date).toLocaleDateString()}</span>
                </div>
              </div>

              {selectedRequest.description && (
                <div className="detail-section">
                  <h3>{t('request_details')}</h3>
                  <p className="description-full">{selectedRequest.description}</p>
                </div>
              )}
            </div>

            <div className="modal-footer">
              {selectedRequest.status === 'pending' && (
                <>
                  <button
                    className="btn btn-success"
                    onClick={() => handleUpdateStatus(selectedRequest.id, 'completed')}
                  >
                    {t('mark_completed')}
                  </button>
                  <button
                    className="btn btn-danger"
                    onClick={() => handleUpdateStatus(selectedRequest.id, 'rejected')}
                  >
                    {t('reject')}
                  </button>
                </>
              )}
              <button className="btn btn-secondary" onClick={() => setSelectedRequest(null)}>
                {t('close')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
