import React from 'react';
import { useTranslation } from 'react-i18next';
import '../styles/room-card.less';

const RoomCard = ({ room, onBook }) => {
  const { i18n } = useTranslation();

  const formatPrice = (price) => {
    const multiplier = i18n.language === 'en' ? 1 : 25000;
    const formattedPrice = (price * multiplier).toFixed(0);
    const currency = i18n.language === 'en' ? 'USD' : 'VND';
    return `${formattedPrice} ${currency}`;
  };

  return (
    <div className="room-card">
      {room.image && (
        <img src={room.image} alt={room.room_number} className="room-image" />
      )}
      <div className="room-info">
        <h3>{room.room_number}</h3>
        <p className="room-type">{room.get_room_type_display || room.room_type}</p>
        <p className="capacity">Capacity: {room.capacity} guests</p>
        <div className="amenities">
          {room.amenities && room.amenities.map((amenity) => (
            <span key={amenity.id} className="amenity-tag">
              {amenity.name}
            </span>
          ))}
        </div>
        <div className="room-footer">
          <span className="price">{formatPrice(room.price_base)}</span>
          <button
            className="book-btn"
            onClick={() => onBook(room)}
          >
            Book
          </button>
        </div>
      </div>
    </div>
  );
};

export default RoomCard;
