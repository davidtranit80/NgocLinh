import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import '../styles/admin/exchange-rates.less';

export default function AdminExchangeRatesPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [rates, setRates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [editingRate, setEditingRate] = useState(null);
  const [formData, setFormData] = useState({
    rate: '',
  });

  useEffect(() => {
    const adminToken = localStorage.getItem('adminToken');
    if (!adminToken) {
      navigate('/admin/login');
      return;
    }
    fetchRates();
  }, [navigate]);

  const fetchRates = async () => {
    setLoading(true);
    try {
      const adminToken = localStorage.getItem('adminToken');
      const response = await axios.get(
        `${process.env.REACT_APP_API_URL}/api/exchange-rates/`,
        {
          headers: {
            Authorization: `Bearer ${adminToken}`,
          },
        }
      );
      setRates(response.data.results || response.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to load exchange rates');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateRate = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    if (!formData.rate || isNaN(parseFloat(formData.rate))) {
      setError(t('invalid_rate'));
      return;
    }

    try {
      const adminToken = localStorage.getItem('adminToken');
      await axios.post(
        `${process.env.REACT_APP_API_URL}/api/exchange-rates/`,
        {
          currency_pair: 'USD_VND',
          rate: parseFloat(formData.rate),
        },
        {
          headers: {
            Authorization: `Bearer ${adminToken}`,
          },
        }
      );

      setSuccessMessage(t('exchange_rate_updated_successfully'));
      setFormData({ rate: '' });
      setEditingRate(null);
      fetchRates();

      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to update exchange rate');
    }
  };

  const handleDelete = async (rateId) => {
    if (window.confirm(t('confirm_delete_rate'))) {
      try {
        const adminToken = localStorage.getItem('adminToken');
        await axios.delete(
          `${process.env.REACT_APP_API_URL}/api/exchange-rates/${rateId}/`,
          {
            headers: {
              Authorization: `Bearer ${adminToken}`,
            },
          }
        );
        fetchRates();
      } catch (err) {
        setError('Failed to delete exchange rate');
      }
    }
  };

  return (
    <div className="admin-exchange-rates">
      <div className="page-header">
        <h1>{t('exchange_rates')}</h1>
      </div>

      {error && <div className="error-message">{error}</div>}
      {successMessage && <div className="success-message">{successMessage}</div>}

      <div className="exchange-rates-container">
        <section className="rates-form-section">
          <h2>{t('update_exchange_rate')}</h2>
          <form onSubmit={handleUpdateRate} className="exchange-rate-form">
            <div className="form-group">
              <label>{t('currency_pair')}</label>
              <input type="text" value="USD → VND" disabled className="form-control" />
            </div>

            <div className="form-group">
              <label htmlFor="rate">{t('rate')}</label>
              <div className="rate-input-group">
                <span className="currency-symbol">1 USD =</span>
                <input
                  id="rate"
                  type="number"
                  value={formData.rate}
                  onChange={(e) => setFormData({ rate: e.target.value })}
                  placeholder={t('enter_rate')}
                  step="0.01"
                  min="0"
                  required
                  className="form-control"
                />
                <span className="currency-symbol">VND</span>
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? `${t('updating')}...` : t('update_rate')}
              </button>
              {editingRate && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setEditingRate(null);
                    setFormData({ rate: '' });
                  }}
                >
                  {t('cancel')}
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="rates-table-section">
          <h2>{t('current_rates')}</h2>

          {loading ? (
            <div className="loading">{t('loading')}...</div>
          ) : rates.length === 0 ? (
            <div className="no-data">{t('no_exchange_rates')}</div>
          ) : (
            <div className="rates-table-wrapper">
              <table className="rates-table">
                <thead>
                  <tr>
                    <th>{t('currency_pair')}</th>
                    <th>{t('rate')}</th>
                    <th>{t('last_updated')}</th>
                    <th>{t('actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {rates.map((rate) => (
                    <tr key={rate.id}>
                      <td>
                        <strong>USD → VND</strong>
                      </td>
                      <td className="rate-value">
                        1 USD = <span className="highlight">{rate.rate.toLocaleString()}</span> VND
                      </td>
                      <td>
                        {new Date(rate.updated_at).toLocaleDateString()} at{' '}
                        {new Date(rate.updated_at).toLocaleTimeString()}
                      </td>
                      <td>
                        <button
                          className="btn-small btn-danger"
                          onClick={() => handleDelete(rate.id)}
                        >
                          {t('delete')}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="rates-info-section">
          <h2>{t('information')}</h2>
          <div className="info-box">
            <p>
              <strong>{t('note')}:</strong> {t('exchange_rate_note')}
            </p>
            <ul>
              <li>{t('exchange_rate_point_1')}</li>
              <li>{t('exchange_rate_point_2')}</li>
              <li>{t('exchange_rate_point_3')}</li>
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}
