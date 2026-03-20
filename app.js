const STORAGE_KEY = "meetlume_store_v2";
const LABOR_FEE = 20;
const STANDARD_SHIPPING = 12;
const FREE_SHIPPING_THRESHOLD = 299;

const MATERIALS = {
  main: [
    { id: "m1", name: "白水晶", price: 9.5, effect: ["健康", "学业"] },
    { id: "m2", name: "紫水晶", price: 12.8, effect: ["学业", "事业"] },
    { id: "m3", name: "粉晶", price: 11.2, effect: ["桃花"] },
    { id: "m4", name: "黄水晶", price: 14.6, effect: ["招财"] },
    { id: "m5", name: "黑曜石", price: 10.8, effect: ["事业", "健康"] },
    { id: "m6", name: "绿幽灵", price: 16.8, effect: ["招财", "健康"] }
  ],
  sub: [
    { id: "s1", name: "月光石", price: 6.8 },
    { id: "s2", name: "海蓝宝", price: 8.4 },
    { id: "s3", name: "草莓晶", price: 8.9 },
    { id: "s4", name: "金曜石", price: 7.6 }
  ],
  spacer: [
    { id: "p1", name: "银色隔珠", price: 2.6 },
    { id: "p2", name: "金色隔珠", price: 3.2 },
    { id: "p3", name: "无隔珠", price: 0 }
  ],
  pendant: [
    { id: "d1", name: "无吊坠", price: 0 },
    { id: "d2", name: "贝母吊坠", price: 22 },
    { id: "d3", name: "星芒吊坠", price: 28 },
    { id: "d4", name: "14K 包金吊坠", price: 38 }
  ],
  packaging: [
    { id: "pk1", name: "简装", price: 0 },
    { id: "pk2", name: "礼盒", price: 12 },
    { id: "pk3", name: "礼盒+祝福卡", price: 28 }
  ]
};

const BANNERS = [
  { text: "新客首单立减 20 元，满 299 包邮。", tone: "new", preview: "新客福利海报预览" },
  { text: "3 步完成手串定制，价格实时透明可见。", tone: "transparent", preview: "透明计价海报预览" },
  { text: "晒单返券，邀请好友下单双方各得 10 元券。", tone: "share", preview: "社群裂变海报预览" }
];

const MATERIAL_PREVIEW_COLORS = {
  白水晶: "#e5f0fb",
  紫水晶: "#9a81d3",
  粉晶: "#f0b7ce",
  黄水晶: "#dfbf59",
  黑曜石: "#4b5d71",
  绿幽灵: "#5aab81",
  月光石: "#dbe7f7",
  海蓝宝: "#80bce2",
  草莓晶: "#da839f",
  金曜石: "#7f6b60",
  银色隔珠: "#c8d1db",
  金色隔珠: "#cfab63",
  无隔珠: "#9fb0bf",
  无吊坠: "#93a5b6",
  贝母吊坠: "#d8d3cc",
  星芒吊坠: "#d7b772",
  "14K 包金吊坠": "#c89e4f"
};

const ROPE_PREVIEW_COLORS = {
  雾蓝: "#7f9eb4",
  浅米: "#ceb997",
  墨绿: "#537f66",
  曜黑: "#546274"
};

function uid(prefix) {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function formatPrice(n) {
  return `¥${Number(n).toFixed(2)}`;
}

function getDefaultStore() {
  return {
    cart: [],
    orders: [],
    profile: {
      nickname: "愈见用户",
      phone: "",
      intro: "愿每一次佩戴都能遇见更稳定的自己。"
    },
    addresses: [
      {
        id: uid("addr"),
        name: "示例收件人",
        phone: "13800138000",
        detail: "上海市浦东新区海光路 88 号 6 栋 601"
      }
    ]
  };
}

function getStore() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return getDefaultStore();
  try {
    const parsed = JSON.parse(raw);
    return {
      ...getDefaultStore(),
      ...parsed,
      cart: Array.isArray(parsed.cart) ? parsed.cart : [],
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      addresses: Array.isArray(parsed.addresses) ? parsed.addresses : [],
      profile: { ...getDefaultStore().profile, ...(parsed.profile || {}) }
    };
  } catch (error) {
    return getDefaultStore();
  }
}

function saveStore(store) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

function cartCount(store) {
  return store.cart.reduce((sum, item) => sum + item.qty, 0);
}

function cartGoodsTotal(store) {
  return store.cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
}

function orderStatusClass(status) {
  if (status === "待付款") return "wait";
  if (status === "待制作") return "work";
  if (status === "已发货") return "ship";
  if (status === "已完成") return "done";
  return "cancel";
}

function toast(message) {
  const el = document.getElementById("toast");
  if (!el) {
    alert(message);
    return;
  }
  el.textContent = message;
  el.classList.add("show");
  window.clearTimeout(toast._timer);
  toast._timer = window.setTimeout(() => {
    el.classList.remove("show");
  }, 1800);
}

function setYear() {
  const el = document.getElementById("year");
  if (el) el.textContent = new Date().getFullYear();
}

