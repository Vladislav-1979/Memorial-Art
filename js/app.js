document.addEventListener("DOMContentLoaded", () => {
  const menuBtn = document.getElementById("menu-toggle");
  const mobileNav = document.getElementById("mobile-nav");
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener("click", () => {
      mobileNav.classList.toggle("hidden");
      menuBtn.setAttribute("aria-expanded", mobileNav.classList.contains("hidden") ? "false" : "true");
    });
    mobileNav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => mobileNav.classList.add("hidden")));
  }

  const revealEls = document.querySelectorAll(".reveal");
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("revealed");
        io.unobserve(e.target);
      }
    }),
    { threshold: 0.12 }
  );
  revealEls.forEach((el) => io.observe(el));

  renderProducts();
  renderTemplates();
  initConstructor();
});

function renderProducts() {
  const grid = document.getElementById("product-grid");
  if (!grid || !window.PRODUCTS) return;
  grid.innerHTML = window.PRODUCTS.map((p) => {
    const holes = p.holes.map((h) => window.HOLE_LABELS[h] || h).join(", ");
    return `<article class="product-card reveal bg-[#1c1c22] border border-[#2a2a32] rounded-2xl overflow-hidden hover:border-[#c4a35a]/60 transition">
      <div class="h-44 bg-[#101014] flex items-center justify-center overflow-hidden">
        <img src="${p.image}" alt="${p.title}" class="max-h-full max-w-full object-contain" onerror="this.classList.add('hidden'); this.nextElementSibling.classList.remove('hidden');" />
        <div class="hidden placeholder-product w-full h-full flex items-center justify-center text-[#c4a35a]/70 text-sm px-4 text-center">${p.title}</div>
      </div>
      <div class="p-5">
        <h3 class="text-lg font-semibold text-[#f3efe6]">${p.title}</h3>
        <p class="text-sm text-[#a8a29a] mt-2">Варіанти отворів: ${holes}</p>
        <button type="button" data-product="${p.id}" class="mt-4 text-sm uppercase tracking-wide text-[#141418] bg-[#c4a35a] hover:bg-[#d4b36a] px-4 py-2 rounded-lg transition choose-product">Обрати у конструкторі</button>
      </div>
    </article>`;
  }).join("");

  grid.querySelectorAll(".choose-product").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-product");
      const sel = document.getElementById("constructor-product");
      if (sel) {
        sel.value = id;
        sel.dispatchEvent(new Event("change"));
      }
      document.getElementById("constructor")?.scrollIntoView({ behavior: "smooth" });
    });
  });
}

function renderTemplates() {
  const grid = document.getElementById("template-grid");
  const filterSize = document.getElementById("template-filter-size");
  if (!grid) return;
  const list = window.TEMPLATE_CATALOG || [];
  const sizes = [...new Set(list.map((t) => t.size).filter(Boolean))].sort();
  if (filterSize && filterSize.options.length <= 1) {
    sizes.forEach((s) => {
      const opt = document.createElement("option");
      opt.value = s;
      opt.textContent = s;
      filterSize.appendChild(opt);
    });
  }

  const paint = () => {
    const sizeVal = filterSize ? filterSize.value : "all";
    const filtered = list.filter((t) => sizeVal === "all" || t.size === sizeVal);
    if (!filtered.length) {
      grid.innerHTML = `<p class="text-[#a8a29a] col-span-full">Шаблони з\'являться після конвертації TIF-файлів (scripts/convert-templates.ps1).</p>`;
      return;
    }
    grid.innerHTML = filtered.map((t) => `<button type="button" class="template-item reveal text-left bg-[#1c1c22] border border-[#2a2a32] rounded-xl overflow-hidden hover:border-[#c4a35a]/70 transition" data-template-id="${t.id}">
      <img src="${t.thumb || t.file}" alt="${t.label || t.id}" class="w-full h-36 object-cover bg-[#101014]" loading="lazy" />
      <div class="p-3 text-sm">
        <div class="font-medium text-[#f3efe6] truncate">${t.label || t.id}</div>
        <div class="text-[#a8a29a] mt-1">${t.size || "—"} · ${window.HOLE_LABELS?.[t.holes] || t.holes || ""}${t.hasText ? " · текст" : ""}</div>
      </div>
    </button>`).join("");

    grid.querySelectorAll(".template-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-template-id");
        const tpl = list.find((x) => x.id === id);
        if (tpl) window.loadTemplateIntoConstructor?.(tpl);
        document.getElementById("constructor")?.scrollIntoView({ behavior: "smooth" });
      });
    });
    grid.querySelectorAll(".reveal").forEach((el) => el.classList.add("revealed"));
  };

  if (filterSize) filterSize.addEventListener("change", paint);
  paint();
}
