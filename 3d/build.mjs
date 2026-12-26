// Bundles everything (code, models, decoder) into one HTML file that works offline.
import {build} from 'esbuild';import fs from 'node:fs';import path from 'node:path';
const entry=process.argv[2]||'src/main.js',out=process.argv[3]||'../mammoth-dna-3d.html';
const draco=path.resolve('node_modules/three/examples/jsm/libs/draco/gltf');
const r=await build({entryPoints:[entry],bundle:true,minify:true,format:'iife',write:false,charset:'utf8',legalComments:'none',target:'es2022',loader:{'.glb':'binary','.wasm':'binary','.txt':'text'},
 plugins:[{name:'draco',setup(b){b.onResolve({filter:/^draco-/},a=>({path:a.path,namespace:'draco'}));b.onLoad({filter:/.*/,namespace:'draco'},a=>a.path=='draco-wasm'?{contents:fs.readFileSync(draco+'/draco_decoder.wasm'),loader:'binary'}:{contents:fs.readFileSync(draco+'/draco_wasm_wrapper.js','utf8'),loader:'text'})}}]});
const js=r.outputFiles[0].text.replace(/<\/script/gi,'<\\/script').replace(/<!--/g,'<\\!--');
const html=fs.readFileSync(process.argv[4]||'src/page.html','utf8').replace('/*CODE*/',()=>js);
fs.writeFileSync(out,html);console.log(out,(html.length/1e6).toFixed(2)+' MB');