function setActiveNav(page) {
  document.querySelectorAll("[data-nav]").forEach((a) => {
    if (a.dataset.nav === page) a.classList.add("active");
  });
}

function setCartBadge() {
  const store = getStore();
  const count = cartCount(store);
  document.querySelectorAll("[data-cart-badge]").forEach((el) => {
    el.textContent = String(count);
  });
}

function fillSelect(el, list, showPrice = false) {
  if (!el) return;
  el.innerHTML = "";
  list.forEach((item) => {
    const option = document.createElement("option");
    option.value = item.name;
    option.textContent = showPrice ? `${item.name}（${formatPrice(item.price)}）` : item.name;
    el.appendChild(option);
  });
}

function itemByName(list, name) {
  return list.find((it) => it.name === name) || list[0];
}

function estimateBeadCount(wrist, beadSize) {
  const raw = Math.round((wrist * 10) / (beadSize + 0.6));
  return Math.max(14, Math.min(32, raw));
}

function getNumberValue(id) {
  const el = document.getElementById(id);
  return el ? Number(el.value) : 0;
}

function getStringValue(id) {
  const el = document.getElementById(id);
  return el ? el.value : "";
}

function buildDesignFromForm() {
  const wrist = getNumberValue("wrist");
  const beadSize = getNumberValue("beadSize");
  const budget = getNumberValue("budget");
  const color = getStringValue("color");
  const effect = getStringValue("effect");

  if (wrist < 12 || wrist > 24) {
    return { error: "手围请填写 12 - 24cm。" };
  }
  if (beadSize < 6 || beadSize > 14) {
    return { error: "珠径请填写 6 - 14mm。" };
  }

  const main = itemByName(MATERIALS.main, getStringValue("mainBead"));
  const sub = itemByName(MATERIALS.sub, getStringValue("subBead"));
  const spacer = itemByName(MATERIALS.spacer, getStringValue("spacer"));
  const pendant = itemByName(MATERIALS.pendant, getStringValue("pendant"));
  const packaging = itemByName(MATERIALS.packaging, getStringValue("packaging"));
  const rope = getStringValue("rope");

  const totalBeads = estimateBeadCount(wrist, beadSize);
  const mainCount = Math.max(10, totalBeads - 4);
  const subCount = totalBeads - mainCount;
  const spacerCount = 2;

  const mainCost = mainCount * main.price;
  const subCost = subCount * sub.price;
  const spacerCost = spacerCount * spacer.price;
  const pendantCost = pendant.price;
  const subtotal = mainCost + subCost + spacerCost + pendantCost + LABOR_FEE + packaging.price;
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING;
  const total = subtotal + shipping;

  const level = budget <= 199 ? "基础" : budget <= 299 ? "进阶" : "高配";

  const design = {
    designId: uid("design"),
    level,
    wrist,
    beadSize,
    budget,
    color,
    effect,
    rope,
    main,
    sub,
    spacer,
    pendant,
    packaging,
    counts: { totalBeads, mainCount, subCount, spacerCount },
    fees: {
      mainCost,
      subCost,
      spacerCost,
      pendantCost,
      labor: LABOR_FEE,
      packaging: packaging.price,
      shipping,
      subtotal,
      total
    }
  };

  return { design };
}

function buildCartLine(item) {
  const d = item.design;
  return `
    <div class="cart-item">
      <div class="cart-head">
        <div>
          <div class="cart-title">${d.level}方案 · ${d.main.name}/${d.sub.name}</div>
          <div class="muted">手围 ${d.wrist}cm · 珠径 ${d.beadSize}mm · ${d.effect}</div>
          <div class="muted">${formatPrice(item.unitPrice)} / 条</div>
        </div>
        <div class="quantity-box">
          <button class="icon-btn" data-op="minus" data-id="${item.id}">-</button>
          <strong>${item.qty}</strong>
          <button class="icon-btn" data-op="plus" data-id="${item.id}">+</button>
          <button class="icon-btn danger" data-op="remove" data-id="${item.id}">x</button>
        </div>
      </div>
    </div>
  `;
}

function buildReadonlyCartLine(item) {
  const d = item.design;
  return `
    <div class="cart-item">
      <div class="cart-head">
        <div>
          <div class="cart-title">${d.level}方案 · ${d.main.name}/${d.sub.name}</div>
          <div class="muted">手围 ${d.wrist}cm · 珠径 ${d.beadSize}mm · ${d.effect}</div>
          <div class="muted">数量 ${item.qty} · 单价 ${formatPrice(item.unitPrice)}</div>
        </div>
        <div><strong>${formatPrice(item.unitPrice * item.qty)}</strong></div>
      </div>
    </div>
  `;
}

