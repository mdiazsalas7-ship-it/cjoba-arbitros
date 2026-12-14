import { Link, useSearchParams } from 'react-router-dom'
import docs from '../data/documentos.json'
import rules from '../data/reglas.json'
import cases from '../data/obri.json'
import './biblioteca.css'

export const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim()
const groups = Object.keys(cases)
const changes = {1:5, 2:6, 4:7, 15:8, 24:10, 36:11, 37:13, 38:15, A:17, B:19, D:20, F:23}
const aliases = { 12:'flecha', 15:'continuidad', 17:'reposición', 18:'minuto descuento', 19:'cambio', 24:'doble drible dobles bote', 25:'caminar caminar con balón paso cero pivote', 26:'3 segundos', 27:'5 segundos', 28:'8 segundos', 29:'24 segundos posesión', 30:'campo atrás zona atrás', 31:'goaltending', 33:'cortina bloqueo carga', 37:'antideportiva táctica contraataque', 38:'antideportiva', 39:'expulsión', 42:'bonus colectiva', B:'planilla', F:'reto del entrenador hcc' }
const roles = { Todos:[], Jugadores:[15,24,25,26,28,29,30,31,33,34,36,37,38,41,44], Entrenadores:[4,5,7,17,18,19,36,41,42,43,45,'B','C','D','F'], Árbitros:[15,33,35,36,37,38,39,40,41,43,45,46,47,48,49,50,51,'A','B','F'] }
const sections = { obr:'Reglamento', obri:'Interpretaciones', manuals:'Manuales' }
const byId = id => rules.find(r=>r.id===id)
const groupFor = id => groups.find(k=>k.split('/').includes(id))
const label = id => (isNaN(id) ? 'Apéndice ' : 'Art. ') + id
const matches = (r,q) => q==='antideportiva' ? ['37','38'].includes(r.id)
  : /^\d+$/.test(q) ? r.id===q : norm([r.category,r.title,r.guide,aliases[r.id]].join(' ')).includes(q) || norm(label(r.id))===q || r.id.toLowerCase()===q
const pageLink = (id,page=1) => '/leer/'+id+'?p='+page

function Document({id}) {
  const d = docs[id]
  return <Link className="book" to={pageLink(id)}>
    <span><b>{d.title}</b><small>{d.version} · {d.language} · {d.mb} MB</small></span>
    <span className="open-doc">Abrir ↗</span>
  </Link>
}

function Entry({r,group,obri}) {
  const refs = group && Object.entries(cases[group]).sort((a,b)=>a[1]-b[1] || a[0].localeCompare(b[0],'es',{numeric:true}))
  const title = obri ? group.split('/').map(i=>byId(i).title).join(' y ') : r.title
  const number = obri ? group : r.id
  return <details className="entry">
    <summary>
      <span className="idx">{number}</span>
      <span className="entry-body"><b>{title}</b><small>{obri ? refs.length+' referencias' : r.category}{changes[r.id] && !obri && <em> · Cambio 2026</em>}</small></span>
    </summary>
    <div className="entry-info">
      <p>{r.guide}</p>
      {obri && group.includes('/') && <p>{byId(group.split('/')[1]).guide}</p>}
      <div className="actions">
        {obri && <Link to={pageLink('obri',refs[0][1])}>Leer interpretaciones</Link>}
        {(obri ? group.split('/') : [r.id]).map(id=><Link key={id} to={pageLink('obr',byId(id).page)}>{label(id)} · Ver original</Link>)}
        {changes[r.id] && <Link to={pageLink('cambios',changes[r.id])}>Cambio en español</Link>}
        {r.id==='3' && <Link to={pageLink('equipo')}>Equipamiento</Link>}
      </div>
      {group && <><h3>Interpretaciones FIBA · {group}</h3>
      <div className="actions refs">{refs.map(([key,page])=><Link key={key} to={pageLink('obri',page)}>{group}-{key}</Link>)}</div></>}
    </div>
  </details>
}

