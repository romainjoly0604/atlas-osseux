import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const stage=document.getElementById('stage');
const status=document.getElementById('modelStatus');
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(36,1,.1,30);
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.15;
stage.insertBefore(renderer.domElement,stage.querySelector('.stage-label'));

const controls=new OrbitControls(camera,renderer.domElement);
controls.enableDamping=true;
controls.dampingFactor=.065;
controls.minDistance=1.25;
controls.maxDistance=8;
scene.add(new THREE.HemisphereLight(0xf1eee6,0x514638,2.1));
const key=new THREE.DirectionalLight(0xffedcf,3.0);key.position.set(3,5,4);scene.add(key);
const fill=new THREE.DirectionalLight(0xc6dce8,1.35);fill.position.set(-4,1,-4);scene.add(fill);
const rim=new THREE.PointLight(0xd2b98e,12,8);rim.position.set(0,1,-2);scene.add(rim);

const boneMaterial=new THREE.MeshStandardMaterial({color:0xf0e7d4,roughness:.82,metalness:0});
const vertexMaterial=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.84,metalness:0});
const selectedMat=new THREE.MeshStandardMaterial({color:0x79c6d2,emissive:0x17434b,roughness:.5});
const modelWrapper=new THREE.Group();scene.add(modelWrapper);
const pickables=[];
let selected=null,currentRegion='all',searchTerm='',modelReady=false;
let modelBounds=new THREE.Box3();

