import { useEffect, useState } from 'react'
import axios from 'axios'
import './App.css'

const sample = [
  { imdbID: 'tt0372784', Title: 'Batman Begins', Year: '2005', Type: 'movie', Poster: 'N/A', imdbRating: '8.2', Plot: 'After training with his mentor, Batman begins his fight to free Gotham City from corruption.', Director: 'Christopher Nolan', Actors: 'Christian Bale, Michael Caine', Genre: 'Action, Adventure', Runtime: '140 min' },
  { imdbID: 'tt0111161', Title: 'The Shawshank Redemption', Year: '1994', Type: 'movie', Poster: 'https://m.media-amazon.com/images/M/MV5BMDFkYTc0MGIt...jpg', imdbRating: '9.3', Plot: 'Two imprisoned men bond over a number of years, finding solace and eventual redemption through acts of common decency.', Director: 'Frank Darabont', Actors: 'Tim Robbins, Morgan Freeman', Genre: 'Drama', Runtime: '142 min' },
  { imdbID: 'tt0068646', Title: 'The Godfather', Year: '1972', Type: 'movie', Poster: 'N/A', imdbRating: '9.2', Plot: 'The aging patriarch of an organized crime dynasty transfers control of his clandestine empire to his reluctant son.', Director: 'Francis Ford Coppola', Actors: 'Marlon Brando, Al Pacino', Genre: 'Crime, Drama', Runtime: '175 min' },
  { imdbID: 'tt0468569', Title: 'The Dark Knight', Year: '2008', Type: 'movie', Poster: 'N/A', imdbRating: '9.0', Plot: 'Batman faces the Joker, a criminal mastermind who wants to plunge Gotham City into anarchy.', Director: 'Christopher Nolan', Actors: 'Christian Bale, Heath Ledger', Genre: 'Action, Crime, Drama', Runtime: '152 min' },
  { imdbID: 'tt0133093', Title: 'The Matrix', Year: '1999', Type: 'movie', Poster: 'N/A', imdbRating: '8.7', Plot: 'A computer hacker learns from mysterious rebels about the true nature of his reality.', Director: 'Lana Wachowski, Lilly Wachowski', Actors: 'Keanu Reeves, Laurence Fishburne', Genre: 'Action, Sci-Fi', Runtime: '136 min' },
  { imdbID: 'tt0109830', Title: 'Forrest Gump', Year: '1994', Type: 'movie', Poster: 'N/A', imdbRating: '8.8', Plot: 'The story of a man with a low IQ who accomplishes great things in his life.', Director: 'Robert Zemeckis', Actors: 'Tom Hanks, Robin Wright', Genre: 'Drama, Romance', Runtime: '142 min' },
]
const posterFallback = 'https://placehold.co/300x440/171b31/ffffff?text=No+Poster'

