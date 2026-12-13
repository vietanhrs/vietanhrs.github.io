import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Pause, Play, X } from "lucide-react";
import {
  experiences,
  achievements,
  laptops,
  keyboards,
  iotItems,
  socialLinks,
  CV_URL,
  marks,
} from "@/lib/portfolio";
import { CompetitionMedal } from "@/components/CompetitionMedal";

const sections = [
  ["experiences", "My Experience"],
  ["achievements", "Achievements"],
  ["skills", "Skills"],
  ["gear", "Workbench"],
  ["links", "Contact"],
  ["cv", "Résumé"],
];
const skills = [
  ["Interfaces", "React · TypeScript · Angular · Kotlin"],
  ["Systems", "Node.js · Micro-frontends · SPA/MPA · CI/CD · System Design"],
  ["Distributed", "Rust · Solidity · Ethereum · Avalanche · Terra · Polygon"],
  ["Research", "Python · GraphQL · Data Analysis · DeFi Research"],
  ["Robotics", "ROS / ROS 2 · TensorFlow · OpenCV · C++ · Deep Learning"],
  ["Business", "Business Development · Digital Presence · Operations"],
];

function Header() {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <header id="fastfetch">
      <h1>
        <a href="#fastfetch">Trần Việt Anh</a>
      </h1>
      <button
        className="menu"
        aria-label="Open navigation"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      />
      <dialog ref={dialog} aria-label="Portfolio navigation">
        <button
          className="close"
          aria-label="Close navigation"
          onClick={() => dialog.current?.close()}
        >
          <X />
        </button>
        <nav>
          {sections.map(([id, label]) => (
            <a key={id} href={"#" + id} onClick={() => dialog.current?.close()}>
              {label}
            </a>
          ))}
        </nav>
      </dialog>
    </header>
  );
}

function Mark({ file }: { file: keyof typeof marks }) {
  const dark = ["worldquant.png", "teko.png", "toeic.svg", "vmo.png"].includes(file);
  return (
    <img
      className={dark ? "mark dark" : "mark"}
      src={"/marks/" + file}
      alt={marks[file] + " logo"}
    />
  );
}

// Keep the original abstract artwork for the Workbench only.
function Study({ index }: { index: number }) {
  return (
    <svg aria-hidden="true" className="study" viewBox="0 0 400 500">
      <rect width="400" height="500" fill="currentColor" opacity=".05" />
      <g
        transform={`rotate(${index * 29} 200 250)`}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      >
        {Array.from({ length: 56 }, (_, i) => (
          <ellipse
            key={i}
            cx="200"
            cy="250"
            rx={44 + i * 1.35}
            ry={178 - i}
            transform={`rotate(${i * (2 + (index % 6)) * 0.75} 200 250)`}
          />
        ))}
      </g>
    </svg>
  );
}

function Row({
  id,
  index,
  label,
  artwork,
  children,
}: {
  id: string;
  index: number;
  label: ReactNode;
  artwork?: ReactNode;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(location.hash === "#" + id);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const reveal = () => {
      if (location.hash === "#" + id) setOpen(true);
    };
    window.addEventListener("hashchange", reveal);
    return () => window.removeEventListener("hashchange", reveal);
  }, [id]);
  function close() {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
    trigger.current?.scrollIntoView({ block: "nearest" });
  }
  return (
    <article
      className="row"
      onKeyDown={(e) => {
        if (open && e.key === "Escape") close();
      }}
    >
      <h3>
        <button
          ref={trigger}
          id={id}
          className="ticker"
          aria-expanded={open}
          aria-controls={id + "-detail"}
          onClick={() => {
            if (
              !open &&
              trigger.current &&
              trigger.current.getBoundingClientRect().bottom > window.innerHeight * 0.6
            ) {
              trigger.current.scrollIntoView({
                block: "start",
                behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
                  ? "instant"
                  : "smooth",
              });
            }
            setOpen(!open);
          }}
        >
          <span className="track" style={{ animationDelay: (-(index * 7 + 6) % 29) + "s" }}>
            {/* Eight equal copies; travel by exactly one to wrap without a jump. */}
            {Array.from({ length: 8 }, (_, i) => (
              <span key={i} aria-hidden={i > 0} className="copy">
                {label}
              </span>
            ))}
          </span>
        </button>
      </h3>
      <div className="detail" id={id + "-detail"} hidden={!open}>
        {open && (
          <>
            <button className="close" aria-label="Close details" onClick={close}>
              <X size={34} strokeWidth={1} />
            </button>
            {artwork ?? <Study index={index} />}
            <div className="bio">{children}</div>
          </>
        )}
      </div>
    </article>
  );
}

