/* QUIET SCRIBE · SUNSHINE EVOLUTION
   Mood tools, Aurelis entry spotlight and small-save celebrations. */
(function () {
  "use strict";

  var AURELIS_URL = "https://aurelis-lit.pages.dev/";
  var allowedThemes = ["sunshine", "midnight", "rain", "paper"];
  var migrationKey = "quietScribeSunshineUpgradeV1";
  var storedTheme = localStorage.getItem("quietScribeTheme") || "";

  /* Move the old default-night experience into the new bright default once.
     Explicit Rain/Paper choices are preserved. */
  if (localStorage.getItem(migrationKey) !== "done") {
    if (!storedTheme || storedTheme === "midnight") {
      storedTheme = "sunshine";
      localStorage.setItem("quietScribeTheme", storedTheme);
    }
    localStorage.setItem(migrationKey, "done");
  }
  if (!allowedThemes.includes(storedTheme)) {
    storedTheme = "sunshine";
    localStorage.setItem("quietScribeTheme", storedTheme);
  }

  try { quietSelectedTheme = storedTheme; } catch (error) {}

  window.applyQuietTheme = function (theme) {
    var nextTheme = allowedThemes.includes(theme) ? theme : "sunshine";
    document.body.classList.remove("theme-midnight", "theme-rain", "theme-paper", "theme-sunshine");
    document.body.classList.add("theme-" + nextTheme);
    document.documentElement.style.colorScheme = nextTheme === "sunshine" ? "light" : "dark";
  };

  window.selectQuietTheme = function (theme) {
    var nextTheme = allowedThemes.includes(theme) ? theme : "sunshine";
    try { quietSelectedTheme = nextTheme; } catch (error) {}
    localStorage.setItem("quietScribeTheme", nextTheme);
    document.querySelectorAll(".theme-choice").forEach(function (button) {
      button.classList.toggle("selected", button.dataset.theme === nextTheme);
    });
    document.querySelectorAll("[data-setting-theme]").forEach(function (button) {
      button.classList.toggle("selected", button.getAttribute("data-setting-theme") === nextTheme);
    });
    window.applyQuietTheme(nextTheme);
  };

  window.applyQuietTheme(storedTheme);

  /* Daily Spark: one small prompt and a mood that can be changed at any time. */
  var sparks = [
    "Write about one tiny thing that made today brighter.",
    "Describe a place where your mind feels completely at ease.",
    "If your mood had a colour today, what would it be?",
    "Write a small note to the version of you who will read this tomorrow.",
    "What ordinary moment deserves to be remembered?",
    "Invent a world where every morning begins with good news.",
    "Name three things you would like to make room for this month.",
    "Write the opening line of a story that feels like summer."
  ];
  var currentSparkIndex = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000) % sparks.length;
  var sparkNode = document.getElementById("qs-spark-prompt");
  var moodStatus = document.getElementById("qs-mood-status");
  var moodLabels = {
    joyful: "Sunshine mode",
    fresh: "Fresh-breeze mode",
    curious: "Curious mode"
  };

  function renderSpark() {
    if (sparkNode) sparkNode.textContent = sparks[currentSparkIndex];
  }

  window.nextSunshineSpark = function () {
    currentSparkIndex = (currentSparkIndex + 1) % sparks.length;
    renderSpark();
    if (moodStatus) moodStatus.textContent = "A fresh little spark, just for you.";
  };

  window.setQuietMood = function (mood) {
    if (!Object.prototype.hasOwnProperty.call(moodLabels, mood)) mood = "joyful";
    localStorage.setItem("quietScribeMood", mood);
    document.body.dataset.qsMood = mood;
    document.body.classList.remove("qs-mood-joyful", "qs-mood-fresh", "qs-mood-curious");
    document.body.classList.add("qs-mood-" + mood);
    document.querySelectorAll("[data-qs-mood]").forEach(function (button) {
      var selected = button.getAttribute("data-qs-mood") === mood;
      button.setAttribute("aria-pressed", selected ? "true" : "false");
    });
    if (moodStatus) moodStatus.textContent = moodLabels[mood] + " · your writing space is ready.";
  };

  window.openSunshineWriting = function () {
    var input = document.getElementById("writerInput");
    var title = document.getElementById("writerTitle");
    var prompt = sparks[currentSparkIndex];

    if (typeof window.showScreen === "function") window.showScreen("writer");
    if (input) {
      var existing = input.value.trim();
      if (!existing) input.value = prompt + "\n\n";
      else if (!existing.includes(prompt)) input.value = existing + "\n\n" + prompt + "\n\n";
      input.dispatchEvent(new Event("input", { bubbles: true }));
      window.setTimeout(function () { input.focus(); }, 120);
    }
    if (title && !title.value.trim()) title.value = "A Little Sunshine";
  };

  var savedMood = localStorage.getItem("quietScribeMood") || "joyful";
  window.setQuietMood(savedMood);
  renderSpark();

  /* Entry spotlight appears after the cinematic opening and can always be dismissed. */
  var spotlightShown = false;
  var spotlight = null;
  var previousOverflow = "";

  function closeSpotlight() {
    if (!spotlight || spotlight.hidden) return;
    spotlight.hidden = true;
    document.body.style.overflow = previousOverflow;
    document.body.classList.remove("qs-aurelis-open");
    var focusTarget = document.querySelector(".screen.active button, .screen.active a");
    if (focusTarget) focusTarget.focus({ preventScroll: true });
  }

  function buildSpotlight() {
    if (spotlight) return spotlight;
    spotlight = document.createElement("div");
    spotlight.id = "qs-aurelis-spotlight";
    spotlight.hidden = true;
    spotlight.innerHTML =
      '<section class="qs-aurelis-spotlight-card" role="dialog" aria-modal="true" aria-labelledby="qs-aurelis-title" aria-describedby="qs-aurelis-copy">' +
        '<button class="qs-aurelis-spotlight-close" type="button" aria-label="Close Aurelis feature">×</button>' +
        '<div class="qs-aurelis-spotlight-mark" aria-hidden="true">A</div>' +
        '<p class="qs-aurelis-spotlight-kicker">A QUIET SCRIBE FEATURE · AURELIS</p>' +
        '<h2 id="qs-aurelis-title">Some words deserve a whole world.</h2>' +
        '<p id="qs-aurelis-copy">Step into Aurelis, an independent literary house for stories, poetry, ideas and the people who create them.</p>' +
        '<a class="qs-aurelis-spotlight-visit" href="' + AURELIS_URL + '" target="_blank" rel="noopener noreferrer">Explore Aurelis <span aria-hidden="true">↗</span></a>' +
        '<button class="qs-aurelis-spotlight-dismiss" type="button">Not now, continue to Quiet Scribe</button>' +
        '<small class="qs-aurelis-spotlight-foot">You can visit any time from the Reader’s Room.</small>' +
      '</section>';
    document.body.appendChild(spotlight);

    spotlight.addEventListener("click", function (event) {
      if (event.target === spotlight) closeSpotlight();
    });
    spotlight.querySelector(".qs-aurelis-spotlight-close").addEventListener("click", closeSpotlight);
    spotlight.querySelector(".qs-aurelis-spotlight-dismiss").addEventListener("click", closeSpotlight);
    spotlight.querySelector(".qs-aurelis-spotlight-visit").addEventListener("click", closeSpotlight);

    document.addEventListener("keydown", function (event) {
      if (!spotlight || spotlight.hidden) return;
      if (event.key === "Escape") {
        event.preventDefault();
        closeSpotlight();
        return;
      }
      if (event.key === "Tab") {
        var focusables = Array.prototype.slice.call(
          spotlight.querySelectorAll("a[href], button:not([disabled])")
        );
        if (!focusables.length) return;
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });

    return spotlight;
  }

  function showSpotlight() {
    if (spotlightShown) return;
    spotlightShown = true;
    var dialog = buildSpotlight();
    previousOverflow = document.body.style.overflow;
    dialog.hidden = false;
    document.body.style.overflow = "hidden";
    document.body.classList.add("qs-aurelis-open");
    window.setTimeout(function () {
      var dismiss = dialog.querySelector(".qs-aurelis-spotlight-dismiss");
      if (dismiss) dismiss.focus({ preventScroll: true });
    }, 80);
  }

  function waitForQuietEntry() {
    if (document.body.classList.contains("qs-ready")) {
      window.setTimeout(showSpotlight, 380);
      return;
    }
    var openingScene = document.getElementById("qs-opening-scene");
    if (!openingScene) {
      window.setTimeout(showSpotlight, 650);
      return;
    }
    var observer = new MutationObserver(function () {
      if (!document.body.classList.contains("qs-ready")) return;
      observer.disconnect();
      window.setTimeout(showSpotlight, 380);
    });
    observer.observe(document.body, { attributes: true, attributeFilter: ["class"] });
  }
  waitForQuietEntry();

  /* Saving a piece gets a small celebration only after local storage changes. */
  function celebrateSave() {
    var toast = document.createElement("div");
    toast.className = "qs-sunshine-toast";
    toast.setAttribute("role", "status");
    toast.textContent = "A little piece of you, safely kept. ✨";
    document.body.appendChild(toast);
    window.setTimeout(function () { toast.remove(); }, 3200);

    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var layer = document.createElement("div");
    layer.className = "qs-celebration-layer";
    layer.setAttribute("aria-hidden", "true");
    var symbols = ["✦", "✧", "✿", "•", "☀"];
    for (var i = 0; i < 22; i++) {
      var piece = document.createElement("span");
      piece.className = "qs-confetti-piece";
      piece.textContent = symbols[i % symbols.length];
      piece.style.left = (4 + Math.random() * 92) + "%";
      piece.style.animationDelay = (Math.random() * 260) + "ms";
      piece.style.setProperty("--qs-confetti-drift", ((Math.random() * 130) - 65) + "px");
      layer.appendChild(piece);
    }
    document.body.appendChild(layer);
    window.setTimeout(function () { layer.remove(); }, 1900);
  }

  if (typeof window.saveWriting === "function" && !window.saveWriting.qsSunshineWrapped) {
    var originalSaveWriting = window.saveWriting;
    var sunshineSaveWriting = function () {
      var input = document.getElementById("writerInput");
      var hasText = !!(input && input.value.trim());
      var before = localStorage.getItem("scribeWritings") || "";
      var result = originalSaveWriting.apply(this, arguments);
      var after = localStorage.getItem("scribeWritings") || "";
      if (hasText && before !== after) celebrateSave();
      return result;
    };
    sunshineSaveWriting.qsSunshineWrapped = true;
    window.saveWriting = sunshineSaveWriting;
  }

  /* A quick keyboard path for writers using a physical keyboard. */
  document.addEventListener("keydown", function (event) {
    if (!(event.ctrlKey || event.metaKey) || event.key !== "Enter") return;
    if (document.activeElement && document.activeElement.id === "writerInput") {
      event.preventDefault();
      if (typeof window.saveWriting === "function") window.saveWriting();
    }
  });

})();
