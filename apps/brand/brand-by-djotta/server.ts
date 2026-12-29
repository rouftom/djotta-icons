import page from "./index.html";
const s = Bun.serve({
  port: Number(process.env.PORT ?? 3000),
  development: { hmr: true, console: true },
  routes: { "/": page, "/assets/*": (r) => {
      const f = decodeURIComponent(new URL(r.url).pathname).slice("/assets/".length);
      return /^(logos\/)?[a-z0-9.-]+$/.test(f) ? new Response(Bun.file(`${import.meta.dir}/public/assets/${f}`)) : new Response("Not found", { status: 404 });
    } },
});
console.log(`Dev site: ${s.url}`);
