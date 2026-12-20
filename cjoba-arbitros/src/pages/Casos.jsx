import obri from '../data/obri-es.json'
import {Link} from 'react-router-dom'
import paginas from '../data/obri.json'
import reglas from '../data/reglas.json'
import {Diagrama,figuras} from './Diagramas.jsx'

const indice={}
for(const [grupo,refs] of Object.entries(paginas)){
 for(const [n,p] of Object.entries(refs))(indice[p]??=[]).push(grupo+'-'+n)
}
for(const lista of Object.values(indice)){
 lista.sort((a,b)=>a.localeCompare(b,'es',{numeric:true}))
}

function CasoTraducido({codigo,page}){
 const [tipo,...texto]=obri[codigo]
 if(tipo==='Sección')return <section data-caso={codigo}><strong>Sección {codigo}</strong><p>{texto[0]}</p></section>
 if(tipo==='Resumen conjunto')return <section data-caso={codigo}>
   <strong>Resumen conjunto · {texto[0]}</strong>
   <p>{texto[1]}</p>
   <small>Este resumen abarca el grupo completo. No incluye la resolución individual de cada jugada.</small>
 </section>
 const corte=texto.findIndex(s=>s.startsWith('Interpretación:'))
 const figura=figuras[page]?.[0]===codigo
 return <section data-caso={codigo}>
   <strong>Caso {codigo} · {tipo}</strong>
   {texto.map((s,i)=><p key={i} className={i===corte?'respuesta':''}>
     {i===corte&&<b>Interpretación</b>}{s.replace(/^Interpretación:\s*/,'')}
   </p>)}
   {figura&&<Diagrama page={page}/>}
 </section>
}

export function Casos({page,referencia}){
 if(page===6)return <><h2>Cómo leer los casos</h2><p>A es el equipo que comienza atacando y B el que defiende. A1 a A5 y B1 a B5 representan jugadores en cancha. Los números del 6 al 12 identifican sustitutos.</p><p>El primer número identifica el artículo y el segundo, la situación. Pulsa la flecha derecha para empezar con el caso 2-1.</p></>
 if(!indice[page])return <div className="casosES">
   <h2>{page===161?'Fin de las interpretaciones':'Interpretaciones OBRI 2026'}</h2>
   <p>Versión de estudio en español. Los casos se organizan por la página donde comienzan en el documento original.</p>
   <Link className="notice" to="/estudios?tab=obri">Consultar el índice ›</Link>
   <Link className="notice" to="/leer/obri?p=7">Leer desde el caso 2-1 ›</Link>
 </div>
   const lista=indice[page]
   const orden=lista.includes(referencia)?[referencia,...lista.filter(k=>k!==referencia)]:lista
   const vistos=new Set()
   const seleccion=orden.filter(k=>{
     const [tipo,rango]=obri[k]
     if(tipo!=='Resumen conjunto')return true
     if(vistos.has(rango))return false
     vistos.add(rango)
     return true
   })
   const ids=lista[0].split('-')[0].split('/')
   return <div className="casosES originales">
     <small>OBRI 2026 · Estudio en español · No oficial · Pág. {page}</small>
     <h2>{ids.map(id=>reglas.find(r=>r.id===id).title).join(' y ')}</h2>
      {ids[0]==='F'&&<p>El apéndice F incluye versiones abreviadas de los ejemplos y resúmenes de casos agrupados.</p>}
     {seleccion.map(k=><CasoTraducido key={k} codigo={k} page={page}/>)}
     {ids.map(id=><Link key={id} className="notice" to={'/articulo/'+id}>Consultar {isNaN(id)?'el apéndice':'el artículo'} {id} ›</Link>)}
     <p className="foot">Traducción no oficial. La numeración de páginas corresponde a la edición de FIBA.</p>
   </div>
 }
