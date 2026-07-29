import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

const api = axios.create({ baseURL: API_URL })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('adminToken')
  if (token) {
    config.headers.Authorization = `Token ${token}`
  }
  return config
})

export const getRoomTypes = () => api.get('/room-types/').then((res) => res.data)

export const getHotelInfo = () => api.get('/hotel-info/').then((res) => res.data)

export const updateHotelInfo = (data) => api.put('/hotel-info/', data).then((res) => res.data)

export const createBooking = (data) => api.post('/bookings/', data).then((res) => res.data)

export const adminLogin = (username, password) =>
  api.post('/auth/login/', { username, password }).then((res) => res.data)

export const getBookings = () => api.get('/bookings/').then((res) => res.data)

export const updateBooking = (id, data) => api.patch(`/bookings/${id}/`, data).then((res) => res.data)

export const getRooms = () => api.get('/rooms/').then((res) => res.data)

export const createRoom = (data) => api.post('/rooms/', data).then((res) => res.data)

export const updateRoom = (id, data) => api.patch(`/rooms/${id}/`, data).then((res) => res.data)

export const deleteRoom = (id) => api.delete(`/rooms/${id}/`).then((res) => res.data)

export default api
