// Blog: renders the post list (blog.html) and individual posts (post.html)

document.getElementById("year").textContent = new Date().getFullYear();

const SLUG_RE = /^[a-z0-9-]+$/;

function escapeHtml(s) {
  return String(s ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
  );
}

function formatDate(iso) {
  const d = new Date(iso + "T12:00:00");
  return d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

async function getIndex() {
  const res = await fetch("posts/index.json", { cache: "no-store" });
  if (!res.ok) throw new Error(res.status);
  return res.json();
}

// ---------- Post list (blog.html) ----------
async function renderList() {
  const el = document.getElementById("post-list");
  try {
    const posts = await getIndex();
    posts.sort((a, b) => (a.date < b.date ? 1 : -1));
    el.innerHTML = posts
      .map(
        (p) => `
      <a class="card post-card" href="post.html?slug=${encodeURIComponent(p.slug)}">
        <div class="post-meta">${escapeHtml(p.category)} · ${formatDate(p.date)}</div>
        <h3>${escapeHtml(p.title)}</h3>
        <p>${escapeHtml(p.excerpt)}</p>
      </a>`
      )
      .join("");
  } catch (e) {
    el.innerHTML = '<div class="card"><p style="color:var(--ink-muted);margin:0">No posts yet — check back soon.</p></div>';
  }
}

// ---------- Single post (post.html) ----------
async function renderPost() {
  const el = document.getElementById("post-article");
  const slug = new URLSearchParams(location.search).get("slug") || "";
  try {
    if (!SLUG_RE.test(slug)) throw new Error("bad slug");
    const posts = await getIndex();
    const meta = posts.find((p) => p.slug === slug);
    if (!meta) throw new Error("not in index");

    const res = await fetch(`posts/${slug}.md`, { cache: "no-store" });
    if (!res.ok) throw new Error(res.status);
    const md = await res.text();

    document.title = `${meta.title} — Midwest Fuel Report`;
    el.innerHTML = `
      <div class="post-meta">${escapeHtml(meta.category)} · ${formatDate(meta.date)}</div>
      <h1>${escapeHtml(meta.title)}</h1>
      <div class="post-body">${marked.parse(md)}</div>
      <p style="margin-top:32px"><a href="blog.html">&larr; All posts</a></p>`;
  } catch (e) {
    el.innerHTML = '<h1>Post not found</h1><p><a href="blog.html">&larr; Back to the blog</a></p>';
  }
}

if (document.getElementById("post-list")) renderList();
if (document.getElementById("post-article")) renderPost();
