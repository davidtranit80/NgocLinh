import { Link } from 'react-router-dom'
import '../styles/room-card.less'

const TYPE_LABEL = { double: 'Double Room', single: 'Single Room' }

function formatVnd(amount) {
  return `${Number(amount).toLocaleString('vi-VN')} VND`
}

function RoomCard({ room }) {
  return (
    <div className="room-card">
      {room.photo_url && <img className="room-card__photo" src={room.photo_url} alt={TYPE_LABEL[room.room_type]} />}
      <div className="room-card__body">
        <h3>{TYPE_LABEL[room.room_type] || room.room_type}</h3>
        <p className="room-card__price">
          {formatVnd(room.price_per_night)} / night · {formatVnd(room.price_per_hour)} / hour
        </p>
        <p className="room-card__amenities">{room.amenities}</p>
        <p className="room-card__availability">{room.available_rooms} of {room.total_rooms} available</p>
        <div className="room-card__actions">
          <Link to={`/rooms/${room.room_type}`}>View Details</Link>
          <Link to={`/booking?type=${room.room_type}`} className="room-card__cta">
            Book Now
          </Link>
        </div>
      </div>
    </div>
  )
}

export default RoomCard
