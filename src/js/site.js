// Progressive enhancement for the static pages: every page is readable and
// navigable without this file.

function track(event, params) {
  if (typeof gtag !== "undefined") gtag("event", event, params);
}

// The nav bar only grows its hairline once there is content behind it, so the
// top of the page stays clean.
function watchStuck(nav) {
  const update = () => nav.classList.toggle("is-stuck", window.scrollY > 4);
  window.addEventListener("scroll", update, { passive: true });
  update();
}

// Fades out the loading skeleton, or shows the placeholder if the image fails.
function watchImage(img) {
  const wrapper = img.closest(".case-image-wrapper");

  const settle = () => {
    if (img.naturalWidth === 0) {
      img.style.display = "none";
      wrapper.querySelector(".case-image-placeholder").style.display = "flex";
    }
    wrapper.classList.add("loaded");
  };

  // The image is in the HTML, so it may have finished before this script ran.
  if (img.complete) {
    settle();
  } else {
    img.addEventListener("load", settle);
    img.addEventListener("error", settle);
  }
}

// Cards are real links, so this only records the click and never blocks it.
function trackCard(card) {
  card.addEventListener("click", () => {
    const { title, url, category } = card.dataset;
    track("card_click", {
      event_category: "outbound_link",
      event_label: title,
      card_title: title,
      card_url: url,
      card_category: category,
      card_slot: card.classList.contains("case-card--featured") ? "featured" : "grid",
      link_domain: new URL(url).hostname
    });
  });
}

function setupFilters(buttons, cards) {
  const FADE_MS = 300;
  let fade;

  // Preview a filter by giving the cards it covers the card-hover treatment.
  const peek = (category, on) => {
    for (const card of cards) {
      card.classList.toggle("case-card--peek", on && card.dataset.category === category);
    }
  };

  const setOpacity = (value) => {
    for (const card of cards) {
      card.style.transition = `opacity ${FADE_MS}ms ease`;
      card.style.opacity = value;
    }
  };

  for (const button of buttons) {
    const { filter } = button.dataset;

    // "All" is skipped - lifting every card at once reads as a glitch, not a preview.
    if (filter !== "all") {
      button.addEventListener("mouseenter", () => peek(filter, true));
      button.addEventListener("mouseleave", () => peek(filter, false));
      // Keyboard users get the same preview when tabbing through the buttons.
      button.addEventListener("focus", () => peek(filter, true));
      button.addEventListener("blur", () => peek(filter, false));
    }

    button.addEventListener("click", () => {
      for (const other of buttons) {
        other.classList.toggle("active", other === button);
        other.setAttribute("aria-pressed", String(other === button));
      }

      track("filter_click", {
        event_category: "engagement",
        event_label: filter,
        filter_category: filter
      });

      // Fade out, swap the visible cards, fade back in. A second click during
      // the fade replaces the first.
      clearTimeout(fade);
      setOpacity("0");
      fade = setTimeout(() => {
        for (const card of cards) {
          card.hidden = filter !== "all" && card.dataset.category !== filter;
        }
        void document.body.offsetHeight; // reflow, so the fade-in animates
        setOpacity("1");
        // Hand the transition back to the stylesheet, which also animates hover.
        fade = setTimeout(() => {
          for (const card of cards) card.style.transition = "";
        }, FADE_MS);
      }, FADE_MS);
    });
  }
}

watchStuck(document.querySelector(".site-nav"));
document.getElementById("year").textContent = new Date().getFullYear();
document.querySelectorAll(".case-image").forEach(watchImage);
document.querySelectorAll(".case-card").forEach(trackCard);
setupFilters(
  document.querySelectorAll(".filter-button"),
  document.querySelectorAll(".cases-grid .case-card")
);
