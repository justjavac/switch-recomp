const UPSTREAM_ORIGIN = "https://denohub.com";

export async function onRequest(context) {
  const slug = context.params.slug;
  if (!slug || slug.includes("/") || slug.includes("..")) {
    return new Response("Not Found", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  try {
    const upstreamUrl = new URL(`/series/${encodeURIComponent(slug)}`, UPSTREAM_ORIGIN);
    const res = await fetch(upstreamUrl.toString(), { headers: { Accept: "text/html" } });
    const headers = new Headers();
    headers.set("Content-Type", res.headers.get("Content-Type") || "text/html; charset=utf-8");
    headers.set("Cache-Control", "public, max-age=600, s-maxage=86400, stale-while-revalidate=604800");
    headers.set("X-Content-Type-Options", "nosniff");
    return new Response(context.request.method === "HEAD" ? null : res.body, {
      status: res.status,
      headers,
    });
  } catch {
    return new Response("Bad Gateway", {
      status: 502,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
}
