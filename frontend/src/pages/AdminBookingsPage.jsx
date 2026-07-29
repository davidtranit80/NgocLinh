import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getBookings, getRooms, updateBooking } from '../services/api'
import '../styles/admin/bookings.less'

function formatVnd(amount) {
  return `${Number(amount).toLocaleString('vi-VN')} VND`
}

function AdminBookingsPage() {
  const navigate = useNavigate()
  const [bookings, setBookings] = useState([])
  const [rooms, setRooms] = useState([])
  const [selectedRoom, setSelectedRoom] = useState({})
  const [busyId, setBusyId] = useState(null)

  const load = () => getBookings().then(setBookings)

  useEffect(() => {
    load()
    getRooms().then(setRooms)
  }, [])

  const logout = () => {
    localStorage.removeItem('adminToken')
    navigate('/admin/login')
  }

  const availableRoomsFor = (booking) =>
    rooms.filter((r) => r.room_type === booking.room_type && r.is_active)

  const confirmBooking = async (booking) => {
    const roomId = selectedRoom[booking.id]
    if (!roomId) return
    setBusyId(booking.id)
    try {
      await updateBooking(booking.id, { status: 'confirmed', assigned_room: roomId })
      await load()
    } finally {
      setBusyId(null)
    }
  }

  const cancelBooking = async (booking) => {
    setBusyId(booking.id)
    try {
      await updateBooking(booking.id, { status: 'cancelled' })
      await load()
    } finally {
      setBusyId(null)
    }
  }

  const markPaid = async (booking) => {
    setBusyId(booking.id)
    try {
      await updateBooking(booking.id, { payment_status: 'paid' })
      await load()
    } finally {
      setBusyId(null)
    }
  }

  const markCompleted = async (booking) => {
    setBusyId(booking.id)
    try {
      await updateBooking(booking.id, { status: 'completed' })
      await load()
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="page admin-bookings">
      <nav className="admin-nav">
        <Link to="/admin/dashboard">Rooms</Link>
        <span>Bookings</span>
        <button onClick={logout}>Log Out</button>
      </nav>

      <h1>Booking Inbox</h1>
      <div className="booking-list">
        {bookings.map((booking) => (
          <div className="booking-card" key={booking.id}>
            <div className="booking-card__header">
              <strong>{booking.guest_name}</strong>
              <span className={`status status--${booking.status}`}>{booking.status}</span>
            </div>
            <p>
              {booking.guest_phone} {booking.guest_email && `· ${booking.guest_email}`}
            </p>
            <p>
              {booking.room_type} · {booking.stay_type} · {booking.guest_count} guest(s)
              {booking.extra_bed && ' · extra bed'}
            </p>
            <p>
              {new Date(booking.start_datetime).toLocaleString('vi-VN')} →{' '}
              {new Date(booking.end_datetime).toLocaleString('vi-VN')}
            </p>
            <p>
              Payment: {booking.payment_status}
              {booking.assigned_room && ` · Room assigned: ${rooms.find((r) => r.id === booking.assigned_room)?.room_number || booking.assigned_room}`}
            </p>

            <div className="booking-card__actions">
              {booking.status === 'pending' && (
                <>
                  <select
                    value={selectedRoom[booking.id] || ''}
                    onChange={(e) => setSelectedRoom({ ...selectedRoom, [booking.id]: e.target.value })}
                  >
                    <option value="">Assign a room…</option>
                    {availableRoomsFor(booking).map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.room_number} ({formatVnd(r.price_per_night)}/night)
                      </option>
                    ))}
                  </select>
                  <button disabled={busyId === booking.id} onClick={() => confirmBooking(booking)}>
                    Confirm & Assign
                  </button>
                  <button disabled={busyId === booking.id} onClick={() => cancelBooking(booking)}>
                    Cancel
                  </button>
                </>
              )}
              {booking.status === 'confirmed' && (
                <>
                  {booking.payment_status !== 'paid' && (
                    <button disabled={busyId === booking.id} onClick={() => markPaid(booking)}>
                      Mark Paid
                    </button>
                  )}
                  <button disabled={busyId === booking.id} onClick={() => markCompleted(booking)}>
                    Hand Over Key / Complete
                  </button>
                  <button disabled={busyId === booking.id} onClick={() => cancelBooking(booking)}>
                    Cancel
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
        {bookings.length === 0 && <p>No bookings yet.</p>}
      </div>
    </div>
  )
}

export default AdminBookingsPage
