import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { createRoom, deleteRoom, getHotelInfo, getRooms, updateHotelInfo, updateRoom } from '../services/api'
import '../styles/admin/dashboard.less'

const NEW_ROOM_DEFAULTS = {
  room_number: '',
  room_type: 'double',
  price_per_night: 600000,
  price_per_hour: 100000,
  extra_bed_price: 50000,
}

function AdminDashboard() {
  const navigate = useNavigate()
  const [rooms, setRooms] = useState([])
  const [info, setInfo] = useState(null)
  const [savingRoomId, setSavingRoomId] = useState(null)
  const [savingInfo, setSavingInfo] = useState(false)
  const [newRoom, setNewRoom] = useState(NEW_ROOM_DEFAULTS)
  const [creating, setCreating] = useState(false)

  const loadRooms = () => getRooms().then(setRooms)

  useEffect(() => {
    loadRooms()
    getHotelInfo().then(setInfo)
  }, [])

  const handleCreateRoom = async (e) => {
    e.preventDefault()
    setCreating(true)
    try {
      await createRoom(newRoom)
      setNewRoom(NEW_ROOM_DEFAULTS)
      await loadRooms()
    } finally {
      setCreating(false)
    }
  }

  const handleDeleteRoom = async (room) => {
    if (!window.confirm(`Delete room ${room.room_number}?`)) return
    await deleteRoom(room.id)
    setRooms((rs) => rs.filter((r) => r.id !== room.id))
  }

  const logout = () => {
    localStorage.removeItem('adminToken')
    navigate('/admin/login')
  }

  const handleRoomChange = (room, field, value) => {
    setRooms((rs) => rs.map((r) => (r.id === room.id ? { ...r, [field]: value } : r)))
  }

  const saveRoom = async (room) => {
    setSavingRoomId(room.id)
    try {
      await updateRoom(room.id, {
        price_per_night: room.price_per_night,
        price_per_hour: room.price_per_hour,
        extra_bed_price: room.extra_bed_price || null,
        amenities: room.amenities,
        description: room.description,
        photo_url: room.photo_url,
        is_active: room.is_active,
      })
    } finally {
      setSavingRoomId(null)
    }
  }

  const saveInfo = async (e) => {
    e.preventDefault()
    setSavingInfo(true)
    try {
      const saved = await updateHotelInfo(info)
      setInfo(saved)
    } finally {
      setSavingInfo(false)
    }
  }

  return (
    <div className="page admin-dashboard">
      <nav className="admin-nav">
        <span>Rooms</span>
        <Link to="/admin/bookings">Bookings</Link>
        <button onClick={logout}>Log Out</button>
      </nav>

      <h1>Manage Rooms</h1>
      <table className="admin-table">
        <thead>
          <tr>
            <th>Room</th>
            <th>Type</th>
            <th>Price/Night</th>
            <th>Price/Hour</th>
            <th>Extra Bed</th>
            <th>Active</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {rooms.map((room) => (
            <tr key={room.id}>
              <td>{room.room_number}</td>
              <td>{room.room_type}</td>
              <td>
                <input
                  type="number"
                  value={room.price_per_night}
                  onChange={(e) => handleRoomChange(room, 'price_per_night', e.target.value)}
                />
              </td>
              <td>
                <input
                  type="number"
                  value={room.price_per_hour}
                  onChange={(e) => handleRoomChange(room, 'price_per_hour', e.target.value)}
                />
              </td>
              <td>
                <input
                  type="number"
                  value={room.extra_bed_price || ''}
                  onChange={(e) => handleRoomChange(room, 'extra_bed_price', e.target.value)}
                  disabled={room.room_type !== 'double'}
                />
              </td>
              <td>
                <input
                  type="checkbox"
                  checked={room.is_active}
                  onChange={(e) => handleRoomChange(room, 'is_active', e.target.checked)}
                />
              </td>
              <td>
                <button onClick={() => saveRoom(room)} disabled={savingRoomId === room.id}>
                  {savingRoomId === room.id ? 'Saving…' : 'Save'}
                </button>
                <button onClick={() => handleDeleteRoom(room)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <form onSubmit={handleCreateRoom} className="admin-add-room-form">
        <input
          placeholder="Room number"
          required
          value={newRoom.room_number}
          onChange={(e) => setNewRoom({ ...newRoom, room_number: e.target.value })}
        />
        <select
          value={newRoom.room_type}
          onChange={(e) => setNewRoom({ ...newRoom, room_type: e.target.value })}
        >
          <option value="double">Double</option>
          <option value="single">Single</option>
        </select>
        <input
          type="number"
          placeholder="Price/night"
          required
          value={newRoom.price_per_night}
          onChange={(e) => setNewRoom({ ...newRoom, price_per_night: e.target.value })}
        />
        <input
          type="number"
          placeholder="Price/hour"
          required
          value={newRoom.price_per_hour}
          onChange={(e) => setNewRoom({ ...newRoom, price_per_hour: e.target.value })}
        />
        <button type="submit" disabled={creating}>
          {creating ? 'Adding…' : 'Add Room'}
        </button>
      </form>

      <h2>Hotel Info</h2>
      {info && (
        <form onSubmit={saveInfo} className="admin-info-form">
          <label>
            Name
            <input value={info.name} onChange={(e) => setInfo({ ...info, name: e.target.value })} />
          </label>
          <label>
            Address
            <input value={info.address} onChange={(e) => setInfo({ ...info, address: e.target.value })} />
          </label>
          <label>
            Phone
            <input value={info.phone} onChange={(e) => setInfo({ ...info, phone: e.target.value })} />
          </label>
          <label>
            Email
            <input value={info.email} onChange={(e) => setInfo({ ...info, email: e.target.value })} />
          </label>
          <label>
            Description
            <textarea value={info.description} onChange={(e) => setInfo({ ...info, description: e.target.value })} />
          </label>
          <label>
            Check-in time
            <input
              type="time"
              value={info.checkin_time}
              onChange={(e) => setInfo({ ...info, checkin_time: e.target.value })}
            />
          </label>
          <label>
            Check-out time
            <input
              type="time"
              value={info.checkout_time}
              onChange={(e) => setInfo({ ...info, checkout_time: e.target.value })}
            />
          </label>
          <button type="submit" disabled={savingInfo}>
            {savingInfo ? 'Saving…' : 'Save Hotel Info'}
          </button>
        </form>
      )}
    </div>
  )
}

export default AdminDashboard
