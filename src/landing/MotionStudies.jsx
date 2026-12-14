import { Component, lazy, Suspense, useEffect, useId, useRef, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Pause, Play, RotateCcw } from 'lucide-react';
import './landing.css';
import './motion-studies.css';

const MotionStudyCanvas = lazy(() => import('./MotionStudyCanvas'));

const STUDIES = [
    {
        id: 'payroll',
        name: "Payroll request R-042",
        moments: [0.6, 4.9, 9.85, 11.72],
        shortName: "Payroll",
        client: 'Global HR platform',
        title: "What if a payroll request times out?",
        project: 'Integration across payroll providers',
        description: "The payment might have gone through even if the reply never arrived. Watch what happens when the same request comes back.",
        mechanism: "Both slips carry the reference R-042. The first passes through the press. The retry stops there while the amber signal points back to the recorded result.",
        material: "The counter stays at one. The press illustrates how our integration prevents a repeat request from creating a second payment.",
        caption: "Look for the matching references on the two slips.",
        alt: "A payroll press stamps slip R-042 once. An identical reference arrives marked Retry and the payment counter stays at one.",
        beats: ["Request arrives", "Payment recorded", "Same reference", "One payment"],
        stack: 'Python, FastAPI and Google Cloud',
    },
    {
        id: 'legal',
        name: "Clause 8.2",
        moments: [1.12, 5.09, 8.48, 11.84],
        shortName: "Legal search",
        client: 'Legal-tech B2B',
        title: "From plain English to clause 8.2",
        project: 'Search across case law and contracts',
        description: "A lawyer searches for “end the agreement early”. The relevant clause is filed under “Termination”.",
        mechanism: "The archive opens at the matching section. The lens moves from the words in the result to the clause number in the original agreement.",
        material: "The search combines exact word matches with meaning. A lawyer can read the surrounding terms before using the result.",
        caption: "Follow the highlighted passage back to its source.",
        alt: "An archive opens to a sample agreement. A brass magnifying glass passes over the highlighted termination clause and stops at section 8.2.",
        beats: ["Search phrase", "Source opens", "Matching text", "Clause number"],
        stack: 'Pinecone, pgvector and LangChain',
    },
    {
        id: 'edge',
        name: "Event review",
        moments: [0.8, 3.92, 7.36, 12.85],
        shortName: "Monitoring",
        client: 'Fintech',
        title: "One outlier in a live data stream",
        project: 'Monitoring financial events',
        description: "A financial platform checks events as they arrive. Watch the amber signal separate from the stream for an operator to review.",
        mechanism: "Each pin represents part of an incoming signal. The scanner picks out an unusual reading and sends a marker to the review station.",
        material: "The other pins keep moving. The operator can investigate the event while new data continues to arrive.",
        caption: "The surrounding signals keep moving during review.",
        alt: "A scanner passes over a moving field of metal pins. An amber outlier rises and a marker travels to a separate review socket.",
        beats: ["Live stream", "Local check", "Outlier found", "Operator review"],
        stack: 'Kinesis, Kafka and ONNX',
    },
];

function useReducedMotion() {
    const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    useEffect(() => {
        const media = window.matchMedia('(prefers-reduced-motion: reduce)');
        const update = () => setReduced(media.matches);
        media.addEventListener('change', update);
        return () => media.removeEventListener('change', update);
    }, []);
    return reduced;
}

class SceneBoundary extends Component {
    state = { failed: false };

    static getDerivedStateFromError() { return { failed: true }; }

    componentDidCatch(error) { this.props.onFailure(error); }

    render() { return this.state.failed ? null : this.props.children; }
}

function Chapters({ study, time, scrub, disabled }) {
    const active = Math.max(0,study.moments.findLastIndex(t => t <= time + 0.025));
    return (
        <div className="ms-chapters" role="group" aria-label="Jump to a moment in the animation">
            {study.beats.map((item, index) =>
                <button type="button" key={item} disabled={disabled} aria-current={active === index ? 'step' : undefined}
                    onClick={() => scrub({ target: { value: study.moments[index] } })}>
                    {item}
                </button>
            )}
        </div>
    );
}

