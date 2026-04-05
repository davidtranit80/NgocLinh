import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { roomService } from '../services/api';
import RoomCard from '../components/RoomCard';
import '../styles/pages/rooms.less';

const RoomsPage = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    roomType: '',
    sortBy: 'room_number',
  });

  useEffect(() => {
    fetchRooms();
  }, [filters]);

  const fetchRooms = async () => {
    try {
      setLoading(true);
      const params = {};
      if (filters.roomType) params.room_type = filters.roomType;
      if (filters.sortBy) params.ordering = filters.sortBy;

      const response = await roomService.getAll(params);
      setRooms(response.data.results || response.data);
    } catch (error) {
      console.error('Error fetching rooms:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBookRoom = (room) => {
    navigate('/booking', { state: { selectedRoom: room } });
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  return (
    <div className="rooms-page">
      <div className="container">
        <h1>{t('rooms.title')}</h1>

        <div className="filters">
          <div className="filter-group">
            <label>{t('rooms.roomType')}</label>
            <select
              name="roomType"
              value={filters.roomType}
              onChange={handleFilterChange}
            >
              <option value="">All Types</option>
              <option value="single">Single Room</option>
              <option value="double">Double Room</option>
              <option value="suite">Suite</option>
              <option value="deluxe">Deluxe Suite</option>
              <option value="presidential">Presidential Suite</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Sort By</label>
            <select
              name="sortBy"
              value={filters.sortBy}
              onChange={handleFilterChange}
            >
              <option value="room_number">Room Number</option>
              <option value="price_base">Price (Low to High)</option>
              <option value="-price_base">Price (High to Low)</option>
            </select>
          </div>
        </div>

        {loading ? (
          <p className="loading">{t('common.loading')}</p>
        ) : (
          <div className="rooms-grid">
            {rooms.map((room) => (
              <RoomCard
                key={room.id}
                room={room}
                onBook={handleBookRoom}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default RoomsPage;
