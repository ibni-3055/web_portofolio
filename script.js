/* ============ KONFIGURASI (edit di sini) ============ */
const ROLES = ["Siswa RPL", "Web Developer", "Problem Solver", "Fast Learner"];
const EMAIL_TUJUAN = "emailkamu@gmail.com"; // email penerima pesan dari form
/* ====================================================== */

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

/* Tema gelap / terang (diingat di browser) */
const root = document.documentElement;
const themeBtn = $("#themeBtn");
try {
  const saved = localStorage.getItem("theme");
  if (saved) root.dataset.theme = saved;
} catch (e) {}
const syncThemeIcon = () =>
  (themeBtn.textContent = root.dataset.theme === "dark" ? "🌙" : "☀️");
syncThemeIcon();
themeBtn.addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  try {
    localStorage.setItem("theme", root.dataset.theme);
  } catch (e) {}
  syncThemeIcon();
});

/* Menu mobile */
const menu = $("#menu");
$("#burger").addEventListener("click", () => menu.classList.toggle("open"));
$$("#menu a").forEach((a) =>
  a.addEventListener("click", () => menu.classList.remove("open")),
);

/* Efek mengetik */
const typed = $("#typed");
let ri = 0,
  ci = 0,
  deleting = false;
function type() {
  const word = ROLES[ri];
  typed.textContent = word.slice(0, ci);
  if (!deleting && ci < word.length) {
    ci++;
    return setTimeout(type, 90);
  }
  if (!deleting && ci === word.length) {
    deleting = true;
    return setTimeout(type, 1400);
  }
  if (deleting && ci > 0) {
    ci--;
    return setTimeout(type, 45);
  }
  deleting = false;
  ri = (ri + 1) % ROLES.length;
  setTimeout(type, 300);
}
type();

/* Animasi muncul saat scroll + counter + skill bar */
function animateCount(el) {
  const target = +el.dataset.count;
  let n = 0;
  const step = Math.max(1, Math.ceil(target / 50));
  const t = setInterval(() => {
    n += step;
    if (n >= target) {
      n = target;
      clearInterval(t);
    }
    el.textContent = n;
  }, 30);
}
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      $$("[data-count]", e.target).forEach(animateCount);
      $$(".fill", e.target).forEach((f) => (f.style.width = f.dataset.w + "%"));
      io.unobserve(e.target);
    });
  },
  { threshold: 0.15 },
);
$$(".reveal").forEach((el) => io.observe(el));

/* Filter proyek */
$("#filters").addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  $$("#filters button").forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");
  const f = btn.dataset.filter;
  $$(".card").forEach((c) =>
    c.classList.toggle("hide", f !== "all" && c.dataset.cat !== f),
  );
});

/* Efek miring 3D pada kartu (desktop) */
$$(".card").forEach((card) => {
  card.addEventListener("mousemove", (e) => {
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    card.style.transform = `perspective(700px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-6px)`;
  });
  card.addEventListener("mouseleave", () => (card.style.transform = ""));
});

/* Cahaya mengikuti kursor */
const glow = $("#cursorGlow");
window.addEventListener("mousemove", (e) => {
  glow.style.left = e.clientX + "px";
  glow.style.top = e.clientY + "px";
});

/* Scroll: progress bar, navbar, tombol ke atas, menu aktif */
const sections = $$("main section");
const links = $$("#menu a");
const toTop = $("#toTop");
window.addEventListener("scroll", () => {
  const h = document.documentElement;
  const pct = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100;
  $("#progress").style.width = pct + "%";
  $("#nav").classList.toggle("scrolled", h.scrollTop > 20);
  toTop.classList.toggle("show", h.scrollTop > 500);
  let current = "";
  sections.forEach((s) => {
    if (h.scrollTop >= s.offsetTop - 140) current = s.id;
  });
  links.forEach((a) =>
    a.classList.toggle("active", a.getAttribute("href") === "#" + current),
  );
});
toTop.addEventListener("click", () =>
  window.scrollTo({ top: 0, behavior: "smooth" }),
);

/* Toast */
const toast = $("#toast");
let toastTimer;
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

