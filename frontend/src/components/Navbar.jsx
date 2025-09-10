import React from 'react'
import { Link } from 'react-router-dom'

export default function Navbar(){
  return (
    <nav className="nav">
      <div className="brand"><Link to="/">MovieMate</Link></div>
      <div>
        <Link className="btn secondary" to="/">Home</Link>
        <Link className="btn" style={{marginLeft:8}} to="/add">+ Add</Link>
      </div>
    </nav>
  )
}
