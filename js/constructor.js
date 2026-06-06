let constructorState = {
  product: null,
  template: null,
  templateImage: null,
  photoImage: null,
  width: 900,
  height: 600
};

function initConstructor() {
  const productSel = document.getElementById("constructor-product");
  const holesSel = document.getElementById("constructor-holes");
  const fontSel = document.getElementById("constructor-font");
  const canvas = document.getElementById("design-canvas");
  if (!productSel || !canvas) return;

  const ctx = canvas.getContext("2d");

  const syncProduct = () => {
    const p = (window.PRODUCTS || []).find((x) => x.id === productSel.value);
    constructorState.product = p || null;
    holesSel.innerHTML = "";
    (p?.holes || []).forEach((h) => {
      const opt = document.createElement("option");
      opt.value = h;
      opt.textContent = window.HOLE_LABELS[h] || h;
      holesSel.appendChild(opt);
    });
    drawPreview(ctx, canvas);
  };

  ["constructor-name", "constructor-dates", "constructor-epitaph", "constructor-font", "constructor-holes"].forEach((id) => {
    document.getElementById(id)?.addEventListener("input", () => drawPreview(ctx, canvas));
    document.getElementById(id)?.addEventListener("change", () => drawPreview(ctx, canvas));
  });

  document.getElementById("photo-upload")?.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        constructorState.photoImage = img;
        drawPreview(ctx, canvas);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

  productSel.addEventListener("change", syncProduct);
  syncProduct();

  document.getElementById("export-png")?.addEventListener("click", () => exportCanvas(canvas, "png"));
  document.getElementById("export-jpeg")?.addEventListener("click", () => exportCanvas(canvas, "jpeg"));
  document.getElementById("export-pdf")?.addEventListener("click", () => exportPdf(canvas));

  window.loadTemplateIntoConstructor = (tpl) => {
    constructorState.template = tpl;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      constructorState.templateImage = img;
      const ratio = img.width / img.height;
      canvas.width = constructorState.width;
      canvas.height = Math.round(canvas.width / ratio);
      constructorState.height = canvas.height;
      drawPreview(ctx, canvas);
    };
    img.onerror = () => {
      constructorState.templateImage = null;
      drawPreview(ctx, canvas);
    };
    img.src = tpl.file;
  };

  drawPreview(ctx, canvas);
}

function drawPreview(ctx, canvas) {
  const w = canvas.width;
  const h = canvas.height;
  ctx.fillStyle = "#101014";
  ctx.fillRect(0, 0, w, h);

  if (constructorState.templateImage) {
    ctx.drawImage(constructorState.templateImage, 0, 0, w, h);
  } else {
    ctx.strokeStyle = "#c4a35a";
    ctx.lineWidth = 3;
    ctx.strokeRect(24, 24, w - 48, h - 48);
  }

  const p = constructorState.product;
  if (p?.supportsPhoto && constructorState.photoImage) {
    const pw = w * 0.28;
    const ph = h * 0.38;
    const px = w / 2 - pw / 2;
    const py = h * 0.12;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(px + pw / 2, py + ph / 2, pw / 2, ph / 2, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(constructorState.photoImage, px, py, pw, ph);
    ctx.restore();
    ctx.strokeStyle = "#c4a35a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(px + pw / 2, py + ph / 2, pw / 2, ph / 2, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  const name = document.getElementById("constructor-name")?.value || "";
  const dates = document.getElementById("constructor-dates")?.value || "";
  const epitaph = document.getElementById("constructor-epitaph")?.value || "";
  const font = document.getElementById("constructor-font")?.value || "Georgia, serif";

  ctx.fillStyle = "#f3efe6";
  ctx.textAlign = "center";
  ctx.font = `700 42px ${font}`;
  wrapText(ctx, name, w / 2, h * 0.58, w * 0.8, 46);
  ctx.font = `400 28px ${font}`;
  wrapText(ctx, dates, w / 2, h * 0.68, w * 0.8, 34);
  ctx.font = `italic 24px ${font}`;
  wrapText(ctx, epitaph, w / 2, h * 0.78, w * 0.75, 30);

  drawHoleHints(ctx, w, h);
}

function drawHoleHints(ctx, w, h) {
  const holes = document.getElementById("constructor-holes")?.value || "none";
  ctx.fillStyle = "#c4a35a";
  const r = 6;
  const pad = 36;
  const dot = (x, y) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
  if (holes === "horizontal") { dot(pad, h / 2); dot(w - pad, h / 2); }
  if (holes === "vertical") { dot(w / 2, pad); dot(w / 2, h - pad); }
  if (holes === "edges") { dot(pad, pad); dot(w - pad, pad); dot(pad, h - pad); dot(w - pad, h - pad); }
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  if (!text) return;
  const words = text.split(/\s+/);
  let line = "";
  let yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineHeight;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, yy);
}

function exportCanvas(canvas, type) {
  const mime = type === "jpeg" ? "image/jpeg" : "image/png";
  const ext = type === "jpeg" ? "jpg" : "png";
  const link = document.createElement("a");
  link.download = `memorial-art-design.${ext}`;
  link.href = canvas.toDataURL(mime, 0.92);
  link.click();
}

function exportPdf(canvas) {
  if (!window.jspdf?.jsPDF) {
    alert("jsPDF не завантажено");
    return;
  }
  const { jsPDF } = window.jspdf;
  const img = canvas.toDataURL("image/jpeg", 0.92);
  const pdf = new jsPDF({ orientation: canvas.width > canvas.height ? "l" : "p", unit: "px", format: [canvas.width, canvas.height] });
  pdf.addImage(img, "JPEG", 0, 0, canvas.width, canvas.height);
  pdf.save("memorial-art-design.pdf");
}
