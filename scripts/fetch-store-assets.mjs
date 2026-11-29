// Fetches and optimises the CC0 / CC-BY models used by the Mtaani Supply Co.
// store. Raw downloads land in assets-src/store (git-ignored); the compressed,
// ready-to-ship output lands in public/models/store.
//
//   node scripts/fetch-store-assets.mjs            # download + compress
//   node scripts/fetch-store-assets.mjs --download # download only
//   node scripts/fetch-store-assets.mjs --compress # compress only
//
// Uses curl.exe because Node's fetch is unreliable on some Windows networks.
import { mkdir, access, readFile } from "node:fs/promises";
import { constants } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const src = path.join(root, "assets-src", "store");
const out = path.join(root, "public", "models", "store");
const cli = path.join(root, "node_modules", "@gltf-transform", "cli", "bin", "cli.js");

const args = new Set(process.argv.slice(2));
const doDownload = !args.has("--compress");
const doCompress = !args.has("--download");

/** Poly Pizza models: title, author and licence are recorded for CREDITS.md. */
export const POLY_PIZZA = {
  jacket: {
    slug: "eeKk3ObCbf",
    url: "https://static.poly.pizza/829bbd95-9d98-4093-97bd-14fd9717241c.glb",
    title: "Jacket",
    author: "Polygonal Mind",
    licence: "CC0 1.0",
    page: "https://poly.pizza/m/eeKk3ObCbf",
  },
  "tee-nour": {
    slug: "oZOt671DyI",
    url: "https://static.poly.pizza/466a6b4a-0689-4ec1-9df6-bd8859e37e85.glb",
    title: "T Shirt",
    author: "Nour",
    licence: "CC BY 3.0",
    page: "https://poly.pizza/m/oZOt671DyI",
  },
  cap: {
    slug: "aWxhfEnYwl",
    url: "https://static.poly.pizza/b50f564c-03d3-4a07-8817-199eb9d76fa0.glb",
    title: "Cap",
    author: "J-Toastie",
    licence: "CC BY 3.0",
    page: "https://poly.pizza/m/aWxhfEnYwl",
  },
  sneakers: {
    slug: "2cAXk_gG3Eh",
    url: "https://static.poly.pizza/adc3db5f-4ca5-475e-885a-d118bc7c608b.glb",
    title: "Sneakers",
    author: "Poly by Google",
    licence: "CC BY 3.0",
    page: "https://poly.pizza/m/2cAXk_gG3Eh",
  },
  mannequin: {
    slug: "tYwjQJvcFX",
    url: "https://static.poly.pizza/fe261e77-3225-4d40-be23-660bb7f9f721.glb",
    title: "Mannequin",
    author: "reyshapes",
    licence: "CC0 1.0",
    page: "https://poly.pizza/m/tYwjQJvcFX",
  },
  "record-player": {
    slug: "4-d0cvpHjpS",
    url: "https://static.poly.pizza/62d90933-fdf6-48df-a0e0-f79a0920fdc4.glb",
    title: "Record Player",
    author: "Poly by Google",
    licence: "CC BY 3.0",
    page: "https://poly.pizza/m/4-d0cvpHjpS",
  },
  speaker: {
    slug: "zOQOThSpuo",
    url: "https://static.poly.pizza/202d1d68-2821-4482-a349-d86983b02df7.glb",
    title: "Speaker",
    author: "iPoly3D",
    licence: "CC0 1.0",
    page: "https://poly.pizza/m/zOQOThSpuo",
  },
  "vinyl-stack": {
    slug: "7leUA3Sg4iV",
    url: "https://static.poly.pizza/1ffcb59a-5c3e-44a7-ab2d-da2abed18b25.glb",
    title: "Vinyl Stack",
    author: "TRASH-TANUKI",
    licence: "CC BY 3.0",
    page: "https://poly.pizza/m/7leUA3Sg4iV",
  },
  hanger: {
    slug: "hTpVcqXq4i",
    url: "https://static.poly.pizza/83631753-52ca-4726-8ca4-68815350093b.glb",
    title: "Hanger",
    author: "MilkAndBanana",
    licence: "CC0 1.0",
    page: "https://poly.pizza/m/hTpVcqXq4i",
  },
};