const translations=[
  [/\bLeft\b/gi,'gauche'],[/\bRight\b/gi,'droite'],
  [/\bDistal\b/gi,'distale'],[/\bProximal\b/gi,'proximale'],
  [/\bphalanx\b/gi,'phalange'],[/\bphalanges\b/gi,'phalanges'],
  [/\bbig toe\b/gi,'gros orteil'],[/\blittle toe\b/gi,'petit orteil'],
  [/\bthumb\b/gi,'pouce'],[/\bfinger\b/gi,'doigt'],[/\btoe\b/gi,'orteil'],
  [/\bvertebra\b/gi,'vertèbre'],[/\bcervical\b/gi,'cervicale'],
  [/\bthoracic\b/gi,'thoracique'],[/\blumbar\b/gi,'lombaire'],
  [/\brib\b/gi,'côte'],[/\bsternum\b/gi,'sternum'],
  [/\bclavicle\b/gi,'clavicule'],[/\bscapula\b/gi,'scapula'],
  [/\bhumerus\b/gi,'humérus'],[/\bfemur\b/gi,'fémur'],
  [/\bpatella\b/gi,'rotule'],[/\btibia\b/gi,'tibia'],[/\bfibula\b/gi,'fibula'],
  [/\bradius\b/gi,'radius'],[/\bulna\b/gi,'ulna'],
  [/\bmetacarpal\b/gi,'métacarpien'],[/\bmetatarsal\b/gi,'métatarsien'],
  [/\bcarpal\b/gi,'carpien'],[/\btarsal\b/gi,'tarsien'],
  [/\bcalcaneus\b/gi,'calcanéum'],[/\btalus\b/gi,'talus'],
  [/\bnavicular\b/gi,'naviculaire'],[/\bcuboid\b/gi,'cuboïde'],
  [/\bilium\b/gi,'ilium'],[/\bischium\b/gi,'ischion'],[/\bpubis\b/gi,'pubis'],
  [/\bmandible\b/gi,'mandibule'],[/\bmaxilla\b/gi,'maxillaire'],
  [/\bfrontal bone\b/gi,'os frontal'],[/\bparietal\b/gi,'pariétal'],
  [/\btemporal\b/gi,'temporal'],[/\boccipital\b/gi,'occipital'],
  [/\bsphenoid\b/gi,'sphénoïde'],[/\bethmoid\b/gi,'ethmoïde'],
  [/\bzygomatic\b/gi,'zygomatique'],[/\bnasal bone\b/gi,'os nasal'],
  [/\bhyoid\b/gi,'hyoïde'],[/\bsacrum\b/gi,'sacrum'],[/\bcoccyx\b/gi,'coccyx'],
  [/\bbody of\b/gi,'corps du'],[/\bof\b/gi,'de']
];
function frenchName(name){let out=name;for(const [pattern,replacement] of translations)out=out.replace(pattern,replacement);return out;}
function regionFor(name){
 const n=name.toLowerCase();
 if(/vertebra|atlas|axis|sacrum|coccyx|intervertebral/.test(n))return 'spine';
 if(/rib|sternum|costal/.test(n))return 'thorax';
 if(/clavicle|scapula|humerus|radius|ulna|carpal|metacarp|phalanx.*finger|finger/.test(n))return 'arm';
 if(/femur|patella|tibia|fibula|tarsal|metatars|calcaneus|talus|toe|phalanx.*toe/.test(n))return 'leg';
 if(/ilium|ischium|pubis|coxal|acetabulum/.test(n))return 'pelvis';
 if(/skull|frontal|parietal|temporal|occipital|sphenoid|ethmoid|mandible|maxilla|nasal|zygomatic|lacrimal|palatine|vomer|concha|hyoid|malleus|incus|stapes/.test(n))return 'head';
 return 'all';
}
function recordFor(mesh){
 const meta=mesh.userData||{};
 const original=meta.name||mesh.name||'Os sans nom';
 const tissue=meta.tissue||'bone';
 const side=meta.side==='left'?'gauche':meta.side==='right'?'droite':'médian';
 const region=regionFor(original);
 const labels={
  head:'Participe à la protection du cerveau ou à la structure de la face et des cavités de la tête.',
  spine:'Participe au soutien du tronc et à la protection de la moelle épinière.',
  thorax:'Participe à la cage thoracique, qui protège les organes du thorax et accompagne la respiration.',
  arm:'Participe à la mobilité du membre supérieur et aux mouvements de l’épaule, du coude, du poignet ou de la main.',
  pelvis:'Participe à la constitution du bassin et à la transmission du poids du tronc.',
  leg:'Participe au soutien du poids du corps, à la marche et aux mouvements du membre inférieur.',
  all:'Participe à l’architecture et au fonctionnement du squelette.'
 };
 return {
  name:frenchName(original),
  latin:original+(meta.fma?' · '+meta.fma:''),
  original,
  place:({head:'Crâne et face',spine:'Colonne vertébrale',thorax:'Cage thoracique',arm:'Membre supérieur',pelvis:'Bassin',leg:'Membre inférieur'})[region]||'Squelette',
  role:labels[region]||labels.all,
  fact:tissue==='cartilage'?'Cartilage anatomique associé au squelette.':tissue==='tooth'?'Dent faisant partie de l’appareil masticateur.':'Maillage 3D anatomique indépendant, sélectionnable dans le modèle.',
  region,tissue,side
 };
}
function setStatus(message){if(status)status.textContent=message;}
function showRecord(r){
 document.getElementById('empty').hidden=true;
 document.getElementById('detail').hidden=false;
 document.getElementById('boneName').textContent=r.name;
 document.getElementById('boneLatin').textContent=r.latin;
 document.getElementById('boneDesc').textContent=r.role;
 document.getElementById('bonePlace').textContent=r.place;
 document.getElementById('boneRole').textContent=r.role;
 document.getElementById('boneFact').textContent=r.fact;
 document.getElementById('kind').textContent=r.tissue==='cartilage'?'CARTILAGE':r.tissue==='tooth'?'DENT':'OS SÉLECTIONNÉ';
}
function select(obj){
 if(selected)selected.material=selected.userData.baseMaterial||boneMaterial;
 selected=obj;selected.material=selectedMat;showRecord(obj.userData.record);
}
function applyFilters(){
 pickables.forEach(o=>{
  const r=o.userData.record;
  const regionOk=currentRegion==='all'||r.region===currentRegion;
  const text=(r.name+' '+r.original+' '+r.latin).toLocaleLowerCase('fr');
  o.visible=regionOk&&(!searchTerm||text.includes(searchTerm));
 });
 if(selected&&!selected.visible){selected.material=selected.userData.baseMaterial||boneMaterial;selected=null;}
}
function fitModel(){
 modelBounds.setFromObject(modelWrapper);
 const size=modelBounds.getSize(new THREE.Vector3());
 const center=modelBounds.getCenter(new THREE.Vector3());
 modelWrapper.position.sub(center);
 const maxDim=Math.max(size.x,size.y,size.z);
 const distance=maxDim/(2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2)))*1.32;
 camera.position.set(0,size.y*.035,distance);
 controls.target.set(0,0,0);
 controls.minDistance=maxDim*.65;
 controls.maxDistance=maxDim*5;
 controls.update();
}
async function loadModel(){
 setStatus('Chargement du squelette anatomique…');
 const loader=new GLTFLoader();
 try{
  // Le fichier de structures fournit une liste blanche des éléments du squelette.
  // Cela évite de confondre les maillages sans métadonnées (dont les muscles) avec des os.
  const [gltf,structuresResponse]=await Promise.all([
   loader.loadAsync('https://cdn.jsdelivr.net/gh/Charleeh/ecorche@main/model/ecorche.glb'),
   fetch('https://cdn.jsdelivr.net/gh/Charleeh/ecorche@main/model/ecorche.structures.json')
  ]);
  if(!structuresResponse.ok)throw new Error('Impossible de charger la liste des structures anatomiques.');
  const structures=await structuresResponse.json();
  const structuresByName=new Map(structures.map(item=>[item.name,item]));
  modelWrapper.add(gltf.scene);
  const skeletonRoot=gltf.scene.getObjectByName('Skeleton')||gltf.scene;
  let boneCount=0,cartilageCount=0,toothCount=0;
  skeletonRoot.traverse(obj=>{
   if(!obj.isMesh)return;
   const meta=structuresByName.get(obj.name);
   // N'afficher que les éléments explicitement répertoriés dans la couche squelette.
   if(!meta||meta.layer!=='skeleton'||!['bone','cartilage','tooth'].includes(meta.tissue)){
    obj.visible=false;
    return;
   }
   obj.userData={...obj.userData,...meta};
   const tissue=meta.tissue;
   if(tissue==='bone')boneCount++;else if(tissue==='cartilage')cartilageCount++;else toothCount++;
   obj.material=obj.geometry.attributes.color?vertexMaterial:boneMaterial;
   obj.userData.baseMaterial=obj.material;
   obj.userData.record=recordFor(obj);
   obj.castShadow=true;obj.receiveShadow=true;
   pickables.push(obj);
  });
  modelReady=true;
  fitModel();
  setStatus(boneCount+' os séparés · '+cartilageCount+' cartilages · '+toothCount+' dents · sans muscles');
  applyFilters();
  if(!boneCount)setStatus('Modèle chargé, mais aucune pièce osseuse reconnue.');
 }catch(error){
  console.error(error);
  setStatus('Impossible de charger le modèle 3D. Recharge la page.');
 }
}
function resize(){
 const w=stage.clientWidth,h=stage.clientHeight;
 camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);
}
window.addEventListener('resize',resize);resize();

