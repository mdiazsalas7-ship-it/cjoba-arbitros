import {Link, Navigate, useNavigate, useParams, useSearchParams} from 'react-router-dom'
import {useEffect,useState} from 'react'
import rules from '../data/reglas.json'
import notes from '../data/subarticulos.json'
import practice from '../data/practica.json'
import ejemplos from '../data/ejemplos.json'
import cases from '../data/obri.json'
import {norm} from './Senales.jsx'

function leer(k){try{return localStorage.getItem(k)}catch{return null}}
function guardar(k,v){try{localStorage.setItem(k,v)}catch{}}
export function favorito(id){return leer('favorito-'+id)==='1'}

export default function Articulo({anterior}){
  const {numero}=useParams()
  const navigate=useNavigate()
  const [params]=useSearchParams()
  const q=norm(params.get('q')||'')
  const i=rules.findIndex(r=>r.id===(anterior||numero))
  const [size,setSize]=useState(()=>Math.min(26,Math.max(16,Number(leer('letra'))||18)))
  const [,update]=useState(0)
  useEffect(()=>{
    const first=document.querySelector('.texto .hallado')
    if(first)first.scrollIntoView({block:'center'})
    else window.scrollTo(0,0)
  },[i,q])
  if(i<0)return <Navigate to="/estudios" replace/>
  const {id,title,guide}=rules[i]
  const fav=favorito(id)
  const grupo=Object.keys(cases).find(g=>g.split('/').includes(id))
  const casos=Object.entries(ejemplos).filter(([k])=>k.split('-')[0].split('/').includes(id))
  function cambiar(n){guardar('letra',n);setSize(n)}
  return <article className="wrap ficha">
    <nav><button onClick={()=>window.history.state?.idx>0?navigate(-1):navigate('/estudios',{replace:true})}>‹ Volver</button>
      <button aria-label="Reducir letra" disabled={size<=16} onClick={()=>cambiar(size-2)}>A−</button>
      <button aria-label="Aumentar letra" disabled={size>=26} onClick={()=>cambiar(size+2)}>A+</button>
      <button aria-pressed={fav} aria-label="Favorito" onClick={()=>{guardar('favorito-'+id,fav?'0':'1');update(n=>n+1)}}>{fav?'★':'☆'}</button>
    </nav>
    <small>{isNaN(id)?'Apéndice':'Artículo'} {id} · Guía de estudio 2026</small>
    <h1>{title}</h1>
    <div className="texto" style={{fontSize:size}}>
      <p>{guide}</p>
      {notes[id].map(([n,txt])=><p key={n} className={q&&(/^[0-9a-f]+\./.test(q)?norm(n)===q:norm(n+' '+txt).includes(q))?'hallado':''}><strong>{n}</strong> {txt}</p>)}
      <aside><b>En la cancha</b>{practice[id].practica}</aside>
      {casos.map(([k,[pregunta,a]])=><details key={k} className="entry"><summary>{pregunta}</summary><div className="info">{a}</div></details>)}
    </div>
    {grupo&&<Link className="notice" to={'/estudios?tab=obri&q='+encodeURIComponent(grupo)}>Interpretaciones relacionadas ›</Link>}
    <nav>{i>0&&<Link replace to={'/articulo/'+rules[i-1].id}>‹ Anterior</Link>}<Link to="/estudios">Índice</Link>
    {i<rules.length-1&&<Link replace to={'/articulo/'+rules[i+1].id}>Siguiente ›</Link>}</nav>
    <footer className="foot">Guía de elaboración propia basada en las reglas FIBA 2026, versión 1.1. El contenido resume la normativa. <a href="https://about.fiba.basketball/en/services/resource-hub/downloads" target="_blank" rel="noreferrer">Fuentes de FIBA ↗</a></footer>
  </article>
}