/** Poly Haven models: GLTF with external textures, all CC0. */
const POLY_HAVEN_MODELS = ["potted_plant_01", "vintage_suitcase", "Ottoman_01"];

/** 1 m tile-able terrazzo floor, CC0. */
const TERRAZZO = {
  diffuse: "https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/terrazzo_tiles/terrazzo_tiles_diff_1k.jpg",
  arm: "https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/terrazzo_tiles/terrazzo_tiles_arm_1k.jpg",
  normal: "https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/terrazzo_tiles/terrazzo_tiles_nor_gl_1k.jpg",
};

async function exists(file) {
  try {
    await access(file, constants.F_OK);
    return true;
  } catch {
    return false;
  }
}

async function download(url, file) {
  if (await exists(file)) {
    console.log("exists", path.relative(root, file));
    return;
  }
  await mkdir(path.dirname(file), { recursive: true });
  execFileSync(
    "curl.exe",
    ["-L", "--fail", "--retry", "3", "--max-time", "180", "-sS", "-o", file, url],
    { stdio: ["ignore", "inherit", "inherit"] },
  );
  console.log("downloaded", path.relative(root, file));
}

async function polyHavenFiles(id) {
  const meta = JSON.parse(
    execFileSync("curl.exe", [
      "-L",
      "--fail",
      "--max-time",
      "60",
      "-sS",
      `https://api.polyhaven.com/files/${id}`,
    ]),
  );
  const gltf = meta.gltf["1k"].gltf;
  const files = [{ url: gltf.url, file: path.join(src, "ph", id, `${id}.gltf`) }];
  for (const [relative, info] of Object.entries(gltf.include ?? {})) {
    files.push({ url: info.url, file: path.join(src, "ph", id, relative) });
  }
  return files;
}

function compress(input, output, { simplify = false, textureSize = 1024 } = {}) {
  const flags = [
    "optimize",
    input,
    output,
    "--compress",
    "meshopt",
    "--texture-compress",
    "webp",
    "--texture-size",
    String(textureSize),
  ];
  if (simplify) flags.push("--simplify", "true", "--simplify-error", "0.02");
  execFileSync(process.execPath, [cli, ...flags], { stdio: ["ignore", "ignore", "inherit"] });
  console.log("optimised", path.relative(root, output));
}

async function main() {
  await mkdir(path.join(src, "src"), { recursive: true });
  await mkdir(out, { recursive: true });

  if (doDownload) {
    for (const [name, item] of Object.entries(POLY_PIZZA)) {
      await download(item.url, path.join(src, "src", `${name}.glb`));
    }
    for (const id of POLY_HAVEN_MODELS) {
      for (const file of await polyHavenFiles(id)) {
        await download(file.url, file.file);
      }
    }
    for (const [name, url] of Object.entries(TERRAZZO)) {
      await download(url, path.join(src, "textures", `terrazzo-${name}.jpg`));
    }
  }

  if (doCompress) {
    for (const name of Object.keys(POLY_PIZZA)) {
      compress(
        path.join(src, "src", `${name}.glb`),
        path.join(out, `${name}.glb`),
      );
    }
    for (const id of POLY_HAVEN_MODELS) {
      compress(
        path.join(src, "ph", id, `${id}.gltf`),
        path.join(out, `${id}.glb`),
        { simplify: true, textureSize: 512 },
      );
    }
  }

  // Record what was used so the credit list never drifts from the files.
  const manifest = {
    generated: new Date().toISOString(),
    polyPizza: POLY_PIZZA,
    polyHavenModels: POLY_HAVEN_MODELS,
    floor: "Poly Haven — Terrazzo Tiles (CC0)",
  };
  await mkdir(path.join(src), { recursive: true });
  await (await import("node:fs/promises")).writeFile(
    path.join(src, "manifest.json"),
    JSON.stringify(manifest, null, 2),
  );
  console.log("done");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
