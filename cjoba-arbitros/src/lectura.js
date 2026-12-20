import rules from './data/reglas.json'
// El motor funciona en el dispositivo. Solo se descargan el motor, los datos de idioma y el PDF.
let motor
function cargarMotor() {
  if (!motor) {
    const ruta = new URL('/lector-0.4.9/translator.js',window.location.origin).href
    motor = import(/* @vite-ignore */ ruta).then(({BatchTranslator,TranslatorBacking})=>{
      class Respaldo extends TranslatorBacking {
        async fetch(url,checksum,options){
          try {return await super.fetch(url,checksum,options)}
          catch(error){
            const registro=await (await fetch('/idioma.json')).json()
            const parte=Object.keys(registro.enes).find(k=>registro.enes[k].name===url)
            if(!parte||options?.signal?.aborted)throw error
            return super.fetch('/fuentes/idioma/'+parte,checksum,options)
          }
        }
      }
      const opciones={registryUrl:'/idioma.json',workers:1,downloadTimeout:45000,cacheSize:512}
      return new BatchTranslator(opciones,new Respaldo(opciones))
    })
  }
  return motor
}

export function parrafos(items) {
  let y, fin, linea=''
  const lineas=[]
  for (const item of items) {
    if (!item.str?.trim()) continue
    const [x0,y0]=item.transform.slice(4)
    if (linea && (Math.abs(y0-y)>3 || x0<fin-20)) {
      lineas.push(linea.trim())
      linea=''
    }
    if (linea && x0>fin+1) linea+=' '
    linea+=item.str
    y=y0
    fin=x0+item.width
  }
  if(linea) lineas.push(linea.trim())
  const grupos=[]
  for(let line of lineas) {
    line=line.replace(/\s+/g,' ').replace(/\.{4,}/g,' · ')
    if(!line || /^(Page \d+ of |OFFICIAL BASKETBALL RULES|July 2026|August 2026|FIBA REFEREES MANUAL|P\s*\/\s*\d+$)/i.test(line)) continue
    const prev=grupos.at(-1)
    const inicio=/^(?:[•●▪–]|\([a-z]\)|[\dBF/]+-[\d.]+\s|\d+(?:\.\d+)+\s|(?:Art(?:icle)?|Appendix|Diagram|Rule|Chapter)\s|(?:Statement|Examples?|Interpretations?):)/i.test(line)
    if(!prev || inicio || /^(?:Article|Appendix|Rule)\s/i.test(prev) || prev.length>540 || /[.!?:]$/.test(prev) || prev===prev.toUpperCase() || /^\d+$/.test(line)) grupos.push(line)
    else grupos[grupos.length-1] += (prev.endsWith('-')?'':' ')+line
  }
  return grupos
}

