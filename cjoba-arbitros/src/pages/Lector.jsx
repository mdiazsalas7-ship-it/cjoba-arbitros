import {Casos} from './Casos.jsx'
import {figuras} from './Diagramas.jsx'
import Articulo from './Articulo.jsx'
import rules from '../data/reglas.json'
import {useState,useRef,useEffect} from 'react'
import {useLocation,useNavigate,useParams,useSearchParams, Navigate,Link} from 'react-router-dom'
import worker from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'
import docs from '../data/documentos.json'
import gestures from '../data/senales.json'
import {traducir} from '../lectura.js'

const cacheName='arbitro-documentos-v1'
export default function Lector() {
  const {id}=useParams()
  const [params]=useSearchParams()
  const p=Number(params.get('p'))||5
  if(id==='obr'&&!(params.has('s')&&p>=63&&p<=70)){
    return <Articulo anterior={rules.findLast(r=>r.page<=p)?.id||'1'}/>
  }
  if(id==='equipo')return <Articulo anterior="3"/>
  return Object.hasOwn(docs,id)?<Reader key={id} id={id} doc={docs[id]}/>:<Navigate to="/estudios" replace/>
}

function Reader({doc,id}) {
  const [params,setParams]=useSearchParams()
  const navigate=useNavigate()
  const location=useLocation()
  const page=Math.max(1,Math.min(doc.pages,parseInt(params.get('p'),10)||(id==='obri'?6:1)))
  const sig=id==='obr' && params.has('s') && page>=63 && page<=70
  const signal=sig && (gestures.find(g=>g.num===Number(params.get('s'))&&g.page===page)||gestures.find(g=>g.page===page))
  const auto=doc.language!=='ES'&&!sig
  const ref=id==='obri'?params.get('caso'):null
  const local=id==='obri'
  const figura=local&&figuras[page]
  const [fase,setFase]=useState('documento')
  const [pdf,setPdf]=useState(null)
  const [zoom,setZoom]=useState(1)
  const [saved,setSaved]=useState(false)
  const [message,setMessage]=useState('')
  const [error,setError]=useState(false)
  const [actual,setContent]=useState(null)
  const content=actual

  const canvas=useRef(null)
  const visor=useRef(null)
  const detalle=useRef(null)
  const [ampliado,ampliar]=useState(false)
  function verSenal(){
    detalle.current.src=canvas.current.toDataURL()
    visor.current.showModal()
  }
  useEffect(()=>{
    if(visor.current?.open){
      const zona=detalle.current.parentElement
      zona.scrollTo((zona.scrollWidth-zona.clientWidth)/2,0)
    }
  },[ampliado])
  const paper=useRef(null)
  const dibujos=Object.keys(figuras)
  const galeria=figura&&ref===figura[0]&&params.has('galeria')
  const pos=galeria?dibujos.indexOf(String(page))+1:sig?signal.num:page
  const total=galeria?dibujos.length:sig?gestures.length:doc.pages
  function go(n) {
    const target=galeria?{p:dibujos[n-1],caso:figuras[dibujos[n-1]][0],galeria:1}:sig?{p:gestures[n-1].page,s:n}:{p:n}
    setParams(target,{replace:true,state:location.state})
  }

  useEffect(()=>{
    if(local){setError(false);return}
    let active=true,task
    setError(false)
    const controller=new AbortController()
    async function load(){
      setFase('documento')
      const lib=await import('pdfjs-dist/legacy/build/pdf.mjs')
      if(!active) return
      lib.GlobalWorkerOptions.workerSrc=worker
      const cache=await window.caches?.open(cacheName).catch(()=>null)
      const local=await cache?.match(doc.url).catch(()=>null)
      if(!active)return
      setSaved(!!local)
      const urls=[doc.path||doc.url]
      let data
      for(const origen of [local,...urls]){
        if(!active)return
        if(!origen)continue
        const limite=new AbortController()
        const cancelar=()=>limite.abort()
        controller.signal.addEventListener('abort',cancelar)
        const timer=setTimeout(cancelar,20000)
        try{
          const respuesta=typeof origen==='string'?await fetch(origen,{signal:limite.signal}):origen
          if(!respuesta.ok)continue
          const bytes=await respuesta.arrayBuffer()
          if(!new TextDecoder().decode(bytes.slice(0,1024)).includes('%PDF-'))continue
          data=bytes
          break
        }catch{if(!active)return}
        finally{clearTimeout(timer);controller.signal.removeEventListener('abort',cancelar)}
      }
      if(!data)throw Error('Documento no disponible')
      if(!active)return
      task=lib.getDocument({data,isEvalSupported:false,useWasm:false})
      const handle=await task.promise
      if(active)setPdf(handle)
    }
    load().catch(()=>{if(active)setError(true)})
    return ()=>{active=false;controller.abort();task?.destroy();setPdf(null);setContent(null)}
  },[doc,local])

  useEffect(()=>{
    if(!pdf||local)return
    let active=true,task
    setContent(null)
    setError(false)
    paper.current.scrollTo(0,0)
    async function show(){
      const p=await pdf.getPage(page)
      if(!active)return
      if(auto){
        setFase('traducción')
        const lines=await traducir(p,()=>active)
        if(active)setContent(lines)
        return
      }
      const [x,y,x2,y2]=signal?.rect||[0,0,p.view[2],p.view[3]]
      const width=paper.current.clientWidth*zoom
      // El visor reutiliza el mismo recorte al ampliar o girar la pantalla.
      const scale=sig?1800/Math.max(x2-x,y2-y):Math.min(2500,width*Math.min(2,devicePixelRatio))/(x2-x)
      const c=canvas.current
      c.width=Math.round((x2-x)*scale)
      c.height=Math.round((y2-y)*scale)
      c.style.width=sig?'':width+'px'
      task=p.render({canvasContext:c.getContext('2d'),viewport:p.getViewport({scale,offsetX:-x*scale,offsetY:-y*scale})})
      await task.promise
      if(active)setContent([])
    }
    show().catch(()=>{if(active)setError(true)})
    return ()=>{active=false;task?.cancel()}
  },[pdf,page,signal,auto,sig,zoom,local])

  useEffect(()=>{
    paper.current.scrollTo(0,0)
  },[ref,page])

  async function toggle(){
    try {
      const cache=await caches.open(cacheName)
      if(saved)await cache.delete(doc.url)
      else await cache.put(doc.url,new Response(await pdf.getData(),{headers:{'Content-Type':'application/pdf'}}))
      setSaved(!saved)
      setMessage(saved?'Copia eliminada.':'Documento guardado en este dispositivo.')
    }catch{setMessage('No se pudo cambiar la copia. Revisa el espacio disponible.')}
  }
  const lectura=content?.map((line,i)=><p key={i}>{line}</p>)
  const volver=()=>window.history.state?.idx>0?navigate(-1):navigate('/estudios',{replace:true})
  return <div className="reader">
    <header><button onClick={volver}>‹ Volver</button>
      <strong>{sig?'Señales arbitrales':doc.title}</strong>
      {doc.language==='ES' && <a href={doc.url+'#page='+page} target="_blank" rel="noreferrer">PDF ↗</a>}</header>
    <div className="tools">
      <button aria-label="Anterior" disabled={pos===1} onClick={()=>go(pos-1)}>‹</button>
      <form key={pos} onSubmit={e=>{e.preventDefault();go(Number(e.currentTarget.elements.hoja.value))}}>
        <input aria-label={galeria?'Caso ilustrado':sig?'Señal':'Página'} type="number" name="hoja" required min="1" max={total} defaultValue={pos}/> / {total}
      </form>
      <button aria-label="Siguiente" disabled={pos===total} onClick={()=>go(pos+1)}>›</button>
      {!sig&&!auto&&<><button aria-label="Reducir" disabled={zoom<=1} onClick={()=>setZoom(zoom-.5)}>−</button>
      <button aria-label="Ampliar" disabled={zoom>=3} onClick={()=>setZoom(zoom+.5)}>+</button></>}
      {sig&&<Link to="/estudios?tab=senales">Ver todas</Link>}
    </div>
    <section ref={paper} className={'paper'+(auto?' lectura':'')+(sig?' gesture':'')}>
      {local?<Casos page={page} referencia={ref}/>:<>
      {sig&&<><small>SEÑAL {pos} · APÉNDICE A</small><h2>{signal.title}</h2><p>{signal.desc}</p></>}
      {id==='obr'&&!sig&&page>=63&&page<=70&&<Link className="notice" to={'/leer/obr?p='+page+'&s='+gestures.find(g=>g.page===page).num}>Ver las señales ilustradas de esta página ›</Link>}
      {auto&&<div className="aviso">Traducción automática de apoyo · Pág. {page}. Puede contener errores de terminología y omitir gráficos. No es una traducción oficial.</div>}
      {error?<div role="alert"><p>No se pudo abrir {fase==='traducción'?'la traducción en este dispositivo':'el documento de origen'}.</p>
        <button onClick={()=>window.location.reload()}>Reintentar</button> <button onClick={volver}>Volver a la guía</button></div>
        :content===null?<p role="status">{auto?'Preparando la lectura en español… La primera vez se descargan unos 26 MB para traducir en tu dispositivo.':'Cargando ilustración o documento…'}</p>:null}
      {sig?<button type="button" className="fotoSenal" hidden={error||content===null} onClick={verSenal} aria-label={'Ampliar señal '+pos}>
        <canvas ref={canvas} aria-label={signal.title}/>
        <span>⤢　Toca para ampliar</span>
      </button>:<canvas ref={canvas} hidden={auto||error||content===null} aria-label={doc.title+' · página '+page}/>}
      {sig&&<dialog className="visorSenal" ref={visor} aria-label={signal.title} onClose={()=>{ampliar(false);detalle.current.removeAttribute('src')}}>
        <div className="barraSenal">
          <strong>Señal {pos}</strong>
          <button onClick={()=>ampliar(!ampliado)}>{ampliado?'Ajustar':'Ampliar ×2'}</button>
          <button autoFocus onClick={()=>visor.current.close()}>Cerrar ✕</button>
        </div>
        <div className="zonaSenal" onClick={()=>ampliar(!ampliado)}>
          <img ref={detalle} className={ampliado?'doble':''} alt={signal.title}/>
        </div>
      </dialog>}
      {auto&&!error&&content&&(!content.length?<p>Página gráfica sin texto extraíble. Avanza para continuar.</p>:
        lectura)}
      </>}
    </section>
    {local?<footer><small>Lectura sin conexión · 2026</small><Link to="/estudios?tab=obri">Índice ›</Link></footer>:<footer>{message&&<span role="status">{message}</span>}<small>{doc.version} · {String(doc.mb).replace('.',',')} MB</small>
      <button disabled={!pdf||content===null||error} onClick={toggle}>{saved?'Quitar copia':'Guardar sin conexión'}</button></footer>}
  </div>
}
