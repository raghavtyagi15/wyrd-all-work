

(() => {
  const root = document.documentElement;
  const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
  const storageKey = "wyrd-theme";
  let savedTheme;

  try {
    savedTheme = localStorage.getItem(storageKey);
  } catch {
    savedTheme = null;
  }

  function applyTheme() {
    const preferred = systemTheme.matches ? "dark" : "light";
    root.dataset.theme = savedTheme || preferred;
  }

  applyTheme();

  document.addEventListener("DOMContentLoaded", () => {
    const themeButton = document.createElement("button");
    themeButton.type = "button";
    themeButton.className = "toolbar-btn theme-toggle";
    themeButton.innerHTML = `
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none"
           stroke="currentColor" stroke-width="1.8" stroke-linecap="round"
           stroke-linejoin="round" aria-hidden="true">
        <path class="moon" d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10Z"/>
        <g class="sun">
          <circle cx="12" cy="12" r="4"/>
          <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>
        </g>
      </svg>`;
    document.querySelector(".header-actions").append(themeButton);

    function updateThemeButton() {
      const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
      themeButton.title = "Switch to " + nextTheme + " mode";
      themeButton.setAttribute("aria-label", themeButton.title);
    }

    updateThemeButton();

    themeButton.addEventListener("click", () => {
      savedTheme = root.dataset.theme === "dark" ? "light" : "dark";
      applyTheme();
      updateThemeButton();
      try {
        localStorage.setItem(storageKey, savedTheme);
      } catch {
        return;
      }
    });

    systemTheme.addEventListener("change", () => {
      applyTheme();
      updateThemeButton();
    });

    const nav = document.querySelector(".sidebar nav");
    nav.id ||= "workspace-nav";
    const menu = document.createElement("button");
    menu.type = "button";
    menu.className = "toolbar-btn menu-toggle";
    menu.setAttribute("aria-controls", nav.id);
    nav.before(menu);

    function showMenu(open) {
      menu.setAttribute("aria-expanded", String(open));
      menu.textContent = open ? "Close" : "Menu";
    }

    showMenu(false);

    menu.addEventListener("click", () => {
      showMenu(menu.getAttribute("aria-expanded") !== "true");
    });

    nav.addEventListener("click", event => {
      if (event.target.closest("a, button")) showMenu(false);
    });

    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
        showMenu(false);
        menu.focus();
      }
    });

    window.matchMedia("(max-width: 1100px)").addEventListener("change", () => {
      showMenu(false);
    });
  });
})();
