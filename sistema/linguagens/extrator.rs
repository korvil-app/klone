// K-LONE extrator em Rust (usa curl do sistema)
fn main(){let url=std::env::args().nth(1).unwrap_or("https://example.com".into());std::process::Command::new("curl").args(["-s",&format!("https://r.jina.ai/{url}")]).status().unwrap();}
