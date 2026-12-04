/* =========================================================
   Владислава Новак — фейс-терапевт
   Interactions: nav, mobile menu, face map, FAQ, booking
   ========================================================= */

(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Theme ---------- */

  var THEME_KEY = "vladyslava-theme";
  var themeQuery = window.matchMedia("(prefers-color-scheme: dark)");
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  var themeToggles = Array.prototype.slice.call(
    document.querySelectorAll("[data-theme-toggle]")
  );
  var root = document.documentElement;

  function storedTheme() {
    try {
      var value = localStorage.getItem(THEME_KEY);
      return value === "light" || value === "dark" ? value : null;
    } catch (e) {
      return null;
    }
  }

  function systemTheme() {
    return themeQuery.matches ? "dark" : "light";
  }

  function applyTheme(theme, persist) {
    root.setAttribute("data-theme", theme);

    if (themeMeta) {
      themeMeta.setAttribute("content", theme === "dark" ? "#0f1512" : "#f3f1eb");
    }

    themeToggles.forEach(function (button) {
      var text = button.querySelector(".theme-toggle__text");
      if (text) {
        text.textContent = theme === "dark" ? "Світла тема" : "Темна тема";
      } else {
        button.setAttribute(
          "aria-label",
          theme === "dark" ? "Увімкнути світлу тему" : "Увімкнути темну тему"
        );
      }
    });

    if (persist) {
      try {
        localStorage.setItem(THEME_KEY, theme);
      } catch (e) {}
    }
  }

  applyTheme(root.getAttribute("data-theme") || storedTheme() || systemTheme());

  themeToggles.forEach(function (button) {
    button.addEventListener("click", function () {
      applyTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark", true);
    });
  });

  themeQuery.addEventListener("change", function () {
    if (!storedTheme()) applyTheme(systemTheme());
  });

  /* ---------- Header state ---------- */

  var header = document.querySelector(".site-header");

  function onScroll() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Mobile menu ---------- */

  var menuBtn = document.querySelector(".menu-btn");
  var mobileMenu = document.getElementById("mobile-menu");
  var lastFocused = null;

  function setMenu(open) {
    if (!menuBtn || !mobileMenu) return;

    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Закрити меню" : "Відкрити меню");
    document.body.classList.toggle("menu-open", open);

    if (open) {
      lastFocused = document.activeElement;
      mobileMenu.hidden = false;
      var firstLink = mobileMenu.querySelector("a");
      if (firstLink) firstLink.focus();
    } else {
      mobileMenu.hidden = true;
      if (lastFocused && typeof lastFocused.focus === "function") {
        lastFocused.focus();
      }
    }
  }

  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener("click", function () {
      setMenu(menuBtn.getAttribute("aria-expanded") !== "true");
    });

    mobileMenu.addEventListener("click", function (event) {
      if (event.target.closest("a")) setMenu(false);
    });

    document.addEventListener("keydown", function (event) {
      if (menuBtn.getAttribute("aria-expanded") !== "true") return;

      if (event.key === "Escape") {
        setMenu(false);
        return;
      }

      if (event.key !== "Tab") return;

      var items = [menuBtn].concat(
        Array.prototype.slice.call(
          mobileMenu.querySelectorAll("a[href], button:not([disabled])")
        )
      );
      var first = items[0];
      var last = items[items.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 1020 && menuBtn.getAttribute("aria-expanded") === "true") {
        setMenu(false);
      }
    });
  }

  /* ---------- Active navigation ---------- */

  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav a"));
  var sections = navLinks
    .map(function (link) {
      var id = link.getAttribute("href");
      return id && id.charAt(0) === "#" ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    var navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          navLinks.forEach(function (link) {
            link.classList.toggle(
              "is-active",
              link.getAttribute("href") === "#" + entry.target.id
            );
          });
        });
      },
      { rootMargin: "-38% 0px -54% 0px", threshold: 0 }
    );

    sections.forEach(function (section) {
      navObserver.observe(section);
    });
  }

  /* ---------- Face map ---------- */

  var zoneData = {
    forehead: {
      title: "Лоб і міжбрів’я",
      text: "Горизонтальні заломи, важкий погляд, головний біль напруги. Тут найчастіше «живе» звичка піднімати брови."
    },
    temples: {
      title: "Скроні та жувальні м’язи",
      text: "Стиснута щелепа, бруксизм, відчуття «кам’яних» скронь. Напруження тут розширює нижню третину обличчя."
    },
    cheeks: {
      title: "Вилиці та щоки",
      text: "Набряк, втрата опори, втомлений вигляд. Лімфа застоюється, і обличчя втрачає чіткість контуру."
    },
    jaw: {
      title: "Щелепа та підборіддя",
      text: "Нерівний контур, друге підборіддя, асиметрія. М’язи, які тягнуть донизу, потребують не сили, а розслаблення."
    },
    neck: {
      title: "Шия та декольте",
      text: "Затиснута шия, неправильне положення голови, тяжкість. Шия тримає обличчя — тому сеанс завжди включає її."
    }
  };

  var zoneButtons = Array.prototype.slice.call(document.querySelectorAll(".zone"));
  var hotspots = Array.prototype.slice.call(document.querySelectorAll(".hotspot"));
  var zoneDetail = document.querySelector(".zone-detail");
  var zoneTitle = document.querySelector(".zone-detail__title");
  var zoneText = document.querySelector(".zone-detail__text");
  var zoneSwapTimer = null;

  function selectZone(key) {
    var data = zoneData[key];
    if (!data) return;

    zoneButtons.forEach(function (button) {
      var active = button.getAttribute("data-zone") === key;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });

    hotspots.forEach(function (button) {
      var active = button.getAttribute("data-zone") === key;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });

    if (!zoneDetail || !zoneTitle || !zoneText) return;

    window.clearTimeout(zoneSwapTimer);
    zoneDetail.classList.add("is-swapping");

    zoneSwapTimer = window.setTimeout(
      function () {
        zoneTitle.textContent = data.title;
        zoneText.textContent = data.text;
        zoneDetail.classList.remove("is-swapping");
      },
      reduceMotion ? 0 : 160
    );
  }

  zoneButtons.concat(hotspots).forEach(function (button) {
    button.addEventListener("click", function () {
      selectZone(button.getAttribute("data-zone"));
    });
  });

  /* ---------- FAQ accordion ---------- */

  var faqButtons = Array.prototype.slice.call(document.querySelectorAll(".faq-q"));

  faqButtons.forEach(function (button) {
    var panel = document.getElementById(button.getAttribute("aria-controls"));
    if (!panel) return;

    button.addEventListener("click", function () {
      var isOpen = button.getAttribute("aria-expanded") === "true";

      faqButtons.forEach(function (other) {
        if (other === button) return;
        var otherPanel = document.getElementById(other.getAttribute("aria-controls"));
        if (!otherPanel || other.getAttribute("aria-expanded") !== "true") return;
        closePanel(other, otherPanel);
      });

      if (isOpen) {
        closePanel(button, panel);
      } else {
        openPanel(button, panel);
      }
    });
  });

  function openPanel(button, panel) {
    button.setAttribute("aria-expanded", "true");
    panel.hidden = false;
    panel.style.height = "0px";

    if (reduceMotion) {
      panel.style.height = "auto";
      return;
    }

    requestAnimationFrame(function () {
      panel.style.height = panel.scrollHeight + "px";
    });

    panel.addEventListener("transitionend", function onEnd(event) {
      if (event.propertyName !== "height") return;
      panel.style.height = "auto";
      panel.removeEventListener("transitionend", onEnd);
    });
  }

  function closePanel(button, panel) {
    button.setAttribute("aria-expanded", "false");

    if (reduceMotion) {
      panel.hidden = true;
      panel.style.height = "";
      return;
    }

    panel.style.height = panel.scrollHeight + "px";
    requestAnimationFrame(function () {
      panel.style.height = "0px";
    });

    panel.addEventListener("transitionend", function onEnd(event) {
      if (event.propertyName !== "height") return;
      panel.hidden = true;
      panel.style.height = "";
      panel.removeEventListener("transitionend", onEnd);
    });
  }

  /* ---------- Service preselect ---------- */

  var serviceSelect = document.getElementById("service");
  var serviceRows = Array.prototype.slice.call(document.querySelectorAll("[data-service]"));

  serviceRows.forEach(function (row) {
    row.addEventListener("click", function () {
      if (!serviceSelect) return;
      var service = row.getAttribute("data-service");
      var match = Array.prototype.slice.call(serviceSelect.options).some(function (option) {
        return option.value === service || option.textContent === service;
      });
      if (!match) return;
      serviceSelect.value = service;
      serviceSelect.classList.add("is-picked");
      window.setTimeout(function () {
        serviceSelect.classList.remove("is-picked");
      }, 1600);
    });
  });

  /* ---------- Booking form ---------- */

  var form = document.getElementById("booking-form");
  var formStatus = document.getElementById("form-status");

  if (!form) return;

  var nameInput = document.getElementById("name");
  var phoneInput = document.getElementById("phone");
  var consentInput = document.getElementById("consent");
  var timeInput = document.getElementById("time");
  var messageInput = document.getElementById("message");

  function setError(fieldName, hasError) {
    var error = form.querySelector('[data-error-for="' + fieldName + '"]');
    var input = form.querySelector("#" + fieldName);

    if (error) error.hidden = !hasError;
    if (input) {
      input.setAttribute("aria-invalid", String(hasError));
      if (input.closest(".field")) {
        input.closest(".field").classList.toggle("has-error", hasError);
      }
    }
  }

  function digits(value) {
    return (value || "").replace(/\D/g, "");
  }

  function validate() {
    var valid = true;
    var firstInvalid = null;

    if (!nameInput.value.trim() || nameInput.value.trim().length < 2) {
      setError("name", true);
      valid = false;
      firstInvalid = firstInvalid || nameInput;
    } else {
      setError("name", false);
    }

    if (digits(phoneInput.value).length < 10 || digits(phoneInput.value).length > 15) {
      setError("phone", true);
      valid = false;
      firstInvalid = firstInvalid || phoneInput;
    } else {
      setError("phone", false);
    }

    if (!consentInput.checked) {
      setError("consent", true);
      valid = false;
      firstInvalid = firstInvalid || consentInput;
    } else {
      setError("consent", false);
    }

    if (firstInvalid) firstInvalid.focus();
    return valid;
  }

  [nameInput, phoneInput, consentInput].forEach(function (input) {
    input.addEventListener("input", function () {
      var key = input.id;
      if (key === "consent") {
        if (input.checked) setError("consent", false);
      } else if (input.value.trim()) {
        setError(key, false);
      }
    });
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    if (!validate()) {
      if (formStatus) {
        formStatus.textContent = "Перевірте виділені поля.";
        formStatus.classList.add("is-error");
      }
      return;
    }

    var service = serviceSelect ? serviceSelect.value : "";
    var subject = "Заявка з сайту" + (service ? " — " + service : "");
    var lines = [
      "Ім’я: " + nameInput.value.trim(),
      "Телефон: " + phoneInput.value.trim(),
      "Послуга: " + (service || "не обрано"),
      "Бажаний час: " + (timeInput.value.trim() || "не вказано"),
      "Коментар: " + (messageInput.value.trim() || "—")
    ];

    var mailto =
      "mailto:hello@vladyslava.example" +
      "?subject=" + encodeURIComponent(subject) +
      "&body=" + encodeURIComponent(lines.join("\n"));

    if (formStatus) {
      formStatus.classList.remove("is-error");
      formStatus.textContent =
        "Заявку сформовано. Підтвердьте надсилання у своїй поштовій програмі. Якщо вона не відкрилася — напишіть у Direct.";
    }

    form.classList.add("is-sent");
    window.location.href = mailto;
  });
})();
