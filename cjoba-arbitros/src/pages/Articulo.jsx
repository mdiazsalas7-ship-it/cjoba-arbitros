import {Link, Navigate, useNavigate, useParams} from 'react-router-dom'
import {useEffect} from 'react'
import rules from '../data/reglas.json'
import notes from '../data/subarticulos.json'
import practice from '../data/practica.json'
import ejemplos from '../data/ejemplos.json'
import docs from '../data/documentos.json'

export default function Articulo({anterior}){
  const {numero}=useParams()
  const navigate=useNavigate()
  const i=rules.findIndex(r=>r.id===(anterior||numero))
  const r=rules[i]
  useEffect(()=>{window.scrollTo(0,0)},[i])
  if(!r)return <Navigate to="/estudios" replace/>
  const {id,title,guide}=r
  const {practica,pagina}=practice[id]
  const casos=Object.entries(ejemplos).filter(([k])=>k.split('-')[0].split('/').includes(id))
  return <article className="wrap ficha">
    <nav><button onClick={()=>window.history.state?.idx>0?navigate(-1):navigate('/estudios',{replace:true})}>‹ Volver</button><Link to="/estudios">Índice</Link></nav>
    <small>{isNaN(id)?'Apéndice':'Artículo'} {id} · Guía de estudio 2026</small>
    <h1>{title}</h1>
    <p>{guide}</p>
    <aside><b>En la cancha</b>{practica}</aside>
    {id==='A'&&<Link to="/estudios?tab=senales" className="notice">Consultar las 72 señales ›</Link>}
    {notes[id]?.map(([n,txt])=><p key={n}><strong>{n}</strong> {txt}</p>)}
    {casos.map(([k,[q,a]])=><details key={k} className="entry"><summary>{q}</summary><div className="info">{a}</div></details>)}
    <nav>{i>0&&<Link replace to={'/articulo/'+rules[i-1].id}>‹ Anterior</Link>}
    {i<rules.length-1&&<Link replace to={'/articulo/'+rules[i+1].id}>Siguiente ›</Link>}</nav>
    <footer className="foot">Esta guía resume el artículo. Para consultar el texto completo, busca la página {pagina} en la copia en español de Scribd. Es una publicación de terceros y puede requerir cuenta. Los enlaces externos necesitan conexión.
    <div className="actions"><a href={'https://es.scribd.com/document/1098001060/2026-07-23-ESP-REGLAS-FIBA-2026-v1-1-pdf#page='+pagina} target="_blank" rel="noreferrer">Copia en español · pág. {pagina} ↗</a>
    <a href={docs.cambios.url} target="_blank" rel="noreferrer">Cambios oficiales en español ↗</a></div></footer>
  </article>
}
