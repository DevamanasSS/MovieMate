import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import MovieList from './components/MovieList'
import MovieForm from './components/MovieForm'
import MovieDetails from './components/MovieDetails'

function App(){
  return (
    <div className="app">
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<MovieList />} />
          <Route path="/add" element={<MovieForm />} />
          <Route path="/movies/:id" element={<MovieDetails />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