function InteractivePlayer({ study }) {
    const captureMode = new URLSearchParams(window.location.search).get('capture') === '1';
    const stage = useRef(null);
    const [visible, setVisible] = useState(false);
    const [entered, setEntered] = useState(false);
    const [hidden, setHidden] = useState(() => document.hidden);
    const [enabled, setEnabled] = useState(true);
    const [intent, setIntent] = useState('auto');
    const [ready, setReady] = useState(false);
    const [failure, setFailure] = useState(false);
    const [posterFailure, setPosterFailure] = useState(false);
    const [time, setTime] = useState(0);
    const [duration, setDuration] = useState(16);
    const [seek, setSeek] = useState(null);
    const reducedMotion = useReducedMotion();
    const timelineId = useId();
    const mountScene = !failure && (captureMode || enabled || (entered && !reducedMotion));
    const playing = !captureMode && mountScene && visible && !hidden && (intent === 'play' || (intent === 'auto' && !reducedMotion));

    useEffect(() => {
        const updateVisibility = () => setHidden(document.hidden);
        document.addEventListener('visibilitychange', updateVisibility);
        const observer = new IntersectionObserver(([entry]) => {
            const isVisible = entry.isIntersecting && entry.intersectionRatio >= 0.1;
            setVisible(isVisible);
            if (isVisible) setEntered(true);
        }, { threshold: [0, 0.1] });
        observer.observe(stage.current);
        return () => {
            observer.disconnect();
            document.removeEventListener('visibilitychange', updateVisibility);
        };
    }, []);

    function playOrPause() {
        setEnabled(true);
        setIntent(playing ? 'pause' : 'play');
    }

    function replay() {
        setEnabled(true);
        setIntent('play');
        setTime(0);
        setSeek({ time: 0 });
    }

    function scrub(event) {
        const next = Number(event.target.value);
        setEnabled(true);
        setIntent('pause');
        setTime(next);
        setSeek({ time: next });
    }

    function onReady(details) {
        setReady(true);
        if (details.duration > 0) setDuration(details.duration);
    }

    return (
        <figure className="ms-film" aria-label={`${study.name} interactive scene study`}>
            <div className="ms-stage" ref={stage}>
                {!posterFailure && <img className={`ms-poster${ready && mountScene ? ' ms-poster-covered' : ''}`} src={`/motion-studies/${study.id}.webp?v=mechanisms1`} alt={study.alt} width="1200" height="750" loading="lazy" onError={() => setPosterFailure(true)} />}
                {posterFailure && !ready && <div className="ms-still-fallback"><span>{study.name}</span><p>{study.caption}</p></div>}
                {mountScene && (
                    <SceneBoundary onFailure={() => setFailure(true)}>
                        <Suspense fallback={null}>
                            <MotionStudyCanvas studyId={study.id} playing={playing} seek={seek} onReady={onReady} onProgress={setTime} captureMode={captureMode} />
                        </Suspense>
                    </SceneBoundary>
                )}
                {mountScene && !ready && <div className="ms-scene-status" role="status">Opening the 3D study…</div>}
                {!mountScene && !failure && reducedMotion && <button className="ms-stage-play" type="button" onClick={playOrPause}><Play size={17} aria-hidden="true" /> Explore the 3D study</button>}
                {failure && <div className="ms-scene-status ms-scene-failed" role="status">3D is unavailable here. Choose Film to watch the same animation.</div>}
            </div>
            <figcaption className="ms-film-caption">
                <div className="ms-film-caption-copy"><span>{study.name}</span><p>{study.caption}</p></div>
                <div className="ms-player-controls" role="group" aria-label={`${study.name} playback`}>
                    <button type="button" disabled={failure} onClick={playOrPause} aria-label={`${playing ? 'Pause' : 'Play'} study: ${study.name}`}>{playing ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}{playing ? 'Pause' : 'Play'} study</button>
                    <button type="button" disabled={failure} onClick={replay} aria-label={`Replay study: ${study.name}`}><RotateCcw size={15} aria-hidden="true" />Replay</button>
                </div>
            </figcaption>
            <div className="ms-timeline">
                <label htmlFor={timelineId} className="ms-visually-hidden">Explore the {study.name} timeline</label>
                <input id={timelineId} type="range" min="0" max={Math.max(0.1, duration - 0.01)} step="0.05" value={Math.min(time, duration - 0.01)} onChange={scrub} disabled={failure} aria-valuetext={`${time.toFixed(1)} of ${duration.toFixed(0)} seconds`} />
                <span aria-hidden="true">{String(Math.floor(time)).padStart(2, '0')} / {duration.toFixed(0)} s</span>
            </div>
            <Chapters study={study} time={time} scrub={scrub} disabled={failure} />
        </figure>
    );
}

