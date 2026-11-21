import { useEffect } from "react";
import { experiences, achievements, laptops, keyboards, iotItems, socialLinks, CV_URL, roleIds } from "@/lib/portfolio";

const sections = [["experiences", "experience.log"], ["achievements", "achievements.md"], ["skills", "skills.txt"], ["gear", "workbench.txt"], ["links", "contact.txt"], ["cv", "resume.pdf"]];
const palette = ["282828","cc241d","98971a","d79921","458588","b16286","689d6a","a89984","928374","fb4934","b8bb26","fabd2f","83a598","d3869b","8ec07c","ebdbb2"];
function Prompt({ children }: { children: React.ReactNode }) {
 return <div className="prompt"><span className="host">vietanh</span><span className="dim">@</span><span className="path">portfolio</span><span className="dim"> ~ </span><span className="symbol" aria-hidden="true">❯ </span><span>{children}</span></div>;
}
function Heading({id,children}: {id:string;children:React.ReactNode}) {
 return <h2 id={id} tabIndex={-1}><span className="dim" aria-hidden="true">## </span>{children}</h2>;
}
export default function Index() {
 useEffect(() => {
  const go = () => {
   let id = location.hash.slice(1);
   try { id = decodeURIComponent(id); } catch { return; }
   const target = document.getElementById(id);
   if (target) { target.scrollIntoView({block:'start'}); target.focus({preventScroll:true}); }
  };
  go(); window.addEventListener('hashchange',go);
  return () => window.removeEventListener('hashchange',go);
 }, []);
 return <><a className="skip-link" href="#main">Skip to portfolio details</a>
 <div className="terminal-window">
  <header className="titlebar"><span className="window-dots" aria-hidden="true"><i/><i/><i/></span><span>vietanh — ~/portfolio</span><span className="title-note" aria-hidden="true">⌘</span></header>
  <div className="panes">
   <aside className="profile-pane pane" aria-label="Profile and navigation" tabIndex={0}>
    <Prompt>profile</Prompt>
    <section id="fastfetch" tabIndex={-1} className="profile">
     <pre className="monogram" aria-hidden="true">{["+--------------------+", "|  v i e t a n h     |", "+--------------------+"].join(String.fromCharCode(10))}</pre>
     <h1>Trần Việt Anh</h1><p className="dim">──────────────────────────</p>
     <dl className="profile-fields"><div><dt>Role</dt><dd>Front-end Engineer</dd></div><div><dt>Team</dt><dd><a href="#worldquant">WorldQuant</a></dd></div><div><dt>Location</dt><dd>Hanoi, Vietnam</dd></div><div><dt>Focus</dt><dd>Web applications<br/>System design<br/>Product delivery</dd></div></dl>
     <div className="swatches" aria-hidden="true">{palette.map(c=><i key={c} style={{background:'#'+c}}/>)}</div>
    </section>
    <p className="intro">Engineer. Problem solver.<br/>Always learning.</p>
    <nav className="file-nav" aria-label="Portfolio sections"><p className="dim">~/portfolio/</p>{sections.map(([id,label],i)=><a href={'#'+id} key={id}><span aria-hidden="true" className="dim">{i===sections.length-1?'└──':'├──'} </span>{label}</a>)}</nav>
    <div className="profile-footer"><a href={CV_URL} download>Download résumé ↓</a><p className="dim">A portfolio, not a shell.<br/>Select a file to navigate.</p><p className="theme-note" id="theme" tabIndex={-1}>Gruvbox Dark / Source Code Pro</p><p id="help" tabIndex={-1} className="dim">Tab to links. Enter to open.<br/>Each desktop pane scrolls independently.</p></div>
   </aside>
   <main id="main" tabIndex={0} className="detail-pane pane" aria-label="Portfolio details">
    <Prompt>portfolio / experience.log</Prompt><p className="document-note">Professional experience, research &amp; things I build with.</p>
    <section aria-labelledby="experiences"><Heading id="experiences">Experience</Heading>
     <nav className="role-index" aria-label="Career roles">{experiences.map((e,i)=><a href={'#'+roleIds[i]} key={roleIds[i]}>{e.organization}</a>)}</nav>
     {experiences.map((e,i)=>{const started=!e.startsAt||Date.now()>=e.startsAt;return <article className="role" id={roleIds[i]} tabIndex={-1} key={roleIds[i]}><p className="record-meta"><span>[{String(i+1).padStart(2,'0')}]</span> {started?(e.currentPeriod??e.period):e.period} <span className="dim">/ {e.type}</span></p><h3>{e.organization}</h3><p className="role-title">{e.title}</p><p>{started?(e.currentDescription??e.description):e.description}</p>{e.highlights&&<ul className="highlights">{e.highlights.map(h=><li key={h}>{h}</li>)}</ul>}<p className="skill-line">{e.skills.join(' · ')}</p><div className="record-links">{e.organizationUrl&&<a href={e.organizationUrl}>{e.organization} ↗</a>}{e.products?.map(p=><a href={p.url} key={p.name}>{p.name} ↗</a>)}</div></article>})}
    </section>
    <section aria-labelledby="achievements"><Heading id="achievements">Achievements</Heading><ol className="award-register">{achievements.map((a,i)=><li key={i}><p className="record-meta">{a.year} <span className="dim">/ {a.type}</span></p><h3>{a.title}</h3><p>{a.description}</p>{a.skills&&<p className="skill-line">{a.skills.join(' · ')}</p>}{a.link&&<a href={a.link}>Verify certificate ↗</a>}</li>)}</ol></section>
    <section aria-labelledby="skills"><Heading id="skills">Skills</Heading><dl className="skills-list">{[['Interfaces','React · TypeScript · Angular · Kotlin'],['Systems','Node.js · Micro-frontends · SPA/MPA · CI/CD · System Design'],['Distributed','Rust · Solidity · Ethereum · Avalanche · Terra · Polygon'],['Research','Python · GraphQL · Data Analysis · DeFi Research'],['Robotics','ROS / ROS 2 · TensorFlow · OpenCV · C++ · Deep Learning'],['Business','Business Development · Digital Presence · Operations']].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></section>
    <section aria-labelledby="gear"><Heading id="gear">Workbench</Heading><h3 className="subheading">Laptops</h3><div className="gear-grid">{laptops.map(l=><article key={l.name}><h4>{l.name}</h4><dl>{Object.entries(l).filter(([k])=>k!=='name').map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></article>)}</div><h3 className="subheading">Keyboards</h3><ul className="inventory">{keyboards.map(k=><li key={k.name}>{k.name}{k.details&&<p className="dim">{k.details}</p>}</li>)}</ul><h3 className="subheading">Embedded devices</h3><ul className="inventory">{iotItems.map(i=><li key={i.name}>{i.name}<p className="dim">{i.description}</p></li>)}</ul></section>
    <section aria-labelledby="links"><Heading id="links">Contact</Heading><ul className="contact-list">{socialLinks.map(l=><li key={l.name}><a href={l.url}>{l.name} ↗</a></li>)}</ul></section>
    <section aria-labelledby="cv"><Heading id="cv">Résumé</Heading><div className="record-links"><a href={CV_URL}>Read full résumé ↗</a><a href={CV_URL} download>Download PDF ↓</a></div></section>
    <footer><a href="#fastfetch">Back to profile ↑</a><span className="dim">End of portfolio <span className="cursor" aria-hidden="true"> </span></span></footer>
   </main>
  </div>
 </div></>;
}
