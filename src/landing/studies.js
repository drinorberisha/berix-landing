import * as T from 'three';
import { ease, windowed, tau } from './mechanisms';

// Payroll. The same reference passes the die twice but only the original reaches the tray.
export function payments(k){
    const {scene,ink,soft,green,ivory,steel,gold,copper,dark,amber,metal,box,cyl,torus,screw,line,top,label,texture,shade,batch,group}=k;
    const base=group(), moving=group(), stamp=group(moving,-.28,0,0);
    box(base,metal(0x8f9080,.22,.62),0,-.81,0,100,.1,100);
    shade(scene,0,-.751,0,19,10,.67);
    box(base,ink,0,-.36,0,12.4,.75,5.24,.18);
    box(base,soft,0,-.13,0,12.25,.32,5.21,.1);
    box(base,green,0,.05,0,12.3,.26,5.1,.09);
    for(const z of [-2.3,2.3]){
        box(base,gold,0,.18,z,11.78,.032,.034);
        for(let i=-5;i<=5;i++)screw(base,i,.181,z+.11,.052);
    }
    box(base,dark,0,.18,0,11.9,.05,2.97,.02);
    for(let i=-25;i<=25;i++){
        const roller=cyl(base,i%3===0?soft:ink,i*.223,.29,0,.103,2.57,24);
        roller.rotation.x=Math.PI/2;
        for(const z of [-1.31,1.31])cyl(base,steel,i*.223,.29,z,.075,.12,14).rotation.x=Math.PI/2;
    }
    for(const z of [-1.51,1.51]){
        box(base,ink,0,.29,z,12.08,.24,.18,.035);
        cyl(base,steel,0,.425,z,.048,11.78).rotation.z=Math.PI/2;
        for(const x of [-5.7,-3.2,2.3,5.7]){box(base,gold,x,.42,z,.24,.19,.29,.03);screw(base,x,.514,z,.04);}
    }
    for(const x of [-5.9,5.9]){
        box(base,ink,x,.74,0,.57,1.27,3.46,.09);
        box(base,green,x,.84,0,.6,1.26,3.32,.075);
        box(base,steel,x-Math.sign(x)*.26,.83,0,.13,.12,2.92,.02);
        for(let i=-10;i<=10;i++)box(base,ink,x,1.474,i*.123,.34,.013,.042);
    }
    // Cantilevered stamping head, two guide posts, return springs and a steel spindle.
    for(const x of [-1.39,.83]){
        cyl(base,ink,x,1.26,-1.925,.25,2.26);
        cyl(base,steel,x,1.55,-1.925,.163,2.8);
        for(let i=0;i<11;i++)torus(base,gold,x,1.08+i*.105,-1.925,.19,.027);
        cyl(base,gold,x,2.87,-1.925,.24,.18);
        screw(base,x,2.965,-1.925,.11);
    }
    box(base,green,-.28,2.55,-1.91,3.03,.48,.62,.075);
    for(let i=-5;i<=5;i++)box(base,ink,-.28+i*.13,2.55,-1.591,.054,.28,.03);
    for(const x of [-1.15,.59]){
        box(base,steel,x,2.5,-.96,.235,.22,2.31,.045);
        box(base,gold,x,2.51,-.7,.25,.25,.55,.025);
        box(stamp,ink,x+.28,1.98,0,.28,.21,.39,.036);
        cyl(stamp,steel,x+.28,1.72,0,.102,.62);
        cyl(stamp,gold,x+.28,1.47,0,.145,.08);
    }
    box(stamp,green,0,2.09,0,2.16,.26,.6,.046);
    const slides=[-1.15,.59].map(x=>cyl(moving,steel,x,2.29,0,.1,.6));
    cyl(stamp,steel,0,1.64,0,.34,.69);
    for(let i=0;i<5;i++)torus(stamp,copper,0,1.49+i*.08,0,.35,.032);
    box(stamp,gold,0,1.24,0,2.57,.38,1.45,.085);
    box(stamp,ink,0,1.035,0,2.48,.078,1.36,.027);
    for(const x of [-1.06,1.06])for(const z of [-.53,.53])screw(stamp,x,1.431,z,.079);
    box(stamp,copper,0,1.244,.729,1.43,.21,.045,.01);
    for(let i=-6;i<=6;i++)box(stamp,gold,i*.102,1.244,.761,.048,.16,.02);
    box(base,ink,3.58,.38,-2.04,3.55,.48,.86,.09);
    box(base,dark,3.58,.624,-2.04,3.33,.02,.68);
    label(scene,'PAYMENTS',3.01,.642,-2.04,1.93,.31);
    const off=label(scene,'00',4.62,.648,-2.04,1.02,.62,'#d5d7ba');
    const on=label(scene,'01',4.62,.648,-2.04,1.02,.62,'#ffaf43');
    for(let i=0;i<83;i++){
        const x=-5.57+i*.136;
        box(base,i%5===0?ivory:steel,x,.188,2.04,.012,.013,i%5===0?.24:.09);
    }
    for(let n=0;n<3;n++){
        const p=[[-.65,.213,1.8+n*.096],[2.64,.213,1.8+n*.096],[3.12,.23,1.66],[3.66,.26,1.66]];
        line(base,copper,p,.019);
    }
    batch(base);batch(stamp);
    const ticketTex=texture(1024,680,(c,w,h)=>{
        c.fillStyle='#f3efdf';c.fillRect(0,0,w,h);
        c.fillStyle='#414a36';c.font='bold 66px monospace';c.fillText('PAYROLL',83,120);
        c.fillRect(85,158,834,5);
        c.font='bold 132px monospace';c.fillText('R-042',72,339);
        c.fillStyle='#87785e';
        for(let i=0;i<3;i++)c.fillRect(82,413+i*62,[346,280,409][i],14);
        c.fillStyle='#292f21';
        for(let i=0;i<49;i++)c.fillRect(628+i*6,57,1+((i*67)%4),66);
        for(let j of [27,w-27])for(let i=0;i<12;i++){
            c.beginPath();c.arc(j,34+i*55,11,0,tau);c.fill();
        }
    });
    const slots=[new T.Plane(new T.Vector3(1,0,0),5.81),new T.Plane(new T.Vector3(-1,0,0),5.81)];
    function ticket(copy){
        const g=group(moving);
        box(g,ivory,0,.456,0,3.16,.124,2.12,.045);
        top(g,ticketTex,0,.52,0,3.12,2.08);
        const tag=group(g,.705,.534,.14);tag.rotation.y=.115;
        box(tag,copy?copper:green,0,0,0,1.36,.018,.69,.008);
        label(tag,copy?'RETRY':'PAID',0,.013,0,1.21,.44,copy?'#fff0cf':'#ffffff');
        shade(g,0,.399,0,4.28,3.14,.86);
        g.traverse(o=>{
            if(!o.isMesh)return;
            o.material=k.own(o.material.clone());
            o.material.clippingPlanes=slots;
            o.material.clipShadows=true;
        });
        return {g,tag};
    }
    const first=ticket(false),retry=ticket(true);
    const pulse=group(moving);
    box(pulse,amber,0,.246,1.914,.34,.085,.19,.022);
    const light=new T.PointLight(0xff8517,1.8,2.85);pulse.add(light);light.position.set(0,.44,1.77);
    return {
        keys:[[0,-2.6,.84,0,7.65,-.28,.77],[2,-.82,.76,-.16,7.9,.045,.63],[3.55,1.25,.65,0,7.8,.27,.91],[5.7,3.55,.51,-.59,5.55,.1,1.2],[7.8,.1,.77,0,11.7,-.1,.83],[9.6,-.38,.63,.24,6.84,-.3,1.04],[11.85,1.58,.59,.1,9.15,.01,1.12],[13.46,3.51,.56,-.42,6.38,.17,1.2],[14.7,-.4,.68,0,12.1,-.14,.81]],
        animate(t){
            const pressed=windowed(t,2.07,2.42,2.68,3.13);
            stamp.position.y=-pressed*.469;
            stamp.position.z=-1.14+1.14*windowed(t,1.54,2.09,3.16,3.86);
            for(const rail of slides){
                rail.position.z=stamp.position.z;
                rail.position.y=2.29+stamp.position.y*.5;
                rail.scale.y=1-stamp.position.y/.6;
            }
            first.g.position.x=t<15.03
                ? -4.05+3.77*ease(t,.15,1.94)+3.9*ease(t,3.12,5.08)+4.37*ease(t,13.8,15.02)
                : -7.99+3.94*ease(t,15.03,16);
            first.tag.visible=t>2.53&&t<15.03;
            retry.g.visible=t>6&&t<14;
            retry.g.position.x=-7.99+7.71*windowed(t,6,9.21,12.09,14);
            const paid=t>=2.58&&t<15.2;
            on.visible=paid;off.visible=!paid;
            pulse.visible=t>9.7&&t<12.87;
            pulse.position.x=-.55+4*ease(t,9.7,12.35);
            light.intensity=2.6*windowed(t,9.7,10.14,12.33,12.85);
        }
    };
}

