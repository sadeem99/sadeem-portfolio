document.addEventListener("DOMContentLoaded", () => {

  /* =====================================
     1. MOBILE NAVIGATION
  ===================================== */

  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");
  const navItems = document.querySelectorAll(".nav-link");

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");

      menuToggle.setAttribute("aria-expanded", isOpen);
      menuToggle.setAttribute(
        "aria-label",
        isOpen ? "Close navigation menu" : "Open navigation menu"
      );
    });

    navItems.forEach(link => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }


  /* =====================================
     2. LIGHT / DARK THEME
  ===================================== */

  const themeToggle = document.getElementById("themeToggle");
  const themeIcon = document.getElementById("themeIcon");

  function updateThemeIcon() {
    const isDark = document.body.classList.contains("dark-theme");

    if (themeIcon) {
      themeIcon.textContent = isDark ? "☀" : "☾";
    }

    if (themeToggle) {
      themeToggle.setAttribute(
        "aria-label",
        isDark ? "Switch to light theme" : "Switch to dark theme"
      );
    }
  }

  try {
    const savedTheme = localStorage.getItem("sadeem-theme");

    if (savedTheme === "dark") {
      document.body.classList.add("dark-theme");
    }
  } catch (error) {
    console.warn("Theme preference could not be loaded.");
  }

  updateThemeIcon();

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      document.body.classList.toggle("dark-theme");

      const currentTheme =
        document.body.classList.contains("dark-theme")
          ? "dark"
          : "light";

      try {
        localStorage.setItem("sadeem-theme", currentTheme);
      } catch (error) {
        console.warn("Theme preference could not be saved.");
      }

      updateThemeIcon();
    });
  }


  /* =====================================
     3. PROJECT FILTERS
  ===================================== */

  const filterButtons = document.querySelectorAll(".filter-button");
  const projectCards = document.querySelectorAll(".project-card");

  filterButtons.forEach(button => {
    button.addEventListener("click", () => {
      const selectedFilter = button.dataset.filter;

      filterButtons.forEach(item => {
        item.classList.remove("active");
        item.setAttribute("aria-pressed", "false");
      });

      button.classList.add("active");
      button.setAttribute("aria-pressed", "true");

      projectCards.forEach(card => {
        const categories = (card.dataset.category || "").split(" ");

        const shouldShow =
          selectedFilter === "all" ||
          categories.includes(selectedFilter);

        card.classList.toggle("is-hidden", !shouldShow);
      });
    });
  });


  /* =====================================
     4. IMMERSIVE PROJECT CARD MOTION
  ===================================== */

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const supportsFinePointer = window.matchMedia(
    "(hover: hover) and (pointer: fine)"
  ).matches;

  if (!prefersReducedMotion && supportsFinePointer) {
    projectCards.forEach(card => {

      card.addEventListener("pointermove", event => {
        if (event.pointerType !== "mouse") return;

        const rect = card.getBoundingClientRect();

        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateY = ((x - centerX) / centerX) * 4;
        const rotateX = ((centerY - y) / centerY) * 4;

        card.style.setProperty("--tilt-x", `${rotateX}deg`);
        card.style.setProperty("--tilt-y", `${rotateY}deg`);

        card.style.setProperty(
          "--shine-x",
          `${(x / rect.width) * 100}%`
        );

        card.style.setProperty(
          "--shine-y",
          `${(y / rect.height) * 100}%`
        );

        card.classList.add("is-tilting");
      });

      card.addEventListener("pointerleave", () => {
        card.style.setProperty("--tilt-x", "0deg");
        card.style.setProperty("--tilt-y", "0deg");
        card.style.setProperty("--shine-x", "50%");
        card.style.setProperty("--shine-y", "50%");

        card.classList.remove("is-tilting");
      });

    });
  }


  /* =====================================
     5. IMAGE LIGHTBOX
     Projects + Certifications + Achievements
  ===================================== */

  const lightbox = document.getElementById("lightbox");
  const lightboxImage = document.getElementById("lightboxImage");
  const lightboxTitle = document.getElementById("lightboxTitle");
  const lightboxClose = document.getElementById("lightboxClose");

  function openLightbox(src, title) {
    if (!lightbox || !lightboxImage || !src) return;

    lightboxImage.src = src;
    lightboxImage.alt = title || "";

    if (lightboxTitle) {
      lightboxTitle.textContent = title || "";
    }

    lightbox.classList.add("open", "active");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  // Project images
  document.querySelectorAll(".image-button").forEach(button => {
    button.addEventListener("click", () => {
      openLightbox(button.dataset.image, button.dataset.title);
    });
  });

  // Certification and achievement images
  document.querySelectorAll(
    ".credential-card img, .featured-credential img, .achievement-card img"
  ).forEach(img => {
    img.style.cursor = "zoom-in";

    img.addEventListener("click", () => {
      const card = img.closest(
        ".credential-card, .featured-credential, .achievement-card"
      );

      const title = card?.querySelector("h3, h4")?.textContent.trim();

      openLightbox(img.currentSrc || img.src, title || img.alt);
    });
  });

  function closeLightbox() {
    if (!lightbox || !lightboxImage) return;

    lightbox.classList.remove("open", "active");
    lightbox.setAttribute("aria-hidden", "true");
    lightboxImage.src = "";
    document.body.style.overflow = "";
  }

  lightboxClose?.addEventListener("click", closeLightbox);

  lightbox?.addEventListener("click", event => {
    if (event.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeLightbox();
  });


  /* =====================================
     6. SCROLL PROGRESS + BACK TO TOP
  ===================================== */

  const scrollProgress = document.getElementById("scrollProgress");
  const backToTop = document.getElementById("backToTop");

  function handleScroll() {
    const scrollableHeight =
      document.documentElement.scrollHeight - window.innerHeight;

    const progress = scrollableHeight > 0
      ? (window.scrollY / scrollableHeight) * 100
      : 0;

    if (scrollProgress) {
      scrollProgress.style.width = `${progress}%`;
    }

    if (backToTop) {
      backToTop.classList.toggle("visible", window.scrollY > 450);
    }
  }

  window.addEventListener("scroll", handleScroll, {
    passive: true
  });

  handleScroll();

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? "auto" : "smooth"
      });
    });
  }


  /* =====================================
     7. REVEAL ELEMENTS ON SCROLL
  ===================================== */

  const revealElements = document.querySelectorAll(".reveal");

  if (
    "IntersectionObserver" in window &&
    !prefersReducedMotion
  ) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12
      }
    );

    revealElements.forEach(element => {
      revealObserver.observe(element);
    });

  } else {
    revealElements.forEach(element => {
      element.classList.add("visible");
    });
  }


  /* =====================================
     8. ACTIVE NAVIGATION WHILE SCROLLING
  ===================================== */

  const sections = document.querySelectorAll("main section[id]");

  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            navItems.forEach(link => {
              const isCurrent =
                link.getAttribute("href") === `#${entry.target.id}`;

              link.classList.toggle("active", isCurrent);
            });
          }
        });
      },
      {
        rootMargin: "-35% 0px -55% 0px"
      }
    );

    sections.forEach(section => {
      sectionObserver.observe(section);
    });
  }


  /* =====================================
     9. COPY EMAIL
  ===================================== */

  const copyEmailButton = document.getElementById("copyEmail");
  const copyFeedback = document.getElementById("copyFeedback");

  if (copyEmailButton) {
    copyEmailButton.addEventListener("click", async () => {
      const email = copyEmailButton.dataset.email;

      try {
        await navigator.clipboard.writeText(email);

        if (copyFeedback) {
          copyFeedback.textContent = "Email copied successfully!";
        }

      } catch (error) {
        if (copyFeedback) {
          copyFeedback.textContent =
            `You can reach me at: ${email}`;
        }
      }

      if (copyFeedback) {
        window.setTimeout(() => {
          copyFeedback.textContent = "";
        }, 3000);
      }
    });
  }


  /* =====================================
     10. AUTOMATIC FOOTER YEAR
  ===================================== */

  const currentYear = document.getElementById("currentYear");

  if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
  }


  /* =====================================
     11. HERO INTERACTIVE LIGHTING
  ===================================== */

  const hero = document.querySelector("[data-hero]");

  if (hero && !prefersReducedMotion) {

    hero.addEventListener("pointermove", event => {
      if (event.pointerType !== "mouse") return;

      const rect = hero.getBoundingClientRect();

      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;

      hero.style.setProperty("--pointer-x", `${x}%`);
      hero.style.setProperty("--pointer-y", `${y}%`);

      hero.style.setProperty(
        "--monogram-x",
        `${(x - 50) * 0.08}px`
      );

      hero.style.setProperty(
        "--monogram-y",
        `${(y - 50) * 0.08}px`
      );
    });

    hero.addEventListener("pointerleave", () => {
      hero.style.setProperty("--pointer-x", "72%");
      hero.style.setProperty("--pointer-y", "30%");
      hero.style.setProperty("--monogram-x", "0px");
      hero.style.setProperty("--monogram-y", "0px");
    });
  }


  /* =====================================
     12. CONTACT FORM
     FORMSUBMIT AJAX
  ===================================== */

  const contactForm = document.getElementById("contactForm");

  if (contactForm) {

    const feedback = document.getElementById("formFeedback");
    const submitButton = document.getElementById("sendMessageButton");

    const originalButtonHTML = submitButton
      ? submitButton.innerHTML
      : "";

    contactForm.addEventListener("submit", async event => {
      event.preventDefault();

      if (feedback) {
        feedback.textContent = "";
        feedback.className = "form-feedback";
      }

      if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = "Sending...";
      }

      try {
        const response = await fetch(
          "https://formsubmit.co/ajax/sadeeeem181@gmail.com",
          {
            method: "POST",
            body: new FormData(contactForm),
            headers: {
              Accept: "application/json"
            }
          }
        );

        const result = await response.json();

        if (
          response.ok &&
          (
            result.success === "true" ||
            result.success === true
          )
        ) {
          if (feedback) {
            feedback.textContent =
              "Thank you! Your message has been sent successfully.";

            feedback.classList.add("success");
          }

          contactForm.reset();

        } else {
          throw new Error("Message could not be sent.");
        }

      } catch (error) {
        if (feedback) {
          feedback.textContent =
            "Something went wrong. Please try again or email me directly.";

          feedback.classList.add("error");
        }

        console.error("Contact form error:", error);

      } finally {
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.innerHTML = originalButtonHTML;
        }
      }
    });
  }


  /* =====================================
     13. RESUME AND SKILL ICONS
  ===================================== */

  if (window.lucide) {
    window.lucide.createIcons();
  }

});


