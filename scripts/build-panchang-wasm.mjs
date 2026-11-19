// Rust పంచాంగ engine ని WebAssembly గా build చేసి public/wasm/ లోకి కాపీ చేస్తుంది.
// ముందు ఒకసారి:  rustup target add wasm32-unknown-unknown
// తర్వాత:        npm run build:wasm      (Rust tests: npm run test:rust)
import { execSync } from "node:child_process";
import { copyFileSync, mkdirSync, statSync } from "node:fs";

const manifest = "rust/panchang/Cargo.toml";
execSync(`cargo build --release --target wasm32-unknown-unknown --manifest-path ${manifest}`, { stdio: "inherit" });
const src = "rust/panchang/target/wasm32-unknown-unknown/release/vs_panchang.wasm";
mkdirSync("public/wasm", { recursive: true });
copyFileSync(src, "public/wasm/vs_panchang.wasm");
console.log(`✓ public/wasm/vs_panchang.wasm (${statSync(src).size} bytes)`);