// Monitoring. A moving pin matrix continues sampling while the outlier
// is lifted above the channels and transferred to a separate review socket.
export function monitor(k) {
    const {scene,ink,soft,green,steel,gold,copper,dark,amber,metal,box,cyl,torus,screw,line,label,shade,batch,group,own}=k;
    const base=group(), cols=25,rows=11, n=cols*rows;
    const x0=.58,z0=.16;
    box(base,metal(0x0a0e11,.18,.84),0,-.91,0,100,.15,100);
    shade(scene,0,-.827,0,17,10,.89);
    box(base,dark,0,-.48,0,12.14,.68,6.34,.22);
    box(base,soft,0,-.175,0,11.98,.152,6.18,.072);
    box(base,ink,0,-.085,0,11.86,.119,6.09,.053);
    box(base,dark,-1.18,-.019,.16,8.57,.086,4.15,.039);
    for(let i=0;i<32;i++){
        const x=-5.55+i*.25;
        line(base,i%5===0?gold:steel,[[x,-.008,2.89],[x,-.008,2.72],[x+.22,-.008,2.5],[x+.22,-.008,2.29]],.013);
        cyl(base,steel,x+.22,.006,2.29,.033,.034,12);
        box(base,soft,x,.021,-2.59,.128,.095,.48,.021);
        box(base,copper,x,.078,-2.73,.097,.022,.088);
    }
    for(let i=0;i<7;i++){
        const z=-1.54+i*.53;
        for(let j of [0,1])line(base,j?gold:copper,[[2.71,.034,z+j*.09],[3.05,.034,z+j*.09],[3.55,.034,z*.61+j*.09],[4.25,.034,z*.61+j*.09]],.014);
    }
    for(const x of [-5.69,5.69])for(const z of [-2.8,2.8])screw(base,x,-.021,z,.103);
    // The rows, sockets and caps are instanced to avoid hundreds of draw calls.
    function array(geo,mat){
        const obj=own(new T.InstancedMesh(own(geo),mat,n));
        obj.castShadow=true;obj.receiveShadow=true;obj.frustumCulled=false;scene.add(obj);return obj;
    }
    const pins=array(new T.CylinderGeometry(.104,.109,1,14),steel);
    const sockets=array(new T.CylinderGeometry(.156,.16,.12,16),green);
    const tips=array(new T.CylinderGeometry(.112,.112,.066,16),metal(0xd5cfb7,.56,.29));
    const tool=new T.Object3D();
    function position(set,i,x,y,z,sy=1){
        tool.scale.y=sy;tool.position.set(x,y,z);tool.updateMatrix();set.setMatrixAt(i,tool.matrix);
    }
    const dots=[];
    for(let i=0;i<n;i++){
        const a=i%cols,b=Math.floor(i/cols);
        const x=(a-17)*.335+x0,z=(b-5)*.359+z0;
        position(sockets,i,x,.089,z);
        dots.push({x,z,a,b});
    }
    const sensor=group();
    for(const z of [-2.02,2.32]){
        box(sensor,green,0,.31,z,.37,.54,.32,.056);
        box(sensor,gold,0,.58,z,.39,.058,.34,.018);
        cyl(sensor,steel,0,1.85,z,.076,2.58);
        screw(sensor,0,3.157,z,.077);
        box(base,steel,-1.09,.044,z,8.64,.058,.072);
    }
    box(sensor,soft,0,3.11,.15,.23,.17,4.61,.05);
    box(sensor,copper,0,3.206,.15,.068,.034,4.19);
    box(sensor,amber,0,3.011,.15,.1,.041,4.07);
    const beam=box(sensor,metal(0xffba51,.06,.6,{transparent:true,opacity:.095,emissive:0xfa8411,emissiveIntensity:.69,depthWrite:false,side:T.DoubleSide}),0,1.55,.15,.009,2.88,3.93);
    beam.castShadow=false;
    const hot=group();
    cyl(hot,amber,0,0,0,.143,.225);torus(hot,gold,0,.102,0,.142,.034);
    cyl(hot,gold,0,.119,0,.097,.042);
    const beacon=new T.PointLight(0xff7805,2.5,2.55);hot.add(beacon);beacon.position.y=.29;
    const anomaly=cyl(scene,copper,x0,0,z0,.113,1);
    const receiver=group(scene,4.37,0,z0);
    cyl(receiver,dark,0,.14,0,1.24,.26,80);
    for(let i=0;i<6;i++)torus(receiver,i===3?gold:steel,0,.18+.042*i,0,1.13-.081*i,.028);
    cyl(receiver,ink,0,.33,0,.69,.3,64);
    torus(receiver,copper,0,.493,0,.46,.047);
    for(let i=0;i<44;i++){
        const a=i*tau/44;
        box(receiver,i%4===0?gold:soft,Math.sin(a)*1.017,.359,Math.cos(a)*1.017,.04,.072,.207).rotation.y=a;
    }
    label(scene,'REVIEW',4.39,.012,2.09,1.94,.43,'#eadab9');
    const ring=torus(scene,amber,4.37,.47,z0,.668,.028);
    const locator=torus(scene,gold,x0,1,z0,.461,.038);
    batch(base);batch(receiver);batch(sensor);
    return {
        keys:[[0,-1.1,.77,.1,13.62,-.35,.77],[2.84,-2,.77,.07,9.96,-.53,.48],[5.73,.38,1.19,-.06,7.64,.44,.47],[7.83,.52,1.84,0,6.55,.62,.37],[10,2.05,2.2,0,8.41,.51,.61],[12.56,4.18,.79,.52,6.62,.26,1.09],[14.16,2.03,.7,0,10.55,.01,.88]],
        animate(t){
            const pick=windowed(t,4.3,6.47,9,10.42);
            const lifted=ease(t,8.34,10.12);
            const sent=ease(t,9.69,12.35);
            const active=windowed(t,4.37,5.01,13.92,14.97);
            for(let i=0;i<n;i++){
                const {x,z,a,b}=dots[i];
                const signal=.5+.5*Math.sin(a*.52-b*.22-t*tau*3/16);
                const y=.33+signal*.56+.27*Math.cos(b*.93+t*tau*2/16)+.081*Math.sin(t*tau*8/16+b);
                const height=Math.max(.17,y);
                position(pins,i,x,.143+height*.5,z,height);
                position(tips,i,x,.146+height,z);
            }
            pins.instanceMatrix.needsUpdate=tips.instanceMatrix.needsUpdate=true;
            sensor.position.x=-5.19+5.45*windowed(t,0,6.18,7.25,15.98);
            const y=.57+pick*2.05;
            anomaly.position.y=y*.5;anomaly.scale.y=y;anomaly.visible=pick>.09;
            hot.position.set(x0+(4.37-x0)*sent,(1-lifted)*y+lifted*(3.61-3.005*sent+.56*Math.sin(sent*Math.PI)),z0);
            hot.visible=active>.01;hot.scale.setScalar(active);
            locator.position.y=2.67+Math.sin(t*5)*.06;
            locator.visible=pick>.71;locator.scale.setScalar(windowed(t,5.17,6.32,8.3,9.32));
            beam.material.opacity=.065+pick*.08;
            ring.visible=t>12.28&&t<14.75;
        }
    };
}

