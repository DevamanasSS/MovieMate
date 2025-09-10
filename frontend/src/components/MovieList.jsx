import React, { useEffect, useState } from 'react'
import API from '../utils/api'
import MovieCard from './MovieCard'
import { Link } from 'react-router-dom'

export default function MovieList(){
  const [movies, setMovies] = useState([])
  const [q, setQ] = useState('')
  const [loading, setLoading] = useState(false)

  const fetchMovies = async (params = {}) => {
    setLoading(true)
    try{
      const res = await API.get('/movies', { params })
      setMovies(res.data)
    }catch(err){
      console.error(err)
      alert('Could not fetch movies')
    }finally{ setLoading(false) }
  }

  useEffect(()=>{ fetchMovies() }, [])

  return (
    <div>
      <div className="controls">
        <input value={q} placeholder="Search title or director..." onChange={e=>setQ(e.target.value)} />
        <button className="btn secondary" onClick={()=>fetchMovies({ q })}>Search</button>
        <Link className="btn" to="/add">+ Add movie</Link>
      </div>

      {loading ? <p>Loading...</p> : (
        movies.length === 0 ? <p>No movies yet — add one!</p> :
        <div className="grid">
          {movies.map(m => <MovieCard key={m.id} movie={m} onDeleted={()=>fetchMovies({ q })} />)}
        </div>
      )}
    </div>
  )
}
