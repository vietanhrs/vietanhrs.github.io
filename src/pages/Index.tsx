import { useCallback, useEffect, useRef, useState } from "react";
import { experiences, achievements, laptops, keyboards, iotItems, socialLinks, CV_URL, roleIds } from "@/lib/portfolio";
const chapters = [
    { title: "Every request has a source.", text: "A small model. Eight workers. One observer. Send a request, follow its path, account for every response.", note: "01 / An ordinary system", label: "Expected responses", value: "08", className: "baseline" },
    { title: "Expected: 8. Recorded: 9.", text: "No retries were recorded. One response had no source.", note: "02 / An inconsistency", label: "Recorded responses", value: "09", className: "anomaly" },
    { title: "It arrived first.", text: "We removed the queue. Replaced the clock. Ran the model again. The ninth response was already there, waiting for a request we had not yet sent.", note: "03 / Reproduction", label: "Order of events", value: "Response → Request", className: "reproduction" },
    { title: "Nothing was connected.", text: "We disconnected the observer. The count increased.", note: "04 / Isolation", label: "Workers / responses", value: "00 / 10", className: "isolation" },
    { title: "We had drawn it wrong.", text: "These were not connections. They were corridors. The space between the nodes was not empty. It was a room we had never included in the model.", note: "05 / A different scale", label: "The diagram is a floor plan", value: "", className: "threshold" },
    { title: "The lights continue behind it.", text: "What looked like the end of the corridor had no door. No surface. The light continued on either side. Something was standing between the model and its observer.", note: "06 / Negative space", label: "No further measurement", value: "", className: "presence" },
    { title: "It needed a witness.", text: "Not another worker. Not another connection. The empty source field was never an error. It was a place being kept open.", note: "07 / Acknowledgment", label: "The observer is part of the model", value: "", className: "witness" },
];
function Architecture({ dark = false }: {
    dark?: boolean;
}) {
    return <svg className={dark ? "architecture dark-architecture" : "architecture"} viewBox="0 0 600 540" fill="none" aria-hidden="true"><defs><linearGradient id="slab" x2="1" y2="1"><stop stopColor="#f8f6ed"/><stop offset="1" stopColor="#c5cec0"/></linearGradient></defs><g stroke="currentColor" strokeWidth="1"><path d="M60 330 300 470 540 330 300 190Z" fill="url(#slab)"/><path d="M60 330v28l240 140 240-140v-28M300 470v28"/><path d="M100 265 300 380 500 265 300 150Z" fill="url(#slab)"/><path d="M100 265v25l200 115 200-115v-25M300 380v25"/><path d="M150 205 300 290 450 205 300 120Z" fill="url(#slab)"/><path d="M150 205v23l150 85 150-85v-23M300 290v23"/><path d="M245 160v-60l55-32 55 32v60l-55 32Z" fill="#39584c"/><path d="m245 100 55 32 55-32M300 132v60" stroke="#e5e9d7"/><path d="M300 30v30M70 400 25 425M530 400l45 25" strokeDasharray="3 6"/><path d="m194 350 105 61 105-61M200 220l100 58 100-58" opacity=".4"/></g><g fill="currentColor" fontSize="10" letterSpacing="2"><text x="318" y="45">INTENT</text><text x="420" y="182">INTERFACE</text><text x="440" y="310">SYSTEM</text><text x="34" y="470">FIG. 01 — FROM COMPLEXITY TO CLARITY</text></g></svg>;
}
function Corridor() {
 return <div className="corridor" aria-hidden="true"><picture><source media="(max-width: 600px)" srcSet="/corridor-portrait.webp"/><img src="/corridor-landscape.webp" alt="" width="1600" height="1000" loading="lazy"/></picture><div className="scene-haze"/></div>;
}
export default function Index() {
    const [plain, setPlain] = useState(() => { try {
        return localStorage.getItem("portfolio-plain") === "true" || matchMedia("(prefers-reduced-motion: reduce)").matches;
    }
    catch {
        return true;
    } });
    const [chapter, setChapter] = useState(0);
    const returnRef = useRef<HTMLButtonElement>(null);
    const exit = useCallback(() => { setChapter(0); setPlain(true); try {
        localStorage.setItem("portfolio-plain", "true");
    }
    catch { /* Optional persistence. */ } requestAnimationFrame(() => { document.getElementById("story-choice")?.scrollIntoView(); returnRef.current?.focus({ preventScroll: true }); }); }, []);
    useEffect(() => { const key = (e: KeyboardEvent) => { if (e.key === "Escape" && !plain)
        exit(); }; window.addEventListener("keydown", key); return () => window.removeEventListener("keydown", key); }, [plain, exit]);
    useEffect(() => { const go = () => { let id = location.hash.slice(1); try {
        id = decodeURIComponent(id);
    }
    catch { /* Invalid fragments are harmless. */ } const el = document.getElementById(id); if (el) {
        el.scrollIntoView();
        el.focus({ preventScroll: true });
    } }; go(); window.addEventListener("hashchange", go); return () => window.removeEventListener("hashchange", go); }, []);
    useEffect(() => {
        if (plain) { setChapter(0); return; }
        let frame = 0;
        const update = () => {
            frame = 0;
            const story = document.querySelector<HTMLElement>('.story');
            if (!story) return;
            const bounds = story.getBoundingClientRect();
            if (bounds.top >= innerHeight * .5 || bounds.bottom <= 0) { setChapter(0); return; }
            let next = 0;
            for (const section of story.querySelectorAll<HTMLElement>('[data-chapter]')) {
                if (section.getBoundingClientRect().top <= innerHeight * .5) next = Number(section.dataset.chapter);
            }
            setChapter(next);
        };
        const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
        update();
        window.addEventListener('scroll', schedule, { passive: true });
        window.addEventListener('resize', schedule);
        window.addEventListener('hashchange', schedule);
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener('scroll', schedule);
            window.removeEventListener('resize', schedule);
            window.removeEventListener('hashchange', schedule);
        };
    }, [plain]);
    return <><a className="skip-link" href="#main">Skip to portfolio</a><header className="site-header"><a className="wordmark" href="#fastfetch" aria-label="Trần Việt Anh, home">va<span> / </span></a><nav aria-label="Main navigation"><a href="#experiences">Experience</a><a href="#links">Contact</a><a href={CV_URL}>Résumé ↗</a></nav><button className="mode-button" onClick={() => { if (!plain)
        exit();
    else {
        setChapter(0); setPlain(false);
        try {
            localStorage.setItem("portfolio-plain", "false");
        }
        catch { /* Optional persistence. */ }
    } }} aria-pressed={plain}>{plain ? "Story off · enable" : "Plain portfolio"}</button></header>
 <main id="main" tabIndex={-1}>
 <section id="fastfetch" className="hero shell" tabIndex={-1}><div className="eyebrow">Trần Việt Anh <span>Hanoi, Vietnam</span></div><div className="hero-grid"><div><p className="kicker">Engineer / Problem solver</p><h1>Making complex<br />things <em>work.</em></h1><p className="hero-description">I build thoughtful web applications and connect the systems behind them. From the smallest interaction to the bigger picture.</p><div className="hero-links"><a className="button" href="#experiences">Explore my work <span>↘</span></a><a href={CV_URL}>Read résumé ↗</a></div></div><div className="hero-art"><Architecture /><span className="art-caption">Clarity is an engineering decision.</span></div></div><div className="hero-footer"><p><span className="status-dot"/> Front-end Engineer at <a href="#worldquant">WorldQuant</a></p><p>Web applications · System design · Product delivery</p><a href="#experiences" aria-label="Scroll to experience">Scroll to explore ↓</a></div></section>
 <section className="shell work-section" id="experiences" tabIndex={-1}><div className="section-heading"><p className="kicker">01 / Selected experience</p><h2>Built across disciplines.<br /><em>Connected by curiosity.</em></h2></div><p className="section-intro">Front-end engineering today. A foundation in robotics, blockchain, and research. I like the problems that live between systems.</p><nav className="role-index" aria-label="Career roles">{experiences.map((e, i) => <a key={roleIds[i]} href={"#" + roleIds[i]}>{e.organization === "Faculty of Finance & Banking - UEB - VNU" ? "DeFi research" : e.organization}</a>)}</nav><div className="career-log">{experiences.map((e, i) => { const started = !e.startsAt || Date.now() >= e.startsAt; return <article className="role" id={roleIds[i]} tabIndex={-1} key={roleIds[i]}><div className="role-meta"><span className="index-number">{String(i + 1).padStart(2, "0")}</span><p>{started ? (e.currentPeriod ?? e.period) : e.period}</p><span className="category">{e.type}</span></div><div><h3>{e.organization}</h3><p className="role-title">{e.title}</p><p>{started ? (e.currentDescription ?? e.description) : e.description}</p>{e.highlights && <ul className="highlights">{e.highlights.map(h => <li key={h}>{h}</li>)}</ul>}<p className="skill-line">{e.skills.join(" · ")}</p><div className="record-links">{e.organizationUrl && <a href={e.organizationUrl}>{e.organization} ↗</a>}{e.products?.map(p => <a key={p.name} href={p.url}>{p.name} ↗</a>)}</div></div></article>; })}</div></section>
 <section className="credentials shell" id="achievements" tabIndex={-1}><div className="section-heading"><p className="kicker">02 / Milestones</p><h2>A practice of <em>learning.</em></h2></div><ol className="award-register">{achievements.map((a, i) => <li key={i}><span>{a.year}</span><div><h3>{a.title}</h3><p>{a.description}</p>{a.skills && <p className="skill-line">{a.skills.join(" · ")}</p>}{a.link && <a href={a.link}>Verify certificate ↗</a>}</div></li>)}</ol></section>
 <section className="shell toolkit" id="skills" tabIndex={-1}><p className="kicker">03 / Working vocabulary</p><h2>Different tools.<br /><em>The same intent.</em></h2><div className="skill-grid">{[["Interfaces", "React · TypeScript · Angular · Node.js · Kotlin"], ["Architecture", "System Design · Micro-frontends · SPA/MPA · CI/CD"], ["Distributed systems", "Rust · Solidity · Ethereum · Avalanche · Terra · Polygon"], ["Research", "Python · GraphQL · DeFi Research · Data Analysis"], ["Robotics & learning", "ROS / ROS 2 · TensorFlow · OpenCV · C++ · Deep Learning"], ["Beyond software", "Business Development · Digital Presence · Operations"]].map(([a, b]) => <div key={a}><h3>{a}</h3><p>{b}</p></div>)}</div></section>
 <section className="shell workbench" id="gear" tabIndex={-1}><p className="kicker">04 / The workbench</p><details><summary>The things I build with <span>2 laptops / 7 keyboards / 2 embedded devices ＋</span></summary><h3>Laptops</h3><div className="gear-grid">{laptops.map(l => <article key={l.name}><h4>{l.name}</h4><dl>{Object.entries(l).filter(([k]) => k !== "name").map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></article>)}</div><h3>Keyboards</h3><ul className="inventory">{keyboards.map(k => <li key={k.name}>{k.name}{k.details && <p>{k.details}</p>}</li>)}</ul><h3>Embedded devices</h3><ul className="inventory">{iotItems.map(i => <li key={i.name}>{i.name}<p>{i.description}</p></li>)}</ul></details></section>
 <section className="shell contact" id="links" tabIndex={-1}><p className="kicker">05 / Get in touch</p><h2>Good work begins<br />with a <em>conversation.</em></h2><div className="contact-links">{socialLinks.map(l => <a key={l.name} href={l.url}>{l.name} ↗</a>)}</div><div id="cv" tabIndex={-1}><a className="button" href={CV_URL}>Read full résumé ↗</a> <a href={CV_URL} download>Download PDF ↓</a></div></section>
 <section className="story-choice shell" id="story-choice"><div><p className="kicker">06 / Method notes</p><h2>Follow the response.</h2><p>A model is useful only if we can account for what it returns.</p><p className="content-note">Fictional systems study, not employment or a real incident. Optional suspense; no sound or flashing. Escape exits. Reduced motion defaults to plain.</p></div><button ref={returnRef} className="button" onClick={() => { if (!plain)
        exit();
    else {
        setChapter(0); setPlain(false);
        try {
            localStorage.setItem("portfolio-plain", "false");
        }
        catch { /* Optional persistence. */ }
    } }}>{plain ? "Enable fictional study ↓" : "Skip study · plain portfolio"}</button></section>
 {!plain && <section className={"story stage-" + chapter} aria-label="The ninth response — fictional systems study"><div className="scene"><Corridor /></div><div className="story-chapters">{chapters.map((c, i) => <section className={"chapter " + c.className} data-chapter={i} id={"chapter-" + i} key={c.note}><div className="chapter-copy">{i < 5 && <p className="kicker">{c.note}</p>}<h2>{c.title}</h2>{i < 5 && <p>{c.text}</p>}{i < 4 && <div className="measurement"><span>{c.label}</span>{c.value && <strong>{c.value}</strong>}</div>}{i === 0 && <div className="node-diagram" aria-hidden="true">{Array.from({ length: 8 }, (_, n) => <i key={n}/>)}<span>observer</span></div>}</div></section>)}<div className="image-hold" aria-hidden="true"/><section className="chapter release" data-chapter={7} id="chapter-7"><div className="chapter-copy"><p className="kicker">08 / Containment</p><h2>Do not send<br />another request.</h2><p className="end-note">End of fictional systems study.</p><button className="button" onClick={exit}>Return to the portfolio ↑</button><a href="#links">Contact Việt Anh ↗</a></div></section></div></section>}
 <footer className="site-footer shell"><a href="#fastfetch">Trần Việt Anh ↑</a><p>Engineer. Problem solver. Always learning.</p><span id="help">Native scrolling. No tricks with your device.</span><span id="theme"/></footer>
 </main></>;
}
