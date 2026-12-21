/* Heidi — small, dependency-free interactions */
(function () {
  "use strict";

  document.documentElement.classList.add("js");

  /* ---------- Header: solid on scroll ---------- */
  const header = document.querySelector(".site-header");
  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 40);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Mobile menu ---------- */
  const toggle = document.querySelector(".menu-toggle");
  const menu = document.getElementById("mobile-menu");

  function setMenu(open) {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.style.overflow = open ? "hidden" : "";
    if (open) {
      menu.hidden = false;
      requestAnimationFrame(() => menu.classList.add("open"));
    } else {
      menu.classList.remove("open");
      setTimeout(() => { if (!menu.classList.contains("open")) menu.hidden = true; }, 400);
    }
  }
  toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
  menu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => setMenu(false)));
  // The wordmark returns home from anywhere, closing the mobile menu if it's open.
  document.querySelector(".wordmark").addEventListener("click", () => {
    if (toggle.getAttribute("aria-expanded") === "true") setMenu(false);
  });

  /* ---------- Reveal on scroll ---------- */
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add("in"));
  }

  /* ---------- Active nav link ---------- */
  const links = [...document.querySelectorAll('.nav > a[href^="#"]')];
  const sections = links.map(a => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  const cover = document.getElementById("home");
  if (cover) sections.unshift(cover); // nothing is highlighted while on the cover
  if ("IntersectionObserver" in window && sections.length) {
    const navIO = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          links.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(s => navIO.observe(s));
  }

  /* ---------- Gallery lightbox ---------- */
  const items = [...document.querySelectorAll(".gallery-grid .photo")];
  const lb = document.getElementById("lightbox");
  if (lb && items.length) {
  const stage = lb.querySelector(".lb-stage");
  let index = 0, lastFocus = null;

  function show(i) {
    index = (i + items.length) % items.length;
    const media = items[index].querySelector("img, .ph");
    stage.innerHTML = "";
    stage.appendChild(media.cloneNode(true));
  }
  function openLB(i) {
    lastFocus = document.activeElement;
    show(i);
    lb.hidden = false;
    document.body.style.overflow = "hidden";
    requestAnimationFrame(() => lb.classList.add("open"));
    lb.querySelector(".lb-close").focus();
  }
  function closeLB() {
    lb.classList.remove("open");
    document.body.style.overflow = "";
    setTimeout(() => { lb.hidden = true; }, 400);
    if (lastFocus) lastFocus.focus();
  }
  items.forEach((fig, i) => {
    fig.addEventListener("click", () => openLB(i));
    fig.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLB(i); } });
  });
  lb.querySelector(".lb-close").addEventListener("click", closeLB);
  lb.querySelector(".lb-prev").addEventListener("click", () => show(index - 1));
  lb.querySelector(".lb-next").addEventListener("click", () => show(index + 1));
  lb.addEventListener("click", e => { if (e.target === lb || e.target === stage) closeLB(); });
  document.addEventListener("keydown", e => {
    if (lb.hidden) return;
    if (e.key === "Escape") { e.stopImmediatePropagation(); closeLB(); }
    if (e.key === "ArrowLeft") show(index - 1);
    if (e.key === "ArrowRight") show(index + 1);
  });
  }

  /* ---------- Et Cetera dropdown (desktop) ---------- */
  const drop = document.querySelector(".nav-drop");
  const dropBtn = drop && drop.querySelector(".nav-drop-toggle");
  let openedByHover = false;
  function setDrop(open, focusBtn) {
    if (!drop) return;
    if (!open) openedByHover = false;
    drop.classList.toggle("open", open);
    dropBtn.setAttribute("aria-expanded", String(open));
    if (!open && focusBtn) dropBtn.focus();
  }
  if (drop) {
    dropBtn.addEventListener("click", () => {
      // If hovering already opened it, a click confirms it rather than closing it.
      if (openedByHover) { openedByHover = false; return; }
      setDrop(dropBtn.getAttribute("aria-expanded") !== "true");
    });
    // With a mouse, hovering opens it; a short grace period lets the cursor travel into the menu.
    let hoverTimer;
    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)");
    drop.addEventListener("mouseenter", () => {
      if (!canHover.matches) return;
      clearTimeout(hoverTimer);
      if (!drop.classList.contains("open")) { setDrop(true); openedByHover = true; }
    });
    drop.addEventListener("mouseleave", () => { if (canHover.matches) hoverTimer = setTimeout(() => setDrop(false), 180); });
    drop.addEventListener("focusout", e => { if (!drop.contains(e.relatedTarget)) setDrop(false); });
    document.addEventListener("click", e => { if (!drop.contains(e.target)) setDrop(false); });
    drop.addEventListener("keydown", e => {
      const items = [...drop.querySelectorAll(".nav-drop-menu a")];
      const i = items.indexOf(document.activeElement);
      if (e.key === "ArrowDown") { e.preventDefault(); setDrop(true); items[(i + 1) % items.length].focus(); }
      if (e.key === "ArrowUp" && i >= 0) { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
    });
  }

  /* ---------- Et Cetera inside the mobile menu ---------- */
  const mBtn = document.querySelector(".m-etc-toggle");
  const mList = document.getElementById("m-etc-list");
  if (mBtn && mList) {
    mBtn.addEventListener("click", () => {
      const open = mBtn.getAttribute("aria-expanded") !== "true";
      mBtn.setAttribute("aria-expanded", String(open));
      mList.hidden = !open;
    });
  }

  /* ---------- Escape closes whatever is open ---------- */
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    if (drop && drop.classList.contains("open")) { setDrop(false, true); return; }
    if (toggle.getAttribute("aria-expanded") === "true") { setMenu(false); toggle.focus(); }
  });

  /* ---------- FAQ accordion: one answer open at a time ---------- */
  const faqButtons = [...document.querySelectorAll(".faq-q button")];
  faqButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      const willOpen = btn.getAttribute("aria-expanded") !== "true";
      faqButtons.forEach(b => {
        const open = b === btn && willOpen;
        b.setAttribute("aria-expanded", String(open));
        b.closest(".faq-item").classList.toggle("open", open);
      });
    });
  });

  /* ---------- Before We Meet: copy email address ---------- */
  const copyBtn = document.querySelector(".copy-email");
  if (copyBtn) {
    const copyStatus = document.querySelector(".copy-status");
    const label = copyBtn.textContent;
    let resetTimer;

    function fallbackCopy(text) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
      document.body.removeChild(ta);
      return ok;
    }

    function done(ok) {
      copyBtn.textContent = ok ? "Copied" : label;
      copyBtn.classList.toggle("copied", ok);
      copyStatus.textContent = ok
        ? "The address has been copied."
        : "Couldn’t copy automatically — the address is above.";
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        copyBtn.textContent = label;
        copyBtn.classList.remove("copied");
        copyStatus.textContent = "";
      }, 2800);
    }

    copyBtn.addEventListener("click", () => {
      const email = copyBtn.dataset.email;
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(email).then(() => done(true), () => done(fallbackCopy(email)));
      } else {
        done(fallbackCopy(email));
      }
    });
  }
})();
