// El motor de traducción usa un trabajador clásico con archivos contiguos.
import { cpSync, copyFileSync, mkdirSync } from 'node:fs'
const root = 'node_modules/@browsermt/bergamot-translator'
const dest = 'public/lector-0.4.9'
mkdirSync(dest,{recursive:true})
copyFileSync(root+'/translator.js',dest+'/translator.js')
cpSync(root+'/worker',dest+'/worker',{recursive:true})

// Los cinco tamaños usan la misma marca vectorial.
import {readFileSync,writeFileSync} from 'node:fs'
import {Resvg} from '@resvg/resvg-js'
const svg=readFileSync('public/silbato.svg','utf8')
for(const size of [64,180,192,512,'mask']){
  const source=size==='mask'?svg.replace('rotate(', 'translate(14 14) scale(.78) rotate('):svg
  const icon=new Resvg(source,{fitTo:{mode:'width',value:size==='mask'?512:size}})
  writeFileSync('public/av26-'+size+'.png',icon.render().asPng())
}
