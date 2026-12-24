/* ═══════════════════════════════════════════════════════════════
   LUMEN — logica dell'osservatorio
   Cielo stellato animato, generatore di costellazioni,
   frammenti del diario, orologio di Roma, reveal on scroll.
   ═══════════════════════════════════════════════════════════════ */

(() => {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  /* ─────────────────── Header + orologio ─────────────────── */

  const header = $("[data-header]");
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 24);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const clock = $("[data-clock]");
  const tickClock = () => {
    clock.textContent = new Intl.DateTimeFormat("it-IT", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Europe/Rome",
    }).format(new Date());
  };
  tickClock();
  window.setInterval(tickClock, 30_000);

  /* ─────────────────── Reveal on scroll ─────────────────── */

  const revealObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.14, rootMargin: "0px 0px -6% 0px" },
  );
  $$(".reveal").forEach((el) => revealObserver.observe(el));

  /* ─────────────────── Cielo stellato dell'hero ─────────────────── */

  const heroCanvas = $("[data-stars]");
  const skyState = $("[data-sky-state]");

  if (heroCanvas) {
    const ctx = heroCanvas.getContext("2d");
    let stars = [];
    let width = 0;
    let height = 0;
    let pointerX = 0.5;
    let pointerY = 0.5;
    let rafId = null;

    const buildStars = () => {
      const count = Math.min(260, Math.floor((width * height) / 6500));
      stars = Array.from({ length: count }, () => ({
        x: Math.random(),
        y: Math.random(),
        r: Math.random() * 1.5 + 0.3,
        depth: Math.random() * 0.9 + 0.1,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.9 + 0.25,
        warm: Math.random() < 0.28,
      }));
    };

    const resize = () => {
      const rect = heroCanvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      heroCanvas.width = Math.floor(width * dpr);
      heroCanvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildStars();
      if (reducedMotion) draw(0);
    };

    const draw = (time) => {
      ctx.clearRect(0, 0, width, height);
      const offsetX = (pointerX - 0.5) * 26;
      const offsetY = (pointerY - 0.5) * 18;

      for (const star of stars) {
        const twinkle = reducedMotion
          ? 0.85
          : 0.55 + 0.45 * Math.sin(star.phase + (time / 1000) * star.speed);
        const x = star.x * width - offsetX * star.depth;
        const y = star.y * height - offsetY * star.depth;

        ctx.beginPath();
        ctx.arc(x, y, star.r, 0, Math.PI * 2);
        ctx.fillStyle = star.warm
          ? `rgba(246, 220, 159, ${0.85 * twinkle})`
          : `rgba(232, 236, 255, ${0.8 * twinkle})`;
        ctx.fill();

        if (star.r > 1.45) {
          ctx.beginPath();
          ctx.arc(x, y, star.r * 3.4, 0, Math.PI * 2);
          ctx.fillStyle = star.warm
            ? `rgba(232, 196, 118, ${0.08 * twinkle})`
            : `rgba(170, 185, 255, ${0.07 * twinkle})`;
          ctx.fill();
        }
      }
    };

    const loop = (time) => {
      draw(time);
      rafId = window.requestAnimationFrame(loop);
    };

    resize();
    window.addEventListener("resize", resize);

    if (!reducedMotion) {
      rafId = window.requestAnimationFrame(loop);
      heroCanvas.parentElement.addEventListener("pointermove", (event) => {
        const rect = heroCanvas.parentElement.getBoundingClientRect();
        pointerX = (event.clientX - rect.left) / rect.width;
        pointerY = (event.clientY - rect.top) / rect.height;
        if (skyState) skyState.textContent = "Sereno, ti sta guardando";
      });
      document.addEventListener("visibilitychange", () => {
        if (document.hidden && rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        } else if (!document.hidden && !rafId) {
          rafId = window.requestAnimationFrame(loop);
        }
      });
    }
  }

  /* ─────────────────── Tilt delle carte orbitali ─────────────────── */

  if (!reducedMotion && window.matchMedia("(pointer: fine)").matches) {
    for (const card of $$("[data-tilt]")) {
      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.transform =
          `rotateY(${(x * 7).toFixed(2)}deg) rotateX(${(-y * 7).toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });
    }
  }

  /* ─────────────────── Generatore di costellazioni ─────────────────── */

  const canvas = $("[data-constellation]");
  const nameEl = $("[data-constellation-name]");
  const poemEl = $("[data-constellation-poem]");
  const countEl = $("[data-star-count]");
  const catalogueEl = $("[data-catalogue]");

  const GREEK = ["α", "β", "γ", "δ", "ε", "ζ", "η", "θ", "ι", "κ", "λ", "μ", "ν", "ξ", "ο", "π"];
  const NAME_HEADS = [
    "La Volpe", "Il Faro", "La Bussola", "Il Viandante", "La Soglia",
    "Il Giardino", "La Marea", "Il Ponte", "La Lanterna", "Il Seme",
    "La Chiave", "Il Fiume", "La Torre", "Il Nido", "La Vela",
  ];
  const NAME_TAILS = [
    "di Vetro", "d'Inverno", "del Ritorno", "di Sale", "d'Oro",
    "del Silenzio", "di Carta", "d'Acqua", "del Mattino", "di Cenere",
    "delle Maree", "del Desiderio", "di Pietra", "d'Autunno", "di Luce",
  ];
  const POEMS = [
    "«Chi la guarda da lontano crede sia una rotta. Da vicino è una promessa.»",
    "«Brilla soprattutto nelle notti in cui nessuno la cerca.»",
    "«Ogni sua stella ricorda una decisione presa senza testimoni.»",
    "«I naviganti la usano per tornare, i sognatori per partire.»",
    "«È la costellazione di chi ha imparato a restare.»",
    "«La sua luce arriva da un tempo in cui eri già in cammino.»",
    "«Non indica il nord: indica la direzione che hai scelto tu.»",
    "«Chi la disegna una volta la riconosce per sempre.»",
  ];

  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  if (canvas) {
    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;
    let constellation = [];
    let catalogueNumber = 0;

    const backgroundStars = Array.from({ length: 170 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.3 + 0.3,
      a: Math.random() * 0.55 + 0.15,
    }));

    const randomPoint = () => ({
      x: 70 + Math.random() * (W - 140),
      y: 60 + Math.random() * (H - 130),
      r: 2.6 + Math.random() * 2.6,
    });

    const drawConstellation = () => {
      const gradient = ctx.createRadialGradient(W / 2, 0, 60, W / 2, H / 2, W * 0.75);
      gradient.addColorStop(0, "#141736");
      gradient.addColorStop(0.62, "#08091a");
      gradient.addColorStop(1, "#05060f");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, W, H);

      for (const star of backgroundStars) {
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(226, 232, 255, ${star.a})`;
        ctx.fill();
      }

      if (constellation.length > 1) {
        ctx.beginPath();
        constellation.forEach((point, index) => {
          if (index === 0) ctx.moveTo(point.x, point.y);
          else ctx.lineTo(point.x, point.y);
        });
        ctx.strokeStyle = "rgba(232, 196, 118, 0.55)";
        ctx.lineWidth = 1.4;
        ctx.setLineDash([1, 0]);
        ctx.stroke();
      }

      constellation.forEach((point, index) => {
        const halo = ctx.createRadialGradient(point.x, point.y, 0, point.x, point.y, point.r * 6);
        halo.addColorStop(0, "rgba(246, 220, 159, 0.5)");
        halo.addColorStop(1, "rgba(246, 220, 159, 0)");
        ctx.beginPath();
        ctx.arc(point.x, point.y, point.r * 6, 0, Math.PI * 2);
        ctx.fillStyle = halo;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(point.x, point.y, point.r, 0, Math.PI * 2);
        ctx.fillStyle = "#fdf6e0";
        ctx.fill();

        ctx.font = "italic 17px Georgia, serif";
        ctx.fillStyle = "rgba(246, 220, 159, 0.9)";
        ctx.fillText(GREEK[index % GREEK.length], point.x + 11, point.y - 9);
      });

      ctx.font = "15px Georgia, serif";
      ctx.fillStyle = "rgba(236, 231, 218, 0.55)";
      ctx.fillText(`LUMEN · κ-${String(catalogueNumber).padStart(4, "0")}`, 26, H - 24);
    };

    const announce = () => {
      countEl.textContent = String(constellation.length);
      catalogueEl.textContent = `κ-${String(catalogueNumber).padStart(4, "0")}`;
    };

    const generate = () => {
      catalogueNumber += 1;
      const total = 5 + Math.floor(Math.random() * 5);
      constellation = [];

      // Punti ben distribuiti: niente stelle troppo vicine tra loro.
      let guard = 0;
      while (constellation.length < total && guard < 400) {
        guard += 1;
        const candidate = randomPoint();
        const tooClose = constellation.some(
          (point) => Math.hypot(point.x - candidate.x, point.y - candidate.y) < 105,
        );
        if (!tooClose) constellation.push(candidate);
      }

      // Ordina da sinistra a destra: la linea racconta un percorso.
      constellation.sort((a, b) => a.x - b.x);

      nameEl.textContent = `${pick(NAME_HEADS)} ${pick(NAME_TAILS)}`;
      poemEl.textContent = pick(POEMS);
      announce();
      drawConstellation();
    };

    const addStar = (point) => {
      if (constellation.length >= GREEK.length) {
        poemEl.textContent = "«Il cielo è pieno. Scarica questa mappa, poi ricomincia.»";
        return;
      }
      constellation.push(point || randomPoint());
      announce();
      drawConstellation();
    };

    canvas.addEventListener("click", (event) => {
      const rect = canvas.getBoundingClientRect();
      addStar({
        x: ((event.clientX - rect.left) / rect.width) * W,
        y: ((event.clientY - rect.top) / rect.height) * H,
        r: 2.6 + Math.random() * 2.6,
      });
    });

    $("[data-new-constellation]").addEventListener("click", generate);
    $("[data-add-star]").addEventListener("click", () => addStar());
    $("[data-download]").addEventListener("click", () => {
      const link = document.createElement("a");
      link.download = `lumen-costellazione-${String(catalogueNumber).padStart(4, "0")}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    });

    generate();
  }

  /* ─────────────────── Frammenti del diario ─────────────────── */

  const FRAGMENTS = [
    {
      text: "«Abbiamo chiamato costellazioni i disegni che la solitudine fa con le stelle.»",
      source: "Frammento n. 1 · solstizio d'inverno",
    },
    {
      text: "«La luce che vedi stanotte è partita prima che tu decidessi di guardarla.»",
      source: "Frammento n. 2 · notte serena",
    },
    {
      text: "«Ogni mappa è una bugia utile: semplifica il cielo per farti arrivare da qualche parte.»",
      source: "Frammento n. 3 · taccuino di bordo",
    },
    {
      text: "«Kappa è la decima lettera. Dieci è il numero di chi ricomincia da capo senza vergogna.»",
      source: "Frammento n. 4 · margine di pagina",
    },
    {
      text: "«Non cercare la tua stella. Costruisci la costellazione in cui vorresti abitare.»",
      source: "Frammento n. 5 · alba, quasi",
    },
  ];

  const fragmentEl = $("[data-fragment]");
  const fragmentSourceEl = $("[data-fragment-source]");
  const nextFragmentButton = $("[data-next-fragment]");
  let fragmentIndex = 0;

  if (fragmentEl && nextFragmentButton) {
    nextFragmentButton.addEventListener("click", () => {
      fragmentEl.classList.add("is-fading");
      fragmentSourceEl.classList.add("is-fading");
      window.setTimeout(() => {
        fragmentIndex = (fragmentIndex + 1) % FRAGMENTS.length;
        fragmentEl.textContent = FRAGMENTS[fragmentIndex].text;
        fragmentSourceEl.textContent = FRAGMENTS[fragmentIndex].source;
        fragmentEl.classList.remove("is-fading");
        fragmentSourceEl.classList.remove("is-fading");
      }, reducedMotion ? 0 : 360);
    });
  }
})();
