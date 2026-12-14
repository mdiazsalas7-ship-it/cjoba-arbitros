import { Link, useSearchParams } from 'react-router-dom'
import docs from '../data/documentos.json'
import rules from '../data/reglas.json'
import notes from '../data/subarticulos.json'
import cases from '../data/obri.json'
import examples from '../data/ejemplos.json'
import guides from '../data/guias.json'
import { Signals, norm } from './Senales.jsx'
import './biblioteca.css'

const groups = Object.keys(cases)
const changes = {1:5, 2:6, 4:7, 15:8, 24:10, 36:11, 37:13, 38:15, A:17, B:19, D:20, F:23}
const aliases = { 12:'flecha', 15:'continuidad', 17:'reposición', 18:'minuto descuento', 19:'cambio', 24:'doble drible dobles bote', 25:'caminar caminar con balón paso cero pivote', 26:'3 segundos', 27:'5 segundos', 28:'8 segundos', 29:'24 segundos posesión', 30:'campo atrás zona atrás', 31:'tapón ilegal', 33:'cortina bloqueo carga', 37:'antideportiva táctica contraataque', 38:'antideportiva', 39:'expulsión', 42:'bonificación colectiva', B:'planilla', F:'reto del entrenador hcc' }
const roles = { Todos:[], Jugadores:[15,24,25,26,28,29,30,31,33,34,36,37,38,41,44], Entrenadores:[4,5,7,17,18,19,36,41,42,43,45,'B','C','D','F'], Árbitros:[15,33,35,36,37,38,39,40,41,43,45,46,47,48,49,50,51,'A','B','F'] }
const sections={obr:'Reglamento',obri:'Interpretaciones',manuals:'Manuales',senales:'Señales'}
const byId=id=>rules.find(r=>r.id===id)
const groupFor=id=>groups.find(k=>k.split('/').includes(id))
const label=id=>(isNaN(id)?'Apéndice ':'Art. ')+id
const pageLink=(id,p,ref)=>'/leer/'+id+'?p='+p+(ref?'&caso='+encodeURIComponent(ref):'')
const matches=(r,q)=>{
  if(!q)return true
  if(q==='antideportiva')return ['37','38'].includes(r.id)
  if(/^\d+$/.test(q))return r.id===q
  if(/^\d+\./.test(q))return r.id===q.split('.')[0]
  if(/^[a-f]$/.test(q))return r.id===q.toUpperCase()
  return norm([r.title,r.category,r.guide,aliases[r.id],...(notes[r.id]||[]).map(x=>x[1])].join(' ')).includes(q) || norm(label(r.id))===q
}
const modes=['obr','obri','manuals','senales']
const hints=['Pasos, falta técnica, artículo 37…','Tema, artículo o caso 37-2…','Rotación, dos árbitros, rebote…','Gesto, nombre o número…']
const numbers=Object.values(cases).reduce((n,g)=>n+Object.keys(g).length,0)

function Ejemplo({codigo}){
  const [question,answer]=examples[codigo]
  return <aside><small>Guía · Caso {codigo}</small><b>{question}</b><p>{answer}</p></aside>
}

function Entry({r,group,obri}){
  const refs=group?Object.entries(cases[group]).sort((a,b)=>a[1]-b[1]||a[0].localeCompare(b[0],'es',{numeric:true})):[]
  const ids=obri?group.split('/'):[r.id]
  const title=ids.map(id=>byId(id).title).join(' y ')
  return <details className="entry">
    <summary>
      <span className="idx">{obri?group:r.id}</span>
      <span className="body"><b>{title}</b><small>{obri?refs.length+' referencias':r.category}{changes[r.id]&&!obri&&<em> · Cambio 2026</em>}</small></span>
    </summary>
    <div className="info">
      {ids.map(id=><p key={id}>{byId(id).guide}</p>)}
      {!obri&&notes[r.id]?.map(([num,text])=><p key={num} className="point"><strong>{num} </strong>{text}</p>)}
      {obri&&refs.map(([key])=>group+'-'+key).filter(id=>examples[id]).map(code=><Ejemplo key={code} codigo={code}/>)}
      <div className="actions">
        {obri&&<Link to={pageLink('obri',refs[0][1])}>Leer interpretaciones</Link>}
        {ids.map(id=><Link key={id} to={id==='A'?'/estudios?tab=senales':pageLink('obr',byId(id).page)}>{id==='A'?'Ver ilustraciones':label(id)+' · Leer más'}</Link>)}
        {changes[r.id]&&<Link to={pageLink('cambios',changes[r.id])}>Cambio oficial</Link>}
        {r.id==='3'&&<Link to={pageLink('equipo',6)}>Equipamiento</Link>}
      </div>
      {group&&<><h3>Interpretaciones · {group}</h3><div className="actions refs">
        {refs.map(([key,page])=><Link key={key} to={pageLink('obri',page,group+'-'+key)}>{group}-{key}</Link>)}
      </div></>}
    </div>
  </details>
}

