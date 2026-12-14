// Guide download forms and learn-page filters. Prototype only: nothing is sent until the Kit connection is built.
(() => {
  const ok = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  for (const f of document.querySelectorAll("[data-guide-form]")) {
    f.addEventListener("submit", e => {
      e.preventDefault();
      let good = true;
      for (const n of ["first_name", "email"]) {
        const el = f.elements[n], v = el.value.trim(), bad = !v || (n === "email" && !ok(v));
        el.setAttribute("aria-invalid", bad ? "true" : "false");
        el.parentElement.querySelector(".err").classList.toggle("on", bad);
        if (bad && good) { el.focus(); good = false; }
      }
      if (!good) return;
      const c = {};
      for (const k of ["guide", "weekly"]) {
        const box = f.elements["c_" + k];
        c[k] = { agreed: box.checked, text: box.checked ? f.querySelector(`[data-ct="${k}"]`).textContent : "" };
      }
      f.querySelector("[data-cerr]").classList.toggle("on", !c.guide.agreed);
      if (!c.guide.agreed) return;
      const now = new Date().toISOString();
      f.elements.submitted_at.value = now;
      f.elements.consent_text_json.value = JSON.stringify(c);
      const src = new URLSearchParams(location.search).get("src") || "";
      const tags = ["site:investor-radar", "src:learn", "mkt:dfw", "lead:guide", "guide:" + f.dataset.guide, "consent:guide"];
      if (c.weekly.agreed) tags.push("consent:weekly");
      const payload = { email_address: f.elements.email.value.trim(), first_name: f.elements.first_name.value.trim(),
        fields: { ir_site: location.hostname, ir_source_page: f.dataset.page, ir_src: src,
          ir_consent_guide: "yes", ir_consent_guide_text: c.guide.text, ir_consent_guide_at: now,
          ir_consent_weekly: c.weekly.agreed ? "yes" : "no", ir_consent_weekly_text: c.weekly.text, ir_consent_weekly_at: c.weekly.agreed ? now : "" }, tags };
      const out = f.querySelector("[data-out]");
      out.innerHTML = '<p class="promise">Thanks. Check your email for the guide. <span class="pend">[PROTOTYPE: nothing is sent]</span></p><details class="qa"><summary>Build note: Kit payload</summary><pre></pre></details>';
      out.querySelector("pre").textContent = JSON.stringify(payload, null, 2);
    });
  }
  const bar = document.querySelector(".filters");
  if (bar) bar.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    bar.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    document.querySelectorAll("#postList .post").forEach(p => { p.hidden = !!b.dataset.cat && p.dataset.cat !== b.dataset.cat; });
  });
  // Markets menu: close on outside click or Escape
  document.addEventListener("click", e => document.querySelectorAll(".mnu[open]").forEach(d => { if (!d.contains(e.target)) d.removeAttribute("open"); }));
  document.addEventListener("keydown", e => { if (e.key === "Escape") document.querySelectorAll(".mnu[open]").forEach(d => { d.removeAttribute("open"); d.querySelector("summary").focus(); }); });
})();