function FilmPlayer({ study }) {
    const stage = useRef(null);
    const player = useRef(null);
    const intent = useRef('auto');
    const pendingSeek = useRef(null);
    const reconcilePlayback = useRef(() => {});
    const requestSource = useRef(() => {});
    const [playing, setPlaying] = useState(false);
    const [ready, setReady] = useState(false);
    const [failed, setFailed] = useState(false);
    const [posterFailure, setPosterFailure] = useState(false);
    const [blocked, setBlocked] = useState(false);
    const [time, setTime] = useState(0);
    const [duration, setDuration] = useState(16);
    const timelineId = useId();

    useEffect(() => {
        const video = player.current;
        const media = window.matchMedia('(prefers-reduced-motion: reduce)');
        let visible = false;
        let sourceLoaded = false;
        let mounted = true;
        let unavailable = false;
        let attempt = 0;

        function loadSource() {
            if (sourceLoaded || !mounted || unavailable) return;
            sourceLoaded = true;
            video.src = `/motion-studies/${study.id}.mp4?v=mechanisms1`;
            video.load();
        }

        function wantsPlayback() {
            return mounted && visible && !document.hidden && !unavailable
                && (intent.current === 'play' || (intent.current === 'auto' && !media.matches));
        }

        function reconcile() {
            const activeAttempt = ++attempt;
            if (!wantsPlayback()) { video.pause(); return; }
            loadSource();
            video.play()?.then(() => {
                if (!mounted || !wantsPlayback()) video.pause();
            }).catch((error) => {
                if (mounted && activeAttempt === attempt && error.name !== 'AbortError') setBlocked(true);
            });
        }

        function onError() {
            unavailable = true;
            attempt += 1;
            video.pause();
            setPlaying(false);
            setReady(false);
            setFailed(true);
        }

        requestSource.current = loadSource;
        reconcilePlayback.current = reconcile;
        video.addEventListener('error', onError);
        document.addEventListener('visibilitychange', reconcile);
        media.addEventListener('change', reconcile);
        const observer = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting && entry.intersectionRatio >= 0.1;
            reconcile();
        }, { threshold: [0, 0.1] });
        observer.observe(stage.current);
        return () => {
            mounted = false;
            attempt += 1;
            observer.disconnect();
            document.removeEventListener('visibilitychange', reconcile);
            media.removeEventListener('change', reconcile);
            video.removeEventListener('error', onError);
            video.pause();
            video.removeAttribute('src');
            video.load();
            reconcilePlayback.current = () => {};
            requestSource.current = () => {};
        };
    }, [study]);

    function toggle() {
        intent.current = playing ? 'pause' : 'play';
        if (playing) setTime(player.current.currentTime);
        setBlocked(false);
        reconcilePlayback.current();
    }

    function replay() {
        pendingSeek.current = 0;
        if (player.current.readyState > 0) player.current.currentTime = 0;
        setTime(0);
        setBlocked(false);
        intent.current = 'play';
        reconcilePlayback.current();
    }

    function scrub(event) {
        const next = Number(event.target.value);
        intent.current = 'pause';
        pendingSeek.current = next;
        player.current.pause();
        requestSource.current();
        if (player.current.readyState > 0) player.current.currentTime = next;
        setTime(next);
    }

    function metadata() {
        const video = player.current;
        if (!Number.isFinite(video.duration) || video.duration <= 0) return;
        setDuration(video.duration);
        if (pendingSeek.current !== null) {
            video.currentTime = Math.min(pendingSeek.current, Math.max(0, video.duration - 0.01));
            pendingSeek.current = null;
        }
    }

    return (
        <figure className="ms-film" aria-label={`${study.name} motion study`}>
            <div className="ms-stage" ref={stage}>
                {!posterFailure && <img className={`ms-poster${ready ? ' ms-poster-covered' : ''}`} src={`/motion-studies/${study.id}.webp?v=mechanisms1`} alt={study.alt} width="1200" height="750" loading="lazy" onError={() => setPosterFailure(true)} />}
                {posterFailure && !ready && <div className="ms-still-fallback"><span>{study.name}</span><p>{study.caption}</p></div>}
                <video ref={player} className={`ms-video${ready ? ' ms-video-ready' : ''}`} width="1200" height="750" preload="none" muted playsInline loop aria-hidden="true" onLoadedMetadata={metadata} onLoadedData={() => setReady(true)} onPlay={() => { setPlaying(true); setBlocked(false); }} onPause={() => setPlaying(false)} onTimeUpdate={() => { if (intent.current !== 'pause') setTime(player.current.currentTime); }} />
                {failed && <div className="ms-scene-status" role="status">{posterFailure ? 'The film and still view could not load. Explore 3D and the concept description remain available.' : 'The film could not load. The still view and Explore 3D remain available.'}</div>}
                {blocked && !failed && <div className="ms-scene-status" role="status">Press Play study to start the film.</div>}
            </div>
            <figcaption className="ms-film-caption"><div className="ms-film-caption-copy"><span>{study.name}</span><p>{study.caption}</p></div><div className="ms-player-controls" role="group" aria-label={`${study.name} playback`}><button type="button" onClick={toggle} disabled={failed} aria-label={`${playing ? 'Pause' : 'Play'} study: ${study.name}`}>{playing ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}{playing ? 'Pause' : 'Play'} study</button><button type="button" onClick={replay} disabled={failed} aria-label={`Replay study: ${study.name}`}><RotateCcw size={15} aria-hidden="true" />Replay</button></div></figcaption>
            <div className="ms-timeline"><label htmlFor={timelineId} className="ms-visually-hidden">Explore the {study.name} timeline</label><input id={timelineId} type="range" min="0" max={Math.max(0.1, duration - 0.01)} step="0.05" value={Math.min(time, duration - 0.01)} onChange={scrub} disabled={failed} aria-valuetext={`${time.toFixed(1)} of ${duration.toFixed(0)} seconds`} /><span aria-hidden="true">{String(Math.floor(time)).padStart(2, '0')} / {duration.toFixed(0)} s</span></div>
            <Chapters study={study} time={time} scrub={scrub} disabled={failed} />
        </figure>
    );
}

