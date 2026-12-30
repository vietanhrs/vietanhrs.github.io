use serde::Deserialize;
use std::collections::HashMap;

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Portfolio {
    #[serde(rename = "CV_URL")]
    pub cv: String,
    pub marks: HashMap<String, String>,
    pub sections: Vec<(String, String)>,
    pub skills: Vec<(String, String)>,
    pub experiences: Vec<Experience>,
    pub achievements: Vec<Achievement>,
    pub laptops: Vec<Laptop>,
    pub keyboards: Vec<Keyboard>,
    pub iot_items: Vec<Device>,
    pub social_links: Vec<Link>,
}

pub fn load() -> Portfolio {
    serde_json::from_str(include_str!("portfolio.json")).expect("invalid portfolio data")
}

#[derive(Deserialize)]
pub struct Link {
    pub name: String,
    pub url: String,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Experience {
    pub id: String,
    pub mark: String,
    pub title: String,
    pub period: String,
    pub organization: String,
    pub organization_url: Option<String>,
    pub description: String,
    pub skills: Vec<String>,
    #[serde(default)]
    pub highlights: Vec<String>,
    #[serde(default)]
    pub products: Vec<Link>,
    pub starts_at: Option<f64>,
    pub current_period: Option<String>,
    pub current_description: Option<String>,
}

impl Experience {
    pub fn copy_at(&self, now: f64) -> (&str, &str) {
        if self.starts_at.is_some_and(|start| now < start) {
            (&self.period, &self.description)
        } else {
            (
                self.current_period.as_deref().unwrap_or(&self.period),
                self.current_description
                    .as_deref()
                    .unwrap_or(&self.description),
            )
        }
    }
    pub fn matches(&self, list: &str) -> bool {
        self.skills
            .iter()
            .any(|s| list.split(" · ").any(|item| item == s) || list.starts_with(&format!("{s} /")))
    }
}

#[derive(Deserialize)]
pub struct Achievement {
    pub title: String,
    pub year: String,
    pub description: String,
    pub r#type: String,
    #[serde(default)]
    pub skills: Vec<String>,
    pub link: Option<String>,
    #[serde(flatten)]
    pub art: Art,
}
#[derive(Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Art {
    Mark(String),
    Medal {
        prize: String,
        category: String,
        location: String,
    },
}

#[derive(Deserialize)]
pub struct Laptop {
    pub name: String,
    pub os: String,
    pub cpu: String,
    pub ram: String,
    pub storage: String,
    pub gpu: String,
}
#[derive(Deserialize)]
pub struct Keyboard {
    pub name: String,
    pub details: Option<String>,
}
#[derive(Deserialize)]
pub struct Device {
    pub name: String,
    pub description: String,
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn start_boundary() {
        let p = load();
        let e = &p.experiences[0];
        let start = e.starts_at.unwrap();
        assert_eq!(start, 1788746400000.);
        assert_eq!(
            e.copy_at(start - 1.).1,
            "Joining WorldQuant as an Engineer."
        );
        assert_eq!(
            e.copy_at(start),
            (
                "September 2026 - now",
                "Working at WorldQuant as an Engineer."
            )
        );
    }
    #[test]
    fn content_and_links() {
        let p = load();
        assert_eq!(p.achievements.len(), 9);
        assert_eq!(p.experiences.len(), 7);
        for e in &p.experiences {
            assert!(p.marks.contains_key(&e.mark));
        }
        for a in &p.achievements {
            if let Art::Mark(m) = &a.art {
                assert!(p.marks.contains_key(m));
            }
        }
        assert!(
            p.experiences
                .iter()
                .find(|e| e.id == "robotics")
                .unwrap()
                .matches("ROS / ROS 2")
        );
        assert!(!p.experiences[1].matches("Type"));
    }
}
