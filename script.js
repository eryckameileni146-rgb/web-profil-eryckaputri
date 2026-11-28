document.addEventListener("DOMContentLoaded", () => {
  const html = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");
  const printBtn = document.getElementById("printBtn");
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");
  const navItems = document.querySelectorAll(".nav-link");
  const filterButtons = document.querySelectorAll(".filter-btn");
  const timelineItems = document.querySelectorAll(".timeline-item");
  const copyButtons = document.querySelectorAll(".copy-btn");
  const contactForm = document.getElementById("contactForm");
  const formFeedback = document.getElementById("formFeedback");
  const toast = document.getElementById("toast");
  const yearEl = document.getElementById("currentYear");

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 1. Notifikasi Toast
  let toastTimer = null;
  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove("show");
    }, 2600);
  }

  // 2. Pengaturan Tema Terang / Gelap
  const savedTheme = localStorage.getItem("cv-theme");
  if (savedTheme === "dark" || savedTheme === "light") {
    html.setAttribute("data-theme", savedTheme);
  }

  themeToggle?.addEventListener("click", () => {
    const current = html.getAttribute("data-theme");
    const next = current === "dark" ? "light" : "dark";
    html.setAttribute("data-theme", next);
    localStorage.setItem("cv-theme", next);
    showToast(next === "dark" ? "Mode gelap diaktifkan" : "Mode terang diaktifkan");
  });

  // 3. Tombol Cetak / Simpan PDF
  printBtn?.addEventListener("click", () => {
    // Pastikan seluruh progress bar terisi sebelum dicetak
    document.querySelectorAll(".skill-bar-item").forEach((item) => {
      const level = item.getAttribute("data-level") || "0";
      const fill = item.querySelector(".progress-fill");
      if (fill) fill.style.width = `${level}%`;
    });
    window.print();
  });

  // 4. Menu Navigasi Mobile
  menuToggle?.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navItems.forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      menuToggle?.setAttribute("aria-expanded", "false");
    });
  });

  // 5. Penanda Navigasi Aktif Saat Scroll
  const sections = document.querySelectorAll("main section[id]");
  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute("id");
          navItems.forEach((item) => {
            item.classList.toggle("active", item.getAttribute("href") === `#${id}`);
          });
        }
      });
    },
    { rootMargin: "-35% 0px -55% 0px" }
  );

  sections.forEach((section) => navObserver.observe(section));

  // 6. Animasi Reveal & Progress Bar Keahlian
  const revealElements = document.querySelectorAll(".reveal");
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("visible");

        // Isi bar keahlian jika berada di dalam elemen yang muncul
        const skillBars = entry.target.querySelectorAll(".skill-bar-item");
        skillBars.forEach((bar) => {
          const level = bar.getAttribute("data-level") || "0";
          const fill = bar.querySelector(".progress-fill");
          if (fill) {
            requestAnimationFrame(() => {
              fill.style.width = `${level}%`;
            });
          }
        });

        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.14 }
  );

  revealElements.forEach((el) => revealObserver.observe(el));

  // 7. Filter Pengalaman Kerja & Organisasi
  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.getAttribute("data-filter");

      filterButtons.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");

      timelineItems.forEach((item) => {
        const category = item.getAttribute("data-category");
        const shouldShow = filter === "all" || category === filter;
        item.classList.toggle("is-hidden", !shouldShow);
      });
    });
  });

  // 8. Tombol Salin Kontak
  copyButtons.forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = btn.getAttribute("data-copy") || "";
      try {
        await navigator.clipboard.writeText(text);
        showToast(`Disalin: ${text}`);
      } catch {
        showToast("Gagal menyalin otomatis. Silakan salin manual.");
      }
    });
  });

  // 9. Validasi & Pengiriman Form Hubungi Saya
  contactForm?.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = document.getElementById("senderName").value.trim();
    const email = document.getElementById("senderEmail").value.trim();
    const subject = document.getElementById("subject").value.trim();
    const message = document.getElementById("message").value.trim();

    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (!name || !email || !subject || !message) {
      formFeedback.textContent = "Harap lengkapi seluruh kolom sebelum mengirim pesan.";
      formFeedback.className = "form-feedback error";
      return;
    }

    if (!emailValid) {
      formFeedback.textContent = "Format alamat email tidak valid.";
      formFeedback.className = "form-feedback error";
      return;
    }

    formFeedback.textContent = `Terima kasih, ${name}! Pesan Anda telah tercatat.`;
    formFeedback.className = "form-feedback success";
    showToast("Pesan berhasil dikirim");
    contactForm.reset();
  });
});