const vocabulario = [
  [/mesa del goleador/gi,'mesa de anotadores'],
  [/se adjudica (\d+) tiros libres/gi,'recibe $1 tiros libres'],
  [/\b(?:descanso rápido|rotura rápida|pausa rápida|fast break)\b/gi,'contraataque'],
  [/\b(?:descansos rápidos|roturas rápidas|pausas rápidas|fast breaks)\b/gi,'contraataques'],
  [/\b([AB]\d{1,2})(?:[’']?s)\b/g,'$1'],
  [/\bequipo ([AB])(?:ás|[’']s)\b/g,'equipo $1'],
  [/\bel acto de tiro\b/gi,'la acción de tiro'],
  [/\bla camisa ([AB]\d{1,2})\b/g,'la camiseta de $1'],
  [/\b([AB]\d{1,2}) se le imputará una falta/g,'A $1 se le sancionará con una falta'],
  [/\bfaltas? disruptoras?\b/gi, s=>s.includes('s ')?'faltas disruptivas':'falta disruptiva'],
  [/\b(?:lead|plomo|LunTO)\b/gi,'árbitro de cabeza'],
  [/\bel lidere\b/gi,'el árbitro de cabeza'],
  [/\btrail\b/gi,'árbitro de cola'],[/\b(?:centre|center)\b/gi,'centro'],
  [/\brectangle\b/gi,'rectángulo'],[/\bidenticiar\b/gi,'identificar'],
  [/\bROTACION\b/g,'ROTACIÓN'],
  [/\b(?:Penalty|Penalti)\b/gi,'Sanción'],
  [/\bbanquete del equipo\b/gi,'banco del equipo'],
  [/\btiro de reloj\b/gi,'reloj de lanzamiento'],
  [/\bel partido será retomó el equipo\b/gi,'el partido lo reanudará el equipo'],
  [/\b(?:Sucisión perturbadora|falta perturbadora|falta perturbativa)\b/gi,'falta disruptiva'],
  [/\breloj de (?:tiro|disparo|disparos)\b/gi,'reloj de lanzamiento'],
  [/\blanzamiento de (?:entrada|banda)\b/gi,'saque'],
  [/\b(?:tiro|lanzamiento) de campo\b/gi,'tiro de campo'],
  [/\bcorte trasera\b/gi,'pista trasera'],[/\bcorte delantera\b/gi,'pista delantera'],
  [/\btiempo de espera\b/gi,'tiempo muerto'],[/\btiempo extra\b/gi,'prórroga'],
  [/\btrimestre\b/gi,'cuarto'],[/\bdisparar\b/gi,'lanzar a canasta'],
  [/\bdisparo\b/gi,'lanzamiento'],[/\bdisparos\b/gi,'lanzamientos'],
  [/\bthrow-in\b/gi,'saque']
]
const labels={statement:'Criterio',example:'Ejemplo',examples:'Ejemplos',interpretation:'Interpretación',interpretations:'Interpretaciones'}
async function convertir(engine, linea) {
  const titulo=linea.match(/^(?:Article|Appendix)\s+(\d+(?:\/\d+)?|[A-F])\b/i)
  if(titulo && linea.length<150 && !linea.includes(' · ')){
    const id=titulo[1].toUpperCase()
    const nombres=id.split('/').map(n=>rules.find(r=>r.id===n)?.title)
    if(nombres.every(Boolean))return (/^\d/.test(id)?'Artículo ':'Apéndice ')+id+' · '+nombres.join(' y ')
  }
  const regla=linea.match(/^RULE (ONE|TWO|THREE|FOUR|FIVE|SIX|SEVEN|EIGHT)\b/i)
  if(regla && !linea.includes(' · ')){
    const i='ONE TWO THREE FOUR FIVE SIX SEVEN EIGHT'.split(' ').indexOf(regla[1].toUpperCase())
    return 'Regla '+(i+1)+' · '+rules.find(r=>r.id===String([1,2,4,8,22,32,41,46][i])).category
  }
  const partes=linea.match(/^((?:[0-9BF/]+-[\d.]+|\d+(?:\.\d+)+|\([a-z]\)|[•●▪])\s+)?(?:(Statement|Examples?|Interpretations?):\s*)?(.*)$/i)
  const [,num='',tipo='',texto]=partes
  const prefijo=num+(tipo?labels[tipo.toLowerCase()]+' · ':'')
  if(!/[a-z]{2}/i.test(texto)) return prefijo+texto
  const {target}=await engine.translate({from:'en',to:'es',text:texto})
  const result=vocabulario.reduce((s,[regex,valor])=>s.replace(regex,valor),target.text.trim()).replace(/\bel acto de lanzar a canasta\b/gi,'la acción de tiro')
  if(!result || /\b(?:the|with|which|shall|referees|players|throwing|basketball|officiating|fouls|player|team|example|rules|shot|clock|court)\b/i.test(result) || (result.toLowerCase()===texto.toLowerCase() && /\b(the|and|for|ball|player|foul|referee|basketball|official|shooting|game|interpretation|court|score|shot|equipment|rules|clock|team|throw|manual|timer|example|officiating)\b/i.test(texto))) {
    return prefijo+'[Fragmento sin traducción disponible]'
  }
  return prefijo+result
}

export async function traducir(page,activo) {
  const lines=parrafos((await page.getTextContent()).items)
  if(!lines.length) return []
  const engine=await cargarMotor()
  const salida=[]
  for(let i=0;i<lines.length;i+=6) {
    if(!activo()) return []
    salida.push(...await Promise.all(lines.slice(i,i+6).map(l=>convertir(engine,l))))
  }
  return salida
}
