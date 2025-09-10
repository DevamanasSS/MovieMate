import React, { useState } from 'react'
import API from '../utils/api'
import { useNavigate } from 'react-router-dom'

export default function MovieForm(){
  const [form, setForm] = useState({
    title:'', director:'', genre:'', platform:'', status:'wishlist',
    episodes_total:0, episodes_watched:0, rating:'', review:''
  })
  const navigate = useNavigate()

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm(f => ({ ...f, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if(!form.title){
      alert('Title is required')
      return
    }
    try{
      await API.post('/movies', {
        ...form,
        episodes_total: Number(form.episodes_total || 0),
        episodes_watched: Number(form.episodes_watched || 0),
        rating: form.rating ? Number(form.rating) : null
      })
      navigate('/')
    }catch(err){
      console.error(err)
      alert('Failed to add movie')
    }
  }

  return (
    <div className="form">
      <h2>Add movie / show</h2>
      <form onSubmit={handleSubmit}>
        <label>Title</label>
        <input name="title" value={form.title} onChange={handleChange} required />

        <label>Director</label>
        <input name="director" value={form.director} onChange={handleChange} />

        <label>Genre</label>
        <input name="genre" value={form.genre} onChange={handleChange} />

        <label>Platform</label>
        <input name="platform" value={form.platform} onChange={handleChange} />

        <label>Status</label>
        <select name="status" value={form.status} onChange={handleChange}>
          <option value="watching">watching</option>
          <option value="completed">completed</option>
          <option value="wishlist">wishlist</option>
        </select>

        <label>Episodes total</label>
        <input name="episodes_total" type="number" value={form.episodes_total} onChange={handleChange} />

        <label>Episodes watched</label>
        <input name="episodes_watched" type="number" value={form.episodes_watched} onChange={handleChange} />

        <label>Rating (0-5)</label>
        <input name="rating" type="number" step="0.1" min="0" max="5" value={form.rating} onChange={handleChange} />

        <label>Short review</label>
        <textarea name="review" value={form.review} onChange={handleChange} />

        <div style={{display:'flex', gap:8}}>
          <button className="btn" type="submit">Save</button>
          <button type="button" className="btn secondary" onClick={()=>{window.history.back()}}>Cancel</button>
        </div>
      </form>
    </div>
  )
}