// Search. A rack of indexed pages opens at a source, then a reading lens
// samples the exact same texture at a higher magnification as it moves.
export function archive(k){
    const {scene,ink,green,ivory,steel,gold,dark,amber,metal,box,cyl,torus,screw,top,label,texture,shade,batch,group,mesh}=k;
    const base=group(),paper=metal(0xeee5d0,.02,.74),tan=metal(0xb29a70,.15,.47);
    box(base,metal(0xb8ac91,.1,.6),0,-1.14,0,100,.1,100);
    shade(scene,.15,-1.082,.08,17,12,.58);
    box(base,ink,0,-.78,0,10.1,.54,6.75,.14);
    box(base,green,0,-.52,0,9.98,.17,6.65,.064);
    for(const x of [-4.79,4.79])for(const z of [-3.1,3.1])screw(base,x,-.428,z,.091);
    for(let i=0;i<4;i++){
        box(base,i===1?gold:steel,0,-.41,-2.95+i*.078,9.12,.045,.025);
        box(base,i===1?gold:steel,0,-.41,2.95-i*.078,9.12,.045,.025);
    }
    const leaf=group(scene,0,.01,0);
    for(let i=0;i<9;i++){
        const sheet=box(leaf,i%2?ivory:tan,0,-.36+i*.04,.01*i,6.23,.037,4.84,.014);
        sheet.rotation.y=(i-4)*.004;
    }
    box(leaf,paper,0,.02,0,6.24,.084,4.95,.034);
    shade(leaf,0,-.41,0,8.82,6.38,.65);
    const sheet=texture(1536,1216,(c,w,h)=>{
        c.fillStyle='#f6f0df';c.fillRect(0,0,w,h);
        c.fillStyle='#595a49';c.font='bold 39px monospace';c.fillText('SERVICE AGREEMENT',116,119);
        c.fillText('08',1320,119);c.fillRect(116,158,1262,3);
        c.fillStyle='#303229';c.font='bold 60px Georgia';c.fillText('8.1    Duration',116,252);
        c.font='43px Georgia';c.fillText('This agreement takes effect on the date of signature.',116,337);
        c.fillStyle='#dba153';c.fillRect(97,456,823,127);
        c.fillStyle='#23271e';c.font='bold 91px Georgia';c.fillText('8.2   Termination',116,548);
        c.font='46px Georgia';c.fillText('Either party may terminate this agreement by giving',116,674);
        c.fillText('the other party thirty days’ written notice.',116,751);
        c.fillStyle='#5e6354';c.fillRect(116,870,1262,2);
        c.font='bold 52px Georgia';c.fillText('8.3    Notice',116,958);
        c.font='40px Georgia';c.fillText('All notices must be delivered in writing.',116,1040);
        c.font='28px monospace';c.fillText('SAMPLE DOCUMENT',116,1149);
    });
    const flat=top(leaf,sheet,0,.065,0,6.18,4.9);
    flat.material.transparent=false;flat.material.depthWrite=true;
    box(leaf,gold,3.34,.01,-.39,.6,.083,.75,.03);
    label(leaf,'8.2',3.37,.055,-.39,.48,.26,'#342511');
    const stacks=[];
    for(const side of [-1,1]){
        for(let i=0;i<13;i++){
            const pg=group();
            const z=(i%3-1)*.058;
            box(pg,i%4===0?tan:ivory,0,0,z,5.57,.054,4.51,.018);
            for(let n=0;n<13;n++)box(pg,i%4===0?green:steel,(n%4===3?-.75:0),.03,-1.72+n*.28,n%4===3?2.86:4.39,.004,.039);
            box(pg,i%3===0?green:gold,side*2.68,.02,-1.85+i*.29,.49,.06,.26,.016);
            batch(pg);stacks.push({pg,i,side});
        }
    }
    const query=group();
    box(query,ink,0,0,0,6.72,.17,1.56,.066);
    box(query,green,0,.085,0,6.59,.043,1.46,.02);
    box(query,gold,-3.12,.113,0,.042,.02,1.12);
    label(query,'SEARCH',-2.44,.116,-.394,1,.25,'#ffd894');
    label(query,'end the agreement early',0,.116,.16,6.12,.48,'#fff9ed','Arial',500);
    for(const x of [-3.32,3.32])cyl(query,gold,x,.02,0,.07,.15);
    const reader=group();
    torus(reader,ink,0,0,0,1.14,.086);torus(reader,gold,0,.062,0,1.13,.071);
    torus(reader,steel,0,.088,0,1.029,.027);
    for(let i=0;i<84;i++){
        const a=i*tau/84;
        const tick=box(reader,i%7===0?dark:tan,Math.sin(a)*1.14,.134,Math.cos(a)*1.14,.016,.012,i%7===0?.093:.037);
        tick.rotation.y=a;
    }
    const handle=group(reader);handle.rotation.y=-.34;
    cyl(handle,gold,1.46,.025,0,.113,.68).rotation.z=Math.PI/2;
    cyl(handle,ink,2.78,.025,0,.175,2.23).rotation.z=Math.PI/2;
    for(let i=0;i<22;i++)cyl(handle,i%7===0?gold:green,1.78+i*.092,.025,0,.18,.032).rotation.z=Math.PI/2;
    cyl(handle,gold,3.94,.025,0,.176,.15).rotation.z=Math.PI/2;
    batch(reader);batch(base);
    const magnified=k.own(sheet.clone());magnified.needsUpdate=true;
    const detail=mesh(reader,new T.CircleGeometry(1.05,88),k.own(new T.MeshBasicMaterial({map:magnified,toneMapped:false})),0,.054,0,false);
    detail.rotation.x=-Math.PI/2;
    const lens=mesh(reader,new T.SphereGeometry(1.033,64,24),metal(0xcedacd,.88,.12,{transparent:true,opacity:.12,depthWrite:false}),0,.075,0,false);
    lens.scale.y=.12;
    const shadow=shade(leaf,0,.07,0,3.22,3.22,.48);
    const mark=box(leaf,amber,-2.95,.074,-.35,.043,.01,.65);
    return {
        keys:[[0,0,1.04,0,10.52,-.16,1.04],[2.75,-.7,.67,-.1,10.48,.13,.83],[5.1,-.48,.16,-.09,8.15,.12,1.13],[7.3,.65,.19,-.19,6.5,-.07,1.17],[10.05,-.99,.21,-.23,6.96,.04,1.34],[11.94,-1.89,.19,-.35,5.82,-.11,1.32],[13.92,-.13,.11,.01,9.68,-.24,1.18]],
        animate(t){
            const show=windowed(t,2.85,5.45,13.93,15.58);
            const retract=windowed(t,2.05,3.67,14.3,15.93);
            query.position.set(0,1.67+.78*retract,-7*retract);
            query.visible=retract<.98;
            leaf.position.y=show*.69;
            for(const {pg,i,side} of stacks){
                const opened=windowed(t,.58+i*.164,2.89+i*.172,13.74+(12-i)*.076,15.02+(12-i)*.076);
                pg.position.set(side*(1.79+i*.159+opened*(3.66+.045*i)),.23+i*.068+.55*Math.sin(Math.PI*opened),side*(.04+.13*opened));
                pg.rotation.set(.005*i*side,side*(i-6)*(.009+.029*opened),side*(.075+.36*opened+.17*Math.sin(Math.PI*opened)));
            }
            const focus=windowed(t,5.29,7.45,12.28,13.95);
            const localX=5.4-4.87*focus-1.36*windowed(t,7.45,9.56,12.25,13.9)-1.32*windowed(t,10.4,11.8,12.39,13.94);
            const localZ=-.35+.86*(1-focus)-.64*windowed(t,5.67,6.93,7.04,8.36);
            reader.visible=focus>.31;reader.position.set(localX,leaf.position.y+.29+.28*(1-focus),localZ);
            shadow.visible=focus>.55;shadow.position.set(localX+.09,.071,localZ+.095);
            magnified.repeat.set(2.1/6.18/1.43,2.1/4.90/1.43);
            magnified.offset.set(.5+localX/6.18-magnified.repeat.x/2,.5-localZ/4.90-magnified.repeat.y/2);
            mark.scale.z=.05+.95*ease(t,4,5);
        }
    };
}


