mod art;
mod data;
mod row;

use art::{icon, mark, medal};
use data::{Art, Portfolio};
use gloo_events::EventListener;
use row::{Row, navigate, window};
use std::sync::LazyLock;
use web_sys::HtmlDialogElement;
use yew::prelude::*;

static SITE: LazyLock<Portfolio> = LazyLock::new(data::load);

#[component]
fn Header() -> Html {
    let dialog = use_node_ref();
    let show = {
        let dialog = dialog.clone();
        Callback::from(move |_| {
            if let Some(el) = dialog.cast::<HtmlDialogElement>() {
                let _ = el.show_modal();
            }
        })
    };
    let close = {
        let dialog = dialog.clone();
        Callback::from(move |_| {
            if let Some(el) = dialog.cast::<HtmlDialogElement>() {
                el.close();
            }
        })
    };
    html! {
        <header id="fastfetch">
            <h1><a href="#fastfetch">{"Trần Việt Anh"}</a></h1>
            <button class="menu" aria-label="Open navigation" aria-haspopup="dialog" onclick={show}/>
            <dialog ref={dialog} aria-label="Portfolio navigation">
                <button class="close" aria-label="Close navigation" onclick={close.clone()}>{icon("x",24)}</button>
                <nav>
                    {for SITE.sections.iter().map(|(id,label)|html!{
                        <a href={format!("#{id}")} onclick={close.clone()}>{label}</a>
                    })}
                </nav>
            </dialog>
        </header>
    }
}

fn experience() -> Html {
    let now = js_sys::Date::now();
    html! {
        <section class="experience" id="experiences" tabindex="-1">
            <div class="intro">
                <h2>{"My Experience"}</h2>
                <p>{"I’m an engineer in Hanoi, Vietnam, with a background in robotics and decentralized finance."}</p>
            </div>
            {for SITE.experiences.iter().enumerate().map(|(index,e)|{
                let (period,description)=e.copy_at(now);
                let logo=mark(&SITE,&e.mark);
                let artwork=if e.id=="tvm" {
                    html!{<figure>{logo}<figcaption>{"OODLZ · Product at TVM Digital"}</figcaption></figure>}
                }else{logo};
                let label=html!{<>
                    <strong>{&e.organization}</strong>
                    <span class="title">{" "}{&e.title}</span>
                    <span class="period">{" "}{period}</span>
                </>};
                html!{
                    <Row {index} id={e.id.clone()} {label} {artwork}>
                        <h4>{&e.organization}</h4>
                        <p class="meta">{&e.title}{" · "}{period}</p>
                        <p>{description}</p>
                        {for e.highlights.iter().map(|h|html!{<p>{h}</p>})}
                        <p class="tools">{e.skills.join(" · ")}</p>
                        if let Some(url)=&e.organization_url {
                            <a href={url.clone()}>{&e.organization}{" ↗"}</a>
                        }
                        {for e.products.iter().map(|p|html!{<a href={p.url.clone()}>{&p.name}{" ↗"}</a>})}
                    </Row>
                }
            })}
        </section>
    }
}