/* ==========================================
   SADEEM ALZAHRANI — PROJECT CASE STUDIES
========================================== */

document.addEventListener("DOMContentLoaded", () => {

  const projects = [
    {
      number: "01",
      category: "PMO & PROJECT PERFORMANCE",
      title: "SAUDIA PMO Project Tracking & Performance Dashboard",
      subtitle: "Turning project tracking information into a clearer view of performance and execution.",

      overview: `
        This project focuses on developing an interactive Power BI
        dashboard for the SAUDIA Training Sector. The dashboard
        provides a centralized visual overview of project progress,
        execution stages, delayed milestones, and risk distribution.
        It is designed to support project monitoring and make
        portfolio information easier to review.
      `,

      objective: `
        The main objective is to improve the visibility of project
        performance by bringing important tracking indicators
        together in one reporting interface. It helps users follow
        project progress, identify delayed milestones, and recognize
        areas that may require additional attention.
      `,

      analysis: `
        The dashboard organizes project information around progress,
        completion, schedule status, and risk. These dimensions
        provide a structured way to review project execution across
        training management phases and initiatives.
      `,

      questions: [
        "How many projects are being tracked?",
        "What is the overall completion status?",
        "Which milestones are delayed?",
        "What is the average project progress?",
        "How are high-risk projects distributed?"
      ],

      metrics: [
        ["Total Projects", "Project portfolio overview"],
        ["Completion Rates", "Project completion monitoring"],
        ["Delayed Milestones", "Schedule tracking"],
        ["Average Progress", "Execution progress"],
        ["High-Risk Projects", "Risk distribution"]
      ],

      tools: [
        "Microsoft Power BI",
        "Project Performance Reporting",
        "KPI Monitoring",
        "Risk Tracking",
        "Data Visualization"
      ],

      value: `
        A centralized reporting experience that supports more
        structured project follow-up and makes progress, delays,
        and risk indicators easier to review.
      `,

      note: `
        Portfolio demonstration. Internal project information
        and confidential business data are not displayed.
      `,

      image: "assets/saudia-pmo-dashboard.png",
      link: null
    },

    {
      number: "02",
      category: "E-COMMERCE & SALES ANALYTICS",
      title: "E-Commerce Sales Performance Report",
      subtitle: "Exploring regional sales, product performance, and monthly trends.",

      overview: `
        An interactive sales performance report designed to analyze
        e-commerce activity across Cairo, Giza, and Alexandria.
        The dashboard presents sales information through regional
        comparisons, product performance, average order value,
        and monthly sales trends.
      `,

      objective: `
        To provide a clear understanding of sales performance
        across different regions and product categories, helping
        users explore where sales activity is concentrated and
        how performance changes over time.
      `,

      analysis: `
        The analysis brings together geographical sales comparisons,
        product-level performance, average order value, and monthly
        trends. By presenting these dimensions together, the report
        allows users to explore sales activity from different
        business perspectives.
      `,

      questions: [
        "What is the total sales performance?",
        "How do the three regions compare?",
        "Which products are performing strongly?",
        "What is the average order value?",
        "How do sales change across months?"
      ],

      metrics: [
        ["1.36M", "Total sales"],
        ["3 Regions", "Cairo, Giza & Alexandria"],
        ["Top Products", "Product performance"],
        ["Average Order Value", "Order value analysis"],
        ["Monthly Trends", "Sales over time"]
      ],

      tools: [
        "Microsoft Power BI",
        "Sales Analytics",
        "Regional Comparison",
        "Product Performance Analysis",
        "Trend Analysis"
      ],

      value: `
        A consolidated sales reporting experience that makes
        regional performance, product contributions, and sales
        patterns easier to explore.
      `,

      note: `
        The reported sales figure reflects the dashboard.
        No unverified regional rankings or business outcomes
        are assumed.
      `,

      image: "assets/ecommerce-dashboard.png",
      link: "https://app.powerbi.com/reportEmbed?reportId=90540ab4-bddc-451d-811f-21b9eca4c1d2&autoAuth=true&ctid=e45ef97d-561a-41ba-a0a9-0dfa35e6c4ca"
    },

    {
      number: "03",
      category: "RETAIL & ENVIRONMENTAL ANALYSIS",
      title: "Walmart Sales & Environmental Analysis",
      subtitle: "Exploring retail performance across stores, time periods, and environmental factors.",

      overview: `
        A multi-store analytical dashboard that examines Walmart
        sales performance alongside environmental and calendar
        factors. It brings together store-level sales metrics,
        monthly temperature fluctuations, and holiday-related
        information to provide a broader view of retail activity.
      `,

      objective: `
        To explore differences in sales performance across stores
        and examine how sales patterns vary over time and alongside
        external factors such as temperature and holiday periods.
      `,

      analysis: `
        The dashboard combines store-level performance with
        monthly sales patterns and environmental context.
        This approach allows users to compare stores, observe
        changes over time, and explore possible patterns around
        temperature fluctuations and holidays.
      `,

      questions: [
        "What is the overall sales performance?",
        "How does performance vary between stores?",
        "What patterns appear in monthly sales?",
        "How do temperature fluctuations vary over time?",
        "What sales patterns appear around holiday periods?"
      ],

      metrics: [
        ["2.44M", "Total sales"],
        ["Store Performance", "Multi-store comparison"],
        ["Monthly Trends", "Sales over time"],
        ["Temperature", "Monthly fluctuations"],
        ["Holiday Periods", "Holiday-related analysis"]
      ],

      tools: [
        "Microsoft Power BI",
        "Retail Analytics",
        "Store Performance Analysis",
        "Environmental Data Analysis",
        "Trend Comparison"
      ],

      value: `
        A broader analytical view of retail performance that
        combines store metrics with environmental and time-based
        context to support deeper exploration.
      `,

      note: `
        The dashboard explores patterns and comparisons.
        It does not establish that temperature or holidays
        directly caused changes in sales.
      `,

      image: "assets/walmart-dashboard.png",
      link: "https://app.powerbi.com/reportEmbed?reportId=84c6a240-4f04-45c5-8c71-9b1587dfd95a&autoAuth=true&ctid=e45ef97d-561a-41ba-a0a9-0dfa35e6c4ca"
    },

    {
      number: "04",
      category: "SALES & PROFITABILITY ANALYSIS",
      title: "Comprehensive Sales & Profit Dashboard",
      subtitle: "Understanding sales performance and profitability across product categories and time.",

      overview: `
        A business intelligence dashboard focused on sales and
        profitability reporting. It presents total sales,
        profit margin indicators, daily and monthly sales trends,
        and product category performance, including fabrics
        and household items.
      `,

      objective: `
        To bring sales and profitability indicators into one
        interactive reporting experience, making it easier
        to review performance over time and compare activity
        across different product categories.
      `,

      analysis: `
        The report combines sales figures, profitability
        indicators, time-based trends, and category-level views.
        This structure allows users to explore sales activity
        alongside profit-related measures rather than looking
        at revenue in isolation.
      `,

      questions: [
        "What is the total sales performance?",
        "How are profit margins presented?",
        "How does sales activity change daily?",
        "What monthly sales patterns can be explored?",
        "How do product categories compare?"
      ],

      metrics: [
        ["25K", "Total sales"],
        ["Profit Margins", "Profitability indicators"],
        ["Daily Trends", "Daily sales activity"],
        ["Monthly Trends", "Monthly performance"],
        ["Product Categories", "Fabrics & household items"]
      ],

      tools: [
        "Microsoft Power BI",
        "Sales Reporting",
        "Profitability Analysis",
        "Category Comparison",
        "Time-Based Analysis"
      ],

      value: `
        A combined sales and profitability overview that helps
        users explore performance across time periods and
        product categories.
      `,

      note: `
        The description reflects the available dashboard
        information. No additional profit results or
        business improvements are assumed.
      `,

      image: "assets/sales-profit-dashboard.png",
      link: "https://app.powerbi.com/reportEmbed?reportId=f9bd450f-d337-440a-8385-4b6d0e004b7a&autoAuth=true&ctid=e45ef97d-561a-41ba-a0a9-0dfa35e6c4ca"
    },

    {
      number: "05",
      category: "HOSPITALITY & BUSINESS PERFORMANCE",
      title: "Executive Hotel Performance Dashboard",
      subtitle: "A consolidated view of hotel revenue, bookings, occupancy, and guest demographics.",

      overview: `
        An executive-level hotel performance dashboard that
        brings together key hospitality indicators, including
        realized revenue, occupancy, total bookings, cancellation
        rates, and guest demographic breakdowns.
      `,

      objective: `
        To provide a structured overview of hotel performance
        through key operational and revenue indicators, while
        making booking activity and guest characteristics
        easier to explore.
      `,

      analysis: `
        The dashboard combines revenue and booking information
        with occupancy and cancellation indicators. It also
        presents guest demographic views by country, age group,
        and hotel name, allowing users to explore performance
        from multiple perspectives.
      `,

      questions: [
        "What is the total realized revenue?",
        "How many bookings are recorded?",
        "What occupancy indicators are available?",
        "How are cancellations monitored?",
        "How are guests distributed by country and age group?",
        "How can performance be explored by hotel?"
      ],

      metrics: [
        ["5.20B", "Realized revenue"],
        ["871", "Total bookings"],
        ["Occupancy", "Occupancy indicators"],
        ["Cancellations", "Cancellation rate"],
        ["Guest Demographics", "Country and age group"]
      ],

      tools: [
        "Microsoft Power BI",
        "Hospitality Analytics",
        "Revenue Reporting",
        "Booking Analysis",
        "Demographic Analysis"
      ],

      value: `
        A consolidated hospitality performance view that makes
        revenue, booking activity, occupancy indicators, and
        guest information easier to review.
      `,

      note: `
        Dashboard preview for portfolio presentation.
        No additional operational results are assumed.
      `,

      image: "assets/hotel-performance-dashboard.png",
      link: null
    }
  ];

  const cards = document.querySelectorAll(".project-card");
  const modal = document.getElementById("caseStudyModal");

  if (!modal || !cards.length) return;

  const panel = modal.querySelector(".case-study-panel");
  const image = document.getElementById("caseStudyImage");
  const eyebrow = document.getElementById("caseStudyEyebrow");
  const title = document.getElementById("caseStudyTitle");
  const subtitle = document.getElementById("caseStudySubtitle");
  const body = document.getElementById("caseStudyBody");

  const escapeHTML = (value) =>
    String(value).replace(/[&<>"']/g, character => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[character]);

  const formatText = (value) =>
    escapeHTML(value).trim().replace(/\n/g, " ");

  function renderProject(project, card) {
    eyebrow.textContent =
      `${project.number} / ${project.category}`;

    title.textContent = project.title;
    subtitle.textContent = project.subtitle;

    image.src = project.image;
    image.alt = `${project.title} dashboard preview`;
    image.hidden = false;

    const metricsHTML = project.metrics.map(([value, label]) => `
      <div class="case-study-metric">
        <strong>${escapeHTML(value)}</strong>
        <span>${escapeHTML(label)}</span>
      </div>
    `).join("");

    const questionsHTML = project.questions.map(question => `
      <li>${escapeHTML(question)}</li>
    `).join("");

    const toolsHTML = project.tools.map(tool => `
      <span>${escapeHTML(tool)}</span>
    `).join("");

    const dashboardLink = project.link
      ? `<a class="case-study-dashboard-link"
            href="${escapeHTML(project.link)}"
            target="_blank"
            rel="noopener noreferrer">
            Explore Interactive Dashboard ↗
         </a>`
      : "";

    body.innerHTML = `
      <section class="case-study-section">
        <span class="case-study-number">01</span>
        <div>
          <h3>Project Overview</h3>
          <p>${formatText(project.overview)}</p>
        </div>
      </section>

      <section class="case-study-section">
        <span class="case-study-number">02</span>
        <div>
          <h3>Project Objective</h3>
          <p>${formatText(project.objective)}</p>
        </div>
      </section>

      <section class="case-study-section">
        <span class="case-study-number">03</span>
        <div>
          <h3>Analytical Approach</h3>
          <p>${formatText(project.analysis)}</p>
        </div>
      </section>

      <section class="case-study-section">
        <span class="case-study-number">04</span>
        <div>
          <h3>Key Metrics & Indicators</h3>
          <div class="case-study-metrics">
            ${metricsHTML}
          </div>
        </div>
      </section>

      <section class="case-study-section">
        <span class="case-study-number">05</span>
        <div>
          <h3>Key Analytical Questions</h3>
          <p>
            The dashboard supports exploration of the
            following business questions:
          </p>
          <ul class="case-study-questions">
            ${questionsHTML}
          </ul>
        </div>
      </section>

      <section class="case-study-section">
        <span class="case-study-number">06</span>
        <div>
          <h3>Tools & Skills</h3>
          <div class="case-study-tags">
            ${toolsHTML}
          </div>
        </div>
      </section>

      <div class="case-study-takeaway">
        <span>PROJECT VALUE</span>
        <p>${formatText(project.value)}</p>
      </div>

      <p class="case-study-disclaimer">
        ${formatText(project.note)}
      </p>

      ${dashboardLink}
    `;
  }

  let previousFocus = null;

  function openModal(project, card, button) {
    previousFocus = button;

    renderProject(project, card);

    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    panel.scrollTop = 0;

    requestAnimationFrame(() => panel.focus());
  }

  function closeModal() {
    if (!modal.classList.contains("is-open")) return;

    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";

    if (previousFocus) previousFocus.focus();
  }

  cards.forEach((card, index) => {
    const project = projects[index];
    if (!project) return;

    const info = card.querySelector(".project-info");
    if (!info) return;

    const button = document.createElement("button");
    button.type = "button";
    button.className = "case-study-trigger";
    button.innerHTML = `Explore Case Study <span aria-hidden="true">↗</span>`;

    button.addEventListener("click", () => {
      openModal(project, card, button);
    });

    info.appendChild(button);
  });

  modal.querySelectorAll("[data-case-close]").forEach(element => {
    element.addEventListener("click", closeModal);
  });

  document.addEventListener("keydown", event => {
    if (!modal.classList.contains("is-open")) return;

    if (event.key === "Escape") {
      closeModal();
    }

    if (event.key === "Tab") {
      const focusable = panel.querySelectorAll(
        'button:not([disabled]), a[href]'
      );

      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

});
