import { Link, NavLink } from 'react-router-dom'
import '../styles/navbar.less'

function Navbar() {
  return (
    <header className="navbar">
      <Link to="/" className="navbar__brand">
        <img src="/icon.svg" alt="" className="navbar__logo" />
        Ngoc Linh Hotel
      </Link>
      <nav className="navbar__bar">
        <NavLink to="/" end>
          Home
        </NavLink>
        <NavLink to="/rooms">Rooms</NavLink>
        <NavLink to="/booking">Book Now</NavLink>
        <NavLink to="/contact">Contact</NavLink>
      </nav>
    </header>
  )
}

export default Navbar