fn achievement(i: usize) -> Html {
    let a = &SITE.achievements[i];
    html! {
        <article key={i}>
            <small>{&a.year}{" / "}{&a.r#type}</small>
            <h3>{&a.title}</h3>
            <p>{&a.description}</p>
            if !a.skills.is_empty(){<p>{a.skills.join(" · ")}</p>}
            if let Some(link)=&a.link {<a href={link.clone()}>{"Verify certificate ↗"}</a>}
            {match &a.art{
                Art::Mark(file)=>mark(&SITE,file),
                Art::Medal{prize,category,location}=>medal(i,prize,category,location,&a.year)
            }}
        </article>
    }
}

#[component]
fn Achievements() -> Html {
    let slide = use_state(|| 0usize);
    let total = SITE.achievements.len();
    let go = |step: usize| {
        let slide = slide.clone();
        Callback::from(move |_| slide.set((*slide + step) % total))
    };
    html! {
        <section id="achievements" tabindex="-1">
            <h2>{"Achievements"}</h2>
            <p>{"From programming competitions to professional certifications."}</p>
            <div class="controls">
                <button aria-label="Previous achievement" onclick={go(total-1)}>{icon("arrow-left",24)}</button>
                <span>{format!("{} / {total}",*slide+1)}</span>
                <button aria-label="Next achievement" onclick={go(1)}>{icon("arrow-right",24)}</button>
            </div>
            <div class="progress">
                <div style={format!("width: {}%; transform: translateX({}%);",100./total as f64,*slide*100)}/>
            </div>
            <div class="slides" aria-live="polite">
                {for [*slide,(*slide+1)%total].into_iter().map(achievement)}
            </div>
        </section>
    }
}

fn label(area: &str, list: &str) -> Html {
    html! {<><strong>{area.to_owned()}</strong>{" "}{list.to_owned()}</>}
}

fn skills() -> Html {
    html! {
        <section id="skills" tabindex="-1">
            <div class="intro">
                <h2>{"Skills"}</h2>
                <p>{"Tools and techniques I’ve used across projects."}</p>
            </div>
            {for SITE.skills.iter().enumerate().map(|(index,(area,list))|html!{
                <Row id={area.to_lowercase()} {index} label={label(area,list)}>
                    <h4>{area}</h4>
                    <p>{list}</p>
                    {for SITE.experiences.iter().filter(|e|e.matches(list)).map(|e|html!{
                        <a href={format!("#{}",e.id)}>{&e.organization}{" →"}</a>
                    })}
                </Row>
            })}
        </section>
    }
}

fn workbench() -> Html {
    let laptops = SITE
        .laptops
        .iter()
        .map(|l| l.name.as_str())
        .collect::<Vec<_>>()
        .join(" · ");
    let keyboards = SITE
        .keyboards
        .iter()
        .take(2)
        .map(|k| k.name.as_str())
        .collect::<Vec<_>>()
        .join(" · ");
    let devices = SITE
        .iot_items
        .iter()
        .map(|d| d.name.as_str())
        .collect::<Vec<_>>()
        .join(" · ");
    html! {
        <section id="gear" tabindex="-1">
            <div class="intro">
                <h2>{"Workbench"}</h2>
                <p>{"The hardware I use for development and experiments."}</p>
            </div>
            <Row id="laptops" index={0} label={label("Laptops",&laptops)}>
                {for SITE.laptops.iter().map(|l|html!{
                    <div>
                        <h4>{&l.name}</h4>
                        <p>{format!("{} · {} · {} · {} · {}",l.os,l.cpu,l.ram,l.storage,l.gpu)}</p>
                    </div>
                })}
            </Row>
            <Row id="keyboards" index={1} label={label("Keyboards",&keyboards)}>
                <h4>{"Keyboards"}</h4>
                {for SITE.keyboards.iter().map(|k|html!{
                    <p>{&k.name}if let Some(details)=&k.details {{" — "}{details}}</p>
                })}
            </Row>
            <Row id="devices" index={2} label={label("Embedded devices",&devices)}>
                <h4>{"Embedded devices"}</h4>
                {for SITE.iot_items.iter().map(|d|html!{<p>{&d.name}{" — "}{&d.description}</p>})}
            </Row>
        </section>
    }
}

fn footer() -> Html {
    let links = &SITE.social_links;
    let email = links
        .iter()
        .find(|l| l.name == "Email")
        .map(|l| l.url.clone());
    html! {
        <footer id="links" tabindex="-1">
            <a class="cta" href={email}>{"Get in touch"}</a>
            <div class="columns">
                <a class="brand" href="#fastfetch">{"Trần Việt Anh"}</a>
                <div>
                    <h2>{"Contact"}</h2>
                    {for links.iter().filter_map(|l|{
                        let text=l.url.strip_prefix("tel:").or_else(||l.url.strip_prefix("mailto:"))?;
                        Some(html!{<a href={l.url.clone()}>{text}</a>})
                    })}
                    <p>{"Hanoi, Vietnam"}</p>
                </div>
                <div>
                    <h2>{"Elsewhere"}</h2>
                    {for links.iter().filter(|l|l.url.starts_with("https:")).map(|l|html!{
                        <a href={l.url.clone()}>{&l.name}{" ↗"}</a>
                    })}
                </div>
                <div id="cv" tabindex="-1">
                    <h2>{"Résumé"}</h2>
                    <a href={SITE.cv.clone()}>{"View résumé ↗"}</a>
                    <a href={SITE.cv.clone()} download="">{"Download PDF ↓"}</a>
                    <a href="#fastfetch">{"Back to top ↑"}</a>
                </div>
            </div>
        </footer>
    }
}

#[component]
fn App() -> Html {
    let paused = use_state(|| false);
    use_effect_with((), |_| {
        navigate();
        let listener = EventListener::new(&window(), "hashchange", |_| navigate());
        move || drop(listener)
    });
    if window().location().pathname().unwrap_or_default() != "/" {
        return html! {
            <main class="not-found">
                <h1>{"404 — path not found"}</h1>
                <p>{"This page is not in the portfolio."}</p>
                <a href="/">{"Return to portfolio →"}</a>
            </main>
        };
    }
    let toggle = {
        let paused = paused.clone();
        Callback::from(move |_| paused.set(!*paused))
    };
    html! {<>
        <a class="skip" href="#main">{"Skip to portfolio"}</a>
        <Header/>
        <main id="main" tabindex="-1" class={if *paused {"paused"}else{""}}>
            <button class="motion" aria-label={if *paused {"Resume scrolling"}else{"Pause scrolling"}} onclick={toggle}>
                {icon(if *paused {"play"}else{"pause"},17)}
            </button>
            {experience()}
            <Achievements/>
            {skills()}
            {workbench()}
        </main>
        {footer()}
    </>}
}

fn main() {
    let root = window()
        .document()
        .unwrap()
        .get_element_by_id("root")
        .unwrap();
    yew::Renderer::<App>::with_root(root).render();
}
