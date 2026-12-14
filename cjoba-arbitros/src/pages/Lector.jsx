import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useParams, useSearchParams, Navigate } from 'react-router-dom'
import docs from '../data/documentos.json'
import worker from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'

const cacheName = 'arbitro-documentos-v1'
export default function Lector() {
  const {id} = useParams()
  if (!Object.hasOwn(docs,id)) return <Navigate to="/estudios" replace/>
  return <Pdf key={id} doc={docs[id]}/>
}

function Pdf({doc}) {
  const [params,setParams] = useSearchParams()
  const navigate = useNavigate()
  const location = useLocation()
  const page = Math.max(1,Math.min(doc.pages,parseInt(params.get('p'),10)||1))
  const [zoom,setZoom] = useState(1)
  const [pdf,setPdf] = useState(null)
  const [error,setError] = useState(false)
  const [saved,setSaved] = useState(false)
  const [message,setMessage] = useState('')
  const [loaded,setLoaded] = useState(false)
  const container = useRef(null)
  const canvas = useRef(null)
  const go = p => setParams({p},{replace:true,state:location.state})

  useEffect(()=>{
    let active=true, task
    const controller=new AbortController()
    async function open(){
      const library=await import('pdfjs-dist/legacy/build/pdf.mjs')
      if (!active) return
      library.GlobalWorkerOptions.workerSrc=worker
      const cache=await window.caches?.open(cacheName).catch(()=>null)
      const local=await cache?.match(doc.url).catch(()=>null)
      if (!active) return
      setSaved(!!local)
      const response=local || await fetch(doc.path||doc.url,{signal:controller.signal})
      if(!response.ok) throw Error('PDF')
      const data=await response.arrayBuffer()
      if(!active) return
      task=library.getDocument({data,isEvalSupported:false,useWasm:false})
      const result=await task.promise
      if(active) setPdf(result)
    }
    open().catch(()=>{if(active)setError(true)})
    return ()=>{active=false;controller.abort();task?.destroy()}
  },[doc])

  useEffect(()=>{
    if(!pdf) return
    let active=true,task
    const el=container.current
    el.scrollTo(0,0)
    setLoaded(false)
    async function draw(){
      const p=await pdf.getPage(page)
      if(!active) return
      const w=el.clientWidth*zoom
      const viewport=p.getViewport({scale:Math.min(w*Math.min(devicePixelRatio,2),2600)/p.getViewport({scale:1}).width})
      const c=canvas.current
      c.width=viewport.width
      c.height=viewport.height
      c.style.width=w+'px'
      task=p.render({canvasContext:c.getContext('2d'),viewport})
      await task.promise
      if(active) setLoaded(true)
    }
    draw().catch(()=>{if(active)setError(true)})
    return ()=>{active=false;task?.cancel()}
  },[pdf,page,zoom])

  async function toggle(){
    try {
      const cache=await caches.open(cacheName)
      if(saved) await cache.delete(doc.url)
      else await cache.put(doc.url,new Response(await pdf.getData(),{headers:{'Content-Type':'application/pdf'}}))
      setSaved(!saved)
      setMessage(saved?'Copia eliminada del dispositivo.':'PDF disponible sin conexión en este dispositivo.')
    }catch{setMessage('No se pudo cambiar la copia local. Comprueba el espacio disponible.')}
  }
  return <div className="reader">
    <header><button onClick={()=>window.history.state?.idx>0?navigate(-1):navigate('/estudios',{replace:true})}>← Volver</button>
      <strong>{doc.title}</strong><a href={doc.url+'#page='+page} target="_blank" rel="noreferrer">PDF ↗</a></header>
    <div className="tools">
      <button aria-label="Página anterior" disabled={page===1} onClick={()=>go(page-1)}>‹</button>
      <form key={page} onSubmit={e=>{e.preventDefault();go(e.currentTarget.elements.hoja.value)}}>
        <input aria-label="Página" type="number" name="hoja" required min="1" max={doc.pages} defaultValue={page}/> / {doc.pages}
      </form>
      <button aria-label="Página siguiente" disabled={page===doc.pages} onClick={()=>go(page+1)}>›</button>
      <button aria-label="Reducir" disabled={zoom<=1} onClick={()=>setZoom(zoom-.5)}>−</button>
      <button aria-label="Ampliar" disabled={zoom>=3} onClick={()=>setZoom(zoom+.5)}>+</button>
    </div>
    <div ref={container} className="paper">
      {error ? <p role="alert">No se pudo mostrar esta página. <a href={doc.url+'#page='+page} target="_blank" rel="noreferrer">Abrir el PDF original ↗</a></p>
        : !loaded && <p role="status">Cargando página {page} · {doc.mb} MB…</p>}
      <canvas ref={canvas} hidden={error||!loaded} aria-label={doc.title+' · página '+page}/>
    </div>
    <footer>{message && <span role="status">{message}</span>}
      <small>{doc.version} · {doc.language}</small>
      <button disabled={!pdf} onClick={toggle}>{saved?'Quitar copia local':'Guardar sin conexión'}</button></footer>
  </div>
}
