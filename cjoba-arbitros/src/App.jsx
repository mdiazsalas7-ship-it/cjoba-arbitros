import Articulo from './pages/Articulo.jsx'
import { Routes, Route, Navigate, Link, useLocation } from 'react-router-dom'
import Estudios from './pages/Estudios.jsx'
import Lector from './pages/Lector.jsx'
import InstallPrompt from './InstallPrompt.jsx'

export default function App() {
  const reading = useLocation().pathname.match(/^\/(leer|articulo)\//)
  return <div className="app">
    {!reading && <header className="topbar">
      <div className="bar">
        <Link className="brand" to="/estudios"><img src="/silbato.svg" alt="" />Árbitro <span>Virtual</span></Link>
        <span className="edition">5×5  •  2026</span>
      </div>
    </header>}
    <main>
      <Routes>
        <Route path="/estudios" element={<Estudios/>}/>
        <Route path="/senales" element={<Navigate replace to="/estudios?tab=senales"/>}/>
        <Route path="/articulo/:numero" element={<Articulo/>}/>
        <Route path="/leer/:id" element={<Lector/>}/>
        <Route path="*" element={<Navigate replace to="/estudios"/>}/>
      </Routes>
    </main>
    {!reading && <InstallPrompt/>}
  </div>
}
