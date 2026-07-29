import { useEffect, useState } from 'react'
import RoomCard from '../components/RoomCard'
import { getRoomTypes } from '../services/api'
import '../styles/pages/rooms.less'

function RoomsPage() {
  const [roomTypes, setRoomTypes] = useState([])
  const [error, setError] = useState(null)

  useEffect(() => {
    getRoomTypes()
      .then(setRoomTypes)
      .catch(() => setError('Could not load rooms right now. Please try again later.'))
  }, [])

  return (
    <div className="page rooms-page">
      <h1>Our Rooms</h1>
      {error && <p className="error">{error}</p>}
      <div className="grid">
        {roomTypes.map((room) => (
          <RoomCard key={room.room_type} room={room} />
        ))}
      </div>
    </div>
  )
}

export default RoomsPage
