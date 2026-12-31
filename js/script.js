document.addEventListener("DOMContentLoaded", () => {
  // Menu mobile
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector("#main-nav");

  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(isOpen));
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Compteur vers l'ouverture (26 juin 2027)
  const countdownEl = document.querySelector(".countdown-banner");
  const daysEl = document.querySelector("#jours-restants");

  if (countdownEl && daysEl) {
    const rawDate = (countdownEl.dataset.targetDate || "2027-06-26T18:00:00+02:00").trim();
    const targetDate = new Date(rawDate);

    const updateCountdown = () => {
      if (Number.isNaN(targetDate.getTime())) {
        daysEl.textContent = "0";
        return;
      }
      const diffMs = targetDate.getTime() - Date.now();
      const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
      daysEl.textContent = days > 0 ? String(days) : "0";
    };

    updateCountdown();
    window.setInterval(updateCountdown, 60 * 60 * 1000);
  }

  // Jauge de progression de la campagne Ulule
  const progressBox = document.querySelector(".campaign-progress");
  if (progressBox) {
    const collected = Number(progressBox.dataset.collected) || 0;
    const target = Math.max(Number(progressBox.dataset.target) || 1, 1);
    const ratio = Math.min(100, Math.round((collected / target) * 100));

    const fmt = new Intl.NumberFormat("fr-FR");
    const amountEl = document.querySelector("#montant-collecte");
    const targetEl = document.querySelector("#objectif-campagne");
    const pctEl = document.querySelector("#pourcentage-collecte");
    const fillEl = document.querySelector("#jauge-remplissage");
    const barEl = progressBox.querySelector('[role="progressbar"]');

    if (amountEl) amountEl.textContent = `${fmt.format(collected)} €`;
    if (targetEl) targetEl.textContent = `${fmt.format(target)} €`;
    if (pctEl) pctEl.textContent = `${ratio} %`;
    if (fillEl) fillEl.style.width = `${ratio}%`;
    if (barEl) barEl.setAttribute("aria-valuenow", String(ratio));
  }

  // Panneau photo interactif de l'équipe (equipe.html / index.html)
  const teamCards = document.querySelectorAll(".team-card--interactive");
  const photoPanel = document.querySelector("#team-photo-panel");
  const photoImg = document.querySelector("#team-photo-img");
  const photoRole = document.querySelector("#team-photo-role");
  const photoName = document.querySelector("#team-photo-name");
  const photoBio = document.querySelector("#team-photo-bio");
  const photoClose = document.querySelector(".team-photo-panel__close");

  if (teamCards.length && photoPanel && photoImg && photoRole && photoName) {
    const closePanel = () => {
      photoPanel.hidden = true;
      teamCards.forEach((c) => {
        c.classList.remove("is-active");
        c.setAttribute("aria-pressed", "false");
      });
    };

    const openCard = (card) => {
      const photo = card.dataset.photo || "";
      const name = card.dataset.name || "";
      const role = card.dataset.role || "";
      const bio = card.dataset.bio || "";

      teamCards.forEach((c) => {
        c.classList.remove("is-active");
        c.setAttribute("aria-pressed", "false");
      });
      card.classList.add("is-active");
      card.setAttribute("aria-pressed", "true");

      photoImg.src = photo;
      photoImg.alt = name ? `Portrait de ${name}` : "Portrait de l'équipe";
      photoRole.textContent = role;
      photoName.textContent = name;
      if (photoBio) {
        photoBio.textContent = bio;
        photoBio.hidden = !bio;
      }
      photoPanel.hidden = false;
      photoPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
    };

    teamCards.forEach((card) => {
      card.addEventListener("click", () => openCard(card));
      card.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openCard(card);
        }
      });
    });

    if (photoClose) {
      photoClose.addEventListener("click", closePanel);
    }
  }

  // Page Location : pré-sélection de la formule au clic sur une carte
  const prestationSelect = document.querySelector("#prestation-select");
  const locationCards = document.querySelectorAll(".location-card");

  if (prestationSelect && locationCards.length) {
    locationCards.forEach((card) => {
      card.addEventListener("click", () => {
        const value = card.dataset.prestation;
        if (value) {
          prestationSelect.value = value;
        }
      });
    });
  }

  // Page Location : envoi asynchrone vers Formspree avec retour dans #location-form-status
  const locationForm = document.querySelector("#location-form");
  const locationStatus = document.querySelector("#location-form-status");

  if (locationForm && locationStatus) {
    locationForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      if (!locationForm.checkValidity()) {
        locationStatus.textContent = "Merci de remplir tous les champs obligatoires avec des informations valides.";
        locationStatus.className = "form-feedback is-error";
        locationForm.reportValidity();
        return;
      }

      const submitBtn = locationForm.querySelector('button[type="submit"]');
      const originalBtnText = submitBtn ? submitBtn.textContent : "";

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Envoi en cours...";
      }
      locationStatus.textContent = "Envoi de votre demande en cours...";
      locationStatus.className = "form-feedback";

      try {
        const response = await fetch(locationForm.action, {
          method: locationForm.method || "POST",
          body: new FormData(locationForm),
          headers: {
            Accept: "application/json",
          },
        });

        if (response.ok) {
          locationStatus.textContent =
            "Merci ! Votre demande de pré-réservation a bien été envoyée. Nous vous recontacterons rapidement pour établir le contrat.";
          locationStatus.className = "form-feedback";
          locationForm.reset();
        } else {
          const data = await response.json().catch(() => null);
          const errorMsg =
            data && Array.isArray(data.errors) && data.errors.length
              ? data.errors.map((err) => err.message).join(" ")
              : "Une erreur est survenue lors de l'envoi. Vous pouvez aussi nous écrire par e-mail.";
          locationStatus.textContent = errorMsg;
          locationStatus.className = "form-feedback is-error";
        }
      } catch (error) {
        locationStatus.textContent =
          "Impossible de contacter le serveur. Vérifiez votre connexion ou écrivez-nous directement par e-mail.";
        locationStatus.className = "form-feedback is-error";
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalBtnText;
        }
      }
    });
  }
});
