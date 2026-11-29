
(() => {
  const routes = {
    "/": "home",
    "/approach": "approach",
    "/services": "services",
    "/resources": "resources",
    "/stories": "stories",
    "/booking": "booking"
  };

  function normalisePath(path) {
    if (path.length > 1) {
      return path.replace(/\/+$/, "");
    }
    return path;
  }

  function scrollToSection(path, smooth = true) {
    const cleanPath = normalisePath(path);
    const sectionId = routes[cleanPath];

    if (!sectionId) return false;

    const target = document.getElementById(sectionId);
    if (!target) return false;

    const header = document.querySelector(".site-header");
    const headerHeight = header ? header.offsetHeight : 0;

    const top =
      target.getBoundingClientRect().top +
      window.scrollY -
      headerHeight;

    window.scrollTo({
      top: Math.max(0, top),
      behavior: smooth ? "smooth" : "instant"
    });

    return true;
  }

  function navigate(path, smooth = true) {
    const cleanPath = normalisePath(path);

    if (!routes[cleanPath]) return;

    if (normalisePath(window.location.pathname) !== cleanPath) {
      history.pushState({}, "", cleanPath);
    }

    scrollToSection(cleanPath, smooth);
  }

  // Handle navigation clicks, including any remaining old hash links.
  document.addEventListener("click", event => {
    const link = event.target.closest("a");

    if (!link) return;

    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      (link.target && link.target !== "_self")
    ) return;

    const destination = new URL(link.href, window.location.origin);

    if (destination.origin !== window.location.origin) return;

    let path = normalisePath(destination.pathname);

    // Convert old hash navigation into clean paths.
    if (destination.hash) {
      const hashPath = "/" + destination.hash.slice(1);

      if (routes[hashPath]) {
        path = hashPath;
      }
    }

    if (!routes[path]) return;

    event.preventDefault();
    navigate(path, true);

    // Close mobile navigation after selecting a section.
    const menuToggle = document.querySelector(".menu-toggle");
    const nav = document.querySelector(".nav-links");

    if (menuToggle && nav) {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation");
      nav.classList.remove("open", "active");
    }
  });

  // Support browser back and forward buttons.
  window.addEventListener("popstate", () => {
    scrollToSection(window.location.pathname, true);
  });

  // Support direct visits and page refreshes.
  function initialiseNavigation() {
    const path = normalisePath(window.location.pathname);

    if (routes[path]) {
      requestAnimationFrame(() => {
        scrollToSection(path, false);
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialiseNavigation);
  } else {
    initialiseNavigation();
  }
})();
