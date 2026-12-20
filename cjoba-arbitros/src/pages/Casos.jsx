import obri from '../data/obri-es.json'
import {Link} from 'react-router-dom'
import ejemplos from '../data/ejemplos.json'
import paginas from '../data/obri.json'
import reglas from '../data/reglas.json'
import {Diagrama} from './Diagramas.jsx'

const casos={
 ...ejemplos,
 '25-1':['¿Caer al suelo con el balón es una violación?','Se permite caer, deslizarse por inercia o tomar el balón desde el piso. Rodar o intentar levantarse con el balón sujeto sí constituye pasos.'],
 '25-4':['¿Se puede repetir un apoyo después de controlar el balón?','No se puede aterrizar dos veces seguidas en el mismo pie ni repetir dos apoyos simultáneos de ambos pies.'],
 '25-5':['El atacante termina el drible, salta con el izquierdo, cae en el izquierdo y apoya el derecho.','Son pasos. El primer pie volvió al suelo antes de que apoyara el otro.'],
 '37-1':['¿Qué caracteriza a una falta disruptiva?','Se corta ilegalmente el juego sin llegar a la gravedad de una flagrante. Puede ser un contacto innecesario para detener una transición antes del tiro o para parar el reloj al final de un período sin jugar el balón. También se evalúa el contacto lateral o por detrás antes del tiro sobre quien avanza sin rivales por delante, controla el balón, trata de controlarlo o ya tiene un pase en camino. No suma para la descalificación por combinación de faltas.']
}
const indice={}
for(const [grupo,refs] of Object.entries(paginas)){
 for(const [n,p] of Object.entries(refs))(indice[p]??=[]).push(grupo+'-'+n)
}
export function paginaEnEspanol(page){
 return !!indice[page]?.every(k=>obri[k])
}

function CasoTraducido({codigo,page}){
 const [tipo,...texto]=obri[codigo]
 const corte=texto.findIndex(s=>s.startsWith('Interpretación:'))
 const figura=codigo==='4-4'||codigo==='16-14'
 return <section data-caso={codigo}>
   <strong>Caso {codigo} · {tipo}</strong>
   {texto.map((s,i)=><p key={i} className={i===corte?'respuesta':''}>
     {i===corte&&<b>Interpretación</b>}{s.replace(/^Interpretación:\s*/,'')}
   </p>)}
   {figura&&<Diagrama page={page}/>}
 </section>
}

export function localDisponible(p,ref){
 const lista=indice[p]
 return paginaEnEspanol(p)||p===6||!!(lista&&(ref?lista.includes(ref)&&casos[ref]:lista.every(k=>casos[k])))
}
export function Casos({page,referencia}){
 if(page===6)return <><h2>Cómo leer los casos</h2><p>A es el equipo que comienza atacando y B el que defiende. A1 a A5 y B1 a B5 representan jugadores en cancha. Los números del 6 al 12 identifican sustitutos.</p><p>El primer número identifica el artículo y el segundo, la situación. Pulsa la flecha derecha para empezar con el caso 2-1.</p></>
 if(paginaEnEspanol(page)){
   const lista=indice[page]
   const seleccion=lista.includes(referencia)?[referencia,...lista.filter(k=>k!==referencia)]:lista
   const ids=lista[0].split('-')[0].split('/')
   return <div className="casosES originales">
     <small>OBRI 2026 · Versión de estudio en español · Pág. {page}</small>
     <h2>{ids.map(id=>reglas.find(r=>r.id===id).title).join(' y ')}</h2>
     {seleccion.map(k=><CasoTraducido key={k} codigo={k} page={page}/>)}
     {ids.map(id=><Link key={id} className="notice" to={'/articulo/'+id}>Consultar el artículo {id} ›</Link>)}
     <p className="foot">Traducción no oficial. La numeración de páginas corresponde a la edición de FIBA.</p>
   </div>
 }
 const lista=indice[page].filter(k=>casos[k])
 const seleccion=referencia?[referencia,...lista.filter(k=>k!==referencia)]:lista
 const id=lista[0].split('-')[0].split('/')[0]
 return <div className="casosES">
 <small>Guía de estudio · Pág. {page}</small>
 <h2>{reglas.find(r=>r.id===id)?.title}</h2>
 {seleccion.map(k=><section key={k}><strong>Caso {k}</strong><h3>{casos[k][0]}</h3><p>{casos[k][1]}</p></section>)}
 <Link className="notice" to={'/articulo/'+id}>Consultar el artículo {id} ›</Link>
 </div>
}
export function Apoyo({page}){
 const anterior=Object.keys(indice).reverse().find(p=>Number(p)<=page)
 const grupo=indice[anterior]?.[0].split('-')[0]
 return grupo?.split('/').map(id=>{
  const r=reglas.find(r=>r.id===id)
  return r&&<aside key={id}><b>Guía relacionada · {r.title}</b><p>{r.guide}</p><Link to={'/articulo/'+id}>Leer el artículo {id} ›</Link></aside>
 })
}
