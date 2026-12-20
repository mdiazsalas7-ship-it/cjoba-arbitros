import {Link} from 'react-router-dom'
import ejemplos from '../data/ejemplos.json'
import paginas from '../data/obri.json'
import reglas from '../data/reglas.json'
import {Diagrama} from './Diagramas.jsx'

const casos={
 ...ejemplos,
 '2-1':['¿Toda la cancha debe marcarse con un solo color?','No. Las dos líneas laterales y las dos de fondo comparten un color. Cada par de marcas equivalentes debe coincidir entre mitades. La línea y el círculo centrales pueden diferenciarse.'],
 '2-2':['El perímetro es blanco. Los arcos de triple y los semicírculos de tiro libre son verdes. ¿Es válido?','Sí. Se respeta el mismo color en todo el perímetro y las marcas correspondientes coinciden en ambos extremos.'],
 '2-3':['La línea central es naranja y el círculo es azul. ¿Se acepta?','Sí. Estas dos marcas centrales pueden tener colores distintos entre sí.'],
 '2-4':['¿Pueden convivir cuatro colores en la misma cancha?','Sí. Por ejemplo, límites, saques y bancos en negro, zonas y líneas de tiro libre en rojo, línea central blanca y círculo verde. Las marcas deben distinguirse bien y coincidir por parejas.'],
 '4-1':['¿Qué accesorios deben combinar los compañeros?','Las prendas de compresión, protecciones de cabeza, cintas, muñequeras y vendajes del equipo deben ser de un mismo color liso.'],
 '4-2':['Dos compañeros llevan cintas de cabeza de colores diferentes.','Deben igualar el color antes de jugar.'],
 '4-3':['¿Puede un jugador usar una muñequera roja si un compañero lleva una cinta blanca?','No. Aunque sean accesorios diferentes, se exige un mismo color.'],
 '4-4':['¿Se permite una cinta tipo pañuelo?','No. La forma del accesorio también importa.'],
 '4-5':['¿Y si el pañuelo es del color del equipo?','Tampoco. La cinta no puede tener extremos salientes ni un sistema de cierre alrededor de la cabeza.'],
 '4-6':['El sustituto lleva una camiseta común bajo el uniforme.','Debe quitársela antes de entrar. Solo se admite una prenda de compresión.'],
 '4-7':['¿Hasta dónde pueden llegar las mallas?','Se permiten tanto por encima de la rodilla como hasta los tobillos. Deben respetar el color del equipo.'],
 '4-8':['¿Hasta dónde puede cubrir la camiseta de compresión?','Puede llegar a la base del cuello. Desde los hombros, la manga puede tener cualquier longitud.'],
 '4-9':['¿Deben verse las medias?','No es necesario. El color dominante debe coincidir entre compañeros.'],
 '4-10':['Diez jugadores usan medias blancas y dos, negras.','Los colores dominantes son distintos. El equipo debe corregirlo.'],
 '4-11':['Una tobillera oculta las medias de varios jugadores.','Pueden jugar. La regla no exige que las medias queden a la vista.'],
 '5-1':['¿Cuándo se considera que un jugador recibió asistencia?','Si alguien autorizado del banco entra en cancha para atenderlo, cuenta como asistencia aunque finalmente no llegue a tratarlo.'],
 '5-2':['El jugador se recupera justo cuando entra el médico.','En el caso descrito debe salir sustituido. Sucede lo mismo si entró a atenderlo el entrenador, un compañero del banco u otro integrante autorizado.'],
 '5-3':['El fisioterapeuta entra para ajustar un vendaje.','Se considera asistencia. Corresponde sustituir al jugador.'],
 '5-4':['El médico entra para buscar un lente de contacto.','También cuenta como asistencia y se requiere el cambio.'],
 '5-5':['¿Puede ayudar el banco sin provocar una sustitución?','Sí, si quien ayuda permanece en su zona de banco y permite reanudar el juego sin demora.'],
 '5-6':['Durante los libres, un compañero recibe agua o le ajustan el vendaje desde el banco.','Si nadie entra a la cancha y el juego sigue sin retraso, no se exige cambio. El tirador continúa sus libres.'],
 '5-7':['El tirador cae junto al banco y un suplente lo ayuda a levantarse.','Si está listo de inmediato, en unos quince segundos como máximo, puede ejecutar los tiros libres.'],
 '25-1':['¿Caer al suelo con el balón es una violación?','Se permite caer, deslizarse por inercia o tomar el balón desde el piso. Rodar o intentar levantarse con el balón sujeto sí constituye pasos.'],
 '25-4':['¿Se puede repetir un apoyo después de controlar el balón?','No se puede aterrizar dos veces seguidas en el mismo pie ni repetir dos apoyos simultáneos de ambos pies.'],
 '25-5':['El atacante termina el drible, salta con el izquierdo, cae en el izquierdo y apoya el derecho.','Son pasos. El primer pie volvió al suelo antes de que apoyara el otro.'],
 '37-1':['¿Qué caracteriza a una falta disruptiva?','Se corta ilegalmente el juego sin llegar a la gravedad de una flagrante. Puede ser un contacto innecesario para detener una transición antes del tiro o para parar el reloj al final de un período sin jugar el balón. También se evalúa el contacto lateral o por detrás antes del tiro sobre quien avanza sin rivales por delante, controla el balón, trata de controlarlo o ya tiene un pase en camino. No suma para la descalificación por combinación de faltas.']
}
const indice={}
for(const [grupo,refs] of Object.entries(paginas)){
 for(const [n,p] of Object.entries(refs))(indice[p]??=[]).push(grupo+'-'+n)
}
export function localDisponible(p,ref){
 const lista=indice[p]
 return p===6||!!(lista&&(ref?lista.includes(ref)&&casos[ref]:lista.every(k=>casos[k])))
}
export function Casos({page,referencia}){
 if(page===6)return <><h2>Cómo leer los casos</h2><p>A es el equipo que comienza atacando y B el que defiende. A1 a A5 y B1 a B5 representan jugadores en cancha. Los números del 6 al 12 identifican sustitutos.</p><p>El primer número identifica el artículo y el segundo, la situación. Pulsa la flecha derecha para empezar con el caso 2-1.</p></>
 const lista=indice[page].filter(k=>casos[k])
 const seleccion=referencia?[referencia,...lista.filter(k=>k!==referencia)]:lista
 const id=lista[0].split('-')[0].split('/')[0]
 return <div className="casosES">
 <small>Guía de estudio · Pág. {page}</small>
 <h2>{reglas.find(r=>r.id===id)?.title}</h2>
 {seleccion.map(k=>k==='4-4'?<Diagrama key={k} page={8}/>:<section key={k}><strong>Caso {k}</strong><h3>{casos[k][0]}</h3><p>{casos[k][1]}</p></section>)}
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