function StudyPlayer({ study }) {
    const captureMode = new URLSearchParams(window.location.search).get('capture') === '1';
    const [presentation, setPresentation] = useState(captureMode ? '3d' : 'film');
    return (
        <div className="ms-presentation">
            {!captureMode && <div className="ms-presentation-switch" role="group" aria-label="Study presentation"><button type="button" aria-pressed={presentation === 'film'} onClick={() => setPresentation('film')}>Film</button><button type="button" aria-pressed={presentation === '3d'} onClick={() => setPresentation('3d')}>Explore 3D</button>{presentation === '3d' && <span>Drag to rotate.</span>}</div>}
            {presentation === '3d' ? <InteractivePlayer study={study} /> : <FilmPlayer study={study} />}
        </div>
    );
}

function navigateStudies(event, index, tabs, select) {
    let next;
    if (event.key === 'ArrowRight') next = (index + 1) % STUDIES.length;
    else if (event.key === 'ArrowLeft') next = (index + STUDIES.length - 1) % STUDIES.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = STUDIES.length - 1;
    else return;
    event.preventDefault();
    select(next);
    tabs.current[next]?.focus();
}

export function CaseStudyShowcase() {
    const [active, setActive] = useState(0);
    const tabs = useRef([]);
    const id = useId();
    const study = STUDIES[active];
    return (
        <section className="ms-home-showcase" aria-labelledby={`${id}-heading`}>
            <div className="ms-showcase-toolbar">
                <h2 className="ms-showcase-label" id={`${id}-heading`}>Selected work</h2>
                <div className="ms-showcase-tabs" role="tablist" aria-label="Selected engineering work">{STUDIES.map((item, index) => <button ref={(element) => { tabs.current[index] = element; }} key={item.id} type="button" role="tab" id={`${id}-tab-${item.id}`} aria-controls={`${id}-panel`} aria-selected={active === index} tabIndex={active === index ? 0 : -1} onClick={() => setActive(index)} onKeyDown={(event) => navigateStudies(event, index, tabs, setActive)}>{item.shortName}</button>)}</div>
            </div>
            <div id={`${id}-panel`} className="ms-showcase-layout" role="tabpanel" aria-labelledby={`${id}-tab-${study.id}`} tabIndex={0}>
                <StudyPlayer key={study.id} study={study} />
                <aside className="ms-showcase-aside" aria-label={`${study.project} project context`}>
                    <p className="ms-showcase-client">{study.client}</p>
                    <h3>{study.project}</h3>
                    <p className="ms-showcase-brief">{study.description}</p>
                    <p className="ms-showcase-stack">{study.stack}</p>
                    <a className="ms-showcase-detail" href={`/motion-studies?study=${study.id}`}>Explore the motion study <ArrowUpRight size={15} aria-hidden="true" /></a>
                </aside>
            </div>
        </section>
    );
}