function buildRecommendations(params) {
  const effect = params.effect;
  const candidateMain = MATERIALS.main
    .filter((m) => m.effect.includes(effect))
    .sort((a, b) => a.price - b.price);
  const fallbackMain = MATERIALS.main.slice().sort((a, b) => a.price - b.price);
  const picks = (candidateMain.length ? candidateMain : fallbackMain).slice(0, 3);

  return [
    {
      level: "基础",
      main: picks[0] || fallbackMain[0],
      sub: MATERIALS.sub[0],
      style: "轻盈日常",
      target: "新客尝试",
      budget: "199 内"
    },
    {
      level: "进阶",
      main: picks[1] || fallbackMain[2],
      sub: MATERIALS.sub[1],
      style: "通勤质感",
      target: "自用与礼赠",
      budget: "200-299"
    },
    {
      level: "高配",
      main: picks[2] || fallbackMain[fallbackMain.length - 1],
      sub: MATERIALS.sub[2],
      style: "仪式收藏",
      target: "节日礼盒",
      budget: "300+"
    }
  ];
}

function getPreviewColor(name, fallback = "#9eb3c6") {
  return MATERIAL_PREVIEW_COLORS[name] || fallback;
}

function buildBeadSequence(design) {
  const total = design.counts.totalBeads;
  const sequence = Array.from({ length: total }, () => "main");
  const subCount = Math.min(design.counts.subCount, total);
  if (subCount > 0) {
    const step = total / subCount;
    for (let i = 0; i < subCount; i += 1) {
      const idx = Math.floor(i * step) % total;
      sequence[idx] = "sub";
    }
  }
  if (design.spacer.name !== "无隔珠") {
    sequence[0] = "spacer";
    sequence[Math.floor(total / 2)] = "spacer";
  }
  return sequence;
}

function beadColorByType(design, type) {
  if (type === "main") return getPreviewColor(design.main.name, "#a6bbcf");
  if (type === "sub") return getPreviewColor(design.sub.name, "#b3c5d4");
  return getPreviewColor(design.spacer.name, "#c1cdd8");
}

function buildBraceletPreviewModel(design, options) {
  const rotation = Number(options.rotation || 0);
  const zoom = Number(options.zoom || 1);
  const rotationRad = (rotation * Math.PI) / 180;
  const total = design.counts.totalBeads;
  const sequence = buildBeadSequence(design);

  const cx = 180;
  const cy = 170;
  const yScale = 0.82;
  const ringRadius = 108 * zoom;
  const beadRadius = Math.max(6, Math.min(15.5, design.beadSize * 0.72 * zoom));
  const ropeColor = ROPE_PREVIEW_COLORS[design.rope] || "#7f95aa";

  const pieces = [];
  pieces.push(
    `<ellipse cx="${cx}" cy="${cy}" rx="${(ringRadius - beadRadius * 0.45).toFixed(2)}" ry="${(
      (ringRadius - beadRadius * 0.45) *
      yScale
    ).toFixed(2)}" fill="none" stroke="${ropeColor}" stroke-width="${Math.max(3, beadRadius * 0.42).toFixed(
      2
    )}" opacity="0.58" />`
  );

  for (let i = 0; i < total; i += 1) {
    const beadType = sequence[i];
    const angle = (i / total) * Math.PI * 2 + rotationRad;
    const x = cx + ringRadius * Math.cos(angle);
    const y = cy + ringRadius * yScale * Math.sin(angle);
    const r = beadType === "spacer" ? beadRadius * 0.72 : beadRadius;
    const fillColor = beadColorByType(design, beadType);

    pieces.push(`
      <g transform="translate(${x.toFixed(2)} ${y.toFixed(2)})">
        <circle r="${r.toFixed(2)}" fill="${fillColor}" stroke="rgba(33,51,68,0.24)" stroke-width="${Math.max(
      1.1,
      r * 0.13
    ).toFixed(2)}"></circle>
        <circle cx="${(-r * 0.34).toFixed(2)}" cy="${(-r * 0.36).toFixed(2)}" r="${(r * 0.36).toFixed(
      2
    )}" fill="rgba(255,255,255,0.43)"></circle>
        <circle cx="${(r * 0.22).toFixed(2)}" cy="${(r * 0.22).toFixed(2)}" r="${(r * 0.24).toFixed(
      2
    )}" fill="rgba(16,28,38,0.07)"></circle>
      </g>
    `);
  }

  if (design.pendant.name !== "无吊坠") {
    const anchorAngle = Math.PI / 2 + rotationRad;
    const anchorX = cx + ringRadius * Math.cos(anchorAngle);
    const anchorY = cy + ringRadius * yScale * Math.sin(anchorAngle);
    const dropY = anchorY + beadRadius * 2.5;
    const pendantColor = getPreviewColor(design.pendant.name, "#c8a770");
    pieces.push(`
      <line x1="${anchorX.toFixed(2)}" y1="${anchorY.toFixed(2)}" x2="${anchorX.toFixed(2)}" y2="${dropY.toFixed(
      2
    )}" stroke="rgba(61,88,111,0.65)" stroke-width="${Math.max(1.8, beadRadius * 0.2).toFixed(2)}"></line>
      <circle cx="${anchorX.toFixed(2)}" cy="${dropY.toFixed(2)}" r="${(beadRadius * 0.82).toFixed(
      2
    )}" fill="${pendantColor}" stroke="rgba(33,51,68,0.24)" stroke-width="${Math.max(1.1, beadRadius * 0.14).toFixed(
      2
    )}"></circle>
      <circle cx="${anchorX.toFixed(2)}" cy="${(dropY - beadRadius * 0.22).toFixed(2)}" r="${(beadRadius * 0.24).toFixed(
      2
    )}" fill="rgba(255,255,255,0.45)"></circle>
    `);
  }

  const svg = `
    <svg class="bracelet-svg" viewBox="0 0 360 340" role="img" aria-label="水晶手串模型预览">
      ${pieces.join("")}
    </svg>
  `;

  const legend = `
    <span class="legend-item"><i class="legend-dot" style="background:${getPreviewColor(design.main.name)}"></i>主珠 ${design.main.name}</span>
    <span class="legend-item"><i class="legend-dot" style="background:${getPreviewColor(design.sub.name)}"></i>辅珠 ${design.sub.name}</span>
    <span class="legend-item"><i class="legend-dot" style="background:${getPreviewColor(design.spacer.name)}"></i>隔珠 ${design.spacer.name}</span>
    <span class="legend-item"><i class="legend-dot" style="background:${getPreviewColor(design.pendant.name)}"></i>吊坠 ${design.pendant.name}</span>
  `;

  const meta = `模型参数：${total} 颗（主 ${design.counts.mainCount} / 辅 ${design.counts.subCount}） · 视角 ${Math.round(
    rotation
  )}° · 缩放 ${Math.round(zoom * 100)}%`;

  return { svg, legend, meta };
}

