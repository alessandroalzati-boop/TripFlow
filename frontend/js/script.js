document.addEventListener("DOMContentLoaded", () => {

    // 1. ELEMENTS
    const header = document.querySelector("header");
    const navbar = document.querySelector(".navbar");
    const navLinks = document.querySelector(".nav-links");

    // 2. SCROLL REVEAL ANIMATIONS

    const animatedElements = document.querySelectorAll(
        ".hero-text, .hero-visual, .section-heading, " +
        ".feature-card, .step-card, .cta-content"
    );

    const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    if (!prefersReducedMotion && "IntersectionObserver" in window) {

        animatedElements.forEach((element, index) => {
            element.classList.add("reveal");

            if (element.classList.contains("feature-card")) {
                element.style.transitionDelay =
                    `${(index % 3) * 100}ms`;
            }

            if (element.classList.contains("step-card")) {
                element.style.transitionDelay =
                    `${(index % 4) * 100}ms`;
            }
        });

        const observer = new IntersectionObserver(
            (entries, observer) => {

                entries.forEach(entry => {

                    if (entry.isIntersecting) {
                        entry.target.classList.add("visible");
                        observer.unobserve(entry.target);
                    }

                });

            },
            {
                threshold: 0.15,
                rootMargin: "0px 0px -40px 0px"
            }
        );

        animatedElements.forEach(element => {
            observer.observe(element);
        });

    }

    // 3. DYNAMIC HEADER ON SCROLL

    function updateHeader() {

        if (!header) return;

        if (window.scrollY > 50) {
            header.classList.add("scrolled");
        } else {
            header.classList.remove("scrolled");
        }

    }

    window.addEventListener("scroll", updateHeader, {
        passive: true
    });

    updateHeader();

    // 4. MOBILE NAVIGATION MENU

    if (navbar && navLinks) {

        const menuButton = document.createElement("button");

        menuButton.className = "menu-toggle";
        menuButton.type = "button";
        menuButton.setAttribute("aria-label", "Open navigation menu");
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-controls", "main-navigation");
        menuButton.innerHTML = `
            <span></span>
            <span></span>
            <span></span>
        `;

        navLinks.id = "main-navigation";

        navbar.insertBefore(menuButton, navLinks);

        function closeMenu() {
            navLinks.classList.remove("is-open");
            menuButton.classList.remove("active");
            menuButton.setAttribute("aria-expanded", "false");
            menuButton.setAttribute(
                "aria-label",
                "Open navigation menu"
            );
        }

        menuButton.addEventListener("click", () => {

            const isOpen = navLinks.classList.toggle("is-open");

            menuButton.classList.toggle("active", isOpen);
            menuButton.setAttribute(
                "aria-expanded",
                String(isOpen)
            );

            menuButton.setAttribute(
                "aria-label",
                isOpen ? "Close navigation menu" :
                    "Open navigation menu"
            );

        });

        navLinks.querySelectorAll("a").forEach(link => {

            link.addEventListener("click", closeMenu);

        });

        document.addEventListener("click", event => {

            if (
                !navbar.contains(event.target) &&
                navLinks.classList.contains("is-open")
            ) {
                closeMenu();
            }

        });

        window.addEventListener("resize", () => {

            if (window.innerWidth > 900) {
                closeMenu();
            }

        });

    }

    // 5. BACK TO TOP BUTTON

    const backToTop = document.createElement("button");

    backToTop.className = "back-to-top";
    backToTop.type = "button";
    backToTop.setAttribute("aria-label", "Back to top");
    backToTop.innerHTML = "↑";

    document.body.appendChild(backToTop);

    function updateBackToTop() {

        backToTop.classList.toggle(
            "show",
            window.scrollY > 400
        );

    }

    window.addEventListener("scroll", updateBackToTop, {
        passive: true
    });

    updateBackToTop();

    backToTop.addEventListener("click", () => {

        window.scrollTo({
            top: 0,
            behavior: prefersReducedMotion ? "instant" : "smooth"
        });

    });

    // 6. SMOOTH SCROLL FOR INTERNAL LINKS

    document.querySelectorAll('a[href^="#"]').forEach(link => {

        link.addEventListener("click", event => {

            const targetId = link.getAttribute("href");

            if (!targetId || targetId === "#") return;

            const target = document.querySelector(targetId);

            if (!target) return;

            event.preventDefault();

            target.scrollIntoView({
                behavior: prefersReducedMotion ? "instant" : "smooth",
                block: "start"
            });

        });

    });

    // 7. BUTTON HOVER EFFECT

    document.querySelectorAll(".btn, .nav-cta").forEach(button => {

        button.addEventListener("mouseenter", () => {
            button.classList.add("hover-effect");
        });

        button.addEventListener("mouseleave", () => {
            button.classList.remove("hover-effect");
        });

    });

    console.log("TripFlow JavaScript initialized successfully!");

});
