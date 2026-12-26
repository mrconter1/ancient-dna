import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {DRACOLoader} from 'three/examples/jsm/loaders/DRACOLoader.js';
import wrapper from 'draco-wrapper';
import wasm from 'draco-wasm';
import skeleton from '../assets/mammoth-skeleton.glb';
import molar from '../assets/elephant-molar.glb';
// The decoder is built into the page, so nothing is fetched and the file works offline.
class InlineDraco extends DRACOLoader{_loadLibrary(url){return Promise.resolve(url.endsWith('.wasm')?wasm.slice().buffer:wrapper)}}
export async function loadModels(){
 const d=new InlineDraco();d.setWorkerLimit(2);const l=new GLTFLoader();l.setDRACOLoader(d);
 const get=async b=>{const g=await l.parseAsync(b.slice().buffer,'');let m;g.scene.traverse(o=>{if(o.isMesh)m=o});return m};
 const r=await Promise.all([get(skeleton),get(molar)]);d.dispose();return{skeleton:r[0],molar:r[1]};
}
