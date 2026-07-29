import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { createBooking } from '../services/api'
import '../styles/pages/booking.less'

const CHECKIN_TIME = '14:00'
const CHECKOUT_TIME = '12:00'

function BookingPage() {
  const [searchParams] = useSearchParams()
  const [form, setForm] = useState({
    guest_name: '',
    guest_phone: '',
    guest_email: '',
    room_type: searchParams.get('type') === 'single' ? 'single' : 'double',
    stay_type: 'overnight',
    check_in_date: '',
    check_out_date: '',
    start_time: '',
    hours: 2,
    extra_bed: false,
    guest_count: 1,
  })
  const [submitting, setSubmitting] = useState(false)
  const [confirmation, setConfirmation] = useState(null)
  const [error, setError] = useState(null)

  const update = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setForm((f) => ({ ...f, [field]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)

    let start_datetime
    let end_datetime
    if (form.stay_type === 'overnight') {
      if (!form.check_in_date || !form.check_out_date) {
        setError('Please choose check-in and check-out dates.')
        return
      }
      start_datetime = `${form.check_in_date}T${CHECKIN_TIME}:00`
      end_datetime = `${form.check_out_date}T${CHECKOUT_TIME}:00`
    } else {
      if (!form.start_time) {
        setError('Please choose a start time.')
        return
      }
      start_datetime = form.start_time
      end_datetime = new Date(
        new Date(form.start_time).getTime() + Number(form.hours) * 60 * 60 * 1000
      ).toISOString()
    }

    setSubmitting(true)
    try {
      const booking = await createBooking({
        guest_name: form.guest_name,
        guest_phone: form.guest_phone,
        guest_email: form.guest_email,
        room_type: form.room_type,
        stay_type: form.stay_type,
        start_datetime,
        end_datetime,
        extra_bed: form.room_type === 'double' && form.stay_type === 'overnight' ? form.extra_bed : false,
        guest_count: Number(form.guest_count),
      })
      setConfirmation(booking)
    } catch {
      setError('Something went wrong submitting your booking. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (confirmation) {
    return (
      <div className="page booking-page">
        <h1>Booking request received</h1>
        <p>
          Thank you, {confirmation.guest_name}. We've received your booking request and will contact you shortly
          to confirm. Payment is collected at check-in.
        </p>
      </div>
    )
  }

  return (
    <div className="page booking-page">
      <h1>Book Your Stay</h1>
      <form onSubmit={handleSubmit} className="booking-form">
        <label>
          Full name
          <input required value={form.guest_name} onChange={update('guest_name')} />
        </label>
        <label>
          Phone number
          <input required value={form.guest_phone} onChange={update('guest_phone')} />
        </label>
        <label>
          Email (optional)
          <input type="email" value={form.guest_email} onChange={update('guest_email')} />
        </label>
        <label>
          Room type
          <select value={form.room_type} onChange={update('room_type')}>
            <option value="double">Double Room</option>
            <option value="single">Single Room</option>
          </select>
        </label>
        <label>
          Stay type
          <select value={form.stay_type} onChange={update('stay_type')}>
            <option value="overnight">Overnight</option>
            <option value="hourly">Hourly</option>
          </select>
        </label>

        {form.stay_type === 'overnight' ? (
          <>
            <label>
              Check-in date
              <input type="date" required value={form.check_in_date} onChange={update('check_in_date')} />
            </label>
            <label>
              Check-out date
              <input type="date" required value={form.check_out_date} onChange={update('check_out_date')} />
            </label>
          </>
        ) : (
          <>
            <label>
              Start time
              <input
                type="datetime-local"
                required
                value={form.start_time}
                onChange={update('start_time')}
              />
            </label>
            <label>
              Duration (hours)
              <input type="number" min="1" required value={form.hours} onChange={update('hours')} />
            </label>
          </>
        )}

        {form.room_type === 'double' && form.stay_type === 'overnight' && (
          <label className="booking-form__checkbox">
            <input type="checkbox" checked={form.extra_bed} onChange={update('extra_bed')} />
            Add extra bed (+50,000 VND, overnight stays only)
          </label>
        )}

        <label>
          Number of guests
          <input type="number" min="1" required value={form.guest_count} onChange={update('guest_count')} />
        </label>

        {error && <p className="error">{error}</p>}

        <button type="submit" className="button" disabled={submitting}>
          {submitting ? 'Submitting…' : 'Submit Booking Request'}
        </button>
      </form>
    </div>
  )
}

export default BookingPage