/* Emoji meledak */
function burst(x, y, n = 10) {
  const emojis = ["💻", "🚀", "✨", "🔥", "☕", "🐛", "⚡"];
  for (let i = 0; i < n; i++) {
    const s = document.createElement("span");
    s.className = "emoji-pop";
    s.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    s.style.left = x + "px";
    s.style.top = y + "px";
    s.style.setProperty("--dx", Math.random() * 240 - 120 + "px");
    s.style.setProperty("--dy", Math.random() * -220 - 20 + "px");
    s.style.setProperty("--r", Math.random() * 360 + "deg");
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 1100);
  }
}

/* ============ LANYARD: kartu ID dengan fisika tali ============ */
(function () {
  const stage = $("#lanyard");
  const card = $("#idCard");
  if (!stage || !card) return;

  const svg = $("#strapSvg");
  const strapBody = $("#strapBody");
  const strapEdge = $("#strapEdge");
  const hint = $("#hint");

  const N = 8; // jumlah ruas tali (makin banyak makin lentur)
  const GRAVITY = 0.8; // makin besar kartu makin "berat"
  const DAMP = 0.995; // makin kecil ayunan makin cepat berhenti
  const STEP = 1000 / 60;

  let P = [],
    W = 0,
    H = 0,
    cw = 0,
    ch = 0,
    ropeLen = 0,
    segLen = 0,
    L2 = 0;
  let drag = null,
    running = false,
    raf = 0,
    last = 0,
    acc = 0,
    tick = 0,
    flips = 0;

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function build() {
    const r = stage.getBoundingClientRect();
    W = r.width;
    H = r.height;
    cw = card.offsetWidth;
    ch = card.offsetHeight;
    ropeLen = Math.max(120, H - ch - 70);
    segLen = ropeLen / N;
    L2 = ch / 2;
    P = [];
    for (let i = 0; i <= N + 1; i++) {
      const y = i <= N ? i * segLen : ropeLen + L2;
      P.push({
        x: W / 2,
        y,
        px: W / 2,
        py: y,
        im: i === 0 ? 0 : i === N + 1 ? 0.3 : 1,
      });
    }
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    P[N + 1].px = P[N + 1].x - 14; // dorongan awal agar kartu berayun masuk
    render();
  }

  function simulate() {
    tick++;
    for (let i = 1; i < P.length; i++) {
      if (drag && i === N + 1) continue;
      const p = P[i];
      let vx = (p.x - p.px) * DAMP,
        vy = (p.y - p.py) * DAMP;
      const sp = Math.hypot(vx, vy);
      if (sp > 45) {
        vx *= 45 / sp;
        vy *= 45 / sp;
      }
      p.px = p.x;
      p.py = p.y;
      p.x += vx;
      p.y += vy + GRAVITY;
    }
    const c = P[N + 1];
    if (!drag) c.x += Math.sin(tick / 70) * 0.03; // angin halus

    if (drag) {
      let dx = drag.tx - P[0].x,
        dy = drag.ty - P[0].y;
      const maxR = ropeLen + L2 - 2,
        d = Math.hypot(dx, dy);
      if (d > maxR) {
        dx *= maxR / d;
        dy *= maxR / d;
      }
      c.px = c.x;
      c.py = c.y;
      c.x += (P[0].x + dx - c.x) * 0.45;
      c.y += (P[0].y + dy - c.y) * 0.45;
    }

    for (let k = 0; k < 14; k++) {
      for (let i = 0; i <= N; i++) {
        const a = P[i],
          b = P[i + 1];
        const len = i === N ? L2 : segLen;
        const dx = b.x - a.x,
          dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 0.0001;
        const diff = (d - len) / d;
        const ia = a.im,
          ib = drag && i === N ? 0 : b.im;
        const s = ia + ib;
        if (!s) continue;
        a.x += (dx * diff * ia) / s;
        a.y += (dy * diff * ia) / s;
        b.x -= (dx * diff * ib) / s;
        b.y -= (dy * diff * ib) / s;
      }
    }

    // batas area: kartu memantul pelan saat menyentuh tepi
    if (!drag) {
      const minX = cw * 0.45,
        maxX = W - cw * 0.45,
        maxY = H - ch * 0.5 - 6;
      if (c.x < minX || c.x > maxX) {
        const v = c.x - c.px;
        c.x = clamp(c.x, minX, maxX);
        c.px = c.x + v * 0.4;
      }
      if (c.y > maxY) {
        const v = c.y - c.py;
        c.y = maxY;
        c.py = c.y + v * 0.4;
      }
    }
  }

  function render() {
    let d = `M${P[0].x} ${P[0].y}`;
    for (let i = 1; i < N; i++) {
      const mx = (P[i].x + P[i + 1].x) / 2,
        my = (P[i].y + P[i + 1].y) / 2;
      d += ` Q${P[i].x} ${P[i].y} ${mx} ${my}`;
    }
    d += ` L${P[N].x} ${P[N].y}`;
    strapBody.setAttribute("d", d);
    strapEdge.setAttribute("d", d);

    const hook = P[N],
      c = P[N + 1];
    const ang = Math.atan2(-(c.x - hook.x), c.y - hook.y);
    card.style.transform = `translate(${hook.x - cw / 2}px, ${hook.y}px) rotate(${ang}rad)`;
    card.style.setProperty(
      "--shine",
      clamp(50 + ((ang * 180) / Math.PI) * 3, 0, 100) + "%",
    );
  }

  function frame(now) {
    if (!running) return;
    if (!last) last = now;
    acc += Math.min(now - last, 50);
    last = now;
    while (acc >= STEP) {
      simulate();
      acc -= STEP;
    }
    render();
    raf = requestAnimationFrame(frame);
  }

  /* hanya jalan saat terlihat di layar (hemat baterai) */
  new IntersectionObserver((entries) => {
    const visible = entries[0].isIntersecting;
    if (visible && !running) {
      running = true;
      last = 0;
      acc = 0;
      raf = requestAnimationFrame(frame);
    }
    if (!visible) {
      running = false;
      cancelAnimationFrame(raf);
    }
  }).observe(stage);

  /* putar kartu */
  function flip(x, y) {
    card.classList.toggle("flipped");
    P[N + 1].px = P[N + 1].x - 10; // goyangan kecil
    burst(x, y, 8);
    flips++;
    if (flips === 5) showToast("Kartunya suka diputar-putar nih 😄");
    if (flips === 12) {
      showToast("Easter egg ketemu! Kamu keren 🎉");
      flips = 0;
    }
  }

  /* seret dengan mouse / jari */
  card.addEventListener("pointerdown", (e) => {
    if (e.target.closest("a")) return;
    const r = stage.getBoundingClientRect();
    const c = P[N + 1];
    drag = {
      ox: e.clientX - r.left - c.x,
      oy: e.clientY - r.top - c.y,
      sx: e.clientX,
      sy: e.clientY,
      tx: c.x,
      ty: c.y,
      moved: false,
    };
    card.setPointerCapture(e.pointerId);
    card.classList.add("grabbing");
    hint.classList.add("gone");
  });
  card.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const r = stage.getBoundingClientRect();
    drag.tx = e.clientX - r.left - drag.ox;
    drag.ty = e.clientY - r.top - drag.oy;
    if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 6)
      drag.moved = true;
  });
  const release = (e, allowFlip) => {
    if (!drag) return;
    const wasClick = !drag.moved;
    drag = null;
    card.classList.remove("grabbing");
    if (allowFlip && wasClick) flip(e.clientX, e.clientY);
  };
  card.addEventListener("pointerup", (e) => release(e, true));
  card.addEventListener("pointercancel", (e) => release(e, false));

  /* aksesibilitas: Enter / Spasi memutar kartu */
  card.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      const r = card.getBoundingClientRect();
      flip(r.left + r.width / 2, r.top + r.height / 2);
    }
  });

  let rt;
  window.addEventListener("resize", () => {
    clearTimeout(rt);
    rt = setTimeout(build, 200);
  });

  build();
})();

/* Form kontak: membuka aplikasi email (tanpa backend) */
$("#form").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = $("#fName").value.trim();
  const email = $("#fEmail").value.trim();
  const msg = $("#fMsg").value.trim();
  const subject = encodeURIComponent("Pesan dari website portofolio: " + name);
  const body = encodeURIComponent(`Nama: ${name}\nEmail: ${email}\n\n${msg}`);
  window.location.href = `mailto:${EMAIL_TUJUAN}?subject=${subject}&body=${body}`;
  showToast("Membuka aplikasi email kamu... 📨");
});

/* Tahun otomatis */
$("#year").textContent = new Date().getFullYear();