function initHomePage() {
  const bannerText = document.getElementById("bannerText");
  const bannerDots = document.getElementById("bannerDots");
  const bannerPreview = document.getElementById("bannerPreview");
  const bannerShotLabel = document.getElementById("bannerShotLabel");
  const bannerThumbs = document.getElementById("bannerThumbs");
  let idx = 0;

  function setBanner(activeIndex) {
    idx = activeIndex % BANNERS.length;
    const current = BANNERS[idx];
    if (bannerText) bannerText.textContent = current.text;
    if (bannerPreview) bannerPreview.dataset.tone = current.tone;
    if (bannerShotLabel) bannerShotLabel.textContent = current.preview;
    if (bannerDots) {
      bannerDots.querySelectorAll(".dot").forEach((dot, i) => {
        dot.classList.toggle("active", i === idx);
      });
    }
    if (bannerThumbs) {
      bannerThumbs.querySelectorAll(".banner-thumb").forEach((thumb, i) => {
        thumb.classList.toggle("active", i === idx);
      });
    }
  }

  if (bannerText && bannerDots && bannerThumbs) {
    bannerDots.innerHTML = BANNERS.map((_, i) => `<span class="dot ${i === 0 ? "active" : ""}"></span>`).join("");
    bannerThumbs.innerHTML = BANNERS.map((item, i) => {
      const label = item.preview.replace("海报预览", "");
      return `<button type="button" class="banner-thumb ${i === 0 ? "active" : ""}" data-banner-idx="${i}">${label}</button>`;
    }).join("");

    bannerThumbs.querySelectorAll(".banner-thumb").forEach((btn) => {
      btn.addEventListener("click", () => {
        setBanner(Number(btn.dataset.bannerIdx || "0"));
      });
    });

    setBanner(0);
    setInterval(() => {
      setBanner((idx + 1) % BANNERS.length);
    }, 2800);
  }

  const modelTitle = document.getElementById("modelTitle");
  const modelBox = document.getElementById("modelBox");
  const fastBtn = document.getElementById("fastCustomBtn");
  const cards = Array.from(document.querySelectorAll(".crystal-card"));

  cards.forEach((card) => {
    card.addEventListener("click", () => {
      cards.forEach((x) => x.classList.remove("active"));
      card.classList.add("active");
      const main = card.dataset.main;
      const tone = card.dataset.tone;
      if (modelTitle) modelTitle.textContent = `${main} 3D 预览`;
      if (modelBox) modelBox.dataset.tone = tone || "light";
      if (fastBtn) fastBtn.href = `./customize.html?main=${encodeURIComponent(main || "")}`;
    });
  });
  if (cards[0]) cards[0].classList.add("active");
}

