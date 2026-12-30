use crate::art::{icon, study};
use gloo_events::EventListener;
use web_sys::wasm_bindgen::JsCast;
use web_sys::{
    FocusOptions, HtmlElement, ScrollBehavior, ScrollIntoViewOptions, ScrollLogicalPosition,
};
use yew::prelude::*;

pub fn window() -> web_sys::Window {
    web_sys::window().unwrap()
}

fn hash() -> String {
    window().location().hash().unwrap_or_default()
}

fn focus(target: &HtmlElement) {
    let options = FocusOptions::new();
    options.set_prevent_scroll(true);
    let _ = target.focus_with_options(&options);
}

pub fn navigate() {
    let raw = hash();
    let Ok(id) = js_sys::decode_uri_component(raw.strip_prefix('#').unwrap_or(&raw)) else {
        return;
    };
    if let Some(target) = window()
        .document()
        .unwrap()
        .get_element_by_id(&String::from(id))
    {
        if let Ok(el) = target.clone().dyn_into::<HtmlElement>() {
            focus(&el);
        }
        target.scroll_into_view();
    }
}

#[derive(Properties, PartialEq)]
pub struct RowProps {
    pub id: AttrValue,
    pub index: usize,
    pub label: Html,
    #[prop_or_default]
    pub artwork: Option<Html>,
    pub children: Children,
}

#[component]
pub fn Row(props: &RowProps) -> Html {
    let fragment = format!("#{}", props.id);
    let open = use_state_eq(|| hash() == fragment);
    let trigger = use_node_ref();
    {
        let open = open.clone();
        use_effect_with(fragment, move |fragment| {
            let fragment = fragment.clone();
            let listener = EventListener::new(&window(), "hashchange", move |_| {
                if hash() == fragment {
                    open.set(true);
                }
            });
            move || drop(listener)
        });
    }
    let close = {
        let open = open.clone();
        let trigger = trigger.clone();
        Callback::from(move |()| {
            open.set(false);
            if let Some(el) = trigger.cast::<HtmlElement>() {
                focus(&el);
                let options = ScrollIntoViewOptions::new();
                options.set_block(ScrollLogicalPosition::Nearest);
                el.scroll_into_view_with_scroll_into_view_options(&options);
            }
        })
    };
    let onkeydown = {
        let close = close.clone();
        let expanded = *open;
        Callback::from(move |event: KeyboardEvent| {
            if expanded && event.key() == "Escape" {
                close.emit(());
            }
        })
    };
    let toggle = {
        let open = open.clone();
        let trigger = trigger.clone();
        Callback::from(move |_| {
            if !*open
                && let Some(el) = trigger.cast::<HtmlElement>()
                && el.get_bounding_client_rect().bottom()
                    > window().inner_height().unwrap().as_f64().unwrap() * 0.6
            {
                let reduced = window()
                    .match_media("(prefers-reduced-motion: reduce)")
                    .ok()
                    .flatten()
                    .is_some_and(|m| m.matches());
                let options = ScrollIntoViewOptions::new();
                options.set_block(ScrollLogicalPosition::Start);
                options.set_behavior(if reduced {
                    ScrollBehavior::Instant
                } else {
                    ScrollBehavior::Smooth
                });
                el.scroll_into_view_with_scroll_into_view_options(&options);
            }
            open.set(!*open);
        })
    };
    let detail = format!("{}-detail", props.id);
    let delay = -((props.index as i32 * 7 + 6) % 29);
    html! {
        <article class="row" {onkeydown}>
            <h3>
                <button ref={trigger} id={props.id.clone()} class="ticker" aria-expanded={open.to_string()}
                    aria-controls={detail.clone()} onclick={toggle}>
                    <span class="track" style={format!("animation-delay: {delay}s;")}>
                        // CSS translates one eighth of the track for a seamless loop.
                        {for (0..8).map(|i|html!{<span aria-hidden={(i>0).to_string()} class="copy">{props.label.clone()}</span>})}
                    </span>
                </button>
            </h3>
            <div class="detail" id={detail} hidden={!*open}>
                if *open {
                    <button class="close" aria-label="Close details" onclick={close.reform(|_|())}>{icon("x",34)}</button>
                    {props.artwork.clone().unwrap_or_else(||study(props.index))}
                    <div class="bio">{for props.children.iter()}</div>
                }
            </div>
        </article>
    }
}
