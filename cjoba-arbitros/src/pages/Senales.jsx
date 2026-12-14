import { Link } from 'react-router-dom'
import gestures from '../data/senales.json'

export const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()

export function Signals({query}) {
  const results = gestures.filter(g=>/^\d+$/.test(query) ? String(g.num)===query : norm(g.title+' '+g.desc).includes(query))
  return <>
    <Link className="notice" to="/leer/cambios?p=17">Señales nuevas de 2026 <span>Ver PDF ↗</span></Link>
    <p className="note">Apéndice A · {results.length} {results.length===1?'señal':'señales'}</p>
    {results.map(g=><Link className="row" key={g.num} to={'/leer/obr?p='+g.page+'&s='+g.num}>
      <span className="idx">{g.num}</span><span className="body"><b>{g.title}</b><small>{g.desc}</small></span><span aria-hidden="true">›</span>
    </Link>)}
    {!results.length && <p>Sin coincidencias. Prueba con «reloj» o «falta».</p>}
  </>
}
