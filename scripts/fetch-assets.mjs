// Downloads the free (CC0) Poly Haven source assets used by the demo.
// Raw downloads go to assets-src/ (git-ignored); optimised output lives in public/.
// Uses curl.exe because Node's fetch times out on some Windows networks.
import { mkdir, readFile, access } from "node:fs/promises";
import { constants } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const src = path.join(root, "assets-src");
const models = ["ceramic_vase_01", "mid_century_lounge_chair", "brass_candleholders", "ceramic_pot", "calathea_orbifolia_01"];
const hdri = "spruit_sunrise";
const textures = {
  herringbone_parquet: ["Diffuse", "arm", "nor_gl"],
};

async function download(url, file) {
  try {
    await access(file, constants.F_OK);
    if (!file.includes(".tmp-")) {
      console.log("exists", path.relative(root, file));
      return;
    }
  } catch {
    // Download below.
  }
  await mkdir(path.dirname(file), { recursive: true });
  execFileSync("curl.exe", ["-L", "--fail", "--retry", "4", "--retry-all-errors", "--max-time", "180", "-sS", "-o", file, url], { stdio: "inherit" });
  console.log("saved", path.relative(root, file));
}

async function getJson(url) {
  const tmp = path.join(src, `.tmp-${Date.now()}.json`);
  await download(url, tmp);
  const data = JSON.parse(await readFile(tmp, "utf8"));
  return data;
}

for (const id of models) {
  const data = await getJson(`https://api.polyhaven.com/files/${id}`);
  const variant = data.gltf["1k"].gltf;
  const dir = path.join(src, "models", id);
  await download(variant.url, path.join(dir, `${id}.gltf`));
  for (const [relative, file] of Object.entries(variant.include)) {
    await download(file.url, path.join(dir, relative));
  }
}

const hdriData = await getJson(`https://api.polyhaven.com/files/${hdri}`);
await download(hdriData.hdri["1k"].hdr.url, path.join(src, "hdri", `${hdri}_1k.hdr`));

for (const [id, maps] of Object.entries(textures)) {
  const data = await getJson(`https://api.polyhaven.com/files/${id}`);
  for (const map of maps) {
    const file = data[map]["1k"].jpg;
    await download(file.url, path.join(src, "textures", id, path.basename(new URL(file.url).pathname)));
  }
}
