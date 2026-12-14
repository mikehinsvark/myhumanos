import * as T from '/vendor/three.module.min.js';

// A small orthographic scene. Distances are in metres, looking up the slope along -Z.
export function createWalker(container) {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=384;
  canvas.setAttribute('aria-hidden','true');
  const scene=new T.Scene();
  const camera=new T.OrthographicCamera(-1.27,1.27,1.27,-1.27,.1,16);
  camera.position.set(0,1.38,6);
  camera.lookAt(0,.87,0);
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
  const renderer=gl && new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
  const cool=new T.HemisphereLight(0xe1eeff,0x7c6250,1.73);
  const sunset=new T.DirectionalLight(0xffd078,4.25);
  sunset.position.set(3,3.5,-2);
  const back=new T.DirectionalLight(0xffa01d,3.7);
  back.position.set(-2.5,1.7,-2);
  const bounce=new T.DirectionalLight(0xcbdeff,.95);
  bounce.position.set(-2,3,2);
  const body=new T.Group();
  scene.add(cool,sunset,back,bounce,body);
  const torso=new T.Group();
  body.add(torso);
  const oval=new T.SphereGeometry(1,16,11),cylinder=new T.CylinderGeometry(.85,1,1,14);
  const fabric=new Map(), parts=[];
  function part(parent,color,x,y,z,w,h,d,shape=oval){
    if(!fabric.has(color)) fabric.set(color,new T.MeshPhongMaterial({color,shininess:10,specular:0x151313}));
    const mesh=new T.Mesh(shape,fabric.get(color));
    mesh.position.set(x,y,z);
    mesh.scale.set(w,h,d);
    parts.push(mesh);
    parent.add(mesh);
    return mesh;
  }
  const V=(...a)=>new T.Vector3(...a);
  const up=V(0,1,0);
  function segment(parent,color,width){
    const bar=part(parent,color,0,0,0,width,1,width,cylinder),v=V();
    return (a,b)=>{
      bar.position.lerpVectors(a,b,.5);
      v.subVectors(b,a);
      bar.scale.y=v.length();
      bar.quaternion.setFromUnitVectors(up,v.normalize());
    };
  }
  const orange=0xff5605,navy=0x14233b,coal=0x0c121c,blue=0x195a8a,skin=0xc67132;
  part(torso,navy,0,.005,0,.212,.127,.145);
  part(torso,orange,0,.292,0,.229,.345,.162);
  for(let i=0;i<5;i++) part(torso,i===0?0xb63605:orange,0,.12+i*.09,0,.219+i*.004,.108,.166);
  part(torso,coal,0,.088,0,.231,.047,.173);
  part(torso,skin,0,.624,-.02,.073,.13,.074);
  part(torso,0xff6800,0,.587,.063,.187,.093,.17);
  part(torso,0xaf3406,0,.608,.08,.142,.065,.116);
  part(torso,skin,0,.751,-.053,.116,.158,.13);
  part(torso,skin,0,.73,-.177,.023,.034,.033);
  part(torso,0x201811,0,.811,-.035,.13,.132,.145);
  part(torso,0x151411,0,.759,.017,.119,.118,.094);
  part(torso,coal,0,.778,-.131,.13,.04,.073);
  for(let i=0;i<11;i++) part(torso,0x241c16,Math.sin(71*i)*.074,.886+.012*Math.sin(i),Math.cos(i*71)*.094-.033,.047,.052,.052);
  // Framed pack with a roll top, straps, webbing and side pockets.
  part(torso,coal,0,.346,.205,.215,.346,.147);
  part(torso,blue,0,.37,.238,.192,.31,.125);
  part(torso,0x123354,0,.328,.318,.171,.182,.068);
  part(torso,0x277ca2,0,.563,.284,.206,.099,.104);
  part(torso,0x091320,0,.499,.349,.155,.014,.026);
  part(torso,0xf1aa34,0,.37,.386,.021,.027,.005);
  part(torso,coal,0,.123,.265,.203,.066,.103);
  const legs=[],arms=[];
  for(const sign of [-1,1]){
    part(torso,coal,sign*.166,.5,0,.065,.127,.194);
    part(torso,blue,sign*.192,.25,.219,.063,.13,.089);
    part(torso,0x111727,sign*.096,.386,.371,.014,.208,.016);
    part(torso,0xd6a252,sign*.096,.405,.385,.023,.022,.01);
    part(torso,0xff711a,sign*.232,.478,0,.093,.1,.107);
    part(torso,skin,sign*.113,.75,-.049,.019,.034,.025);
    const thigh=segment(body,navy,.103),calf=segment(body,0x1d2d3f,.081);
    const knee=part(body,navy,0,0,0,.087,.09,.089);
    const boot=new T.Group();
    body.add(boot);
    part(boot,0x683012,0,.007,-.044,.085,.082,.144);
    part(boot,coal,0,-.041,-.045,.091,.04,.158);
    part(boot,0x372419,0,.053,.015,.082,.074,.092);
    part(boot,0xd36a12,0,.082,.024,.082,.013,.087);
    const hip=V(),joint=V(),ankle=V(),bend=V(),axis=V();
    legs.push((phase,bob,direction)=>{
      const reach=Math.cos(phase),lift=Math.max(0,Math.sin(phase));
      hip.set(sign*.098,.858+bob,.012);
      ankle.set(sign*.115,.096+.19*lift+.052*reach*direction,-reach*.288);
      // Solve the sagittal knee bend from ankle contact and two equal bone lengths.
      axis.subVectors(ankle,hip);
      const distance=axis.length();
      bend.set(0,-axis.z,axis.y).normalize().multiplyScalar(Math.sqrt(Math.max(.001,.453**2-(distance/2)**2)));
      joint.lerpVectors(hip,ankle,.5).add(bend);
      thigh(hip,joint);calf(joint,ankle);
      knee.position.copy(joint);
      boot.position.copy(ankle);
      boot.rotation.x=.17*direction-.37*lift;
    });
    const sleeve=segment(torso,orange,.088),cuff=segment(torso,0xe45608,.073);
    const elbow=part(torso,orange,0,0,0,.078,.08,.079),hand=part(torso,coal,0,0,0,.057,.081,.058);
    const shoulder=V(sign*.233,.479,.011);
    arms.push(phase=>{
      const swing=Math.cos(phase);
      elbow.position.set(.285*sign,.199+.045*swing*swing,.04+.171*swing);
      hand.position.set(.284*sign,.027-.116*swing,-.168+.25*swing);
      sleeve(shoulder,elbow.position);cuff(elbow.position,hand.position);
    });
  }
  // Use the same articulated scene and depth sorting on browsers without WebGL 2.
  const project=renderer?null:software(canvas,parts,camera,scene);
  container.append(canvas);
  return {draw(phase,facing,slope){
    const bob=-.039*Math.cos(2*phase);
    torso.position.set(.028*Math.sin(phase),.867+bob,0);
    torso.rotation.set(-.182-.065*slope,.108*Math.cos(phase),.037*Math.sin(phase));
    body.rotation.y=-1.027*facing;
    for(let i=0;i<2;i++){
      legs[i](phase+Math.PI*i,bob,slope);
      arms[i](phase+Math.PI*i);
    }
    if(renderer) renderer.render(scene,camera);
    else project();
  }};
}

