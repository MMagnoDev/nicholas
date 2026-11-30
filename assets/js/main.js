(() => {
  // Initialize Lenis smooth scroll
  let lenis = null;
  if (typeof window.Lenis === 'function') {
    lenis = new window.Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5
    });

    const raf = (time) => {
      lenis.raf(time);
      requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
  }

  const menuToggle = document.getElementById('menuToggle');
  const mobileDropdown = document.getElementById('mobileDropdown');
  const mobileBackdrop = document.getElementById('mobileBackdrop');
  const navLinks = document.querySelectorAll('.nav-link, .dropdown-link');
  const stickyNav = document.getElementById('stickyNav');

  // Mobile drawer helpers
  const closeMobileMenu = ({ restoreFocus = false } = {}) => {
    if (!menuToggle || !mobileDropdown) return;
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Abrir menu de navegação');
    mobileDropdown.classList.remove('is-open');
    mobileDropdown.setAttribute('aria-hidden', 'true');
    if (mobileBackdrop) mobileBackdrop.classList.remove('is-open');
    document.body.style.overflow = '';
    if (lenis) lenis.start();
    if (restoreFocus) menuToggle.focus();
  };

  const openMobileMenu = () => {
    if (!menuToggle || !mobileDropdown) return;
    menuToggle.setAttribute('aria-expanded', 'true');
    menuToggle.setAttribute('aria-label', 'Fechar menu de navegação');
    mobileDropdown.classList.add('is-open');
    mobileDropdown.setAttribute('aria-hidden', 'false');
    if (mobileBackdrop) mobileBackdrop.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    if (lenis) lenis.stop();
  };

  if (menuToggle && mobileDropdown) {
    menuToggle.addEventListener('click', () => {
      const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      if (expanded) {
        closeMobileMenu();
      } else {
        openMobileMenu();
      }
    });

    if (mobileBackdrop) {
      mobileBackdrop.addEventListener('click', () => closeMobileMenu());
    }

    mobileDropdown.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => closeMobileMenu());
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 1024 && mobileDropdown.classList.contains('is-open')) {
        closeMobileMenu();
      }
    });
  }

  // Smooth anchor scrolling via Lenis (with fallback)
  const scrollToTarget = (hash) => {
    const navOffset = stickyNav ? -stickyNav.offsetHeight : -66;
    if (hash === '#inicio') {
      if (lenis) {
        lenis.scrollTo(0, { duration: 1.2 });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    const targetEl = document.querySelector(hash);
    if (!targetEl) return;

    if (lenis) {
      lenis.scrollTo(targetEl, { offset: navOffset, duration: 1.2 });
    } else {
      const top = targetEl.getBoundingClientRect().top + window.scrollY + navOffset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  };

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const hash = anchor.getAttribute('href');
      if (!hash || hash === '#') return;
      if (hash === '#inicio' || document.querySelector(hash)) {
        e.preventDefault();
        scrollToTarget(hash);
      }
    });
  });

  // Scroll-spy for single-page navigation
  const sections = ['inicio', 'sobre', 'areas', 'diferenciais', 'contato']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const updateActiveNav = () => {
    const scrollPos = window.scrollY + 130;
    let currentId = 'inicio';

    for (const section of sections) {
      if (section.offsetTop <= scrollPos) {
        currentId = section.id;
      }
    }

    navLinks.forEach((link) => {
      const target = link.getAttribute('href');
      link.classList.toggle('is-active', target === `#${currentId}`);
    });
  };

  if (lenis) {
    lenis.on('scroll', updateActiveNav);
  }
  window.addEventListener('scroll', updateActiveNav, { passive: true });
  updateActiveNav();

  // Scroll reveal animations
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );

    revealItems.forEach((el) => revealObserver.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }

  // Mobile-only "Ver mais / Ver menos" in Sobre Nós
  const aboutText = document.getElementById('aboutText');
  const aboutToggleBtn = document.getElementById('aboutToggleBtn');
  if (aboutText && aboutToggleBtn) {
    const labelEl = aboutToggleBtn.querySelector('.about-toggle-label');
    aboutToggleBtn.addEventListener('click', () => {
      const expanded = aboutText.classList.toggle('is-expanded');
      aboutToggleBtn.setAttribute('aria-expanded', String(expanded));
      if (labelEl) {
        labelEl.textContent = expanded ? 'Ver menos' : 'Ver mais';
      }
      if (lenis && typeof lenis.resize === 'function') {
        lenis.resize();
      }
    });
  }

  // Single-page modal for Privacy Policy
  const modal = document.getElementById('infoModal');
  const modalClose = document.getElementById('modalClose');
  const modalTitle = document.getElementById('modalTitle');
  const modalBody = document.getElementById('modalBody');

  const openModal = ({ title, paragraphs }) => {
    if (!modal) return;
    modalTitle.textContent = title;
    modalBody.innerHTML = paragraphs.map((p) => `<p>${p}</p>`).join('');
    modal.hidden = false;
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (lenis) lenis.stop();
  };

  const closeModal = () => {
    if (!modal) return;
    modal.hidden = true;
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lenis) lenis.start();
  };

  const privacyBtn = document.getElementById('privacyBtn');
  if (privacyBtn) {
    privacyBtn.addEventListener('click', () => {
      openModal({
        title: 'Política de Privacidade',
        paragraphs: [
          'O escritório Nicholas Lara Advocacia respeita a sua privacidade e trata os dados fornecidos exclusivamente para fins de atendimento jurídico e resposta às solicitações enviadas pelos canais oficiais.',
          'Nenhuma informação pessoal é compartilhada com terceiros sem base legal ou autorização expressa do titular, em conformidade com a Lei Geral de Proteção de Dados (LGPD).'
        ]
      });
    });
  }

  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (modal && !modal.hidden) closeModal();
      if (mobileDropdown && mobileDropdown.classList.contains('is-open')) {
        closeMobileMenu({ restoreFocus: true });
      }
    }
  });

  // Contact form handling
  const contactForm = document.getElementById('contactForm');
  const formFeedback = document.getElementById('formFeedback');

  if (contactForm && formFeedback) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('contactName').value.trim();
      const email = document.getElementById('contactEmail').value.trim();
      const message = document.getElementById('contactMessage').value.trim();

      if (!name || !email || !message) {
        formFeedback.textContent = 'Por favor, preencha todos os campos antes de enviar.';
        formFeedback.classList.add('is-error');
        return;
      }

      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!emailValid) {
        formFeedback.textContent = 'Informe um endereço de e-mail válido.';
        formFeedback.classList.add('is-error');
        return;
      }

      formFeedback.classList.remove('is-error');
      formFeedback.textContent = `Obrigado, ${name}! Sua mensagem foi recebida para atendimento do escritório Nicholas Lara Advocacia.`;
      contactForm.reset();
    });
  }
})();
