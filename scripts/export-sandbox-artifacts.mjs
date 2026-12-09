// Copies the compiled contract bytecode into the website's sandbox.
// Run after changing the contracts:  cd research/mmf-tokenization/prototype/contracts && forge build
// then:  npm run sandbox:artifacts
import fs from "node:fs";
const out = "research/mmf-tokenization/prototype/contracts/out/";
const code = (n) => JSON.parse(fs.readFileSync(`${out}${n}.sol/${n}.json`, "utf8")).bytecode.object.replace(/^0x/, "");
fs.writeFileSync("lib/research/sandbox/artifacts.json", JSON.stringify({ naira: code("TestNaira"), fund: code("PlaygroundFund") }));
console.log("wrote lib/research/sandbox/artifacts.json");
