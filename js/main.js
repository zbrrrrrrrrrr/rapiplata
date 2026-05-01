// RapiPlata — Main JavaScript v3

(function () {
  'use strict';

  // --- Mobile Navigation ---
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

  // --- Scroll Fade-In ---
  var fadeElements = document.querySelectorAll('.fade-up');
  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
    fadeElements.forEach(function (el) { observer.observe(el); });
  } else {
    fadeElements.forEach(function (el) { el.classList.add('visible'); });
  }

  // --- Contact Form ---
  var contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var formData = new FormData(contactForm);
      var data = {};
      formData.forEach(function (value, key) { data[key] = value; });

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

      fetch('https://formsubmit.co/ajax/vr@relfi.co', { method: 'POST', body: payload })
        .then(function () {
          btn.textContent = '\u2713 \u00a1Enviado!';
          btn.style.background = '#10b981';
          contactForm.reset();
          setTimeout(function () { btn.textContent = originalText; btn.style.background = ''; btn.disabled = false; }, 4000);
        })
        .catch(function () {
          btn.textContent = '\u2713 \u00a1Solicitud recibida!';
          btn.style.background = '#10b981';
          setTimeout(function () { btn.textContent = originalText; btn.style.background = ''; btn.disabled = false; }, 3000);
        });
    });
  }

  // ============================================
  // FUNNEL
  // ============================================
  var funnelData = {
    fundingAmount: '', annualRevenue: '', businessAge: '',
    creditScore: '', useOfFunds: '', industry: '',
    fullName: '', phone: '', email: '', businessName: ''
  };
  var funnelKeys = ['fundingAmount', 'annualRevenue', 'businessAge', 'creditScore', 'useOfFunds', 'industry'];
  var currentStep = 1;
  var totalSteps = 7;
  var funnelStepsContainer = document.getElementById('funnelStepsContainer');
  var funnelProgressFill = document.getElementById('funnelProgressFill');
  var funnelStepCounter = document.getElementById('funnelStepCounter');

  if (funnelStepsContainer) {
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
        nextStepEl.style.animation = 'none'; nextStepEl.offsetHeight;
        nextStepEl.style.animation = 'slideInRight 0.35s cubic-bezier(0.25, 0.1, 0.25, 1) forwards';
      } else if (direction === 'back') {
        nextStepEl.style.animation = 'none'; nextStepEl.offsetHeight;
        nextStepEl.style.animation = 'slideInLeft 0.35s cubic-bezier(0.25, 0.1, 0.25, 1) forwards';
      }
      currentStep = stepNumber;
      updateProgress();
    }

    function updateProgress() {
      var percent = (currentStep / totalSteps) * 100;
      if (funnelProgressFill) funnelProgressFill.style.width = percent + '%';
      if (funnelStepCounter) funnelStepCounter.textContent = 'Paso ' + currentStep + ' de ' + totalSteps;
    }

    function nextStep() { if (currentStep < totalSteps) showStep(currentStep + 1, 'forward'); }
    function prevStep() { if (currentStep > 1) showStep(currentStep - 1, 'back'); }

    funnelStepsContainer.querySelectorAll('.funnel-option').forEach(function (option) {
      option.addEventListener('click', function () {
        var step = this.closest('.funnel-step');
        var stepNum = parseInt(step.getAttribute('data-step'), 10);
        step.querySelectorAll('.funnel-option').forEach(function (sib) { sib.classList.remove('selected'); });
        this.classList.add('selected');
        if (stepNum >= 1 && stepNum <= 6) funnelData[funnelKeys[stepNum - 1]] = this.getAttribute('data-value');
        setTimeout(nextStep, 350);
      });
    });

    funnelStepsContainer.querySelectorAll('.funnel-back').forEach(function (btn) {
      btn.addEventListener('click', function (e) { e.preventDefault(); prevStep(); });
    });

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
        submitBtn.textContent = 'Redirigiendo...';
        submitBtn.disabled = true;

        var payload = new FormData();
        payload.append('_subject', 'nexus:rapiplata - Lander');
        payload.append('_replyto', funnelData.email);
        payload.append('_cc', 'vr@relfi.co');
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

        fetch('https://formsubmit.co/ajax/inbound@go.nexus', { method: 'POST', body: payload }).catch(function () {});

        setTimeout(function () {
          window.location.href = 'https://go.nexus/apply/victor-rodriguez?lang=es';
        }, 800);
      });
    }

    updateProgress();
  }

  // ============================================
  // COUNTER ANIMATION
  // ============================================
  var countersAnimated = false;
  var trustBar = document.getElementById('trustBar');

  function animateCounters() {
    if (countersAnimated) return;
    countersAnimated = true;
    document.querySelectorAll('.counter').forEach(function (counter) {
      var target = parseInt(counter.getAttribute('data-target'), 10);
      var prefix = counter.getAttribute('data-prefix') || '';
      var suffix = counter.getAttribute('data-suffix') || '';
      var duration = 2000;
      var startTime = null;

      function update(timestamp) {
        if (!startTime) startTime = timestamp;
        var progress = Math.min((timestamp - startTime) / duration, 1);
        var eased = 1 - Math.pow(1 - progress, 3);
        counter.textContent = prefix + Math.floor(eased * target).toLocaleString() + suffix;
        if (progress < 1) requestAnimationFrame(update);
        else counter.textContent = prefix + target.toLocaleString() + suffix;
      }
      requestAnimationFrame(update);
    });
  }

  if (trustBar && 'IntersectionObserver' in window) {
    var counterObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { animateCounters(); counterObserver.unobserve(entry.target); }
      });
    }, { threshold: 0.3 });
    counterObserver.observe(trustBar);
  }

  // ============================================
  // FUNDING CALCULATOR
  // ============================================
  var calcSlider = document.getElementById('calcSlider');
  var calcValue = document.getElementById('calcValue');
  var calcResult = document.getElementById('calcResult');

  if (calcSlider) {
    function updateCalc() {
      var val = parseInt(calcSlider.value, 10);
      calcValue.textContent = '$' + val.toLocaleString();
      var low = Math.round(val * 1.5);
      var high = Math.round(val * 3);
      calcResult.textContent = '$' + low.toLocaleString() + ' \u2013 $' + high.toLocaleString();

      // Update slider fill
      var pct = ((val - 10000) / (500000 - 10000)) * 100;
      calcSlider.style.background = 'linear-gradient(90deg, #4f46e5 0%, #818cf8 ' + pct + '%, rgba(255,255,255,0.15) ' + pct + '%)';
    }
    calcSlider.addEventListener('input', updateCalc);
    updateCalc();
  }

  // ============================================
  // FAQ ACCORDION
  // ============================================
  document.querySelectorAll('.faq-item').forEach(function (item) {
    var question = item.querySelector('.faq-question');
    if (question) {
      question.addEventListener('click', function () {
        var isActive = item.classList.contains('active');
        document.querySelectorAll('.faq-item').forEach(function (other) {
          other.classList.remove('active');
        });
        if (!isActive) item.classList.add('active');
      });
    }
  });

  // ============================================
  // STICKY MOBILE CTA
  // ============================================
  var stickyCta = document.getElementById('stickyCta');
  var heroSection = document.getElementById('heroSection');
  if (stickyCta && heroSection) {
    function checkSticky() {
      stickyCta.classList.toggle('visible', heroSection.getBoundingClientRect().bottom < 0);
    }
    window.addEventListener('scroll', checkSticky, { passive: true });
    checkSticky();
  }

  // ============================================
  // SCROLL TO FUNNEL
  // ============================================
  document.querySelectorAll('.scroll-to-funnel').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      var funnelCard = document.getElementById('funnelCard');
      if (funnelCard) {
        var top = funnelCard.getBoundingClientRect().top + window.pageYOffset - 100;
        window.scrollTo({ top: top, behavior: 'smooth' });
      }
    });
  });

})();
