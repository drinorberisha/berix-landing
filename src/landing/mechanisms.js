import * as T from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { payments, archive, monitor } from './studies';

export const duration = 16;
export const tau = 2 * Math.PI;
export const clamp = x => Math.max(0, Math.min(1, x));
export function ease(t, a, b) {
    const n = clamp((t - a) / (b - a));
    return n * n * (3 - 2 * n);
}
export function windowed(t, a, b, c, d) { return ease(t, a, b) - ease(t, c, d); }

// A camera key is [seconds, focus x/y/z, horizontal field width, azimuth, elevation].
// Tangents wrap at the loop seam. The camera never cuts across the assembly.
function interpolate(keys, time) {
    const i = Math.max(0, keys.findLastIndex(p => p[0] <= time));
    const n = keys.length;
    const a = keys[(i + n - 1) % n], b = keys[i], c = keys[(i + 1) % n], d = keys[(i + 2) % n];
    const dt = (c[0] - b[0] + duration) % duration;
    const u = (time - b[0]) / dt;
    return b.slice(1).map((v, j) => {
        const k = j + 1, w = c[k];
        const t0 = (w - a[k]) * dt / ((c[0] - a[0] + duration) % duration);
        const t1 = (d[k] - v) * dt / ((d[0] - b[0] + duration) % duration);
        return v + (w-v)*u*u*(3-2*u) + u*(1-u)*((1-u)*t0 - u*t1);
    });
}

