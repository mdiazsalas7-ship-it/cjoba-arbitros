import {Link} from 'react-router-dom'
export const figuras={
  8:['4-4','Cintas en la cabeza','Una cinta tipo pañuelo con nudo o extremos sueltos no está permitida, incluso si tiene el mismo color que las demás prendas del equipo.'],
  33:['16-14','Cuándo detener el reloj','El balón debe entrar desde arriba y quedarse dentro o pasar completamente por la red. Se para el reloj si la defensa pidió tiempo muerto antes de la canasta o si quedan dos minutos o menos del último cuarto o de una prórroga.'],
  77:['31-19','Balón en contacto con el aro','Si el tiro todavía puede entrar y el balón toca el aro, ningún jugador puede tocar el aro, la red o el tablero. Hacerlo constituye interferencia.'],
  78:['31-24','Balón dentro de la canasta','Hay interferencia si el defensor toca el balón cuando una parte de este ya está dentro de la canasta y por debajo del nivel del aro.'],
  80:['33-3','Semicírculo de no carga','La línea cuenta como parte del semicírculo. Basta con que el defensor tenga un pie en contacto con el área o su línea. Considera también si el atacante penetra por encima de la línea y tira o pasa en el aire. No se aplica al rebote ni permite usar ilegalmente brazos, piernas o cuerpo.'],
  128:['B-1','Pelea y zona de banco','Compara salir del banco sin ayudar a restablecer el orden con intervenir en la pelea. Los tiros indicados van seguidos de posesión.'],
  129:['B-2','Técnicas del entrenador','Tras la descalificación de un acompañante por abandonar el banco, comprueba qué técnicas posteriores se cargan al entrenador. Cada nueva técnica de estos ejemplos conlleva un tiro libre.'],
  130:['B-3','Entrenador que también juega','Las faltas como jugador y como entrenador se anotan por separado. Distingue quedar excluido como jugador de ser descalificado del partido.']
}
const peleas=[
 ['Entrenador','D₂ F F','D₂ F F',2],
 ['Primer ayudante','B₂ / D F F','B₂ / D₂ F F',4],
 ['Entrenador y ayudante','D₂ F F / D F F','D₂ F F / D₂ F F',4],
 ['Suplente','B₂ / D F F','B₂ / D₂ F F',4],
 ['Dos suplentes y un excluido','B₂ / D · D · DF','B₂ / D₂ · D₂ · D₂F',8],
 ['Un acompañante','B₂ BD','B₂ BD₂',4],
 ['Dos acompañantes','B₂ BD BD','B₂ BD₂ BD₂',6]
]
const secuencias={
 129:[['B₂ BD C₁','Continúa'],['B₂ BD B₁','Continúa'],['B₂ BD C₁ C₁','Descalificado'],['B₂ BD B₁ B₁','Descalificado']],
 130:[['P T₁ P₂','B₁','Continúa'],['P P₂ FL₂','B₁ B₁','Descalificado'],['P T₁ P₂','C₁','Descalificado'],['P P₂ P₁ P₂','B₁','Excluido como jugador']]
}
function Acta({p}){
 const cols=p===128?['Persona','Sale','Participa']:p===129?['Entrenador','Resultado']:['Jugador','Entrenador','Resultado']
 const rows=p===128?peleas.map(([nombre,a,b,n])=>[nombre,a+' · 2 TL',b+' · '+n+' TL']):secuencias[p]
 return <><table><thead><tr>{cols.map(c=><th key={c}>{c}</th>)}</tr></thead><tbody>{rows.map((row,i)=><tr key={i}>{row.map((x,j)=><td key={j}>{x}</td>)}</tr>)}</tbody></table>
 <small>{p===128?'TL = tiros libres. La barra separa registros de distintas personas. Se muestran las anotaciones de la incidencia.':'B = técnica del banco · C = técnica personal del entrenador · BD = descalificación de un acompañante.'}</small></>
}
function Canasta({p}){
 const x=p===78?190:167,y=p===33?148:p===77?49:61
 return <svg viewBox="0 0 320 182">
  <path d="M75 18V88H92L107 72H120" fill="none" stroke="#16273c" strokeWidth="8"/>
  <path d="M118 72L133 124H201L216 72Z" fill="#dae4ef" stroke="#667f99" strokeWidth="2"/>
  {[0,1,2,3].map(n=><path key={n} d={`M${118+n*24} 72l29 52M${216-n*24} 72l-29 52`} stroke="#667f99" strokeWidth="1.4"/>)}
  <g transform={`translate(${x} ${y}) rotate(-28)`} stroke="#5e290b" strokeWidth="2" fill="none">
    <circle r="22" fill="#ff8035"/><path d="M-22 0H22M0 -22V22M-15 -16Q3 0 -15 16M15 -16Q-3 0 15 16"/>
  </g>
  <path d="M99 72H219" stroke="#c74b14" strokeWidth="4" strokeLinecap="round"/>
  <path d={p===33?'M201 124H293':'M220 72H293'} stroke="#455e75" strokeDasharray="4 3"/>
  <text x="255" y={p===33?115:64}>{p===33?'Salida':'Aro'}</text>
 </svg>
}
function Grafico({p}){
 if(p>=128)return <Acta p={p}/>
 if(p===8)return <svg viewBox="0 0 320 132">{[0,1,2].map(i=><g transform={`translate(${56+i*104} 48)`} key={i}>
  <ellipse rx="37" ry="16" fill="#8294ae" stroke="#18283e" strokeWidth="4"/>
  <path d="M-39 -2Q0 15 39 -2V14Q0 33 -39 14Z" fill="#18283e"/>
  <g transform={`translate(${[0,29,-27][i]} ${i?14:20})`} fill="#18283e"><path d="M0 0L-14 31 -4 38 2 9 9 35 20 29Z"/><circle r="7"/></g>
  <path d="M-7 56l14 14m0-14l-14 14" stroke="#d74029" strokeWidth="4" strokeLinecap="round"/>
 </g>)}</svg>
 if(p===80)return <svg viewBox="0 0 320 230">{[[53,61,78,45],[24,51,5,57],[112,58,132,56],[34,18,54,10]].map(([a,b,c,d],i)=><g key={i} transform={`translate(${10+155*(i%2)} ${3+111*Math.floor(i/2)})`}>
  <path d="M24 79V66a46 46 0 0 1 92 0V79" stroke="#15293e" strokeWidth="3" fill="#c5dfe4"/>
  <path d="M46 79H94" stroke="#15293e" strokeWidth="5"/>
  {[[a,b],[c,d]].map(([x,y])=><rect key={x} x={x-4} y={y-8} width="8" height="16" rx="4" fill="#b54013" transform={`rotate(-20 ${x} ${y})`}/>)}
  <text x="70" y="101">{i===3?'Fuera':'Dentro'}</text></g>)}</svg>
 return <Canasta p={p}/>
}
export function Diagrama({page}){
 const [ref,title,desc]=figuras[page]
 return <figure className="esquema"><small>Caso {ref} · pág. {page}</small><h2>{title}</h2>
 <div className="grafico" role={page<128?'img':undefined} aria-label={title}><Grafico p={+page}/></div>
 <figcaption>{desc}</figcaption></figure>
}
export function Galeria(){
 return <details className="entry galeria"><summary><span className="idx">8</span><span className="body"><b>Casos ilustrados</b><small>Diagramas y ejemplos de actas</small></span></summary><div className="info">
 {Object.entries(figuras).map(([p,[id,title]])=><Link key={p} to={'/leer/obri?p='+p+'&galeria=1&caso='+id}>{id} · {title} ›</Link>)}</div></details>
}