function App() {
  const [query, setQuery] = useState('batman')
  const [apiKey, setApiKey] = useState('thewdb')
  const [movies, setMovies] = useState([])
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [favorites, setFavorites] = useState(() => JSON.parse(localStorage.getItem('movie-favorites') || '[]'))
  const [showFavorites, setShowFavorites] = useState(false)
  const [selected, setSelected] = useState(null)
  const [message, setMessage] = useState('')
  useEffect(() => {
    if (showFavorites) { setMovies(favorites); setTotal(favorites.length); setLoading(false); return }
    if (!query.trim()) { setMovies([]); setTotal(0); return }
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      setLoading(true); setMessage('')
      try {
        const { data } = await axios.get('https://www.omdbapi.com/', { params: { apikey: apiKey, s: query, page }, signal: controller.signal })
        if (data.Response === 'True') { setMovies(data.Search); setTotal(Number(data.totalResults)); return }
        throw new Error(data.Error || 'No results found')
      } catch (error) {
        if (controller.signal.aborted) return
        const results = sample.filter(movie => `${movie.Title} ${movie.Year}`.toLowerCase().includes(query.toLowerCase()) || query.toLowerCase().includes('movie'))
        setMovies(results); setTotal(results.length); setMessage(results.length ? 'Showing sample titles while the movie service is unavailable.' : error.message || 'Search is temporarily unavailable.')
      } finally { if (!controller.signal.aborted) setLoading(false) }
    }, 500)
    return () => { clearTimeout(timer); controller.abort() }
  }, [query, page, apiKey, showFavorites, favorites])
  function toggleFavorite(movie) {
    const next = favorites.some(item => item.imdbID === movie.imdbID) ? favorites.filter(item => item.imdbID !== movie.imdbID) : [...favorites, movie]
    setFavorites(next); localStorage.setItem('movie-favorites', JSON.stringify(next))
  }
  async function details(movie) {
    setSelected(movie)
    try {
      const { data } = await axios.get('https://www.omdbapi.com/', { params: { apikey: apiKey, i: movie.imdbID, plot: 'full' } })
      if (data.Response === 'True') setSelected(data)
    } catch { /* The built-in details remain available offline. */ }
  }
  const pages = Math.max(1, Math.ceil(total / 10))
  return <main className="shell movie-shell">
    <header className="top"><div><span className="eyebrow">CINÉFILE · DISCOVER</span><h1>Find your next favorite</h1><p>Search thousands of movies and save the ones you love.</p></div><button className={`button ${showFavorites ? '' : 'secondary'}`} onClick={() => { setShowFavorites(!showFavorites); setPage(1) }}>♡ Favorites ({favorites.length})</button></header>
    <section className="search-panel"><div className="search-large"><span>⌕</span><input aria-label="Search movies" placeholder="Try “Interstellar” or “The Grand Budapest Hotel”" value={query} onChange={e => { setQuery(e.target.value); setPage(1); setShowFavorites(false) }} /></div><label className="key-entry">OMDb key <input value={apiKey} onChange={e => setApiKey(e.target.value)} /></label></section>
    <div className="section-title"><div><h2>{showFavorites ? 'Your watchlist' : 'Popular picks'}</h2><p>{showFavorites ? `${favorites.length} saved titles` : `${total.toLocaleString()} titles found`}</p></div>{!showFavorites && <div className="controls"><button className="button secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>← Previous</button><span>Page {page} / {pages}</span><button className="button secondary" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next →</button></div>}</div>
    {message && <div className="notice">{message}</div>}{loading ? <div className="loading">Finding movies…</div> : movies.length ? <section className="movie-grid">{movies.map(movie => <article className="movie-card" key={movie.imdbID}><button className="poster-button" onClick={() => details(movie)}><img className="poster" src={movie.Poster && movie.Poster !== 'N/A' ? movie.Poster : posterFallback} alt={`${movie.Title} poster`} onError={e => { e.currentTarget.src = posterFallback }} /></button><div className="movie-info"><div className="movie-title-row"><h3>{movie.Title}</h3><button className={`heart ${favorites.some(item => item.imdbID === movie.imdbID) ? 'hearted' : ''}`} onClick={() => toggleFavorite(movie)} aria-label="Toggle favorite">♥</button></div><p>{movie.Year} <span>·</span> {movie.Type}</p><div className="rating">★ {movie.imdbRating || '—'} <button className="text-button" onClick={() => details(movie)}>Details</button></div></div></article>)}</section> : <div className="panel empty">{showFavorites ? 'Your favorites will appear here.' : 'No movies found. Try another search.'}</div>}
    {selected && <div className="modal-backdrop" onClick={() => setSelected(null)}><article className="panel modal movie-modal" onClick={e => e.stopPropagation()}><button className="close" onClick={() => setSelected(null)}>×</button><img src={selected.Poster && selected.Poster !== 'N/A' ? selected.Poster : posterFallback} alt="" /><div><span className="eyebrow">{selected.Year} · {selected.Runtime || selected.Type}</span><h2>{selected.Title}</h2><p className="rating">★ {selected.imdbRating || '—'} · {selected.Genre || 'Details'}</p><p>{selected.Plot || 'A beloved film waiting to be discovered.'}</p><p><strong>Director:</strong> {selected.Director || '—'}</p><p><strong>Cast:</strong> {selected.Actors || '—'}</p><button className="button" onClick={() => toggleFavorite(selected)}>{favorites.some(item => item.imdbID === selected.imdbID) ? 'Remove from favorites' : 'Add to favorites'}</button></div></article></div>}
  </main>
}
export default App
