import { useEffect, useState } from 'react'
import { getHotelInfo } from '../services/api'
import '../styles/pages/contact.less'

function ContactPage() {
  const [info, setInfo] = useState(null)

  useEffect(() => {
    getHotelInfo().then(setInfo).catch(() => {})
  }, [])

  return (
    <div className="page contact-page">
      <h1>Contact Us</h1>
      <img src="/ngoclinh.jpeg" alt="Hotel Ngoc Linh storefront" className="contact-page__photo" />
      <p>{info?.description}</p>
      <ul>
        <li>Address: {info?.address || '332/42 Đ. Phan Văn Trị, Bình Lợi Trung, Hồ Chí Minh 70000, Vietnam'}</li>
        <li>Phone: {info?.phone || '+84 903 380 858'}</li>
        {info?.email && <li>Email: {info.email}</li>}
        <li>Check-in: {info?.checkin_time || '14:00'} · Check-out: {info?.checkout_time || '12:00'}</li>
      </ul>
    </div>
  )
}

export default ContactPage
