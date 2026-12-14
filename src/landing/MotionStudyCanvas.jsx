import { useLayoutEffect, useRef } from 'react';
import { buildScene, duration } from './mechanisms';

// The film and the interactive view share a camera path. Inspection offsets the
// authored shot, so dragging, pausing or seeking always keeps the action in view.
export default function MotionStudyCanvas({ studyId, playing, seek, onReady, onProgress, captureMode=false }) {
    const element = useRef(null);
    const latest = useRef(null);
    const engine = useRef(null);
    useLayoutEffect(() => { latest.current = { onReady, onProgress, playing }; });

    useLayoutEffect(() => {
        const el = element.current;
        const scene = buildScene(el, studyId);
        let t = 0, last = 0, update = 0, frame = 0, zoom = 1, yaw = 0, pitch = 0;
        let grab = null, pinch = 0;
        const pointers = new Map();
        const limit = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
        const draw = () => scene.draw(t, yaw, pitch, zoom);
        function request() {
            if (!frame) frame = requestAnimationFrame(paint);
        }
        function paint(now) {
            frame = 0;
            if (latest.current.playing) {
                t = (t + (last ? Math.min((now-last)/1000, .1) : 0)) % duration;
                if (now-update>85) { latest.current.onProgress(t); update=now; }
                request();
            }
            last = now;
            draw();
        }
        function fit() {
            const width = Math.max(1, el.clientWidth), height = Math.max(1, el.clientHeight);
            const ratio = Math.min(window.devicePixelRatio||1, 1.75, 1664/width);
            scene.resize(Math.round(width*ratio),Math.round(height*ratio));
            request();
        }
        function reset() { yaw=0;pitch=0;zoom=1;request(); }
        function adjust(x, y, factor=1) {
            yaw=limit(yaw+x,-1.22,1.22);pitch=limit(pitch+y,-.56,.65);
            zoom=limit(zoom*factor,.65,1.8);request();
        }
        function distance() {
            const [a,b] = [...pointers.values()];
            return Math.hypot(a.x-b.x,a.y-b.y);
        }
        function down(e) {
            if (e.button!==0) return;
            el.setPointerCapture(e.pointerId);
            pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
            grab={x:e.clientX,y:e.clientY};
            if (pointers.size===2) pinch=distance();
        }
        function move(e) {
            if (!pointers.has(e.pointerId)) return;
            pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
            if (pointers.size===2) {
                const d=distance();
                if (pinch>0) adjust(0,0,d/pinch);
                pinch=d;
            } else if (grab) {
                adjust((grab.x-e.clientX)*2.8/el.clientWidth,(e.clientY-grab.y)*1.42/el.clientHeight);
            }
            grab={x:e.clientX,y:e.clientY};
        }
        function release(e) {
            pointers.delete(e.pointerId);
            grab=[...pointers.values()][0]||null;
        }
        function wheel(e) {
            if (document.activeElement!==el || e.ctrlKey) return;
            e.preventDefault();
            adjust(0,0,Math.exp(-e.deltaY*.0011));
        }
        function key(e) {
            const actions={ArrowLeft:[-.1,0],ArrowRight:[.1,0],ArrowDown:[0,-.09],ArrowUp:[0,.09],'+':[0,0,1.1],'=':[0,0,1.1],'-':[0,0,1/1.1]};
            if (e.key==='Home'||e.key==='0') reset();
            else if(Object.hasOwn(actions,e.key))adjust(...actions[e.key]);
            else return;
            e.preventDefault();
        }
        const handlers={pointerdown:down,pointermove:move,pointercancel:release,pointerup:release,keydown:key,dblclick:reset,wheel};
        for(const [event,fn] of Object.entries(handlers)) el.addEventListener(event,fn,{passive:false});
        const observer=new ResizeObserver(fit); observer.observe(el);
        engine.current={
            sync(position){if(position)t=position.time;last=0;request();},
            zoom(factor){adjust(0,0,factor);},reset
        };
        fit(); draw();
        latest.current.onReady({duration});
        if (captureMode) el.renderAt = value => { t=value;draw(); };
        return () => {
            cancelAnimationFrame(frame);observer.disconnect();
            for (const [event,fn] of Object.entries(handlers)) el.removeEventListener(event,fn);
            scene.dispose();engine.current=null;delete el.renderAt;
        };
    },[studyId,captureMode]);

    useLayoutEffect(() => { engine.current?.sync(seek); }, [seek]);
    useLayoutEffect(() => { engine.current?.sync(null); }, [playing]);

    return (
        <div className="ms-canvas">
            <canvas ref={element} tabIndex={0} aria-label="Interactive mechanism. Drag or use arrow keys to orbit, plus and minus to zoom, Home to reset." />
            {!captureMode && <div className="ms-view-tools" role="group" aria-label="Camera">
                <button type="button" onClick={()=>engine.current?.zoom(1/1.14)} aria-label="Zoom out">−</button>
                <button type="button" onClick={()=>engine.current?.zoom(1.14)} aria-label="Zoom in">+</button>
                <button type="button" onClick={()=>engine.current?.reset()}>Reset view</button>
            </div>}
        </div>
    );
}
