// El motor de traducción usa un trabajador clásico con archivos contiguos.
import { cpSync, copyFileSync, mkdirSync } from 'node:fs'
const root = 'node_modules/@browsermt/bergamot-translator'
const dest = 'public/lector-0.4.9'
mkdirSync(dest,{recursive:true})
copyFileSync(root+'/translator.js',dest+'/translator.js')
cpSync(root+'/worker',dest+'/worker',{recursive:true})