function initCustomizePage() {
  fillSelect(document.getElementById("mainBead"), MATERIALS.main, true);
  fillSelect(document.getElementById("subBead"), MATERIALS.sub, true);
  fillSelect(document.getElementById("spacer"), MATERIALS.spacer, true);
  fillSelect(document.getElementById("pendant"), MATERIALS.pendant, true);
  fillSelect(document.getElementById("packaging"), MATERIALS.packaging, true);

  const params = new URLSearchParams(window.location.search);
  const mainParam = params.get("main");
  const effectParam = params.get("effect");
  if (mainParam && document.getElementById("mainBead")) {
    document.getElementById("mainBead").value = mainParam;
  }
  if (effectParam && document.getElementById("effect")) {
    document.getElementById("effect").value = effectParam;
  }

  const result = document.getElementById("designResult");
  const recommendWrap = document.getElementById("recommendList");
  const form = document.getElementById("customizeForm");
  const braceletStage = document.getElementById("braceletStage");
  const modelLegend = document.getElementById("modelLegend");
  const modelMeta = document.getElementById("modelMeta");
  const modelRotate = document.getElementById("modelRotate");
  const modelZoom = document.getElementById("modelZoom");
  const btnAutoSpin = document.getElementById("btnAutoSpin");
  const btnResetModel = document.getElementById("btnResetModel");
  let autoSpin = true;
  let currentDesign = null;

  function renderBraceletPreview(design, fallbackText = "请先完善定制参数") {
    if (!braceletStage) return;
    if (!design) {
      braceletStage.innerHTML = `<div class="muted">${fallbackText}</div>`;
      braceletStage.classList.remove("spinning");
      if (modelLegend) modelLegend.innerHTML = "";
      if (modelMeta) modelMeta.textContent = "模型待生成";
      return;
    }
    const rotation = Number(modelRotate?.value || 0);
    const zoom = Number(modelZoom?.value || 100) / 100;
    const preview = buildBraceletPreviewModel(design, { rotation, zoom });
    braceletStage.innerHTML = `<div class="bracelet-canvas">${preview.svg}</div>`;
    braceletStage.classList.toggle("spinning", autoSpin);
    if (modelLegend) modelLegend.innerHTML = preview.legend;
    if (modelMeta) modelMeta.textContent = preview.meta;
  }

  function renderDesign() {
    const data = buildDesignFromForm();
    if (data.error) {
      result.innerHTML = `<p class="danger">${data.error}</p>`;
      currentDesign = null;
      renderBraceletPreview(null, data.error);
      return;
    }
    const d = data.design;
    currentDesign = d;
    result.innerHTML = `
      <strong>${d.level}方案 · ${d.effect}主题</strong>
      <div class="price">${formatPrice(d.fees.total)}</div>
      <div class="muted">手围 ${d.wrist}cm，珠径 ${d.beadSize}mm，总颗数 ${d.counts.totalBeads}</div>
      <div class="muted">主珠 ${d.main.name} x ${d.counts.mainCount} · 辅珠 ${d.sub.name} x ${d.counts.subCount}</div>
      <div class="muted">隔珠 ${d.spacer.name} x ${d.counts.spacerCount} · 吊坠 ${d.pendant.name}</div>
      <div class="summary">
        <div class="summary-row"><span>主珠费用</span><span>${formatPrice(d.fees.mainCost)}</span></div>
        <div class="summary-row"><span>辅珠费用</span><span>${formatPrice(d.fees.subCost)}</span></div>
        <div class="summary-row"><span>配饰费用</span><span>${formatPrice(d.fees.spacerCost + d.fees.pendantCost)}</span></div>
        <div class="summary-row"><span>工费 + 包装 + 运费</span><span>${formatPrice(d.fees.labor + d.fees.packaging + d.fees.shipping)}</span></div>
      </div>
    `;

    const recommendations = buildRecommendations({ effect: d.effect, budget: d.budget });
    recommendWrap.innerHTML = recommendations
      .map(
        (r) => `
        <article class="recommend-item">
          <h4>${r.level}方案 · ${r.main.name} + ${r.sub.name}</h4>
          <p>${r.style}，适合 ${r.target}，预算 ${r.budget}。</p>
          <button class="btn btn-secondary" data-reco-main="${r.main.name}" data-reco-sub="${r.sub.name}">应用此方案</button>
        </article>
      `
      )
      .join("");

    recommendWrap.querySelectorAll("button[data-reco-main]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.getElementById("mainBead").value = btn.dataset.recoMain || MATERIALS.main[0].name;
        document.getElementById("subBead").value = btn.dataset.recoSub || MATERIALS.sub[0].name;
        renderDesign();
      });
    });

    renderBraceletPreview(d);
  }

  document.getElementById("btnGenerate").addEventListener("click", renderDesign);
  document.getElementById("btnAddCart").addEventListener("click", () => {
    if (!currentDesign) {
      renderDesign();
      if (!currentDesign) return;
    }
    const store = getStore();
    const sig = `${currentDesign.main.name}_${currentDesign.sub.name}_${currentDesign.wrist}_${currentDesign.beadSize}_${currentDesign.effect}_${currentDesign.packaging.name}`;
    const found = store.cart.find((x) => x.signature === sig);
    if (found) {
      found.qty += 1;
    } else {
      store.cart.push({
        id: uid("cart"),
        signature: sig,
        qty: 1,
        unitPrice: currentDesign.fees.total,
        design: currentDesign
      });
    }
    saveStore(store);
    setCartBadge();
    toast("已加入购物车");
  });

  if (form) {
    form.querySelectorAll("input, select").forEach((field) => {
      const eventName = field.tagName === "SELECT" ? "change" : "input";
      field.addEventListener(eventName, renderDesign);
    });
  }

  if (modelRotate) {
    modelRotate.addEventListener("input", () => renderBraceletPreview(currentDesign));
  }
  if (modelZoom) {
    modelZoom.addEventListener("input", () => renderBraceletPreview(currentDesign));
  }
  if (btnAutoSpin) {
    btnAutoSpin.addEventListener("click", () => {
      autoSpin = !autoSpin;
      btnAutoSpin.textContent = autoSpin ? "停止自动旋转" : "开启自动旋转";
      renderBraceletPreview(currentDesign);
    });
  }
  if (btnResetModel) {
    btnResetModel.addEventListener("click", () => {
      if (modelRotate) modelRotate.value = "0";
      if (modelZoom) modelZoom.value = "100";
      renderBraceletPreview(currentDesign);
    });
  }

  renderDesign();
}

