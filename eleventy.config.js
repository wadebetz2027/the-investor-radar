// The Investor Radar: site build. Content lives in src/learn/posts and src/guides/items,
// written by editors through the CMS at /admin. Templates and settings are code only.
import fs from "node:fs";

export default function (eleventyConfig) {
  // Images are stored in the repo as base64 text (*.b64) and rebuilt here before each build.
  const imgDir = "src/assets/img";
  if (!fs.existsSync(imgDir)) fs.mkdirSync(imgDir, { recursive: true });
  for (const f of fs.readdirSync(imgDir).filter(f => f.endsWith(".b64"))) {
    fs.writeFileSync(`src/assets/img/${f.slice(0, -4)}`, Buffer.from(fs.readFileSync(`src/assets/img/${f}`, "utf8").trim(), "base64"));
  }
  const settings = JSON.parse(fs.readFileSync("src/_data/settings.json", "utf8"));

  for (const p of ["src/assets", "src/uploads", "src/admin"]) eleventyConfig.addPassthroughCopy(p, { filter: f => !String(f).endsWith(".b64") });
  eleventyConfig.addWatchTarget("src/assets/");
  eleventyConfig.addGlobalData("year", new Date().getFullYear());

  const byDate = (a, b) => new Date(b.data.date) - new Date(a.data.date);
  eleventyConfig.addCollection("posts", api => api.getFilteredByGlob("src/learn/posts/*.md").sort(byDate));
  eleventyConfig.addCollection("guides", api => api.getFilteredByGlob("src/guides/items/*.md").sort(byDate));
  // Listed = what readers see in lists. While the site is a draft everything shows (with badges);
  // once settings.site.draft is false, only posts Nicole approved are listed and built as indexable.
  eleventyConfig.addFilter("listed", items => settings.site.draft ? items : items.filter(i => i.data.compliance_status === "approved"));

  eleventyConfig.addFilter("isoDate", d => d ? new Date(d).toISOString().slice(0, 10) : "");
  eleventyConfig.addFilter("niceDate", d => d ? new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }) : "");
  eleventyConfig.addFilter("readingTime", html => Math.max(1, Math.round(String(html || "").replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length / 225)));
  eleventyConfig.addFilter("findBySlug", (items, slug) => (items || []).find(i => (i.data.slug || i.fileSlug) === slug));
  eleventyConfig.addFilter("jsonld", obj => JSON.stringify(obj).replace(/</g, "\\u003c"));
  eleventyConfig.addFilter("absUrl", (path) => new URL(path || "/", settings.site.url).href);
  eleventyConfig.addFilter("youtubeId", url => {
    const m = String(url || "").match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
    return m ? m[1] : "";
  });

  // Compliance check: flags words Nicole must see before anything goes live (no rates, APRs, guarantees, timing promises).
  eleventyConfig.addFilter("complianceFlags", (text) => {
    const t = String(text || "").replace(/<[^>]+>/g, " ");
    return settings.complianceWatchWords.filter(w => new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(t))
      .concat(/\d+(\.\d+)?\s?%\s*(interest|rate|apr)/i.test(t) || /(rate|apr)[^.]{0,30}\d+(\.\d+)?\s?%/i.test(t) ? ["a rate written as a percent"] : []);
  });

  // Structured data for articles: Article + Person (with NMLS ID) + Breadcrumb + FAQPage + VideoObject.
  eleventyConfig.addShortcode("articleSchema", function () {
    const d = this.ctx, S = settings.site, LO = settings.lo;
    const abs = p => new URL(p || "/", S.url).href, iso = v => v ? new Date(v).toISOString().slice(0, 10) : undefined;
    const url = abs(this.page.url);
    const yt = (String(d.video_url || "").match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/) || [])[1];
    const graph = [
      { "@type": "Article", "@id": url + "#article", headline: d.title, description: d.meta_description || d.answer || d.summary,
        datePublished: iso(d.date), dateModified: iso(d.updated || d.date), author: { "@id": abs("/#lo") },
        publisher: { "@type": "Organization", name: S.name, url: S.url, logo: abs("/assets/img/badge.webp") },
        mainEntityOfPage: url, image: (d.image || d.og_image) ? abs(d.image || d.og_image) : undefined, about: d.focus_question || undefined },
      { "@type": "Person", "@id": abs("/#lo"), name: LO.fullName, jobTitle: LO.title, url: abs("/about/"),
        identifier: { "@type": "PropertyValue", propertyID: "NMLS ID", value: LO.nmls },
        worksFor: { "@type": "Organization", name: S.poweredBy.company, identifier: { "@type": "PropertyValue", propertyID: "NMLS ID", value: S.poweredBy.nmls } } },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: abs("/") },
        { "@type": "ListItem", position: 2, name: "Learn", item: abs("/learn/") },
        { "@type": "ListItem", position: 3, name: d.title, item: url } ] }
    ];
    if (d.faq && d.faq.length) graph.push({ "@type": "FAQPage", mainEntity: d.faq.map(f => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })) });
    if (yt && d.video_upload_date) graph.push({ "@type": "VideoObject", name: d.video_title || d.title, description: d.answer || d.summary,
      thumbnailUrl: `https://i.ytimg.com/vi/${yt}/hqdefault.jpg`, uploadDate: iso(d.video_upload_date), embedUrl: `https://www.youtube-nocookie.com/embed/${yt}` });
    return `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c")}</script>`;
  });

  return {
    dir: { input: "src", output: "_site", includes: "_includes", data: "_data" },
    templateFormats: ["njk", "md", "html"],
    markdownTemplateEngine: false,
    htmlTemplateEngine: "njk"
  };
}
