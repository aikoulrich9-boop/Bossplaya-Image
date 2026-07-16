/* ==========================================================================
   BOSSPLAYA IMAGE — Premium Interactions Engine
   Contains Lenis, GSAP pinning, timeline tracking, and 3D camera shifts.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {

  // --- Accessibility Check for Reduced Motion ---
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --- Navigation Scroll State ---
  const navbar = document.getElementById("main-nav");
  const navLinks = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll("section");

  window.addEventListener("scroll", () => {
    if (window.scrollY > 50) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }

    // ScrollSpy: highlight active link
    let current = "";
    sections.forEach((section) => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.clientHeight;
      if (window.scrollY >= sectionTop - 150) {
        current = section.getAttribute("id");
      }
    });

    navLinks.forEach((link) => {
      link.classList.remove("active");
      if (link.getAttribute("href") === `#${current}`) {
        link.classList.add("active");
      }
    });
  });

  // --- Lenis Smooth Scrolling ---
  let lenis;
  if (!prefersReducedMotion && typeof Lenis !== "undefined") {
    lenis = new Lenis({
      duration: 1.4,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      infinite: false,
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // Support anchor navigation with Lenis
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", function (e) {
        e.preventDefault();
        const targetId = this.getAttribute("href");
        if (targetId === "#") return;
        
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
          lenis.scrollTo(targetElement, {
            offset: -70,
            duration: 1.5,
          });
        }
      });
    });
  }

  // --- Mobile Drawer Nav Toggling ---
  const mobileToggle = document.getElementById("mobile-nav-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");
  const mobileLinks = document.querySelectorAll(".mobile-link");

  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener("click", () => {
      const isOpen = mobileDrawer.classList.toggle("open");
      mobileToggle.classList.toggle("active");
      mobileDrawer.setAttribute("aria-hidden", !isOpen);
      
      if (lenis) {
        if (isOpen) lenis.stop();
        else lenis.start();
      }
    });

    mobileLinks.forEach((link) => {
      link.addEventListener("click", () => {
        mobileDrawer.classList.remove("open");
        mobileToggle.classList.remove("active");
        mobileDrawer.setAttribute("aria-hidden", "true");
        if (lenis) lenis.start();
      });
    });
  }

  // --- GSAP & ScrollTrigger: Horizontal Cinematic Gallery ---
  if (typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);

    const track = document.getElementById("gallery-track");
    const wrapper = document.getElementById("gallery-pin-wrapper");

    if (track && wrapper && !prefersReducedMotion) {
      // Calculate scroll distance: width of the track minus the viewport width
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
  }

  // --- Floating Camera Setup (CSS/JS Compound Float) ---
  const camContainer = document.getElementById("hero-cam-container");
  const camImg = document.getElementById("hero-cam-img");
  const camShadow = document.getElementById("hero-cam-shadow");

  if (camImg && typeof gsap !== "undefined" && !prefersReducedMotion) {
    // Slow baseline float loop
    gsap.to(camImg, {
      y: "-=12",
      duration: 3,
      repeat: -1,
      yoyo: true,
      ease: "power1.inOut",
    });

    // 3D Parallax Shift on Mouse Move
    if (camContainer) {
      camContainer.addEventListener("mousemove", (e) => {
        const rect = camContainer.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;

        const rotateY = (x / rect.width) * 28;
        const rotateX = -(y / rect.height) * 28;
        const transX = (x / rect.width) * 24;
        const transY = (y / rect.height) * 24;

        gsap.to(camImg, {
          rotateX: rotateX,
          rotateY: rotateY,
          x: transX,
          y: transY,
          duration: 0.6,
          ease: "power2.out",
          overwrite: "auto",
        });

        if (camShadow) {
          gsap.to(camShadow, {
            x: transX * 0.7,
            scale: 1 - Math.abs(y / rect.height) * 0.12,
            opacity: 0.8 - Math.abs(x / rect.width) * 0.25,
            duration: 0.6,
            ease: "power2.out",
            overwrite: "auto",
          });
        }
      });

      camContainer.addEventListener("mouseleave", () => {
        gsap.to(camImg, {
          rotateX: 0,
          rotateY: 0,
          x: 0,
          y: 0,
          duration: 1.2,
          ease: "elastic.out(1, 0.4)",
        });
        if (camShadow) {
          gsap.to(camShadow, {
            x: 0,
            scale: 1,
            opacity: 1,
            duration: 1.2,
            ease: "elastic.out(1, 0.4)",
          });
        }
      });
    }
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

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
      let theme = document.documentElement.getAttribute("data-theme");

      if (theme === "dark") {
        document.documentElement.removeAttribute("data-theme");
        localStorage.setItem("theme", "light");
        iconSun.style.display = "none";
        iconMoon.style.display = "block";
      } else {
        document.documentElement.setAttribute("data-theme", "dark");
        localStorage.setItem("theme", "dark");
        iconMoon.style.display = "none";
        iconSun.style.display = "block";
      }
    });
  }
});