function Experience() {
  return (
    <section className="experience" id="experiences" tabIndex={-1}>
      <div className="intro">
        <h2>My Experience</h2>
        <p>
          I’m an engineer in Hanoi, Vietnam, with a background in robotics and
          decentralized finance.
        </p>
      </div>
      {experiences.map((e, index) => {
        const started = !e.startsAt || Date.now() >= e.startsAt;
        const period = started ? (e.currentPeriod ?? e.period) : e.period;
        return (
          <Row
            index={index}
            id={e.id}
            artwork={
              e.id === "tvm" ? (
                <figure>
                  <Mark file={e.mark} />
                  <figcaption>OODLZ · Product at TVM Digital</figcaption>
                </figure>
              ) : (
                <Mark file={e.mark} />
              )
            }
            key={e.id}
            label={
              <>
                <strong>{e.organization}</strong>
                <span className="title"> {e.title}</span>
                <span className="period"> {period}</span>
              </>
            }
          >
            <h4>{e.organization}</h4>
            <p className="meta">
              {e.title} · {period}
            </p>
            <p>{started ? (e.currentDescription ?? e.description) : e.description}</p>
            {e.highlights?.map((h) => (
              <p key={h}>{h}</p>
            ))}
            <p className="tools">{e.skills.join(" · ")}</p>
            {e.organizationUrl && <a href={e.organizationUrl}>{e.organization} ↗</a>}
            {e.products?.map((p) => (
              <a href={p.url} key={p.name}>
                {p.name} ↗
              </a>
            ))}
          </Row>
        );
      })}
    </section>
  );
}

