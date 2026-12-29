const D = `${import.meta.dir}/dist`;
const s = Bun.serve({
  port: Number(process.env.PORT ?? 3000),
  async fetch(r) {
    const p = decodeURIComponent(new URL(r.url).pathname);
    if (p.includes("..")) return new Response("Not found", { status: 404 });
    const f = Bun.file(D + (p === "/" ? "/index.html" : p));
    return (await f.exists()) ? new Response(f) : new Response("Not found", { status: 404 });
  },
});
console.log(`Built site: ${s.url}`);
