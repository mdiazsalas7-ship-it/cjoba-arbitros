import { useState } from 'react'
import { Link } from 'react-router-dom'
import { norm } from './Estudios.jsx'

const topics = [
  ['Reloj y puntos','Inicio, parada, falta, tiros de uno, dos y tres puntos'],
  ['Administración del partido','Sustitución, tiempo muerto, anular canasta, cuenta, dirección y salto'],
  ['Violaciones','Pasos, dobles, acompañamiento, 3, 5, 8 y 24 segundos, campo atrás, pie e interferencia'],
  ['Dorsales del 00 al 24','Cómo comunicar el número del jugador a la mesa'],
  ['Dorsales y contactos','40, 62, 78, 99, agarrón, bloqueo, pantalla ilegal, empujón y uso de las manos'],
  ['Faltas y acción de tiro','Carga, cilindro, codos, golpe en la cabeza, control de equipo, tiro y pase'],
  ['Faltas especiales y revisión','Doble, técnica, disruptiva (54), flagrante (55), descalificante, simulación, retraso (58), saque, IRS y challenge'],
  ['Penalizaciones y tiros libres','Comunicación con la mesa y administración dentro y fuera de la zona']
]
export default function Senales() {
  const [q,setQ]=useState('')
  const rows=topics.map(([title,detail],i)=>({title,detail,page:63+i})).filter(row=>norm(row.title+' '+row.detail).includes(norm(q)))
  return <div className="wrap library">
    <div className="lib-head"><p className="eyebrow">Apéndice A · FIBA 2026</p><h1>Señales</h1>
      <p>Selecciona un tema para ver los gestos ilustrados en el reglamento.</p></div>
    <Link className="changes" to="/leer/cambios?p=17">Nuevas señales en español <b>ES ↗</b></Link>
    <div className="search"><span className="mag">⌕</span><input type="search" aria-label="Buscar señal" placeholder="Buscar señal o falta…" value={q} onChange={e=>setQ(e.target.value)}/></div>
    {rows.map(row=><Link className="book" key={row.page} to={'/leer/obr?p='+row.page}><span><b>{row.title}</b><small>{row.detail}</small></span><span className="open-doc">Pág. {row.page} ↗</span></Link>)}
    {!rows.length && <p>Sin resultados. Prueba con «tiro» o «reloj».</p>}
  </div>
}
