import { mkdir, writeFile } from "node:fs/promises";
const sources = {
  "jon-snow": "https://upload.wikimedia.org/wikipedia/commons/2/29/Jon_Snow_and_Ghost.jpg",
  "daenerys-targaryen": "https://upload.wikimedia.org/wikipedia/commons/5/56/Daenerys.jpg",
  "tyrion-lannister": "https://art.ngfiles.com/images/330000/330237_3ike_got-fanart-tyrion-lannister.jpg",
  "grey-worm": "https://awoiaf.westeros.org/index.php/Special:Redirect/file/Grey_Worm.jpg"
};
await mkdir("public/portraits", {recursive:true});
const available = {};
for (const [key, url] of Object.entries(sources)) {
  try {
    const res = await fetch(url, {headers:{"User-Agent":"TribunalPortraitPreview/1.0"}});
    if (!res.ok || !res.headers.get("content-type")?.startsWith("image/")) throw new Error("not an image: "+res.status);
    const bytes = Buffer.from(await res.arrayBuffer());
    if (bytes.length < 1000) throw new Error("image too small");
    await writeFile("public/portraits/"+key+".jpg", bytes);
    available[key] = true;
  } catch (e) { console.warn("Portrait unavailable:", key, String(e)); }
}
await writeFile("src/components/portrait-assets.ts", "export const portraitAssets: Record<string, boolean> = "+JSON.stringify(available)+";\n");
