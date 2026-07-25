// --- Force browser to open at top (#hero) on page load & refresh ---
if ('scrollRestoration' in history) {
  history.scrollRestoration = 'manual';
}
window.scrollTo(0, 0);

if (window.location.hash && window.location.hash !== '#hero') {
  history.replaceState(null, document.title, window.location.pathname + window.location.search);
}

document.addEventListener("DOMContentLoaded", () => {

  // Force scroll to top immediately on DOM ready
  window.scrollTo(0, 0);
  setTimeout(() => {
    window.scrollTo(0, 0);
  }, 10);

  // --- Accessibility Check for Reduced Motion ---
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --- Navigation Scroll State (Throttled for Performance) ---
  const navbar = document.getElementById("main-nav");
  const navLinks = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll("section");

  let isScrollTicking = false;
  window.addEventListener("scroll", () => {
    if (!isScrollTicking) {
      window.requestAnimationFrame(() => {
        if (window.scrollY > 50) {
          navbar.classList.add("scrolled");
        } else {
          navbar.classList.remove("scrolled");
        }

        let current = "";
        sections.forEach((section) => {
          if (window.scrollY >= section.offsetTop - 150) {
            current = section.getAttribute("id");
          }
        });

        navLinks.forEach((link) => {
          link.classList.remove("active");
          if (link.getAttribute("href") === `#${current}`) {
            link.classList.add("active");
          }
        });
        isScrollTicking = false;
      });
      isScrollTicking = true;
    }
  }, { passive: true });

  // --- Native Instant High-Speed Scrolling & Anchor Navigation ---
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      e.preventDefault();
      const targetId = this.getAttribute("href");
      if (targetId === "#") return;
      
      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        const headerOffset = 70;
        const elementPosition = targetElement.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

        window.scrollTo({
          top: offsetPosition,
          behavior: "smooth"
        });
      }
    });
  });

  // --- Mobile Drawer Nav Toggling ---
  const mobileToggle = document.getElementById("mobile-nav-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");
  const mobileOverlay = document.getElementById("mobile-drawer-overlay");
  const mobileLinks = document.querySelectorAll(".mobile-link");

  const closeMobileMenu = () => {
    if (mobileDrawer) mobileDrawer.classList.remove("open");
    if (mobileToggle) mobileToggle.classList.remove("active");
    if (mobileOverlay) mobileOverlay.classList.remove("active");
    if (mobileDrawer) mobileDrawer.setAttribute("aria-hidden", "true");
    if (lenis) lenis.start();
  };

  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener("click", () => {
      const isOpen = mobileDrawer.classList.toggle("open");
      mobileToggle.classList.toggle("active");
      if (mobileOverlay) mobileOverlay.classList.toggle("active", isOpen);
      mobileDrawer.setAttribute("aria-hidden", !isOpen);
      
      if (lenis) {
        if (isOpen) lenis.stop();
        else lenis.start();
      }
    });

    if (mobileOverlay) {
      mobileOverlay.addEventListener("click", closeMobileMenu);
    }

    mobileLinks.forEach((link) => {
      link.addEventListener("click", closeMobileMenu);
    });
  }

  // --- GSAP & ScrollTrigger: Horizontal Cinematic Gallery ---
  if (typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);

    const track = document.getElementById("gallery-track");
    const wrapper = document.getElementById("gallery-pin-wrapper");

    if (track && wrapper && !prefersReducedMotion) {
      ScrollTrigger.matchMedia({
        "(min-width: 769px)": function() {
          const getScrollDistance = () => track.scrollWidth - window.innerWidth;

          gsap.to(track, {
            x: () => -getScrollDistance(),
            ease: "none",
            scrollTrigger: {
              trigger: wrapper,
              start: "top top",
              end: () => `+=${getScrollDistance()}`,
              pin: true,
              scrub: 1.2,
              invalidateOnRefresh: true,
              anticipatePin: 1,
            },
          });
        }
      });
    }

    // --- Showreel Parallax Background ---
    const showreelBg = document.getElementById("showreel-bg");
    const showreelSection = document.getElementById("showreel");

    if (showreelBg && showreelSection && !prefersReducedMotion) {
      gsap.to(showreelBg, {
        yPercent: 15,
        ease: "none",
        scrollTrigger: {
          trigger: showreelSection,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      });
    }

    // --- GSAP ScrollTrigger: Sticky Stacking Process Cards ---
    const processCards = gsap.utils.toArray(".process-card");
    const processSection = document.getElementById("process");
    const processGrid = document.querySelector(".process-grid");

    if (processCards.length > 0 && processSection && processGrid && !prefersReducedMotion) {
      ScrollTrigger.matchMedia({
        "(min-width: 1025px)": function() {
          // Initial setup for cards (except the first one)
          gsap.set(processCards.slice(1), { yPercent: 100, opacity: 0 });

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: processSection,
              start: "top top",
              end: () => `+=${processCards.length * 100}%`,
              pin: true,
              scrub: 1.2,
              invalidateOnRefresh: true,
              anticipatePin: 1
            }
          });

          processCards.forEach((card, index) => {
            if (index > 0) {
              // Preceding card fades out and scales down slightly
              tl.to(processCards[index - 1], {
                scale: 0.9,
                filter: "blur(12px)",
                opacity: 0.4,
                duration: 1,
                ease: "power2.inOut"
              }, `card-${index}`)
              // Current card slides up on top
              .to(card, {
                yPercent: 0,
                opacity: 1,
                duration: 1.2,
                ease: "power2.out"
              }, `card-${index}`);
            }
          });
        }
      });
    }
  }

  // --- Hero Background Carousel ---
  const heroSlides = document.querySelectorAll(".hero-slide");
  const heroSlidesWrapper = document.getElementById("hero-slides-wrapper");
  if (heroSlides.length > 0 && heroSlidesWrapper) {
    let currentHeroSlide = 0;
    const slideInterval = 5000; // 5 seconds per slide

    function nextHeroSlide() {
      heroSlides[currentHeroSlide].classList.remove("active");
      currentHeroSlide = (currentHeroSlide + 1) % heroSlides.length;
      heroSlides[currentHeroSlide].classList.add("active");
      
      const translatePercentage = currentHeroSlide * -16.6666;
      heroSlidesWrapper.style.transform = `translateX(${translatePercentage}%)`;
    }

    setInterval(nextHeroSlide, slideInterval);
  }

  // --- Animated Numbers Statistics ---
  const stats = document.querySelectorAll(".stat-number");
  const statObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const target = parseInt(entry.target.getAttribute("data-target"));
        let count = 0;
        const duration = 1800; // Duration of animation
        const increment = Math.ceil(target / 45);
        const timer = setInterval(() => {
          count += increment;
          if (count >= target) {
            entry.target.innerText = target;
            clearInterval(timer);
          } else {
            entry.target.innerText = count;
          }
        }, 30);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.35 });

  stats.forEach((stat) => statObserver.observe(stat));

  // --- Scroll Reveal Stagger for Service Cards & Items ---
  const revealItems = document.querySelectorAll(".reveal-item");
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("revealed");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  revealItems.forEach((item) => revealObserver.observe(item));

  // --- Why Choose Us (Timeline Scroll Progress) ---
  const timelineProgress = document.getElementById("timeline-scroll-progress");
  const whySection = document.getElementById("why-choose-us");
  const timelineItems = document.querySelectorAll(".timeline-item");

  if (timelineProgress && whySection) {
    window.addEventListener("scroll", () => {
      const sectionRect = whySection.getBoundingClientRect();
      const sectionHeight = whySection.offsetHeight;
      const progressStart = window.innerHeight * 0.75;
      
      const scrolledIn = progressStart - sectionRect.top;
      let percentage = (scrolledIn / (sectionHeight * 0.72)) * 100;
      percentage = Math.max(0, Math.min(100, percentage));
      
      timelineProgress.style.height = `${percentage}%`;

      timelineItems.forEach((item) => {
        const itemRect = item.getBoundingClientRect();
        if (itemRect.top < window.innerHeight * 0.65) {
          item.classList.add("active");
        } else {
          item.classList.remove("active");
        }
      });
    });
  }

  // --- Showreel Lightbox Modal ---
  const playButton = document.getElementById("play-reel-btn");
  const lightbox = document.getElementById("video-lightbox");
  const closeButton = document.getElementById("lightbox-close-btn");
  const iframe = document.getElementById("lightbox-iframe");
  
  // Premium cinematography showreel video (high-end visual landscape)
  const videoUrl = "https://player.vimeo.com/video/1010373809?autoplay=1&title=0&byline=0&portrait=0";

  if (playButton && lightbox && closeButton && iframe) {
    playButton.addEventListener("click", () => {
      iframe.setAttribute("src", videoUrl);
      lightbox.classList.add("open");
      lightbox.setAttribute("aria-hidden", "false");
      if (lenis) lenis.stop();
    });

    const closeLightbox = () => {
      lightbox.classList.remove("open");
      lightbox.setAttribute("aria-hidden", "true");
      iframe.setAttribute("src", "");
      if (lenis) lenis.start();
    };

    closeButton.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) {
        closeLightbox();
      }
    });
  }

  // --- Testimonials Slider Carousel ---
  const slides = document.querySelectorAll(".testimonial-slide");
  const prevBtn = document.getElementById("slider-prev-btn");
  const nextBtn = document.getElementById("slider-next-btn");
  const dotsContainer = document.getElementById("slider-indicator-dots");

  if (slides.length > 0) {
    let currentSlide = 0;

    // Create dot layout dynamically
    if (dotsContainer) {
      dotsContainer.innerHTML = "";
      slides.forEach((_, index) => {
        const dot = document.createElement("span");
        dot.classList.add("dot");
        if (index === 0) dot.classList.add("active");
        dot.addEventListener("click", () => showSlide(index));
        dotsContainer.appendChild(dot);
      });
    }

    const dots = document.querySelectorAll("#slider-indicator-dots .dot");

    function showSlide(index) {
      slides[currentSlide].classList.remove("active");
      if (dots[currentSlide]) dots[currentSlide].classList.remove("active");

      currentSlide = (index + slides.length) % slides.length;

      slides[currentSlide].classList.add("active");
      if (dots[currentSlide]) dots[currentSlide].classList.add("active");
    }

    if (prevBtn) prevBtn.addEventListener("click", () => showSlide(currentSlide - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => showSlide(currentSlide + 1));

    // Auto rotate every 8 seconds
    let autoRotate = setInterval(() => {
      showSlide(currentSlide + 1);
    }, 8000);

    const resetTimer = () => {
      clearInterval(autoRotate);
      autoRotate = setInterval(() => {
        showSlide(currentSlide + 1);
      }, 8000);
    };

    if (prevBtn) prevBtn.addEventListener("click", resetTimer);
    if (nextBtn) nextBtn.addEventListener("click", resetTimer);
    if (dots) dots.forEach((dot) => dot.addEventListener("click", resetTimer));
  }

  // --- Theme Toggle Logic ---
  const themeToggleBtn = document.getElementById("theme-toggle");
  const iconSun = document.querySelector(".icon-sun");
  const iconMoon = document.querySelector(".icon-moon");

  // Check for saved user preference, if any, on load of the website
  const currentTheme = localStorage.getItem("theme");

  if (currentTheme) {
    document.documentElement.setAttribute("data-theme", currentTheme);
    if (currentTheme === "dark") {
      iconMoon.style.display = "none";
      iconSun.style.display = "block";
    }
  }

  // ==========================================================================
  // PHASE 2 — ADVANCED INTERACTIVE ENGINES
  // ==========================================================================



  // --- 2. Portfolio Case Study Lightbox Modal Engine ---
  const galleryCards = document.querySelectorAll(".gallery-card");
  const caseModal = document.getElementById("project-case-modal");
  const caseCloseBtn = document.getElementById("modal-project-close");
  const caseIframe = document.getElementById("modal-project-iframe");
  const caseTitle = document.getElementById("modal-project-title");
  const caseCategory = document.getElementById("modal-project-category");
  const caseDesc = document.getElementById("modal-project-desc");
  const caseSpecs = document.getElementById("modal-project-specs");

  if (galleryCards.length > 0 && caseModal && caseCloseBtn) {
    galleryCards.forEach((card) => {
      card.addEventListener("click", () => {
        const title = card.getAttribute("data-title") || "Projet Cinématographique";
        const category = card.getAttribute("data-category") || "PORTFOLIO";
        const specs = card.getAttribute("data-specs") || "RED 8K • DaVinci Resolve";
        const desc = card.getAttribute("data-desc") || "Production d'impact réalisée par Bossplaya Image.";
        const video = card.getAttribute("data-video") || "https://player.vimeo.com/video/1010373809?autoplay=1";

        if (caseTitle) caseTitle.innerText = title;
        if (caseCategory) caseCategory.innerText = category;
        if (caseSpecs) caseSpecs.innerText = specs;
        if (caseDesc) caseDesc.innerText = desc;
        if (caseIframe) caseIframe.setAttribute("src", video);

        caseModal.classList.add("open");
        caseModal.setAttribute("aria-hidden", "false");
        if (lenis) lenis.stop();
      });
    });

    const closeCaseModal = () => {
      caseModal.classList.remove("open");
      caseModal.setAttribute("aria-hidden", "true");
      if (caseIframe) caseIframe.setAttribute("src", "");
      if (lenis) lenis.start();
    };

    caseCloseBtn.addEventListener("click", closeCaseModal);
    caseModal.addEventListener("click", (e) => {
      if (e.target === caseModal) closeCaseModal();
    });
  }

  // --- 3. Interactive Proposal Form Engine ---
  const typePills = document.querySelectorAll(".type-pill");
  const inquiryForm = document.getElementById("project-inquiry-form");
  const inquirySuccess = document.getElementById("inquiry-success");

  if (typePills.length > 0) {
    typePills.forEach((pill) => {
      pill.addEventListener("click", () => {
        typePills.forEach((p) => p.classList.remove("active"));
        pill.classList.add("active");
      });
    });
  }

  if (inquiryForm && inquirySuccess) {
    inquiryForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const submitBtn = document.getElementById("submit-inquiry-btn");
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = "<span>Transmission en cours...</span>";
      }

      setTimeout(() => {
        inquiryForm.style.display = "none";
        inquirySuccess.style.display = "block";
      }, 1200);
    });
  }
  // --- 4. Bento Photo Gallery Category Filtering & HD Lightbox Engine ---
  const filterBtns = document.querySelectorAll(".gallery-filter-btn");
  const bentoCards = document.querySelectorAll(".gallery-bento-card");
  const photoLightbox = document.getElementById("photo-lightbox");
  const photoLightboxImg = document.getElementById("photo-lightbox-img");
  const photoLightboxTitle = document.getElementById("photo-lightbox-title");
  const photoLightboxTag = document.getElementById("photo-lightbox-tag");
  const photoLightboxClose = document.getElementById("photo-lightbox-close");
  const photoLightboxPrev = document.getElementById("photo-lightbox-prev");
  const photoLightboxNext = document.getElementById("photo-lightbox-next");

  let currentPhotoIndex = 0;
  let activeCardsList = Array.from(bentoCards);

  // Category Filtering
  if (filterBtns.length > 0 && bentoCards.length > 0) {
    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.getAttribute("data-filter");

        filterBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");

        bentoCards.forEach((card) => {
          const category = card.getAttribute("data-category");
          if (filter === "all" || category === filter) {
            card.classList.remove("is-hidden");
          } else {
            card.classList.add("is-hidden");
          }
        });

        activeCardsList = Array.from(bentoCards).filter((c) => !c.classList.contains("is-hidden"));
      });
    });
  }

  // Fullscreen Photo Lightbox
  if (bentoCards.length > 0 && photoLightbox) {
    const updatePhotoLightbox = (index) => {
      if (activeCardsList.length === 0) return;
      currentPhotoIndex = (index + activeCardsList.length) % activeCardsList.length;
      const targetCard = activeCardsList[currentPhotoIndex];
      const img = targetCard.querySelector("img");
      const tag = targetCard.querySelector(".caption-tag");
      const title = targetCard.querySelector(".caption-title");

      if (img && photoLightboxImg) photoLightboxImg.src = img.src;
      if (tag && photoLightboxTag) photoLightboxTag.textContent = tag.textContent;
      if (title && photoLightboxTitle) photoLightboxTitle.textContent = title.textContent;
    };

    bentoCards.forEach((card) => {
      card.addEventListener("click", () => {
        activeCardsList = Array.from(bentoCards).filter((c) => !c.classList.contains("is-hidden"));
        const cardIndex = activeCardsList.indexOf(card);
        updatePhotoLightbox(cardIndex >= 0 ? cardIndex : 0);
        photoLightbox.classList.add("active");
        photoLightbox.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
      });
    });

    const closePhotoLightbox = () => {
      photoLightbox.classList.remove("active");
      photoLightbox.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    };

    if (photoLightboxClose) photoLightboxClose.addEventListener("click", closePhotoLightbox);

    if (photoLightboxPrev) {
      photoLightboxPrev.addEventListener("click", (e) => {
        e.stopPropagation();
        updatePhotoLightbox(currentPhotoIndex - 1);
      });
    }

    if (photoLightboxNext) {
      photoLightboxNext.addEventListener("click", (e) => {
        e.stopPropagation();
        updatePhotoLightbox(currentPhotoIndex + 1);
      });
    }

    photoLightbox.addEventListener("click", (e) => {
      if (e.target === photoLightbox) closePhotoLightbox();
    });

    document.addEventListener("keydown", (e) => {
      if (!photoLightbox.classList.contains("active")) return;
      if (e.key === "Escape") closePhotoLightbox();
      if (e.key === "ArrowLeft") updatePhotoLightbox(currentPhotoIndex - 1);
      if (e.key === "ArrowRight") updatePhotoLightbox(currentPhotoIndex + 1);
    });
  }
});