function initCartPage() {
  const list = document.getElementById("cartList");
  const summary = document.getElementById("cartSummary");
  const btnCheckout = document.getElementById("btnCheckout");

  function render() {
    const store = getStore();
    if (!store.cart.length) {
      list.innerHTML = `<div class="empty">购物车为空，先去定制一条手串吧。<br /><a class="btn btn-primary" href="./customize.html">去定制</a></div>`;
      summary.innerHTML = "";
      btnCheckout.disabled = true;
      setCartBadge();
      return;
    }
    btnCheckout.disabled = false;
    list.innerHTML = store.cart.map((item) => buildCartLine(item)).join("");
    const goods = cartGoodsTotal(store);
    const shipping = goods >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING;
    summary.innerHTML = `
      <div class="summary-row"><span>商品金额</span><span>${formatPrice(goods)}</span></div>
      <div class="summary-row"><span>预估运费</span><span>${formatPrice(shipping)}</span></div>
      <div class="summary-row"><strong>合计（预估）</strong><strong>${formatPrice(goods + shipping)}</strong></div>
    `;
    setCartBadge();
  }

  list.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    const op = target.dataset.op;
    const id = target.dataset.id;
    if (!op || !id) return;
    const store = getStore();
    const item = store.cart.find((x) => x.id === id);
    if (!item) return;
    if (op === "plus") item.qty += 1;
    if (op === "minus") item.qty -= 1;
    if (op === "remove" || item.qty <= 0) {
      store.cart = store.cart.filter((x) => x.id !== id);
    }
    saveStore(store);
    render();
  });

  document.getElementById("btnClearCart").addEventListener("click", () => {
    const store = getStore();
    store.cart = [];
    saveStore(store);
    render();
    toast("购物车已清空");
  });

  btnCheckout.addEventListener("click", () => {
    window.location.href = "./checkout.html";
  });

  render();
}

function getCouponValue(couponType, goods) {
  if (couponType === "new20") return 20;
  if (couponType === "over299_30") return goods >= 299 ? 30 : 0;
  if (couponType === "over499_50") return goods >= 499 ? 50 : 0;
  return 0;
}

function calcCheckoutTotal(goods, couponType, shippingType) {
  const coupon = getCouponValue(couponType, goods);
  let shipping = shippingType === "express" ? 18 : shippingType === "pickup" ? 0 : STANDARD_SHIPPING;
  if (shippingType === "standard" && goods >= FREE_SHIPPING_THRESHOLD) shipping = 0;
  const final = Math.max(0, goods + shipping - coupon);
  return { coupon, shipping, final };
}

