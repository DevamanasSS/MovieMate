import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import API from '../utils/api'

export default function MovieDetails(){
  const { id } = useParams()
  const [movie, setMovie] = useState(null)
  const [loading, setLoading] = useState(true)
  const [rating, setRating] = useState('')
  const [watched, setWatched] = useState('')

  const fetchMovie = async () => {
    try{
      const res = await API.get(`/movies/${id}`)
      setMovie(res.data)
      setRating(res.data.rating ?? '')
      setWatched(res.data.episodes_watched ?? 0)
    }catch(err){
      console.error(err)
      alert('Could not load details')
    }finally{ setLoading(false) }
  }

  useEffect(()=>{ fetchMovie() }, [id])

  const saveWatched = async () => {
    try{
      await API.put(`/movies/${id}`, { episodes_watched: Number(watched) })
      fetchMovie()
    }catch(err){ console.error(err); alert('Update failed') }
  }

  const saveRating = async () => {
    try{
      await API.post(`/movies/${id}/rate`, { rating: Number(rating) })
      fetchMovie()
    }catch(err){ console.error(err); alert('Rating failed') }
  }

  const [recs, setRecs] = useState([])
  useEffect(()=>{
    if(movie){
      API.get('/recommendations', { params: { movie_id: movie.id } })
         .then(r => setRecs(r.data)).catch(()=>{})
    }
  }, [movie])

  if(loading) return <p>Loading...</p>
  if(!movie) return <p>Not found</p>

  return (
    <div>
      <div className="card">
        <h2>{movie.title}</h2>
        <div className="muted">{movie.director} • {movie.platform} • {movie.genre}</div>
        <p style={{marginTop:8}}>{movie.review || 'No review yet.'}</p>

        <div style={{marginTop:8}}>
          <label>Episodes watched / total</label>
          <input type="number" value={watched} onChange={e=>setWatched(e.target.value)} />
          <button className="btn secondary" onClick={saveWatched}>Save Progress</button>
        </div>

        <div style={{marginTop:8}}>
          <label>Rating</label>
          <input type="number" value={rating} onChange={e=>setRating(e.target.value)} step="0.1" />
          <button className="btn" onClick={saveRating}>Save Rating</button>
        </div>
      </div>

      <div style={{marginTop:18}}>
        <h3>Recommendations</h3>
        <div className="grid">
          {recs.length === 0 ? <p className="muted">No recommendations yet.</p> :
            recs.map(r => (
              <div key={r.id} className="card">
                <h4>{r.title}</h4>
                <div className="muted">{r.platform} • {r.genre}</div>
                <p className="muted">{r.rating ? `${r.rating}/5` : ''}</p>
              </div>
            ))
          }
        </div>
      </div>
    </div>
  )
}