function Achievements() {
  const [slide, setSlide] = useState(0);
  const total = achievements.length;
  const move = (step: number) => setSlide((slide + step + total) % total);
  return (
    <section id="achievements" tabIndex={-1}>
      <h2>Achievements</h2>
      <p>From programming competitions to professional certifications.</p>
      <div className="controls">
        <button aria-label="Previous achievement" onClick={() => move(-1)}>
          <ArrowLeft />
        </button>
        <span>
          {slide + 1} / {total}
        </span>
        <button aria-label="Next achievement" onClick={() => move(1)}>
          <ArrowRight />
        </button>
      </div>
      <div className="progress">
        <div style={{ width: 100 / total + "%", transform: `translateX(${slide * 100}%)` }} />
      </div>
      <div className="slides" aria-live="polite">
        {[slide, (slide + 1) % total].map((i) => {
          const a = achievements[i];
          return (
            <article key={i}>
              <small>
                {a.year} / {a.type}
              </small>
              <h3>{a.title}</h3>
              <p>{a.description}</p>
              {a.skills && <p>{a.skills.join(" · ")}</p>}
              {a.link && <a href={a.link}>Verify certificate ↗</a>}
              {"mark" in a ? (
                <Mark file={a.mark} />
              ) : (
                <CompetitionMedal {...a.medal} year={a.year} />
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}

function Workbench() {
  return (
    <section id="gear" tabIndex={-1}>
      <div className="intro">
        <h2>Workbench</h2>
        <p>The hardware I use for development and experiments.</p>
      </div>
      <Row
        id="laptops"
        index={0}
        label={
          <>
            <strong>Laptops</strong> {laptops.map((l) => l.name).join(" · ")}
          </>
        }
      >
        {laptops.map((l) => (
          <div key={l.name}>
            <h4>{l.name}</h4>
            <p>{[l.os, l.cpu, l.ram, l.storage, l.gpu].join(" · ")}</p>
          </div>
        ))}
      </Row>
      <Row
        id="keyboards"
        index={1}
        label={
          <>
            <strong>Keyboards</strong>{" "}
            {keyboards
              .slice(0, 2)
              .map((k) => k.name)
              .join(" · ")}
          </>
        }
      >
        <h4>Keyboards</h4>
        {keyboards.map((k) => (
          <p key={k.name}>
            {k.name}
            {k.details && " — " + k.details}
          </p>
        ))}
      </Row>
      <Row
        id="devices"
        index={2}
        label={
          <>
            <strong>Embedded devices</strong> {iotItems.map((i) => i.name).join(" · ")}
          </>
        }
      >
        <h4>Embedded devices</h4>
        {iotItems.map((i) => (
          <p key={i.name}>
            {i.name} — {i.description}
          </p>
        ))}
      </Row>
    </section>
  );
}

function Footer() {
  return (
    <footer id="links" tabIndex={-1}>
      <a className="cta" href={socialLinks.find((l) => l.name === "Email")?.url}>
        Get in touch
      </a>
      <div className="columns">
        <a className="brand" href="#fastfetch">
          Trần Việt Anh
        </a>
        <div>
          <h2>Contact</h2>
          {socialLinks
            .filter((l) => /^(tel|mailto):/.test(l.url))
            .map((l) => (
              <a key={l.name} href={l.url}>
                {l.url.split(":")[1]}
              </a>
            ))}
          <p>Hanoi, Vietnam</p>
        </div>
        <div>
          <h2>Elsewhere</h2>
          {socialLinks
            .filter((l) => l.url.startsWith("https:"))
            .map((l) => (
              <a key={l.name} href={l.url}>
                {l.name} ↗
              </a>
            ))}
        </div>
        <div id="cv" tabIndex={-1}>
          <h2>Résumé</h2>
          <a href={CV_URL}>View résumé ↗</a>
          <a href={CV_URL} download>
            Download PDF ↓
          </a>
          <a href="#fastfetch">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}

export default function Index() {
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const go = () => {
      let id;
      try {
        id = decodeURIComponent(location.hash.slice(1));
      } catch {
        return;
      }
      const target = document.getElementById(id);
      target?.focus({ preventScroll: true });
      target?.scrollIntoView();
    };
    go();
    window.addEventListener("hashchange", go);
    return () => window.removeEventListener("hashchange", go);
  }, []);
  return (
    <>
      <a className="skip" href="#main">
        Skip to portfolio
      </a>
      <Header />
      <main id="main" tabIndex={-1} className={paused ? "paused" : ""}>
        <button
          className="motion"
          aria-label={paused ? "Resume scrolling" : "Pause scrolling"}
          onClick={() => setPaused(!paused)}
        >
          {paused ? <Play size={17} /> : <Pause size={17} />}
        </button>
        <Experience />
        <Achievements />
        <section id="skills" tabIndex={-1}>
          <div className="intro">
            <h2>Skills</h2>
            <p>Tools and techniques I’ve used across projects.</p>
          </div>
          {skills.map(([area, list], index) => (
            <Row
              id={area.toLowerCase()}
              index={index}
              key={area}
              label={
                <>
                  <strong>{area}</strong> {list}
                </>
              }
            >
              <h4>{area}</h4>
              <p>{list}</p>
              {experiences
                .filter((e) =>
                  e.skills.some((s) => list.split(" · ").includes(s) || list.startsWith(s + " /")),
                )
                .map((e) => (
                  <a key={e.organization} href={"#" + e.id}>
                    {e.organization} →
                  </a>
                ))}
            </Row>
          ))}
        </section>
        <Workbench />
      </main>
      <Footer />
    </>
  );
}