// Project each ellipsoid or tapered segment along its own axis. This fallback
// avoids costly per-triangle rasterization on older phones.
function software(canvas,parts,camera,scene){
  const ctx=canvas.getContext('2d');
  camera.updateMatrixWorld();
  const m=new T.Matrix4(),a=new T.Vector3(),b=a.clone();
  const scale=canvas.width/2.54;
  return ()=>{
    scene.updateMatrixWorld(true);
    ctx.clearRect(0,0,canvas.width,canvas.height);
    const projected=parts.map(part=>{
      m.multiplyMatrices(camera.matrixWorldInverse,part.matrixWorld);
      const bar=part.geometry.type==='CylinderGeometry',r=bar ? .5 : .7;
      a.set(0,-r,0).applyMatrix4(m);
      b.set(0,r,0).applyMatrix4(m);
      const x=192+scale*(a.x+b.x)/2,y=192-scale*(a.y+b.y)/2;
      const dx=b.x-a.x,dy=b.y-a.y;
      const w=scale*(part.scale.x+part.scale.z)*.5;
      const h=scale*Math.hypot(dx,dy)*.5+w*(bar ? .27 : .4);
      return {x,y,z:a.z+b.z,w,h,angle:Math.atan2(dx,dy),color:part.material.color};
    });
    for(const p of projected.sort((p,q)=>p.z-q.z)){
      ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);
      const fill=ctx.createLinearGradient(-p.w,0,p.w,0);
      fill.addColorStop(0,p.color.clone().multiplyScalar(.36).getStyle());
      fill.addColorStop(.7,p.color.getStyle());
      fill.addColorStop(1,p.color.clone().lerp(new T.Color(0xffac4e),.27).getStyle());
      ctx.fillStyle=fill;
      ctx.beginPath();ctx.roundRect(-p.w,-p.h,p.w*2,p.h*2,Math.min(p.w,p.h));ctx.fill();ctx.restore();
    }
  };
}
