import { readFileSync, writeFileSync } from "node:fs";
const b64 = readFileSync("vendor/space-sdk.tgz.b64", "utf8").replace(/\s+/g, "");
writeFileSync("vendor/space-sdk.tgz", Buffer.from(b64, "base64"));
