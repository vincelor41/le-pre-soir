document.addEventListener("DOMContentLoaded", () => {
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

  const teamCards = Array.from(document.querySelectorAll(".team-card--interactive"));
  const teamPanel = document.querySelector("#team-photo-panel");
  const teamImg = document.querySelector("#team-photo-img");
  const teamName = document.querySelector("#team-photo-name");
  const teamRole = document.querySelector("#team-photo-role");
  const teamClose = document.querySelector(".team-photo-panel__close");

  if (teamCards.length && teamPanel && teamImg && teamName && teamRole) {
    const closeTeamPanel = () => {
      teamPanel.hidden = true;
      teamCards.forEach((card) => {
        card.classList.remove("is-active");
        card.setAttribute("aria-pressed", "false");
      });
    };

    const openTeamCard = (card) => {
      const wasActive = card.classList.contains("is-active");
      closeTeamPanel();
      if (wasActive) return;

      const photo = card.dataset.photo || "";
      const name = card.dataset.name || "";
      const role = card.dataset.role || "";

      teamImg.src = photo;
      teamImg.alt = `Portrait de ${name}`;
      teamName.textContent = name;
      teamRole.textContent = role;

      card.classList.add("is-active");
      card.setAttribute("aria-pressed", "true");
      teamPanel.hidden = false;
    };

    teamCards.forEach((card) => {
      card.addEventListener("click", () => openTeamCard(card));
      card.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openTeamCard(card);
        }
      });
    });

    if (teamClose) {
      teamClose.addEventListener("click", closeTeamPanel);
    }
  }

  const contactForm = document.querySelector("#contact-form");
  const feedbackEl = document.querySelector("#contact-feedback");

  if (contactForm && feedbackEl) {
    const submitBtn = contactForm.querySelector('button[type="submit"]');

    contactForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      if (!contactForm.checkValidity()) {
        feedbackEl.classList.remove("is-error");
        feedbackEl.textContent = "Merci de remplir tous les champs obligatoires avec un e-mail valide.";
        return;
      }

      const formData = new FormData(contactForm);
      const sujet = String(formData.get("sujet") || "Contact");
      formData.set("_subject", `[Le Pré'Soir] ${sujet}`);

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Envoi en cours...";
      }

      try {
        const response = await fetch(contactForm.action, {
          method: "POST",
          body: formData,
          headers: { Accept: "application/json" }
        });

        if (response.ok) {
          feedbackEl.classList.remove("is-error");
          feedbackEl.textContent = "Merci ! Votre message a bien été envoyé à l'association.";
          contactForm.reset();
        } else {
          feedbackEl.classList.add("is-error");
          feedbackEl.textContent = "L'envoi n'a pas abouti. Vous pouvez aussi écrire à le.pre.soir.civray@gmail.com.";
        }
      } catch {
        feedbackEl.classList.add("is-error");
        feedbackEl.textContent = "Erreur réseau. Vérifiez votre connexion ou écrivez à le.pre.soir.civray@gmail.com.";
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "Envoyer le message";
        }
      }
    });
  }
});