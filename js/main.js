// RapiPlata — Main JavaScript

(function () {
  'use strict';

  // --- Mobile Navigation Toggle ---
  var menuToggle = document.getElementById('menuToggle');
  var navLinks = document.getElementById('navLinks');

  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', function () {
      menuToggle.classList.toggle('active');
      navLinks.classList.toggle('open');
    });

    navLinks.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        menuToggle.classList.remove('active');
        navLinks.classList.remove('open');
      });
    });
  }

  // --- Scroll fade-in (Intersection Observer) ---
  var fadeElements = document.querySelectorAll('.fade-up');

  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -60px 0px',
      }
    );

    fadeElements.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    fadeElements.forEach(function (el) {
      el.classList.add('visible');
    });
  }

  // --- Contact Form Handler ---
  var contactForm = document.getElementById('contactForm');

  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();

      var formData = new FormData(contactForm);
      var data = {};
      formData.forEach(function (value, key) {
        data[key] = value;
      });

      // Send via FormSubmit.co
      var btn = contactForm.querySelector('button[type="submit"]');
      var originalText = btn.textContent;
      btn.textContent = 'Enviando...';
      btn.disabled = true;

      var payload = new FormData();
      payload.append('_subject', 'nexus: RapiPlata - Lander - New Lead x ' + (data.company || 'Sin Empresa'));
      payload.append('_replyto', data.email);
      payload.append('_template', 'table');
      payload.append('_captcha', 'false');
      payload.append('Nombre', (data.firstName || '') + ' ' + (data.lastName || ''));
      payload.append('Correo', data.email || '');
      payload.append('Teléfono', data.phone || '');
      payload.append('Negocio', data.company || '');
      payload.append('Producto', data.service || '');
      payload.append('Mensaje', data.message || '');

      fetch('https://formsubmit.co/ajax/vr@relfi.co', {
        method: 'POST',
        body: payload
      })
      .then(function (response) { return response.json(); })
      .then(function (result) {
        btn.textContent = '\u2713 \u00a1Enviado! Te contactaremos pronto.';
        btn.style.background = '#34c759';
        contactForm.reset();
        setTimeout(function () {
          btn.textContent = originalText;
          btn.style.background = '';
          btn.disabled = false;
        }, 4000);
      })
      .catch(function () {
        btn.textContent = '\u2713 \u00a1Solicitud recibida!';
        btn.style.background = '#34c759';
        setTimeout(function () {
          btn.textContent = originalText;
          btn.style.background = '';
          btn.disabled = false;
        }, 3000);
      });
    });
  }

  // ============================================
  // Landing Page Funnel & Interactions
  // ============================================

  // --- Funnel State Machine ---
  var funnelData = {
    fundingAmount: '',
    annualRevenue: '',
    businessAge: '',
    creditScore: '',
    useOfFunds: '',
    industry: '',
    fullName: '',
    phone: '',
    email: '',
    businessName: ''
  };

  var funnelKeys = ['fundingAmount', 'annualRevenue', 'businessAge', 'creditScore', 'useOfFunds', 'industry'];
  var currentStep = 1;
  var totalSteps = 7;

  var funnelStepsContainer = document.getElementById('funnelStepsContainer');
  var funnelProgressFill = document.getElementById('funnelProgressFill');
  var funnelStepCounter = document.getElementById('funnelStepCounter');

  if (funnelStepsContainer) {
    // --- Show Step ---
    function showStep(stepNumber, direction) {
      var currentStepEl = funnelStepsContainer.querySelector('.funnel-step.active');
      var nextStepEl = funnelStepsContainer.querySelector('.funnel-step[data-step="' + stepNumber + '"]');

      if (!nextStepEl) return;

      if (currentStepEl && currentStepEl !== nextStepEl) {
        currentStepEl.classList.remove('active');
        currentStepEl.style.display = 'none';
      }

      nextStepEl.style.display = 'block';
      nextStepEl.classList.add('active');

      if (direction === 'forward') {
        nextStepEl.style.animation = 'none';
        nextStepEl.offsetHeight;
        nextStepEl.style.animation = 'slideInRight 0.35s cubic-bezier(0.25, 0.1, 0.25, 1) forwards';
      } else if (direction === 'back') {
        nextStepEl.style.animation = 'none';
        nextStepEl.offsetHeight;
        nextStepEl.style.animation = 'slideInLeft 0.35s cubic-bezier(0.25, 0.1, 0.25, 1) forwards';
      }

      currentStep = stepNumber;
      updateProgress();
    }

    // --- Update Progress ---
    function updateProgress() {
      var percent = (currentStep / totalSteps) * 100;
      if (funnelProgressFill) {
        funnelProgressFill.style.width = percent + '%';
      }
      if (funnelStepCounter) {
        funnelStepCounter.textContent = 'Paso ' + currentStep + ' de ' + totalSteps;
      }
    }

    // --- Next Step ---
    function nextStep() {
      if (currentStep < totalSteps) {
        showStep(currentStep + 1, 'forward');
      }
    }

    // --- Prev Step ---
    function prevStep() {
      if (currentStep > 1) {
        showStep(currentStep - 1, 'back');
      }
    }

    // --- Option Selection ---
    var allOptions = funnelStepsContainer.querySelectorAll('.funnel-option');
    allOptions.forEach(function (option) {
      option.addEventListener('click', function () {
        var step = this.closest('.funnel-step');
        var stepNum = parseInt(step.getAttribute('data-step'), 10);

        var siblings = step.querySelectorAll('.funnel-option');
        siblings.forEach(function (sib) {
          sib.classList.remove('selected');
        });

        this.classList.add('selected');

        var value = this.getAttribute('data-value');
        if (stepNum >= 1 && stepNum <= 6) {
          funnelData[funnelKeys[stepNum - 1]] = value;
        }

        setTimeout(function () {
          nextStep();
        }, 400);
      });
    });

    // --- Back Buttons ---
    var backButtons = funnelStepsContainer.querySelectorAll('.funnel-back');
    backButtons.forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        prevStep();
      });
    });

    // --- Form Submit (Step 7) ---
    var funnelForm = document.getElementById('funnelForm');
    if (funnelForm) {
      funnelForm.addEventListener('submit', function (e) {
        e.preventDefault();

        var formData = new FormData(funnelForm);
        funnelData.fullName = formData.get('fullName') || '';
        funnelData.phone = formData.get('phone') || '';
        funnelData.email = formData.get('email') || '';
        funnelData.businessName = formData.get('businessName') || '';

        var submitBtn = funnelForm.querySelector('.funnel-submit');
        var originalText = submitBtn.textContent;
        submitBtn.textContent = 'Enviando...';
        submitBtn.disabled = true;

        var payload = new FormData();
        payload.append('_subject', 'nexus: RapiPlata - Lander - New Lead x ' + funnelData.businessName);
        payload.append('_replyto', funnelData.email);
        payload.append('_template', 'table');
        payload.append('_captcha', 'false');
        payload.append('Monto de Fondeo', funnelData.fundingAmount);
        payload.append('Ingreso Anual', funnelData.annualRevenue);
        payload.append('Tiempo del Negocio', funnelData.businessAge);
        payload.append('Puntaje de Crédito', funnelData.creditScore);
        payload.append('Uso de Fondos', funnelData.useOfFunds);
        payload.append('Industria', funnelData.industry);
        payload.append('Nombre Completo', funnelData.fullName);
        payload.append('Teléfono', funnelData.phone);
        payload.append('Correo', funnelData.email);
        payload.append('Nombre del Negocio', funnelData.businessName);

        fetch('https://formsubmit.co/ajax/vr@relfi.co', {
          method: 'POST',
          body: payload
        })
        .then(function (response) { return response.json(); })
        .then(function (data) {
          submitBtn.textContent = '\u2713 \u00a1Enviado! Te contactaremos pronto.';
          submitBtn.style.background = '#34c759';
          funnelForm.reset();
          setTimeout(function () {
            submitBtn.textContent = originalText;
            submitBtn.style.background = '';
            submitBtn.disabled = false;
            showStep(1, 'backward');
          }, 4000);
        })
        .catch(function (err) {
          console.error('FormSubmit error:', err);
          submitBtn.textContent = 'Error - revisa consola';
          submitBtn.style.background = '#ff3b30';
          setTimeout(function () {
            submitBtn.textContent = originalText;
            submitBtn.style.background = '';
            submitBtn.disabled = false;
          }, 4000);
        });
      });
    }

    updateProgress();
  }

  // --- Counter Animation (Trust Bar) ---
  var countersAnimated = false;
  var trustBar = document.getElementById('trustBar');

  function animateCounters() {
    if (countersAnimated) return;
    countersAnimated = true;

    var counters = document.querySelectorAll('.counter');
    counters.forEach(function (counter) {
      var target = parseInt(counter.getAttribute('data-target'), 10);
      var prefix = counter.getAttribute('data-prefix') || '';
      var suffix = counter.getAttribute('data-suffix') || '';
      var duration = 2000;
      var startTime = null;

      if (target === 0) {
        counter.textContent = prefix + '0' + suffix;
        return;
      }

      function updateCounter(timestamp) {
        if (!startTime) startTime = timestamp;
        var progress = Math.min((timestamp - startTime) / duration, 1);
        var easedProgress = 1 - Math.pow(1 - progress, 3);
        var current = Math.floor(easedProgress * target);

        counter.textContent = prefix + current.toLocaleString() + suffix;

        if (progress < 1) {
          requestAnimationFrame(updateCounter);
        } else {
          counter.textContent = prefix + target.toLocaleString() + suffix;
        }
      }

      requestAnimationFrame(updateCounter);
    });
  }

  if (trustBar && 'IntersectionObserver' in window) {
    var counterObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCounters();
            counterObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );
    counterObserver.observe(trustBar);
  }

  // --- FAQ Accordion ---
  var faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(function (item) {
    var question = item.querySelector('.faq-question');
    if (question) {
      question.addEventListener('click', function () {
        var isActive = item.classList.contains('active');
        faqItems.forEach(function (otherItem) {
          otherItem.classList.remove('active');
          var otherBtn = otherItem.querySelector('.faq-question');
          if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
        });
        if (!isActive) {
          item.classList.add('active');
          question.setAttribute('aria-expanded', 'true');
        }
      });
    }
  });

  // --- Sticky Mobile CTA ---
  var stickyCta = document.getElementById('stickyCta');
  var heroSection = document.getElementById('heroSection');

  if (stickyCta && heroSection) {
    function checkStickyCta() {
      var heroBottom = heroSection.getBoundingClientRect().bottom;
      if (heroBottom < 0) {
        stickyCta.classList.add('visible');
      } else {
        stickyCta.classList.remove('visible');
      }
    }
    window.addEventListener('scroll', checkStickyCta, { passive: true });
    checkStickyCta();
  }

  // --- Scroll to Funnel ---
  var scrollToFunnelBtns = document.querySelectorAll('.scroll-to-funnel');
  scrollToFunnelBtns.forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      var funnelCard = document.getElementById('funnelCard');
      if (funnelCard) {
        var offset = 100;
        var top = funnelCard.getBoundingClientRect().top + window.pageYOffset - offset;
        window.scrollTo({ top: top, behavior: 'smooth' });
      }
    });
  });

})();
