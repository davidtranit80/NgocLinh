import { Link } from 'react-router-dom'
import '../styles/pages/home.less'

const AMENITIES = [
  'Airport connectivity',
  'Safety & security',
  'Free Wi-Fi',
  'Free parking',
  '24-hour front desk',
  'Airport transfer',
  'Family room',
  'Luggage storage',
  'Breakfast takeaway service',
  'Washing service'
]

const GALLERY = [
  { src: '/ngoclinh.jpeg', alt: 'Hotel Ngoc Linh storefront' },
  { src: '/reception1.jpeg', alt: 'Reception desk' },
  { src: '/parkinglots.jpeg', alt: 'Hotel entrance and parking' },
  { src: '/facilities2.jpeg', alt: 'In-room TV and amenities' },
  { src: '/toilet.jpeg', alt: 'Bathroom with hot/cold shower' },
  { src: '/reception.jpeg', alt: 'Lobby' },
]

function HomePage() {
  return (
    <div className="page home-page">
      <div className="hero" style={{ backgroundImage: "url('/steps.jpeg')" }}>
        <h1>Ngoc Linh Hotel</h1>
        <p>Urban comfort in the heart of Ho Chi Minh City — close to restaurants, offices, and the airport.</p>
        <Link to="/booking" className="button">
          Book Now
        </Link>
      </div>

      <section className="section">
        <h2>Why stay with us</h2>
        <p>Comfortable rooms, a welcoming atmosphere, and clean, well-maintained equipment.</p>
        <ul className="amenity-list">
          {AMENITIES.map((amenity) => (
            <li key={amenity}>{amenity}</li>
          ))}
        </ul>
      </section>

      <section className="section">
        <h2>Comfortable, safe rooms</h2>
        <p>
          10 double rooms and 5 single rooms, each with LED lighting and a hot/cold water shower. Choose an
          overnight stay or book by the hour.
        </p>
        <Link to="/rooms">See our rooms</Link>
      </section>

      <section className="section">
        <h2>Take a look around</h2>
        <div className="gallery">
          {GALLERY.map((photo) => (
            <img key={photo.src} src={photo.src} alt={photo.alt} loading="lazy" />
          ))}
        </div>
      </section>
    </div>
  )
}

export default HomePage