export function buildScene(canvas, id, offline = false) {
    const renderer = new T.WebGLRenderer({ canvas, antialias:true, alpha:false, powerPreference:'high-performance', preserveDrawingBuffer:offline });
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(31, 1.6, .08, 100);
    renderer.shadowMap.enabled = true;
    renderer.localClippingEnabled = id === 'payroll';
    renderer.shadowMap.type = T.PCFShadowMap;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = id === 'edge' ? 1.06 : 1.15;
    const env = new T.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const reflections = env.fromScene(room, .03);
    room.dispose(); env.dispose();
    scene.environment = reflections.texture;
    scene.environmentIntensity = id==='edge' ? .53 : .72;
    scene.environmentRotation.y = -.7;
    const sun = new T.DirectionalLight(0xfff1d9, id==='edge' ? 2.3 : 2.02);
    sun.position.set(-5, 10, 3.5);
    sun.castShadow = true;
    sun.shadow.mapSize.setScalar(offline ? 2048 : 1024);
    Object.assign(sun.shadow.camera, { left:-6.6,right:6.6,bottom:-6.6,top:6.6,near:1,far:26 });
    sun.shadow.normalBias=.008; sun.shadow.bias=-.00014; sun.shadow.radius=3.6;
    const rim = new T.DirectionalLight(0xe0edff,1.42);
    rim.position.set(2,3,-7);
    scene.add(sun,rim,new T.HemisphereLight(0xfff5dd,0x856544,.34));
    const resources = new Set(), cache = new Map();
    function own(o){resources.add(o);return o;}
    function metal(color,m=.42,r=.34,extra={}) {
        return own(new T.MeshStandardMaterial({ color,metalness:m,roughness:r,...extra }));
    }
    const ink=metal(0x161b20,.66,.31), soft=metal(0x303431,.46,.42);
    const green=metal(0x495335,.45,.34), ivory=metal(0xebe4d4,.23,.39);
    const steel=metal(0xaca897,.9,.25), gold=metal(0xd59448,.84,.24);
    const copper=metal(0xb26029,.72,.34), dark=metal(0x090e11,.37,.54);
    const amber=metal(0xff9c23,.36,.22,{emissive:0xff6405,emissiveIntensity:1.08});
    const glass=metal(0xc9eeeb,.48,.12,{transparent:true,opacity:.16,depthWrite:false});
    function group(parent=scene,x=0,y=0,z=0){
        const item=new T.Group();item.position.set(x,y,z);parent.add(item);return item;
    }
    function mesh(parent,geo,mat,x,y,z,shadow=true) {
        const obj=new T.Mesh(own(geo),mat);
        obj.position.set(x,y,z);obj.castShadow=shadow&&!mat.transparent;obj.receiveShadow=shadow;parent.add(obj);return obj;
    }
    function geometry(key,fn){if(!cache.has(key))cache.set(key,own(fn()));return cache.get(key);}
    function box(parent,mat,x,y,z,w,h,d,r=0) {
        const geo=geometry([w,h,d,r].join(),()=>r?new RoundedBoxGeometry(w,h,d,2,Math.min(w/2,h/2,d/2,r)):new T.BoxGeometry(w,h,d));
        return mesh(parent,geo,mat,x,y,z);
    }
    function cyl(p,m,x,y,z,r,h,n=40){
        return mesh(p,geometry('c'+[r,h,n],()=>new T.CylinderGeometry(r,r,h,n)),m,x,y,z);
    }
    function torus(p,m,x,y,z,r,s){
        const g=geometry('o'+[r,s],()=>new T.TorusGeometry(r,s,10,80));
        const o=mesh(p,g,m,x,y,z);o.rotation.x=-Math.PI/2;return o;
    }
    function screw(p,x,y,z,r=.065) {
        cyl(p,dark,x,y,z,r*1.16,.012,24);
        cyl(p,steel,x,y+.009,z,r,.019,24);
        cyl(p,ink,x,y+.02,z,r*.46,.006,6);
    }
    function line(p,m,coords,r=.018,smooth=false){
        const pts=coords.map(a=>new T.Vector3(...a));
        const path=new T.CurvePath();
        if(smooth)path.add(new T.CatmullRomCurve3(pts));
        else pts.slice(1).forEach((a,i)=>path.add(new T.LineCurve3(pts[i],a)));
        return mesh(p,new T.TubeGeometry(path,smooth?60:Math.max(12,pts.length*5),r,7,false),m,0,0,0,false);
    }
    function texture(w,h,draw) {
        const el=document.createElement('canvas');el.width=w;el.height=h;
        draw(el.getContext('2d'),w,h);
        const tex=own(new T.CanvasTexture(el));
        tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());tex.colorSpace=T.SRGBColorSpace;return tex;
    }
    function top(p,tex,x,y,z,w,d,mat={}) {
        const item=mesh(p,geometry('p'+[w,d],()=>new T.PlaneGeometry(w,d)),
            own(new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,toneMapped:false,...mat})),x,y,z,false);
        item.rotation.x=-Math.PI/2;item.renderOrder=2;return item;
    }
    function label(p,txt,x,y,z,w,d,color='#ede6d7',face='monospace',weight=600) {
        const tex=texture(768,Math.max(28,Math.round(768*d/w)),(c,W,H)=>{
            c.font=weight+' '+Math.floor(H*.85)+'px '+face;c.fillStyle=color;
            c.textAlign='center';c.textBaseline='middle';c.fillText(txt,W*.5,H*.53,W*.97);
        });
        return top(p,tex,x,y,z,w,d);
    }
    const blur=texture(128,128,c=>{
        const a=c.createRadialGradient(64,64,12,64,64,64);
        a.addColorStop(0,'#000');a.addColorStop(.52,'rgba(0,0,0,.59)');a.addColorStop(1,'rgba(0,0,0,0)');
        c.fillStyle=a;c.fillRect(0,0,128,128);
    });
    function shade(p,x,y,z,w,d,opacity=.52){
        const s=top(p,blur,x,y,z,w,d,{opacity});s.renderOrder=0;return s;
    }
    // Bake only rigid parts of the same assembly. Moving components stay separate.
    function batch(p) {
        const byMaterial=new Map();
        p.traverse(o=>{
            if(!o.isMesh||o.material.transparent||o.isInstancedMesh)return;
            if(!byMaterial.has(o.material))byMaterial.set(o.material,[]);
            byMaterial.get(o.material).push(o);
        });
        p.updateWorldMatrix(true,true);
        const inv=p.matrixWorld.clone().invert();
        byMaterial.forEach((objects,m)=>{
            if(objects.length<2)return;
            const parts=objects.map(o=>{
                const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
                g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));o.removeFromParent();return g;
            });
            mesh(p,mergeGeometries(parts),m,0,0,0);parts.forEach(g=>g.dispose());
        });
    }
    const stage={scene,ink,soft,green,ivory,steel,gold,copper,dark,amber,glass,metal,own,mesh,box,cyl,torus,screw,line,top,label,texture,shade,batch,group};
    const {keys,animate} = ({payroll:payments,legal:archive,edge:monitor})[id](stage);
    const target=new T.Vector3();
    return {
        resize(w,h){
            renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
        },
        draw(time,yaw=0,pitch=0,zoom=1) {
            const t=(time+duration)%duration;
            animate(t);
            const [x,y,z,width,az,el]=interpolate(keys,t);
            const angle=az+yaw,elevation=T.MathUtils.clamp(el+pitch,.25,1.55);
            const distance=width/(2*Math.tan(camera.fov*Math.PI/360)*Math.min(1.6,camera.aspect)*zoom);
            camera.position.setFromSphericalCoords(distance,Math.PI/2-elevation,angle);
            target.set(x,y,z);camera.position.add(target);camera.lookAt(target);
            renderer.render(scene,camera);
        },
        dispose(){resources.forEach(r=>r.dispose());reflections.dispose();sun.shadow.dispose();renderer.dispose();}
    };
}
