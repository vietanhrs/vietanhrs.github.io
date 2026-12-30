use crate::data::Portfolio;
use yew::prelude::*;

// Lucide 0.462.0, see LUCIDE-LICENSE.
pub fn icon(name: &str, size: u32) -> Html {
    let paths = match name {
        "x" => html! {<><path d="M18 6 6 18"/><path d="m6 6 12 12"/></>},
        "pause" => {
            html! {<><rect x="14" y="4" width="4" height="16" rx="1"/><rect x="6" y="4" width="4" height="16" rx="1"/></>}
        }
        "play" => html! {<polygon points="6 3 20 12 6 21 6 3"/>},
        "arrow-left" => html! {<><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></>},
        "arrow-right" => html! {<><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></>},
        _ => unreachable!(),
    };
    html! {<svg xmlns="http://www.w3.org/2000/svg" width={size.to_string()} height={size.to_string()} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={if size==34 {"1"}else{"2"}} stroke-linecap="round" stroke-linejoin="round" class={format!("lucide lucide-{name}")}>{paths}</svg>}
}

pub fn mark(p: &Portfolio, file: &str) -> Html {
    let dark = matches!(
        file,
        "worldquant.png" | "teko.png" | "toeic.svg" | "vmo.png"
    );
    html! {<img class={if dark{"mark dark"}else{"mark"}} src={format!("/marks/{file}")} alt={format!("{} logo",p.marks[file])}/>}
}

pub fn study(index: usize) -> Html {
    html! {
        <svg aria-hidden="true" class="study" viewBox="0 0 400 500">
            <rect width="400" height="500" fill="currentColor" opacity=".05"/>
            <g transform={format!("rotate({} 200 250)",index*29)} fill="none" stroke="currentColor" stroke-width="1.2">
                {for (0..56).map(|i|html!{
                    <ellipse cx="200" cy="250" rx={(44.+i as f64*1.35).to_string()} ry={(178-i).to_string()}
                        transform={format!("rotate({} 200 250)",(i*(2+index%6)) as f64*0.75)}/>
                })}
            </g>
        </svg>
    }
}

pub fn medal(index: usize, prize: &str, category: &str, location: &str, year: &str) -> Html {
    let (rank, shade, base, light) = match prize {
        "First" => ("1", "#996016", "#ffdb68", "#fff4bf"),
        "Second" => ("2", "#697d92", "#c1cedc", "#f9fdff"),
        _ => ("3", "#904222", "#e69762", "#ffdbb1"),
    };
    let id = format!("medal-{index}");
    let metal = format!("url(#{id})");
    html! {
        <svg class="medal" viewBox="0 0 320 310" role="img"
            aria-label={format!("{prize} Prize · {category} · {location} · {year}")}
            text-anchor="middle" font-weight="500" letter-spacing="1">
            <defs>
                <linearGradient id={id} x2="85%" y2="100%">
                    <stop stop-color={shade}/>
                    <stop offset=".27" stop-color={light}/>
                    <stop offset=".5" stop-color={base}/>
                    <stop offset=".72" stop-color={light}/>
                    <stop offset="1" stop-color={shade}/>
                </linearGradient>
            </defs>
            {for [-1,1].into_iter().map(|side|html!{
                <g transform={format!("translate(160) scale({side} 1)")}>
                    <path fill={if side==1 {"#fe5222"}else{"#be3119"}} d="M-19 57 17 0H61L18 71Z"/>
                    <path stroke="#ffb35b" stroke-width="4" d="M51 0 10 67 M26 0 -12 62"/>
                </g>
            })}
            <circle cx="160" cy="68" r="17" fill="none" stroke={metal.clone()} stroke-width="7"/>
            <g transform="translate(160 155)">
                <circle cy="5" r="85" fill={shade}/>
                <circle r="85" fill={metal}/>
                <circle r="79" fill="none" stroke={shade} stroke-width="4" stroke-dasharray="1 4"/>
                <circle r="73" fill="none" stroke={shade}/>
                <circle r="68" fill="none" stroke={light} stroke-width="2"/>
                <g fill="#271e1b">
                    <text y="-36" font-size="15">{year.to_owned()}</text>
                    <text y="23" font-family="Georgia, serif" font-size="76" font-weight="bold">{rank}</text>
                    <text y="47" font-size="13" font-weight="700">{format!("{} PRIZE",prize.to_uppercase())}</text>
                    <path d="M-56 0l5-7 5 7-5 7zM46 0l5-7 5 7-5 7z"/>
                </g>
            </g>
            <text x="160" y="267" fill="white" font-size="18">{location.to_owned()}</text>
            <text x="160" y="291" fill={light} font-size="14">{category.to_uppercase()}</text>
        </svg>
    }
}