const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
renderer.domElement.addEventListener('pointerdown',e=>{
 const rect=renderer.domElement.getBoundingClientRect();
 pointer.x=((e.clientX-rect.left)/rect.width)*2-1;
 pointer.y=-((e.clientY-rect.top)/rect.height)*2+1;
 raycaster.setFromCamera(pointer,camera);
 const hits=raycaster.intersectObjects(pickables,false);
 if(hits.length)select(hits[0].object);
});
document.querySelectorAll('.region').forEach(b=>b.addEventListener('click',()=>{
 document.querySelectorAll('.region').forEach(x=>x.classList.remove('active'));
 b.classList.add('active');currentRegion=b.dataset.region;applyFilters();
}));
document.getElementById('search').addEventListener('input',e=>{
 searchTerm=e.target.value.toLocaleLowerCase('fr').trim();applyFilters();
});
function resetView(){if(modelReady)fitModel();}
document.getElementById('reset').onclick=resetView;
document.getElementById('front').onclick=resetView;
document.getElementById('rotateLeft').onclick=()=>{modelWrapper.rotation.y-=Math.PI/8;};
document.getElementById('rotateRight').onclick=()=>{modelWrapper.rotation.y+=Math.PI/8;};
document.getElementById('zoomIn').onclick=()=>{camera.position.multiplyScalar(.88);};
document.getElementById('zoomOut').onclick=()=>{camera.position.multiplyScalar(1.12);};

function animate(){requestAnimationFrame(animate);controls.update();renderer.render(scene,camera);}
animate();
loadModel();