function Manuales({q}){
  const keys=Object.keys(guides).filter(k=>norm([docs[k].title,docs[k].version,k,guides[k].intro,...guides[k].temas.map(t=>t[1])].join(' ')).includes(q))
  return <>
    {keys.map(k=><details key={k} className="entry">
      <summary><span className="idx">{({feb:'2',iot:'1','2po':'2','3po':'3',avanzado:'3',nacional:'3',cuarto:'4',glosario:'A–Z'})[k]}</span>
        <span className="body"><b>{docs[k].title}</b><small>{docs[k].version} · {k==='feb'?'PDF en español':'Guía y lectura traducida'}</small></span>
      </summary>
      <div className="info"><p>{guides[k].intro}</p>
        <div className="actions">
          <Link to={pageLink(k,k==='feb'?1:guides[k].temas[0][0])}>{k==='feb'?'Abrir manual':'Leer en español'}</Link>
          {guides[k].temas.map(([p,name])=><Link key={name} to={pageLink(k,p)}>{name} · {p}</Link>)}
        </div>
      </div>
    </details>)}
    {!keys.length&&<p>No encontramos ese tema en los manuales.</p>}
  </>
}

export default function Estudios(){
  const [params,set]=useSearchParams()
  const tab=modes.includes(params.get('tab'))?params.get('tab'):'obr'
  const search=params.get('q')||''
  const role=Object.hasOwn(roles,params.get('rol'))?params.get('rol'):'Todos'
  const filter=(key,value)=>{
    const next=new URLSearchParams(params)
    if(value)next.set(key,value)
    else next.delete(key)
    set(next,{replace:true})
  }
  const q=norm(search).replace(/^(obri|articulo|art\.|caso)\s*/,'').replace(/\s*[-–]\s*/g,'-')
  const obri=tab==='obri'
  const query=q.match(/^([\d/]+|b|f)-([\d.]+)$/i)
  const code=query?.[1].toUpperCase()
  const group=query&&(groups.includes(code)?code:groupFor(code))
  const ref=group&&group+'-'+query[2]
  const page=group&&cases[group][query[2]]
  const entries=obri?groups.filter(k=>k.split('/').some(i=>matches(byId(i),q))||k===q)
    :rules.filter(r=>q?matches(r,q):role==='Todos'||roles[role].includes(Number(r.id)||r.id))
  const changeTab=id=>{set({tab:id});window.scrollTo(0,0)}
  return <div className="wrap library">
    <div className="lib-head">
      <h1>Biblioteca de baloncesto</h1>
      <p>Reglas FIBA para jugadores, entrenadores y árbitros</p>
    </div>
    <nav className="seg" aria-label="Secciones">{Object.entries(sections).map(([id,name])=>
      <button key={id} aria-pressed={tab===id} onClick={()=>changeTab(id)}>{name}</button>)}</nav>
    <div className="search">
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></svg>
      <input type="search" aria-label="Buscar en el índice" value={search} onChange={e=>filter('q',e.target.value)} placeholder={hints[modes.indexOf(tab)]}/>
    </div>
    {tab==='senales'?<Signals query={q}/>:tab==='manuals'?<Manuales q={q}/>:<>
      {!obri&&!q&&<>
        <div className="chips">{Object.keys(roles).map(name=><button key={name} aria-pressed={role===name} onClick={()=>filter('rol',name)}>{name}</button>)}</div>
        <Link className="notice" to="/leer/cambios?p=4">Cambios FIBA 2026<span>PDF en español ↗</span></Link>
      </>}
      {q==='antideportiva'&&<p className="note">La antigua antideportiva se divide en disruptiva y flagrante. Compara los artículos 37 y 38.</p>}
      {page?<>{examples[ref]&&<Ejemplo codigo={ref}/>}<Link className="notice" to={pageLink('obri',page,ref)}>Caso {ref}<span>Leer página {page} ›</span></Link></>:<>
        <p className="note">{q||role!=='Todos'?entries.length+' resultados':obri?numbers+' referencias · Selecciona el tema para ver los casos':'51 artículos y 6 apéndices · Guías en español'}</p>
        {entries.map(entry=>obri?<Entry key={'i'+entry} group={entry} r={byId(entry.split('/')[0])} obri/>:<Entry key={entry.id} group={groupFor(entry.id)} r={entry}/>)}
        {!entries.length&&<p>Sin coincidencias. Prueba con otro tema o número.</p>}
      </>}
      {!q&&<div className="actions"><Link to={pageLink(tab,obri?6:5)}>Leer {obri?'interpretaciones':'reglamento'} por página</Link>
        {!obri&&<Link to={pageLink('equipo',6)}>Equipamiento</Link>}
      </div>}
    </>}
    {tab!=='senales'&&<footer className="foot">Las guías de estudio son propias. La lectura ampliada de textos de FIBA usa traducción automática en tu dispositivo y puede contener errores. La primera vez descarga unos 26 MB adicionales. Los documentos marcados como PDF en español se muestran directamente.</footer>}
  </div>
}