export default function MotionStudies() {
    const [active, setActive] = useState(() => {
        const requested = new URLSearchParams(window.location.search).get('study');
        return Math.max(0, STUDIES.findIndex((study) => study.id === requested));
    });
    const tabs = useRef([]);
    const id = useId();
    const study = STUDIES[active];
    useEffect(() => {
        const url = new URL(window.location.href);
        if (url.searchParams.get('study') === study.id) return;
        url.searchParams.set('study', study.id);
        window.history.replaceState(window.history.state, '', url);
    }, [study.id]);

    return (
        <div className="berix-site ms-page" data-theme="light">
            <a href="#motion-studies-main" className="berix-skip-link">Skip to the studies</a>
            <header className="ms-header">
                <a href="/" className="berix-wordmark" aria-label="Berix Systems home"><img src="/assets/mark.svg" width="36" height="40" alt="" /><span>Berix<br />Systems</span></a>
                <a className="ms-home-link" href="/#work"><ArrowLeft size={15} aria-hidden="true" /> Back to selected work</a>
            </header>
            <main id="motion-studies-main" className="ms-main" tabIndex={-1}>
                <div className="ms-index">
                    <h1>Inside the <span>software</span></h1>
                    <div className="ms-study-tabs" role="tablist" aria-label="Explore the three motion studies">{STUDIES.map((item, index) => <button ref={(element) => { tabs.current[index] = element; }} type="button" key={item.id} id={`${id}-tab-${item.id}`} role="tab" aria-controls={`${id}-panel`} aria-selected={active === index} tabIndex={active === index ? 0 : -1} onKeyDown={(event) => navigateStudies(event, index, tabs, setActive)} onClick={() => setActive(index)}><span><strong>{item.shortName}</strong></span></button>)}</div>
                </div>
                <section className="ms-study-panel" id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${study.id}`} tabIndex={0}>
                    <div className="ms-study-heading">
                        <h2>{study.title}</h2>
                        <p className="ms-study-description">{study.description}</p>
                        <p className="ms-example">Illustration with sample data</p>
                    </div>
                    <StudyPlayer key={study.id} study={study} />
                    <div className="ms-context">
                        <div className="ms-concept-description"><h3>How to read the animation</h3><p>{study.mechanism}</p><p>{study.material}</p></div>
                        <div className="ms-project-evidence"><h3>{study.project}</h3><p className="ms-project-meta">{study.stack}</p></div>
                    </div>
                </section>
            </main>
            <footer className="ms-footer"><span>Berix Systems</span><a href="/#contact">Start a project</a></footer>
        </div>
    );
}
