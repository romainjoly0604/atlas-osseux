import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const stage=document.getElementById('stage');
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(36,1,.1,100);
camera.position.set(0,1.1,13.8);
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.25;
stage.insertBefore(renderer.domElement,stage.querySelector('.stage-label'));
const controls=new OrbitControls(camera,renderer.domElement);
controls.enableDamping=true;controls.dampingFactor=.065;controls.minDistance=7;controls.maxDistance=23;controls.target.set(0,.1,0);
scene.add(new THREE.HemisphereLight(0xe4e9ef,0x4c4031,2.1));
const key=new THREE.DirectionalLight(0xffedcf,3.2);key.position.set(5,8,7);scene.add(key);
const fill=new THREE.DirectionalLight(0xc6dce8,1.4);fill.position.set(-6,2,-5);scene.add(fill);
const rim=new THREE.PointLight(0xd2b98e,24,18);rim.position.set(0,2,-4);scene.add(rim);
const ivory=new THREE.MeshStandardMaterial({color:0xe2d6b8,roughness:.72,metalness:0.02});
const ivoryDark=new THREE.MeshStandardMaterial({color:0xbcae91,roughness:.8});
const selectedMat=new THREE.MeshStandardMaterial({color:0x79c6d2,emissive:0x17434b,roughness:.45});
const skeleton=new THREE.Group();scene.add(skeleton);
const pickables=[],records=[];
let selected=null,labelsOn=false,currentRegion='all',searchTerm='';
const boneData={
'Crâne': ['Cranium','Tête','Protège le cerveau et soutient les structures de la face.','Il est formé de plusieurs os soudés ou articulés.'],
'Mandibule': ['Mandibula','Mâchoire inférieure','Permet la mastication et participe à la parole.','C’est le seul os mobile du crâne.'],
'Maxillaire': ['Maxilla','Face','Porte les dents supérieures et participe aux cavités nasales et orbitaires.','Il contribue à la structure du milieu du visage.'],
'Os zygomatique': ['Os zygomaticum','Pommette','Forme le relief de la pommette et une partie de l’orbite.','Il participe à l’arcade zygomatique.'],
'Os nasal': ['Os nasale','Arête du nez','Soutient la partie supérieure du nez.','Il s’agit d’un petit os pair.'],
'Vertèbre cervicale': ['Vertebra cervicalis','Cou','Soutient la tête et permet une grande mobilité du cou.','Les sept vertèbres cervicales sont notées C1 à C7.'],
'Vertèbre thoracique': ['Vertebra thoracica','Dos, région thoracique','S’articule avec les côtes et protège la moelle épinière.','Il y a douze vertèbres thoraciques.'],
'Vertèbre lombaire': ['Vertebra lumbalis','Bas du dos','Supporte une grande partie du poids du haut du corps.','Les cinq vertèbres lombaires sont volumineuses.'],
'Sacrum': ['Os sacrum','Base de la colonne','Relie la colonne vertébrale au bassin et transmet les charges.','Il résulte de la fusion de cinq vertèbres sacrées.'],
'Coccyx': ['Os coccygis','Extrémité de la colonne','Point d’attache de ligaments et de muscles du plancher pelvien.','Il est généralement constitué de petites vertèbres fusionnées.'],
'Clavicule': ['Clavicula','Haut du thorax','Relie le sternum à l’épaule et maintient le membre supérieur écarté du thorax.','Elle est palpable juste sous la peau.'],
'Scapula': ['Scapula','Dos, épaule','Participe à l’articulation de l’épaule et sert d’ancrage musculaire.','Aussi appelée omoplate, c’est un os plat et triangulaire.'],
'Sternum': ['Sternum','Centre de la poitrine','Reçoit l’attache de plusieurs côtes et protège les organes thoraciques.','Il comprend le manubrium, le corps et le processus xiphoïde.'],
'Côte': ['Costa','Thorax','Forme la cage thoracique, protège le cœur et les poumons et participe à la respiration.','Douze paires de côtes existent chez l’adulte.'],
'Humérus': ['Humerus','Bras','Forme le squelette du bras et participe aux articulations de l’épaule et du coude.','C’est l’os long du bras.'],
'Radius': ['Radius','Avant-bras, côté du pouce','Participe au poignet et permet les mouvements de rotation de l’avant-bras.','Il croise l’ulna lors de la pronation.'],
'Ulna': ['Ulna','Avant-bras, côté du petit doigt','Stabilise le coude et forme une grande partie de son articulation.','Anciennement appelé cubitus.'],
'Carpe': ['Ossa carpi','Poignet','Constitue la base osseuse du poignet et permet sa mobilité.','Huit petits os composent chaque carpe.'],
'Métacarpe': ['Ossa metacarpi','Paume de la main','Relie le carpe aux phalanges et soutient la paume.','Il comprend cinq os par main.'],
'Phalange': ['Phalanx','Doigts ou orteils','Permet les mouvements fins des doigts ou des orteils.','Le pouce et le gros orteil ont deux phalanges chacun.'],
'Os coxal': ['Os coxae','Bassin','Forme le bassin et transmet le poids du tronc aux membres inférieurs.','Il résulte de la fusion de l’ilium, de l’ischium et du pubis.'],
'Fémur': ['Femur','Cuisse','Supporte le poids du corps et permet les mouvements de la hanche et du genou.','C’est l’os le plus long et l’un des plus solides du corps.'],
'Patella': ['Patella','Avant du genou','Protège l’articulation du genou et améliore l’action du quadriceps.','Aussi appelée rotule, c’est un os sésamoïde.'],
'Tibia': ['Tibia','Jambe, côté intérieur','Transmet la majeure partie du poids du corps vers la cheville.','C’est le principal os porteur de la jambe.'],
'Fibula': ['Fibula','Jambe, côté extérieur','Stabilise la cheville et sert d’insertion à plusieurs muscles.','Aussi appelée péroné, elle est plus fine que le tibia.'],
'Tarse': ['Ossa tarsi','Cheville et arrière-pied','Constitue l’arrière du pied et participe au soutien et aux mouvements.','Sept os composent le tarse.'],
'Métatarse': ['Ossa metatarsi','Milieu du pied','Relie le tarse aux orteils et contribue aux arches du pied.','Il comprend cinq os par pied.']
};
function makeRecord(name,region,descOverride){const d=boneData[name]||[name,'Squelette','Participe au soutien et à la mobilité du corps.','Les os sont des tissus vivants qui se remodèlent continuellement.'];return {name,latin:d[0],place:d[1],role:descOverride||d[2],fact:d[3],region};}
function addMesh(name,region,geometry,position,rotation){const m=new THREE.Mesh(geometry,ivory);m.position.set(...position);if(rotation)m.rotation.set(...rotation);m.userData.record=makeRecord(name,region);m.userData.baseMaterial=ivory;m.castShadow=true;m.receiveShadow=true;skeleton.add(m);pickables.push(m);records.push(m);return m;}
function sphere(name,region,pos,scale){const g=new THREE.SphereGeometry(1,20,16);const m=addMesh(name,region,g,pos);m.scale.set(...scale);return m;}
function bone(name,region,a,b,r=.075){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),dir=new THREE.Vector3().subVectors(B,A);const len=dir.length();const g=new THREE.CylinderGeometry(r*.78,r,len,12,1);const m=new THREE.Mesh(g,ivory);m.position.copy(A).add(B).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());m.userData.record=makeRecord(name,region);m.userData.baseMaterial=ivory;skeleton.add(m);pickables.push(m);records.push(m);
 const cap1=new THREE.Mesh(new THREE.SphereGeometry(r*1.12,12,10),ivory),cap2=cap1.clone();cap1.position.copy(A);cap2.position.copy(B);cap1.userData.record=m.userData.record;cap2.userData.record=m.userData.record;cap1.userData.baseMaterial=ivory;cap2.userData.baseMaterial=ivory;skeleton.add(cap1,cap2);pickables.push(cap1,cap2);records.push(cap1,cap2);return m;}