function initCheckoutPage() {
  const cartWrap = document.getElementById("checkoutCart");
  const breakdown = document.getElementById("checkoutSummary");
  const addressSelect = document.getElementById("addressSelect");
  const newAddressBlock = document.getElementById("newAddressBlock");
  const form = document.getElementById("checkoutForm");

  function renderAddresses() {
    const store = getStore();
    addressSelect.innerHTML = "";
    if (store.addresses.length) {
      store.addresses.forEach((addr) => {
        const option = document.createElement("option");
        option.value = addr.id;
        option.textContent = `${addr.name} ${addr.phone} - ${addr.detail}`;
        addressSelect.appendChild(option);
      });
    }
    const newOption = document.createElement("option");
    newOption.value = "__new__";
    newOption.textContent = "新增地址";
    addressSelect.appendChild(newOption);
    if (!store.addresses.length) {
      addressSelect.value = "__new__";
      newAddressBlock.style.display = "grid";
    }
  }

  function renderCart() {
    const store = getStore();
    if (!store.cart.length) {
      cartWrap.innerHTML = `<div class="empty">当前购物车为空，请先去定制页添加商品。<br /><a class="btn btn-primary" href="./customize.html">去定制</a></div>`;
      breakdown.innerHTML = "";
      form.querySelector("button[type='submit']").disabled = true;
      return;
    }
    form.querySelector("button[type='submit']").disabled = false;
    cartWrap.innerHTML = store.cart.map((item) => buildReadonlyCartLine(item)).join("");
    renderBreakdown();
  }

  function renderBreakdown() {
    const store = getStore();
    const goods = cartGoodsTotal(store);
    const couponType = getStringValue("coupon");
    const shippingType = getStringValue("shippingType");
    const fee = calcCheckoutTotal(goods, couponType, shippingType);

    breakdown.innerHTML = `
      <div class="summary-row"><span>商品金额</span><span>${formatPrice(goods)}</span></div>
      <div class="summary-row"><span>运费</span><span>${formatPrice(fee.shipping)}</span></div>
      <div class="summary-row"><span>优惠券</span><span>- ${formatPrice(fee.coupon)}</span></div>
      <div class="summary-row"><strong>应付总额</strong><strong>${formatPrice(fee.final)}</strong></div>
    `;
  }

  addressSelect.addEventListener("change", () => {
    newAddressBlock.style.display = addressSelect.value === "__new__" ? "grid" : "none";
  });
  document.getElementById("coupon").addEventListener("change", renderBreakdown);
  document.getElementById("shippingType").addEventListener("change", renderBreakdown);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const store = getStore();
    if (!store.cart.length) {
      toast("购物车为空");
      return;
    }

    let selectedAddress = store.addresses.find((a) => a.id === addressSelect.value);
    if (addressSelect.value === "__new__") {
      const name = getStringValue("newName").trim();
      const phone = getStringValue("newPhone").trim();
      const detail = getStringValue("newDetail").trim();
      if (!name || !phone || !detail) {
        toast("请完整填写新增地址");
        return;
      }
      selectedAddress = { id: uid("addr"), name, phone, detail };
      store.addresses.unshift(selectedAddress);
    }
    if (!selectedAddress) {
      toast("请选择收货地址");
      return;
    }

    const goods = cartGoodsTotal(store);
    const couponType = getStringValue("coupon");
    const shippingType = getStringValue("shippingType");
    const fee = calcCheckoutTotal(goods, couponType, shippingType);
    const payMode = getStringValue("payMode");

    const order = {
      id: uid("order"),
      orderNo: `ML${Date.now().toString().slice(-10)}`,
      createdAt: new Date().toISOString(),
      status: payMode === "mock" ? "待制作" : "待付款",
      payStatus: payMode === "mock" ? "已支付" : "未支付",
      payMode,
      trackingNo: "",
      address: selectedAddress,
      remark: getStringValue("remark").trim(),
      items: store.cart.map((item) => ({ ...item })),
      amount: {
        goods,
        shipping: fee.shipping,
        coupon: fee.coupon,
        final: fee.final
      }
    };

    store.orders.unshift(order);
    store.cart = [];
    saveStore(store);
    setCartBadge();
    toast(`下单成功，订单号 ${order.orderNo}`);
    setTimeout(() => {
      window.location.href = `./orders.html?focus=${encodeURIComponent(order.id)}`;
    }, 700);
  });

  renderAddresses();
  renderCart();
}

function initOrdersPage() {
  const tabs = document.getElementById("statusTabs");
  const list = document.getElementById("ordersList");
  let currentStatus = "全部";

  function render() {
    const store = getStore();
    let data = store.orders;
    if (currentStatus !== "全部") {
      data = store.orders.filter((o) => o.status === currentStatus);
    }
    if (!data.length) {
      list.innerHTML = `<div class="empty">暂无${currentStatus === "全部" ? "" : currentStatus}订单。</div>`;
      return;
    }
    list.innerHTML = data
      .map((order) => {
        const lines = order.items
          .map((item) => `${item.design.main.name}/${item.design.sub.name} × ${item.qty}`)
          .join("，");
        return `
          <article class="order-card">
            <div class="order-top">
              <div>
                <strong>${order.orderNo}</strong>
                <div class="muted">${new Date(order.createdAt).toLocaleString()}</div>
              </div>
              <span class="status-tag ${orderStatusClass(order.status)}">${order.status}</span>
            </div>
            <div class="muted">商品：${lines}</div>
            <div class="muted">地址：${order.address.name} ${order.address.phone} · ${order.address.detail}</div>
            <div class="summary">
              <div class="summary-row"><span>订单金额</span><span>${formatPrice(order.amount.final)}</span></div>
              <div class="summary-row"><span>支付状态</span><span>${order.payStatus}</span></div>
              <div class="summary-row"><span>物流单号</span><span>${order.trackingNo || "待生成"}</span></div>
            </div>
            <div class="order-actions">
              ${buildOrderActions(order)}
            </div>
          </article>
        `;
      })
      .join("");
  }

  function buildOrderActions(order) {
    const actions = [];
    if (order.status === "待付款") {
      actions.push(`<button class="btn btn-ok" data-action="pay" data-id="${order.id}">立即支付</button>`);
      actions.push(`<button class="btn btn-danger" data-action="cancel" data-id="${order.id}">取消订单</button>`);
    }
    if (order.status === "待制作") {
      actions.push(`<button class="btn btn-secondary" data-action="ship" data-id="${order.id}">标记发货</button>`);
      actions.push(`<button class="btn btn-danger" data-action="cancel" data-id="${order.id}">取消订单</button>`);
    }
    if (order.status === "已发货") {
      actions.push(`<button class="btn btn-ok" data-action="receive" data-id="${order.id}">确认收货</button>`);
    }
    if (order.status === "已完成" || order.status === "已取消") {
      actions.push(`<button class="btn btn-secondary" data-action="rebuy" data-id="${order.id}">再次购买</button>`);
    }
    return actions.join("");
  }

  tabs.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement) || !target.dataset.status) return;
    currentStatus = target.dataset.status;
    tabs.querySelectorAll(".status-btn").forEach((btn) => btn.classList.remove("active"));
    target.classList.add("active");
    render();
  });

  list.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    const action = target.dataset.action;
    const id = target.dataset.id;
    if (!action || !id) return;
    const store = getStore();
    const order = store.orders.find((o) => o.id === id);
    if (!order) return;

    if (action === "pay") {
      order.status = "待制作";
      order.payStatus = "已支付";
      toast("支付成功，订单进入待制作");
    }
    if (action === "cancel") {
      order.status = "已取消";
      toast("订单已取消");
    }
    if (action === "ship") {
      order.status = "已发货";
      order.trackingNo = `SF${Math.floor(Math.random() * 1e11)}`;
      toast("已标记发货");
    }
    if (action === "receive") {
      order.status = "已完成";
      toast("已确认收货");
    }
    if (action === "rebuy") {
      order.items.forEach((item) => {
        store.cart.push({
          id: uid("cart"),
          signature: `${item.design.main.name}_${item.design.sub.name}_${item.design.wrist}_${item.design.beadSize}_${item.design.effect}_${item.design.packaging.name}`,
          qty: item.qty,
          unitPrice: item.unitPrice,
          design: item.design
        });
      });
      toast("已加入购物车");
    }

    saveStore(store);
    setCartBadge();
    render();
  });

  const focusId = new URLSearchParams(window.location.search).get("focus");
  if (focusId) {
    currentStatus = "全部";
  }

  render();
}