export default function Estudios() {
  const [params,set] = useSearchParams()
  const tab = Object.hasOwn(sections,params.get('tab')) ? params.get('tab') : 'obr'
  const search = params.get('q') || ''
  const role = Object.hasOwn(roles,params.get('rol')) ? params.get('rol') : 'Todos'
  const filter = (key,value) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key,value)
    else next.delete(key)
    set(next,{replace:true})
  }
  const q = norm(search).replace(/^obri\s*/,'').replace(/\s*[-–]\s*/g,'-')
  const obri = tab==='obri'
  const manual = tab==='manuals'
  const query = q.match(/^([\d/]+|b|f)-([\d.]+)$/i)
  const code = query?.[1].toUpperCase()
  const group = query && (groups.includes(code) ? code : groupFor(code))
  const page = group && cases[group][query[2]]
  const entries = obri ? groups.filter(k=>k.split('/').some(i=>matches(byId(i),q)) || k===q)
    : rules.filter(r=>q ? matches(r,q) : role==='Todos' || roles[role].includes(Number(r.id)||r.id))
  const manuals = Object.keys(docs).filter(id=>docs[id].path && norm(docs[id].title+' '+docs[id].version+' '+id).includes(q))
  return <div className="wrap library">
    <div className="lib-head">
      <p className="eyebrow">Baloncesto 5×5 · FIBA 2026</p>
      <h1>Biblioteca</h1>
      <p>Para jugadores, entrenadores y árbitros</p>
    </div>
    <div className="seg">{Object.entries(sections).map(([id,name])=>
      <button key={id} aria-pressed={tab===id} className={tab===id?'on':''}
        onClick={()=>set({tab:id})}>{name}</button>)}</div>
    {!manual && <Document id={tab}/>}
    {tab==='obr' && <Link className="changes" to={pageLink('cambios',4)}>¿Qué cambió el 1 de octubre de 2026? <b>ES ↗</b></Link>}
    <div className="search">
      <span className="mag" aria-hidden="true"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></svg></span>
      <input type="search" aria-label="Buscar en el índice" value={search} onChange={e=>filter('q',e.target.value)}
        placeholder={manual?'Buscar 2PO, 3PO, IOT…':obri?'Artículo, tema o caso 37-2…':'Pasos, doble drible, 37-2…'}/>
    </div>
    {q==='antideportiva' && !manual && <p className="lib-note">La antigua falta antideportiva se divide ahora en disruptiva y flagrante. Revisa los criterios de los artículos 37 y 38.</p>}
    {manual ? <>
      <p className="lib-note">Manuales y guías de FIBA en inglés. Cada documento conserva su año de edición.</p>
      {manuals.map(id=><Document key={id} id={id}/>)}
      {!manuals.length && <p>Sin resultados. Prueba con «3PO».</p>}
    </> : <>
      {!obri && !q && <div className="chips">{Object.keys(roles).map(name=>
        <button key={name} aria-pressed={role===name} className={'chip'+(role===name?' on':'')} onClick={()=>filter('rol',name)}>{name}</button>)}</div>}
      {page ? <Link className="book" to={pageLink('obri',page)}><b>OBRI {group}-{query[2]}</b> Pág. {page} ↗</Link> :
        <><p className="lib-note">{obri?'Índice OBRI por tema. Los casos completos están en inglés.':role==='Todos'&&!q?'51 artículos y 6 apéndices. Guía en español y texto oficial en inglés.':'Selección de artículos y apéndices · '+entries.length}</p>
        {entries.map(entry=>obri ? <Entry key={'i'+entry} group={entry} r={byId(entry.split('/')[0])} obri/> :
          <Entry key={entry.id} group={groupFor(entry.id)} r={entry}/>)}
        {!entries.length && <p>Sin coincidencias en el índice. Prueba con otro tema o número.</p>}</>}
      {tab==='obr' && !q && <Document id="equipo"/>}
    </>}
    <p className="disclaimer">Guías de estudio de Árbitro Virtual. Consulta siempre el documento original y las bases de tu competición. <a href="https://about.fiba.basketball/en/services/resource-hub/downloads" target="_blank" rel="noreferrer">Fuentes FIBA ↗</a></p>
  </div>
}
