import * as T from 'three';
import {damage,canMove,mirrorSolved} from './systems.js';
const $=id=>document.getElementById(id),scene=new T.Scene();scene.background=new T.Color(0x080e10);scene.fog=new T.FogExp2(0x0b1718,.047);
const renderer=new T.WebGLRenderer({canvas:$('game'),antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;
const camera=new T.PerspectiveCamera(70,innerWidth/innerHeight,.1,100),clock=new T.Clock(),obstacles=[];
const mat=(c,m=0,r=.8)=>new T.MeshStandardMaterial({color:c,metalness:m,roughness:r});const concrete=mat(0x293738),metal=mat(0x344642,.7),dark=mat(0x111a1b),red=mat(0x502127),glow=new T.MeshStandardMaterial({color:0x96c5aa,emissive:0x49825c,emissiveIntensity:2});
function box(w,h,d,x,y,z,m=metal,solid=false){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;scene.add(o);if(solid)obstacles.push({x,z,w,d});return o;}
scene.add(new T.HemisphereLight(0x89a99d,0x111619,1));
box(12,.3,72,0,-.2,-30,concrete);box(.3,4,72,-6,2,-30,concrete);box(.3,4,72,6,2,-30,concrete);box(12,4,.3,0,2,6,concrete);box(12,4,.3,0,2,-66,concrete);box(12,.2,72,0,4,-30,dark);
for(let z=3;z>-66;z-=6){box(.15,4,.3,-5.7,2,z,metal);box(.15,4,.3,5.7,2,z,metal);box(12,.2,.2,0,3.8,z,metal);box(1.5,.07,.2,0,3.75,z,glow);const l=new T.PointLight(z<-42?0x83a977:0x8fbcb0,32,13,2);l.position.set(0,3.3,z);scene.add(l);}
for(let z=-6;z>-65;z-=12){box(4.3,4,.3,-3.85,2,z,concrete,true);box(4.3,4,.3,3.85,2,z,concrete,true);box(3.4,.5,.4,0,3.75,z,metal);}
function label(text,x,y,z){const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');ctx.fillStyle='#162624';ctx.fillRect(0,0,512,128);ctx.fillStyle='#9dbbad';ctx.font='34px monospace';ctx.fillText(text,20,76);const mesh=new T.Mesh(new T.PlaneGeometry(3,.75),new T.MeshBasicMaterial({map:new T.CanvasTexture(c)}));mesh.position.set(x,y,z);scene.add(mesh);}
['AWAKENING','MEDICAL BAY','WEAPON CACHE','RESEARCH ARCHIVES','CHEMICAL STORAGE','EXIT / TUNNELS'].forEach((s,i)=>label(s,0,3.1,5.8-i*12));
for(let z=0;z>-55;z-=12){for(const x of [-4,4]){box(1.5,.8,2.6,x,.5,z,metal,true);box(1.4,.15,2.5,x,1,z,mat(0x53645c));box(.6,.5,.15,x,1.6,z-.9,glow);box(.08,2.5,.08,x+1,1.25,z,metal);}}
box(.8,.2,1,0,.6,2,metal);box(.8,1.2,.2,0,1.1,2.4,metal);
for(let i=0;i<35;i++){const x=Math.sin(i*73)*5,z=-i*1.8;box(.3+Math.random(),.015,.2+Math.random(),x,.01,z,red);}
function figure(color){const g=new T.Group(),m=mat(color,.2);const head=new T.Mesh(new T.IcosahedronGeometry(.24,2),m);head.position.y=1.65;g.add(head);const torso=new T.Mesh(new T.CylinderGeometry(.11,.09,.65,8),m);torso.position.y=1.13;g.add(torso);g.limbs=[];for(let i=0;i<4;i++){const pivot=new T.Group();pivot.position.set(i<2?(i? .2:-.2):(i===2?-.1:.1),i<2?1.4:.85,0);const limb=new T.Mesh(new T.CylinderGeometry(.045,.065,i<2?.65:.8,6),m);limb.position.y=i<2?-.28:-.38;pivot.add(limb);g.add(pivot);g.limbs.push(pivot);}scene.add(g);return g;}
const player=figure(0xadbab0);player.position.set(0,0,1);const pack=new T.Mesh(new T.BoxGeometry(.34,.4,.18),dark);pack.position.set(0,1.15,.16);player.add(pack);const pipe=new T.Mesh(new T.CylinderGeometry(.04,.04,.8,8),metal);pipe.rotation.x=1.1;pipe.position.set(.32,.85,-.3);player.add(pipe);
const enemies=[-24,-34,-49].map((z,i)=>{const e=figure(0x5d3739);e.position.set(i%2?2:-2,0,z);e.hp=60;e.cool=0;return e;});
const items=[{name:'Syringe',z:-10,x:2},{name:'Pistol',z:-21,x:-2},{name:'Ammo',z:-25,x:3},{name:'Archive',z:-34,x:2}];items.forEach(i=>i.mesh=box(.35,.35,.35,i.x,.5,i.z,glow));
box(3,.025,6,4,.03,-47,new T.MeshStandardMaterial({color:0x285d32,emissive:0x174b21,emissiveIntensity:.7,transparent:true,opacity:.6}));
const mirror=box(1,1,.1,2,1.5,-53,mat(0x8cbbc0,.9,.1));let turn=0,solved=false;const laser=box(.035,.035,8,2,1.5,-49,new T.MeshBasicMaterial({color:0xf54d53}));const gate=box(3.3,3.5,.3,0,1.75,-60,metal,true);
const state={health:28,shield:35,ammo:0,syringes:0,weapon:1,pistol:false};let paused=false;
let active=false,inventory=false,yaw=0,pitch=.1,first=false,aim=false,lastHit=-100,attackTime=-10,time=0,tour=false,tourTime=0;const keys={};let inventoryItems=['Pipe','Glass shield'];
function notice(s){$('notice').textContent=s;setTimeout(()=>{$('notice').textContent='';},4500);}
function sound(f=100,d=.1){try{const a=audio||(audio=new AudioContext()),o=a.createOscillator(),g=a.createGain();o.connect(g);g.connect(a.destination);o.frequency.setValueAtTime(f,a.currentTime);o.frequency.exponentialRampToValueAtTime(35,a.currentTime+d);g.gain.setValueAtTime(.07,a.currentTime);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+d);o.start();o.stop(a.currentTime+d);}catch{}}let audio;
function clearInput(){Object.keys(keys).forEach(k=>keys[k]=false);aim=false;}
function captureMouse(){
  if(!renderer.domElement.requestPointerLock)return;
  try{const request=renderer.domElement.requestPointerLock();request?.catch(()=>{});}catch{}
}
function start(isTour=false){active=true;paused=false;tour=isTour;$('intro').hidden=true;if(!tour)captureMouse();sound(80,1);notice('Subject 09. Consciousness restored. Find the archives.');}
$('begin').onclick=()=>start();$('tour').onclick=()=>start(true);
function toggle(){
  if(!active)return;
  inventory=!inventory;clearInput();$('inventory').hidden=!inventory;
  if(inventory){
    document.exitPointerLock?.();$('slots').innerHTML='';
    for(let i=0;i<32;i++){
      const el=document.createElement('div');el.className='slot';el.textContent=inventoryItems[i]||'';el.draggable=true;
      el.ondragstart=e=>e.dataTransfer.setData('text/plain',i);
      el.ondragover=e=>e.preventDefault();
      el.ondrop=e=>{e.preventDefault();const n=Number(e.dataTransfer.getData('text/plain'));if(!Number.isInteger(n)||n<0||n>=32)return;[inventoryItems[i],inventoryItems[n]]=[inventoryItems[n],inventoryItems[i]];inventory=false;toggle();};
      $('slots').append(el);
    }
  }else{paused=false;if(!tour)captureMouse();}
}
$('inventoryButton').onclick=toggle;$('closeInventory').onclick=toggle;
window.addEventListener('keydown',e=>{
  if(!active)return;
  if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
  keys[e.code]=true;
  if(e.repeat)return;
  if(e.code==='Escape'){if(inventory)toggle();else{paused=!paused;clearInput();document.exitPointerLock?.();}return;}
  if(e.code==='KeyI'){toggle();return;}
  if(paused||inventory)return;
  if(e.code==='KeyV')first=!first;
  if(e.code==='Digit1')state.weapon=1;
  if(e.code==='Digit2'&&state.pistol)state.weapon=2;
  if(e.code==='KeyH'&&state.syringes&&state.health<100){state.syringes--;state.health=Math.min(100,state.health+45);inventoryItems.splice(inventoryItems.indexOf('Syringe'),1);sound(700);}
  if(e.code==='KeyE')interact();
});
window.addEventListener('keyup',e=>keys[e.code]=false);
window.addEventListener('blur',()=>{clearInput();if(active&&!tour)paused=true;});
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearInput();if(active&&!tour)paused=true;}});
window.addEventListener('mousemove',e=>{
  if(active&&!paused&&!inventory&&(document.pointerLockElement===renderer.domElement||aim)){
    yaw-=e.movementX*.002;pitch=T.MathUtils.clamp(pitch+e.movementY*.002,-.6,.8);
  }
});
renderer.domElement.addEventListener('contextmenu',e=>e.preventDefault());
renderer.domElement.addEventListener('mousedown',e=>{
  if(!active||inventory||tour)return;
  if(paused){paused=false;clearInput();captureMouse();return;}
  if(e.button===2)aim=true;
  if(e.button===0){attack();if(!document.pointerLockElement)captureMouse();}
});
window.addEventListener('mouseup',()=>aim=false);
function attack(){if(time-attackTime<.5)return;attackTime=time;const ranged=state.weapon===2&&state.ammo>0;if(ranged)state.ammo--;sound(ranged?220:90,.2);const dir=new T.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));for(const e of enemies){const delta=e.position.clone().sub(player.position),dist=delta.length();if(e.hp>0&&dist<(ranged?18:2.2)&&delta.normalize().dot(dir)>(ranged?.95:.25)){e.hp-=ranged?35:25;e.rotation.z=.3;if(e.hp<=0){e.rotation.z=Math.PI/2;e.position.y=.2;}break;}}}
function interact(){if(!active||inventory||paused)return;for(const i of items){if(!i.taken&&player.position.distanceTo(i.mesh.position)<2.3){i.taken=true;i.mesh.visible=false;sound(550);if(i.name==='Syringe')state.syringes++;if(i.name==='Pistol'){state.pistol=true;state.ammo+=12;state.weapon=2;}if(i.name==='Ammo')state.ammo+=12;if(i.name==='Archive'){notice('ARCHIVE 09: You are the prototype. The others were not failures. They were you.');$('task').textContent='Align the mirror in chemical storage. Reach the exit.';}inventoryItems.push(i.name);return;}}if(player.position.distanceTo(mirror.position)<3){turn++;mirror.rotation.y=turn*Math.PI/4;solved=mirrorSolved(turn);if(solved){gate.visible=false;const gateIndex=obstacles.findIndex(o=>o.z===-60);if(gateIndex>=0)obstacles.splice(gateIndex,1);laser.material.color.set(0x9affb0);notice('Laser receiver activated. Containment door unlocked.');}else notice('Mirror rotated. Align the beam with the receiver.');}}
const dustGeo=new T.BufferGeometry();const dust=new Float32Array(600);for(let i=0;i<600;i+=3){dust[i]=(Math.random()-.5)*12;dust[i+1]=Math.random()*4;dust[i+2]=6-Math.random()*72;}dustGeo.setAttribute('position',new T.BufferAttribute(dust,3));scene.add(new T.Points(dustGeo,new T.PointsMaterial({color:0x9aa993,size:.025,transparent:true,opacity:.45})));
function update(dt){if(!active||paused)return;time+=dt;if(tour){tourTime+=dt;const t=tourTime;player.position.z=t<30?1:t<90?1-(t-30)*.56:t<135?-33:t<165?-42:-53;player.position.x=t>165?2:0;first=t>=30&&t<90;yaw=t<30?Math.sin(t*.08)*.5:0;if(t>135&&t<165&&!inventory)toggle();if(t>=165&&inventory)toggle();if(t>170&&!solved){turn=1;interact();}if(t>180){tour=false;notice('Tour complete. Click to take control.');}return;}if(inventory)return;yaw+=((keys.ArrowLeft?1:0)-(keys.ArrowRight?1:0))*dt*1.8;pitch=T.MathUtils.clamp(pitch+((keys.ArrowDown?1:0)-(keys.ArrowUp?1:0))*dt,-.6,.8);const forward=(keys.KeyW?1:0)-(keys.KeyS?1:0),side=(keys.KeyD?1:0)-(keys.KeyA?1:0),speed=keys.Space?5:keys.ShiftLeft?4:2.2;let dx=(-Math.sin(yaw)*forward+Math.cos(yaw)*side),dz=(-Math.cos(yaw)*forward-Math.sin(yaw)*side);const len=Math.hypot(dx,dz)||1;dx=dx/len*speed*dt;dz=dz/len*speed*dt;if(canMove(player.position.x+dx,player.position.z,obstacles))player.position.x+=dx;if(canMove(player.position.x,player.position.z+dz,obstacles))player.position.z+=dz;player.rotation.y=yaw;player.limbs.forEach((l,i)=>l.rotation.x=Math.sin(time*9+i*Math.PI)*((forward||side)?.45:.025));if(time-attackTime<.3)player.limbs[1].rotation.x=-2;for(const e of enemies){if(e.hp<=0)continue;const distance=e.position.distanceTo(player.position);if(distance<12&&distance>1.1){const v=player.position.clone().sub(e.position).normalize().multiplyScalar(dt*.8);if(canMove(e.position.x+v.x,e.position.z+v.z,obstacles))e.position.add(v);e.lookAt(player.position);e.limbs.forEach((l,i)=>l.rotation.x=Math.sin(time*8+i)*.4);}if(distance<1.5&&time-e.cool>1.4){damage(state,16);lastHit=time;e.cool=time;sound(45,.4);document.body.classList.add('hurt');setTimeout(()=>document.body.classList.remove('hurt'),250);}}if(player.position.z<-44&&player.position.z>-50&&player.position.x>2){damage(state,dt*7);lastHit=time;}if(time-lastHit>6)state.shield=Math.min(50,state.shield+dt*2.5);if(state.health<=0){player.position.set(0,0,1);state.health=28;state.shield=35;notice('Signal lost. Subject reconstructed at awakening chamber.');}if(player.position.z<-62){notice('SURFACE REACHED. But the experiment is still running.');$('task').textContent='You escaped. Subject 09 survives.';} }
function frame(){requestAnimationFrame(frame);const dt=Math.min(clock.getDelta(),.05);update(dt);const target=player.position.clone().add(new T.Vector3(0,1.5,0));const offset=first?new T.Vector3(0,.12,0):new T.Vector3(Math.cos(yaw)*.65+Math.sin(yaw)*(aim?1.2:2.8),.8,Math.cos(yaw)*(aim?1.2:2.8)-Math.sin(yaw)*.65);camera.position.lerp(target.clone().add(offset),.15);camera.lookAt(target.clone().add(new T.Vector3(-Math.sin(yaw)*5,-pitch*5,-Math.cos(yaw)*5)));player.visible=!first;camera.fov=aim?55:70;camera.updateProjectionMatrix();$('health').style.height=state.health+'%';$('shield').style.height=state.shield*2+'%';$('healthText').textContent=Math.ceil(state.health);$('shieldText').textContent=Math.ceil(state.shield);$('ammo').textContent=state.weapon===2?`PISTOL / ${state.ammo}`:'PIPE / ∞';const zones=['AWAKENING CHAMBER','MEDICAL BAY','WEAPON CACHE','RESEARCH ARCHIVES','CHEMICAL STORAGE','UNDERGROUND EXIT'];const zi=Math.min(5,Math.max(0,Math.floor((-player.position.z+6)/12)));$('zone').textContent=`0${zi+1} / ${zones[zi]}`;const near=items.find(i=>!i.taken&&player.position.distanceTo(i.mesh.position)<2.3);$('prompt').textContent=near?`[E] TAKE ${near.name.toUpperCase()}`:player.position.distanceTo(mirror.position)<3?'[E] ROTATE MIRROR':'';$('controlStatus').textContent=!active?'':paused?'PAUSED · CLICK THE SCENE TO RESUME':tour?'GUIDED TOUR':inventory?'INVENTORY · I TO CLOSE':document.pointerLockElement?'WASD MOVE · ESC PAUSE':'WASD MOVE · ARROW KEYS OR HOLD RIGHT MOUSE TO LOOK';renderer.render(scene,camera);}frame();window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;renderer.setSize(innerWidth,innerHeight);camera.updateProjectionMatrix();});
