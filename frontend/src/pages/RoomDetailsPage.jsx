import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getRoomTypes } from '../services/api'
import '../styles/pages/room-details.less'

const TYPE_LABEL = { double: 'Double Room', single: 'Single Room' }

function formatVnd(amount) {
  return `${Number(amount).toLocaleString('vi-VN')} VND`
}

function RoomDetailsPage() {
  const { type } = useParams()
  const [room, setRoom] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    getRoomTypes()
      .then((types) => {
        const match = types.find((r) => r.room_type === type)
        if (!match) {
          setError('Room type not found.')
        } else {
          setRoom(match)
        }
      })
      .catch(() => setError('Could not load room details right now.'))
  }, [type])

  if (error) return <div className="page">{error}</div>
  if (!room) return <div className="page">Loading…</div>

  return (
    <div className="page room-details-page">
      <h1>{TYPE_LABEL[room.room_type] || room.room_type}</h1>
      {room.photo_url && <img src={room.photo_url} alt={TYPE_LABEL[room.room_type]} className="room-details-page__photo" />}
      <p>{room.description}</p>
      <ul>
        <li>{formatVnd(room.price_per_night)} / night (overnight stay)</li>
        <li>{formatVnd(room.price_per_hour)} / hour (hourly stay)</li>
        {room.extra_bed_price && <li>Extra bed: +{formatVnd(room.extra_bed_price)} (daily rent only)</li>}
      </ul>
      <p>{room.amenities}</p>
      <p>{room.available_rooms} of {room.total_rooms} rooms currently available</p>
      <Link to={`/booking?type=${room.room_type}`} className="button">
        Book Now
      </Link>
    </div>
  )
}

export default RoomDetailsPage