function initProfilePage() {
  const statsWrap = document.getElementById("stats");
  const profileForm = document.getElementById("profileForm");
  const addressList = document.getElementById("addressList");
  const addressForm = document.getElementById("addressForm");
  const store = getStore();

  document.getElementById("nickname").value = store.profile.nickname || "";
  document.getElementById("phone").value = store.profile.phone || "";
  document.getElementById("intro").value = store.profile.intro || "";

  function renderStats() {
    const s = getStore();
    const pending = s.orders.filter((o) => o.status === "待付款" || o.status === "待制作").length;
    statsWrap.innerHTML = `
      <div class="stat-card">购物车数量<strong>${cartCount(s)}</strong></div>
      <div class="stat-card">订单总数<strong>${s.orders.length}</strong></div>
      <div class="stat-card">进行中订单<strong>${pending}</strong></div>
      <div class="stat-card">地址数量<strong>${s.addresses.length}</strong></div>
    `;
  }

  function renderAddressList() {
    const s = getStore();
    if (!s.addresses.length) {
      addressList.innerHTML = `<div class="empty">暂无地址，请新增。</div>`;
      return;
    }
    addressList.innerHTML = s.addresses
      .map(
        (addr) => `
      <article class="address-item">
        <strong>${addr.name} ${addr.phone}</strong>
        <p>${addr.detail}</p>
        <button class="btn btn-danger" data-del="${addr.id}">删除地址</button>
      </article>
    `
      )
      .join("");
  }

  profileForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const s = getStore();
    s.profile.nickname = getStringValue("nickname").trim() || "愈见用户";
    s.profile.phone = getStringValue("phone").trim();
    s.profile.intro = getStringValue("intro").trim();
    saveStore(s);
    toast("个人信息已保存");
  });

  addressForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = getStringValue("addrName").trim();
    const phone = getStringValue("addrPhone").trim();
    const detail = getStringValue("addrDetail").trim();
    if (!name || !phone || !detail) {
      toast("请完整填写地址信息");
      return;
    }
    const s = getStore();
    s.addresses.unshift({ id: uid("addr"), name, phone, detail });
    saveStore(s);
    addressForm.reset();
    renderAddressList();
    renderStats();
    toast("地址已新增");
  });

  addressList.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    const delId = target.dataset.del;
    if (!delId) return;
    const s = getStore();
    s.addresses = s.addresses.filter((a) => a.id !== delId);
    saveStore(s);
    renderAddressList();
    renderStats();
    toast("地址已删除");
  });

  document.getElementById("btnService").addEventListener("click", () => {
    toast("客服在线时间：10:00-22:00（演示）");
  });

  document.getElementById("btnPrivacy").addEventListener("click", () => {
    const panel = document.getElementById("privacyPanel");
    panel.style.display = panel.style.display === "block" ? "none" : "block";
  });

  renderStats();
  renderAddressList();
}

function bootstrap() {
  const page = document.body.dataset.page || "home";
  setYear();
  setActiveNav(page);
  setCartBadge();

  if (page === "home") initHomePage();
  if (page === "customize") initCustomizePage();
  if (page === "cart") initCartPage();
  if (page === "checkout") initCheckoutPage();
  if (page === "orders") initOrdersPage();
  if (page === "profile") initProfilePage();
}

document.addEventListener("DOMContentLoaded", bootstrap);
