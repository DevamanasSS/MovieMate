import React from 'react'
import { Link } from 'react-router-dom'
import API from '../utils/api'

export default function MovieCard({ movie, onDeleted }){
  const progress = movie.episodes_total ? Math.round((movie.episodes_watched / movie.episodes_total) * 100) : 0

  const handleDelete = async () => {
    if(!window.confirm(`Delete "${movie.title}"?`)) return
    try{
      await API.delete(`/movies/${movie.id}`)
      onDeleted && onDeleted()
    }catch(err){
      console.error(err)
      alert('Delete failed')
    }
  }

  return (
    <div className="card">
      <h3>{movie.title}</h3>
      <div className="muted">{movie.director || '—'} • {movie.platform || '—'} • {movie.genre || '—'}</div>
      <div className="progress" title={`${progress}%`}>
        <div className="fill" style={{ width: `${progress}%` }} />
      </div>
      <div className="muted">{movie.status} {movie.rating ? `• ${movie.rating}/5` : ''}</div>
      <div style={{marginTop:10}} className="card-actions">
        <Link to={`/movies/${movie.id}`} className="btn secondary">Details</Link>
        <button className="btn danger" onClick={handleDelete}>Delete</button>
      </div>
    </div>
  )
}