function tube(name,region,pts,r=.045){const curve=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)));const mesh=addMesh(name,region,new THREE.TubeGeometry(curve,24,r,8,false),[0,0,0]);return mesh;}
// Skull and jaw
sphere('Crâne','head',[0,3.75,0],[.68,.82,.59]);
sphere('Maxillaire','head',[0,3.28,.32],[.39,.25,.36]);
sphere('Os zygomatique','head',[-.48,3.42,.22],[.2,.22,.18]);sphere('Os zygomatique','head',[.48,3.42,.22],[.2,.22,.18]);
sphere('Os nasal','head',[0,3.57,.58],[.09,.2,.08]);
bone('Mandibule','head',[-.43,3.13,.28],[.43,3.13,.28],.105);
bone('Mandibule','head',[-.43,3.13,.28],[-.32,3.35,.3],.09);bone('Mandibule','head',[.43,3.13,.28],[.32,3.35,.3],.09);
// Spine: seven cervical, twelve thoracic, five lumbar
for(let i=0;i<7;i++){const y=3.0-i*.18;sphere('Vertèbre cervicale','spine',[0,y,-.04],[.17,.105,.17]);}
for(let i=0;i<12;i++){const y=1.72-i*.19;sphere('Vertèbre thoracique','spine',[0,y,-.04],[.2,.12,.19]);}
for(let i=0;i<5;i++){const y=-.58-i*.23;sphere('Vertèbre lombaire','spine',[0,y,-.04],[.24,.14,.21]);}
sphere('Sacrum','spine',[0,-1.82,-.02],[.3,.43,.2]);sphere('Coccyx','spine',[0,-2.23,.02],[.12,.18,.12]);
// Thorax: sternum and 12 paired ribs, stylized curved arcs
bone('Sternum','thorax',[0,1.65,.22],[0,.05,.22],.11);
for(let i=0;i<12;i++){const y=1.55-i*.125;const width=.72+Math.sin((i+1)/13*Math.PI)*.34;for(const s of [-1,1]){const pts=[[0,y,.02],[s*width*.58,y-.06,.24],[s*width,y-.23,.16],[s*width*1.04,y-.36,-.03]];tube('Côte','thorax',pts,.035);}}
// Shoulder girdle
for(const s of [-1,1]){bone('Clavicule','arm',[s*.08,2.45,.02],[s*.88,2.38,.05],.09);bone('Scapula','arm',[s*.78,2.35,-.18],[s*1.02,1.82,-.18],.12);}
// Arms
for(const s of [-1,1]){bone('Humérus','arm',[s*.95,2.28,0],[s*1.08,.95,0],.115);bone('Radius','arm',[s*1.08,.92,.07],[s*1.2,-.25,.1],.065);bone('Ulna','arm',[s*1.1,.92,-.08],[s*1.34,-.25,-.05],.07);
 for(let c=0;c<8;c++){const cx=s*(1.12+(c%4)*.085),cy=-.34-Math.floor(c/4)*.1;sphere('Carpe','arm',[cx,cy,.08],[.065,.07,.07]);}
 for(let j=0;j<5;j++){const x=s*(1.08+j*.095);bone('Métacarpe','arm',[x,-.48,.08],[x+s*.035,-.85,.1],.035);const count=j===0?2:3;for(let k=0;k<count;k++)bone('Phalange','arm',[x+s*.035,-.85-k*.12,.1],[x+s*.035,-.95-k*.12,.1],.025);}
}
// Pelvis simplified as two iliac arcs and pubic bridge
for(const s of [-1,1]){tube('Os coxal','pelvis',[[s*.12,-1.15,.02],[s*.48,-1.12,.12],[s*.78,-1.42,.1],[s*.72,-1.83,.16],[s*.35,-1.95,.18]],.105);}
bone('Os coxal','pelvis',[-.38,-1.92,.18],[.38,-1.92,.18],.09);
// Legs
for(const s of [-1,1]){bone('Fémur','leg',[s*.42,-1.65,0],[s*.53,-3.02,0],.16);sphere('Patella','leg',[s*.53,-3.08,.19],[.16,.19,.09]);bone('Tibia','leg',[s*.54,-3.15,.02],[s*.56,-4.45,.04],.105);bone('Fibula','leg',[s*.7,-3.16,-.04],[s*.68,-4.4,-.02],.055);for(let t=0;t<7;t++)sphere('Tarse','leg',[s*(.42+(t%3)*.1),-4.52-Math.floor(t/3)*.08,.12+(t%2)*.08],[.075,.09,.09]);for(let j=0;j<5;j++){const x=s*(.38+j*.09);bone('Métatarse','leg',[x,-4.58,.12],[x,-4.62,.58],.045);const count=j===0?2:3;for(let k=0;k<count;k++)bone('Phalange','leg',[x,-4.63,.58+k*.08],[x,-4.65,.68+k*.08],.023);}}
function resize(){const w=stage.clientWidth,h=stage.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);}window.addEventListener('resize',resize);resize();
const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
function showRecord(r){document.getElementById('empty').hidden=true;document.getElementById('detail').hidden=false;document.getElementById('boneName').textContent=r.name;document.getElementById('boneLatin').textContent=r.latin;document.getElementById('boneDesc').textContent=r.role;document.getElementById('bonePlace').textContent=r.place;document.getElementById('boneRole').textContent=r.role;document.getElementById('boneFact').textContent=r.fact;document.getElementById('kind').textContent='OS SÉLECTIONNÉ';}
function select(obj){if(selected)selected.material=selected.userData.baseMaterial||ivory;selected=obj;selected.material=selectedMat;showRecord(obj.userData.record);}
renderer.domElement.addEventListener('pointerdown',e=>{const rect=renderer.domElement.getBoundingClientRect();pointer.x=((e.clientX-rect.left)/rect.width)*2-1;pointer.y=-((e.clientY-rect.top)/rect.height)*2+1;raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObjects(pickables,false);if(hits.length)select(hits[0].object);});
function applyFilters(){records.forEach(o=>{const r=o.userData.record;const regionOk=currentRegion==='all'||r.region===currentRegion;const textOk=!searchTerm||r.name.toLocaleLowerCase('fr').includes(searchTerm);o.visible=regionOk&&textOk;});}
document.querySelectorAll('.region').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.region').forEach(x=>x.classList.remove('active'));b.classList.add('active');currentRegion=b.dataset.region;applyFilters();}));
document.getElementById('search').addEventListener('input',e=>{searchTerm=e.target.value.toLocaleLowerCase('fr').trim();applyFilters();});
document.getElementById('reset').onclick=()=>{controls.reset();camera.position.set(0,1.1,13.8);controls.target.set(0,.1,0);controls.update();};
document.getElementById('front').onclick=()=>{camera.position.set(0,1.1,13.8);controls.target.set(0,.1,0);controls.update();};
document.getElementById('rotateLeft').onclick=()=>{skeleton.rotation.y-=Math.PI/8;};document.getElementById('rotateRight').onclick=()=>{skeleton.rotation.y+=Math.PI/8;};
document.getElementById('zoomIn').onclick=()=>{camera.position.multiplyScalar(.88);};document.getElementById('zoomOut').onclick=()=>{camera.position.multiplyScalar(1.12);};
document.getElementById('toggleLabels').onclick=e=>{labelsOn=!labelsOn;e.target.textContent='Noms des os : '+(labelsOn?'oui':'non');};
const floor=new THREE.GridHelper(12,24,0x39434b,0x29323a);floor.position.y=-4.95;floor.material.transparent=true;floor.material.opacity=.25;scene.add(floor);
function animate(){requestAnimationFrame(animate);controls.update();renderer.render(scene,camera);}animate();
