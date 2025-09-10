import axios from 'axios'
const BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000/api'
export default axios.create({ baseURL: BASE })
