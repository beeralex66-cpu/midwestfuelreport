// Cedar Energy — Insights: article list (insights.html) and article pages (post.html)

const SLUG_RE = /^[a-z0-9-]+$/;

function esc(s) {
  return String(s ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
  );
}

function fmtDate(iso) {
  const d = new Date(iso + "T12:00:00");
  return d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

async function getIndex() {
  const res = await fetch("posts/index.json", { cache: "no-store" });
  if (!res.ok) throw new Error(res.status);
  const posts = await res.json();
  posts.sort((a, b) => (a.date < b.date ? 1 : -1));
  return posts;
}

// Article list — full (insights.html) or latest 3 (home)
async function renderList() {
  const el = document.getElementById("post-list");
  if (!el) return;
  const limit = Number(el.dataset.limit || 0);
  try {
    const posts = await getIndex();
    const shown = limit ? posts.slice(0, limit) : posts;
    el.innerHTML = shown
      .map(
        (p) => `
      <a class="card lift post-card" href="post.html?slug=${encodeURIComponent(p.slug)}">
        <div class="post-meta">${esc(p.category)} · ${fmtDate(p.date)}</div>
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.excerpt)}</p>
      </a>`
      )
      .join("");
  } catch (e) {
    el.innerHTML = '<div class="card"><p style="color:var(--muted);margin:0">Research notes will appear here soon.</p></div>';
  }
}

// Single article (post.html)
async function renderPost() {
  const el = document.getElementById("post-article");
  if (!el) return;
  const slug = new URLSearchParams(location.search).get("slug") || "";
  try {
    if (!SLUG_RE.test(slug)) throw new Error("bad slug");
    const posts = await getIndex();
    const meta = posts.find((p) => p.slug === slug);
    if (!meta) throw new Error("not in index");
    const res = await fetch(`posts/${slug}.md`, { cache: "no-store" });
    if (!res.ok) throw new Error(res.status);
    const md = await res.text();
    document.title = `${meta.title} — Cedar Energy`;
    el.innerHTML = `
      <div class="post-meta">${esc(meta.category)} · ${fmtDate(meta.date)}</div>
      <h1>${esc(meta.title)}</h1>
      <div class="post-body">${marked.parse(md)}</div>
      <p style="margin-top:32px"><a href="insights.html">&larr; All insights</a></p>`;
  } catch (e) {
    el.innerHTML = '<h1>Article not found</h1><p><a href="insights.html">&larr; Back to Insights</a></p>';
  }
}

renderList();
renderPost();
