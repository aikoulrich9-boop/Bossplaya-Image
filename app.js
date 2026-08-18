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
  const videoUrl = "https://player.vimeo.com/video/76979871?autoplay=1&title=0&byline=0&portrait=0";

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
  // --- 4. 3D Coverflow Visual Diary Engine ---
  const diaryStage = document.getElementById("diary-3d-stage");
  const diaryCards = Array.from(document.querySelectorAll(".diary-card"));
  const diaryPills = document.querySelectorAll(".diary-pill");
  const diaryPrevBtn = document.getElementById("diary-prev-btn");
  const diaryNextBtn = document.getElementById("diary-next-btn");

  if (diaryStage && diaryCards.length > 0) {
    let activeIndex = Math.floor(diaryCards.length / 2);
    let filteredCards = [...diaryCards];

    function updateCoverFlow() {
      const isMobile = window.innerWidth < 768;
      const spacing = isMobile ? 130 : 200;

      diaryCards.forEach((card) => {
        const cardIndex = filteredCards.indexOf(card);
        
        if (cardIndex === -1) {
          card.style.opacity = "0";
          card.style.pointerEvents = "none";
          card.style.transform = "scale(0.4) translateZ(-500px)";
          card.classList.remove("active-center");
          return;
        }

        const offset = cardIndex - activeIndex;
        const absOffset = Math.abs(offset);

        if (absOffset === 0) {
          card.style.transform = `translateX(0px) translateZ(120px) scale(1.1)`;
          card.style.zIndex = "20";
          card.style.opacity = "1";
          card.style.filter = "none";
          card.classList.add("active-center");
          card.style.pointerEvents = "auto";
        } else if (absOffset === 1) {
          const sign = Math.sign(offset);
          const translateX = sign * spacing;
          const rotateY = -sign * 18;
          card.style.transform = `translateX(${translateX}px) translateZ(0px) rotateY(${rotateY}deg) scale(0.88)`;
          card.style.zIndex = "10";
          card.style.opacity = "0.85";
          card.style.filter = "brightness(0.88)";
          card.classList.remove("active-center");
          card.style.pointerEvents = "auto";
        } else if (absOffset === 2) {
          const sign = Math.sign(offset);
          const translateX = sign * (spacing * 1.75);
          const rotateY = -sign * 28;
          card.style.transform = `translateX(${translateX}px) translateZ(-120px) rotateY(${rotateY}deg) scale(0.72)`;
          card.style.zIndex = "5";
          card.style.opacity = "0.55";
          card.style.filter = "brightness(0.75)";
          card.classList.remove("active-center");
          card.style.pointerEvents = "auto";
        } else if (absOffset === 3) {
          const sign = Math.sign(offset);
          const translateX = sign * (spacing * 2.3);
          const rotateY = -sign * 35;
          card.style.transform = `translateX(${translateX}px) translateZ(-250px) rotateY(${rotateY}deg) scale(0.58)`;
          card.style.zIndex = "2";
          card.style.opacity = "0.25";
          card.style.filter = "brightness(0.5)";
          card.classList.remove("active-center");
          card.style.pointerEvents = "auto";
        } else {
          card.style.opacity = "0";
          card.style.pointerEvents = "none";
          card.style.transform = `translateX(${Math.sign(offset) * 700}px) translateZ(-400px) scale(0.4)`;
          card.classList.remove("active-center");
        }
      });
    }

    // Card Click Action (Center card if uncentered)
    diaryCards.forEach((card) => {
      card.addEventListener("click", () => {
        const cardIndex = filteredCards.indexOf(card);
        if (cardIndex !== -1 && cardIndex !== activeIndex) {
          activeIndex = cardIndex;
          updateCoverFlow();
        }
      });
    });

    // Arrow controls
    if (diaryPrevBtn) {
      diaryPrevBtn.addEventListener("click", () => {
        if (filteredCards.length === 0) return;
        activeIndex = (activeIndex - 1 + filteredCards.length) % filteredCards.length;
        updateCoverFlow();
      });
    }

    if (diaryNextBtn) {
      diaryNextBtn.addEventListener("click", () => {
        if (filteredCards.length === 0) return;
        activeIndex = (activeIndex + 1) % filteredCards.length;
        updateCoverFlow();
      });
    }

    // Category Pill Filter
    diaryPills.forEach((pill) => {
      pill.addEventListener("click", () => {
        const category = pill.getAttribute("data-category");
        if (!category) return;

        diaryPills.forEach((p) => p.classList.remove("active"));
        pill.classList.add("active");

        if (category === "all") {
          filteredCards = [...diaryCards];
        } else {
          filteredCards = diaryCards.filter((card) => {
            const cardCat = card.getAttribute("data-category");
            return cardCat === category;
          });
          if (filteredCards.length === 0) {
            filteredCards = [...diaryCards];
          }
        }

        activeIndex = Math.floor(filteredCards.length / 2);
        updateCoverFlow();
      });
    });

    // Touch & Swipe Support
    let touchStartX = 0;
    diaryStage.addEventListener("touchstart", (e) => {
      touchStartX = e.touches[0].clientX;
    }, { passive: true });

    diaryStage.addEventListener("touchend", (e) => {
      const touchEndX = e.changedTouches[0].clientX;
      const diff = touchStartX - touchEndX;
      if (Math.abs(diff) > 40) {
        if (diff > 0) {
          activeIndex = (activeIndex + 1) % filteredCards.length;
        } else {
          activeIndex = (activeIndex - 1 + filteredCards.length) % filteredCards.length;
        }
        updateCoverFlow();
      }
    }, { passive: true });

    // Initialize
    updateCoverFlow();
    window.addEventListener("resize", updateCoverFlow);
  }

  // --- 5. Global Full Screen Image Viewer Engine ---
  const fsModal = document.getElementById("fullscreen-image-modal");
  const fsBackdrop = document.getElementById("fullscreen-modal-backdrop");
  const fsCloseBtn = document.getElementById("fullscreen-modal-close");
  const fsExpandBtn = document.getElementById("fullscreen-modal-expand");
  const fsPrevBtn = document.getElementById("fullscreen-modal-prev");
  const fsNextBtn = document.getElementById("fullscreen-modal-next");
  const fsImg = document.getElementById("fullscreen-modal-img");
  const fsCategory = document.getElementById("fullscreen-modal-category");
  const fsTitle = document.getElementById("fullscreen-modal-title");
  const fsDesc = document.getElementById("fullscreen-modal-desc");

  if (fsModal && fsImg) {
    let currentGalleryList = [];
    let currentGalleryIndex = 0;

    const openFullscreenViewer = (imagesList, startIndex = 0) => {
      currentGalleryList = imagesList.filter(item => item.src);
      currentGalleryIndex = Math.max(0, Math.min(startIndex, currentGalleryList.length - 1));
      updateFullscreenItem();
      fsModal.classList.add("open");
      fsModal.setAttribute("aria-hidden", "false");
      if (typeof lenis !== "undefined" && lenis) lenis.stop();
    };

    const updateFullscreenItem = () => {
      if (currentGalleryList.length === 0) return;
      const item = currentGalleryList[currentGalleryIndex];
      fsImg.src = item.src;
      if (fsCategory) fsCategory.innerText = item.category || "BOSSPLAYA IMAGE";
      if (fsTitle) fsTitle.innerText = item.title || "Cliché Cinématographique";
      if (fsDesc) fsDesc.innerText = item.desc || "";
      if (fsPrevBtn) fsPrevBtn.style.display = currentGalleryList.length > 1 ? "flex" : "none";
      if (fsNextBtn) fsNextBtn.style.display = currentGalleryList.length > 1 ? "flex" : "none";
    };

    const closeFullscreenViewer = () => {
      fsModal.classList.remove("open");
      fsModal.setAttribute("aria-hidden", "true");
      if (fsImg) fsImg.src = "";
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
      if (typeof lenis !== "undefined" && lenis) lenis.start();
    };

    if (fsCloseBtn) fsCloseBtn.addEventListener("click", closeFullscreenViewer);
    if (fsBackdrop) fsBackdrop.addEventListener("click", closeFullscreenViewer);

    if (fsPrevBtn) {
      fsPrevBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (currentGalleryList.length === 0) return;
        currentGalleryIndex = (currentGalleryIndex - 1 + currentGalleryList.length) % currentGalleryList.length;
        updateFullscreenItem();
      });
    }

    if (fsNextBtn) {
      fsNextBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (currentGalleryList.length === 0) return;
        currentGalleryIndex = (currentGalleryIndex + 1) % currentGalleryList.length;
        updateFullscreenItem();
      });
    }

    if (fsExpandBtn) {
      fsExpandBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (!document.fullscreenElement) {
          fsModal.requestFullscreen().catch(() => {});
        } else {
          document.exitFullscreen().catch(() => {});
        }
      });
    }

    // Keyboard navigation
    window.addEventListener("keydown", (e) => {
      if (!fsModal.classList.contains("open")) return;
      if (e.key === "Escape") closeFullscreenViewer();
      if (e.key === "ArrowLeft" && currentGalleryList.length > 1) {
        currentGalleryIndex = (currentGalleryIndex - 1 + currentGalleryList.length) % currentGalleryList.length;
        updateFullscreenItem();
      }
      if (e.key === "ArrowRight" && currentGalleryList.length > 1) {
        currentGalleryIndex = (currentGalleryIndex + 1) % currentGalleryList.length;
        updateFullscreenItem();
      }
    });

    // Wire up all .gallery-card clicks
    const allGalleryCards = Array.from(document.querySelectorAll(".gallery-card"));
    if (allGalleryCards.length > 0) {
      const galleryList = allGalleryCards.map((card) => {
        const img = card.querySelector("img");
        return {
          src: img ? img.src : "",
          title: card.getAttribute("data-title") || card.querySelector(".gallery-card-title")?.innerText || "Projet Cinématographique",
          category: card.getAttribute("data-category") || "PORTFOLIO",
          desc: card.getAttribute("data-desc") || "Production de prestige par Bossplaya Image."
        };
      });

      allGalleryCards.forEach((card, idx) => {
        card.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          openFullscreenViewer(galleryList, idx);
        });
      });
    }

    // Wire up active .diary-card clicks
    const allDiaryCards = Array.from(document.querySelectorAll(".diary-card"));
    if (allDiaryCards.length > 0) {
      allDiaryCards.forEach((card) => {
        card.addEventListener("click", (e) => {
          const img = card.querySelector("img");
          if (!img) return;
          
          // Re-evaluate list of current visible diary cards
          const visibleDiaryCards = Array.from(document.querySelectorAll(".diary-card")).filter(c => c.style.opacity !== "0");
          const activeCards = visibleDiaryCards.length > 0 ? visibleDiaryCards : allDiaryCards;
          
          const diaryList = activeCards.map((c) => {
            const cImg = c.querySelector("img");
            return {
              src: cImg ? cImg.src : "",
              title: c.querySelector(".diary-card-heading")?.innerText || "Archive Bossplaya Image",
              category: c.querySelector(".diary-card-tag")?.innerText?.toUpperCase() || "VISUAL DIARY",
              desc: "Photographie haute définition 8K issue des réalisations Bossplaya Image."
            };
          });

          const itemIdx = diaryList.findIndex(item => item.src === img.src);
          openFullscreenViewer(diaryList, itemIdx >= 0 ? itemIdx : 0);
        });
      });
    }
  }
});
