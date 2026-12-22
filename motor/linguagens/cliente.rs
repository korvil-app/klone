// K-MOTOR cliente Rust (sem crates): rustc cliente.rs && ./cliente https://exemplo.com
use std::io::{Read, Write};
use std::net::TcpStream;
fn main() {
    let url = std::env::args().nth(1).unwrap_or("https://example.com".into());
    let corpo = format!(r#"{{"url":"{}","modo":"auto","maxPaginas":12}}"#, url);
    let mut s = TcpStream::connect("127.0.0.1:4317").expect("K-MOTOR desligado");
    write!(s, "POST /clonar HTTP/1.1\r\nHost: localhost\r\nContent-Type: application/json\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{}", corpo.len(), corpo).unwrap();
    let mut resposta = String::new();
    s.read_to_string(&mut resposta).unwrap();
    println!("{}", resposta);
}
