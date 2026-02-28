/**
 * WEBILC - Main JavaScript
 * Handles animations, interactions, and dynamic elements
 */

document.addEventListener('DOMContentLoaded', function () {
  // Initialize all modules
  initHeader();
  initScrollAnimations();
  initNumberCounters();
  initFAQ();
  initHeroCanvas();
  initSectionCanvases();
  initProcessJourney();
});

/**
 * Header - Sticky behavior with blur effect
 */
function initHeader() {
  const header = document.querySelector('.header');
  if (!header) return;

  let lastScroll = 0;
  let ticking = false;

  window.addEventListener('scroll', function () {
    if (!ticking) {
      requestAnimationFrame(function () {
        const currentScroll = window.pageYOffset;

        if (currentScroll > 50) {
          header.style.backgroundColor = 'rgba(244, 244, 244, 0.95)';
          header.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.05)';
        } else {
          header.style.backgroundColor = 'rgba(244, 244, 244, 0.85)';
          header.style.boxShadow = 'none';
        }

        lastScroll = currentScroll;
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
}

/**
 * Scroll Animations using Intersection Observer
 */
function initScrollAnimations() {
  const animatedElements = document.querySelectorAll('.animate-on-scroll, .animate-scale, .animate-fade');

  if (animatedElements.length === 0) return;

  const observerOptions = {
    root: null,
    rootMargin: '0px 0px -100px 0px',
    threshold: 0.1
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        // Add delay based on data attribute if present
        const delay = entry.target.dataset.delay || 0;
        setTimeout(() => {
          entry.target.classList.add('animated');
        }, delay * 1000);
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  animatedElements.forEach(el => observer.observe(el));
}

/**
 * Number Counter Animation
 */
function initNumberCounters() {
  const counters = document.querySelectorAll('[data-counter]');

  if (counters.length === 0) return;

  const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.5
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const counter = entry.target;
        animateCounter(counter);
        observer.unobserve(counter);
      }
    });
  }, observerOptions);

  counters.forEach(counter => observer.observe(counter));
}

function animateCounter(element) {
  const targetText = element.getAttribute('data-counter');
  const hasPlus = targetText.includes('+');
  const hasPercent = targetText.includes('%');
  const numericValue = parseInt(targetText.replace(/[^0-9]/g, ''), 10);

  if (isNaN(numericValue)) return;

  const duration = 2500;
  const startTime = performance.now();

  function updateCounter(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);

    // Easing function (ease-out-expo)
    const easeOut = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
    const currentValue = Math.floor(easeOut * numericValue);

    let displayValue = currentValue.toLocaleString();
    if (hasPlus) displayValue += '+';
    if (hasPercent) displayValue += '%';

    element.textContent = displayValue;

    if (progress < 1) {
      requestAnimationFrame(updateCounter);
    } else {
      // Ensure final value is exact
      let finalValue = numericValue.toLocaleString();
      if (hasPlus) finalValue += '+';
      if (hasPercent) finalValue += '%';
      element.textContent = finalValue;
    }
  }

  requestAnimationFrame(updateCounter);
}

/**
 * FAQ Accordion
 */
function initFAQ() {
  const faqItems = document.querySelectorAll('.faq-item');

  if (faqItems.length === 0) return;

  faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');

    question.addEventListener('click', () => {
      const isActive = item.classList.contains('active');

      // Close all other items
      faqItems.forEach(otherItem => {
        if (otherItem !== item) {
          otherItem.classList.remove('active');
        }
      });

      // Toggle current item
      item.classList.toggle('active', !isActive);
    });
  });
}

/**
 * Hero Canvas - Network/Node Animation
 */
function initHeroCanvas() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');

  // Check for touch device - reduce complexity on mobile
  const isTouchDevice = window.matchMedia('(pointer: coarse)').matches;

  let width, height;
  let nodes = [];
  let animationId;
  let isVisible = true;
  let mouseX = 0;
  let mouseY = 0;

  // Configuration
  const config = {
    nodeCount: isTouchDevice ? 25 : 50,
    connectionDistance: 180,
    nodeSpeed: 0.2,
    nodeRadius: 2.5,
    nodeOpacity: 0.12,
    lineOpacity: 0.08,
    mouseInfluence: 100
  };

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }

  function createNodes() {
    nodes = [];
    for (let i = 0; i < config.nodeCount; i++) {
      nodes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * config.nodeSpeed,
        vy: (Math.random() - 0.5) * config.nodeSpeed,
        originalVx: (Math.random() - 0.5) * config.nodeSpeed,
        originalVy: (Math.random() - 0.5) * config.nodeSpeed
      });
    }
  }

  function draw() {
    if (!isVisible) return;

    ctx.clearRect(0, 0, width, height);

    // Update and draw nodes
    nodes.forEach((node, i) => {
      // Update position
      node.x += node.vx;
      node.y += node.vy;

      // Bounce off edges with padding
      if (node.x < -50) node.x = width + 50;
      if (node.x > width + 50) node.x = -50;
      if (node.y < -50) node.y = height + 50;
      if (node.y > height + 50) node.y = -50;

      // Draw node with glow
      ctx.beginPath();
      ctx.arc(node.x, node.y, config.nodeRadius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(13, 13, 13, ${config.nodeOpacity})`;
      ctx.fill();

      // Draw glow
      const gradient = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, config.nodeRadius * 3);
      gradient.addColorStop(0, `rgba(13, 13, 13, ${config.nodeOpacity * 0.5})`);
      gradient.addColorStop(1, 'rgba(13, 13, 13, 0)');
      ctx.beginPath();
      ctx.arc(node.x, node.y, config.nodeRadius * 3, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();

      // Draw connections
      for (let j = i + 1; j < nodes.length; j++) {
        const other = nodes[j];
        const dx = node.x - other.x;
        const dy = node.y - other.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < config.connectionDistance) {
          const opacity = (1 - distance / config.connectionDistance) * config.lineOpacity;
          ctx.beginPath();
          ctx.moveTo(node.x, node.y);
          ctx.lineTo(other.x, other.y);
          ctx.strokeStyle = `rgba(13, 13, 13, ${opacity})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    });

    animationId = requestAnimationFrame(draw);
  }

  // Initialize
  resize();
  createNodes();
  draw();

  // Handle resize
  window.addEventListener('resize', () => {
    resize();
    createNodes();
  });

  // Pause when not visible (performance optimization)
  const visibilityObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      isVisible = entry.isIntersecting;
      if (isVisible && !animationId) {
        draw();
      }
    });
  }, { threshold: 0 });

  visibilityObserver.observe(canvas);

  // Cleanup on page hide
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      isVisible = false;
    } else {
      isVisible = true;
      if (!animationId) draw();
    }
  });
}

/**
 * Section Canvases - Mild Network Animation for all sections
 */
function initSectionCanvases() {
  const sections = document.querySelectorAll('.section[data-canvas]');

  sections.forEach(section => {
    const canvas = section.querySelector('.section-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const isTouchDevice = window.matchMedia('(pointer: coarse)').matches;

    let width, height;
    let nodes = [];
    let animationId;
    let isVisible = false;

    const config = {
      nodeCount: isTouchDevice ? 15 : 30,
      connectionDistance: 120,
      nodeSpeed: 0.1,
      nodeRadius: 1.5,
      nodeOpacity: 0.06,
      lineOpacity: 0.04
    };

    function resize() {
      width = canvas.width = section.offsetWidth;
      height = canvas.height = section.offsetHeight;
    }

    function createNodes() {
      nodes = [];
      for (let i = 0; i < config.nodeCount; i++) {
        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * config.nodeSpeed,
          vy: (Math.random() - 0.5) * config.nodeSpeed
        });
      }
    }

    function draw() {
      if (!isVisible) return;

      ctx.clearRect(0, 0, width, height);

      nodes.forEach((node, i) => {
        node.x += node.vx;
        node.y += node.vy;

        if (node.x < -30) node.x = width + 30;
        if (node.x > width + 30) node.x = -30;
        if (node.y < -30) node.y = height + 30;
        if (node.y > height + 30) node.y = -30;

        ctx.beginPath();
        ctx.arc(node.x, node.y, config.nodeRadius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(13, 13, 13, ${config.nodeOpacity})`;
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j++) {
          const other = nodes[j];
          const dx = node.x - other.x;
          const dy = node.y - other.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < config.connectionDistance) {
            const opacity = (1 - distance / config.connectionDistance) * config.lineOpacity;
            ctx.beginPath();
            ctx.moveTo(node.x, node.y);
            ctx.lineTo(other.x, other.y);
            ctx.strokeStyle = `rgba(13, 13, 13, ${opacity})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      });

      animationId = requestAnimationFrame(draw);
    }

    resize();
    createNodes();

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        isVisible = entry.isIntersecting;
        if (isVisible) {
          draw();
        } else {
          cancelAnimationFrame(animationId);
          animationId = null;
        }
      });
    }, { threshold: 0.1 });

    observer.observe(section);

    window.addEventListener('resize', () => {
      resize();
      createNodes();
    });
  });
}

/**
 * Process Journey - Animate line progress
 */
function initProcessJourney() {
  const journeyLine = document.querySelector('.process-journey-line-progress');
  const steps = document.querySelectorAll('.process-step-journey');

  if (!journeyLine || steps.length === 0) return;

  const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.2
  };

  let lineAnimated = false;

  const lineObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !lineAnimated) {
        lineAnimated = true;
        setTimeout(() => {
          journeyLine.classList.add('animated');
        }, 300);
        lineObserver.unobserve(entry.target);
      }
    });
  }, observerOptions);

  lineObserver.observe(journeyLine.parentElement);

  // Animate each step
  steps.forEach((step, index) => {
    const stepObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setTimeout(() => {
            step.classList.add('animated');
          }, index * 200);
          stepObserver.unobserve(step);
        }
      });
    }, { threshold: 0.3 });

    stepObserver.observe(step);
  });
}

/**
 * Form Validation
 */
function validateForm(form) {
  const inputs = form.querySelectorAll('input[required], textarea[required]');
  let isValid = true;

  inputs.forEach(input => {
    if (!input.value.trim()) {
      isValid = false;
      input.classList.add('error');
      input.style.borderColor = '#e74c3c';
    } else {
      input.classList.remove('error');
      input.style.borderColor = '';
    }

    // Email validation
    if (input.type === 'email' && input.value) {
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(input.value)) {
        isValid = false;
        input.classList.add('error');
        input.style.borderColor = '#e74c3c';
      }
    }
  });

  return isValid;
}

// Add form validation to contact forms
document.querySelectorAll('.contact-form').forEach(form => {
  form.addEventListener('submit', function (e) {
    e.preventDefault();

    if (validateForm(form)) {
      // Show loading state
      const submitBtn = form.querySelector('button[type="submit"]');
      const originalText = submitBtn.textContent;

      submitBtn.textContent = 'Sending...';
      submitBtn.disabled = true;

      // Collect form data
      const formData = new FormData(form);
      const data = Object.fromEntries(formData.entries());

      // Add FormSubmit configurations
      data._captcha = "false";
      data._subject = "New Contact from Webilc Website";

      // Send to FormSubmit
      fetch("https://formsubmit.co/ajax/sales@webilc.com", {
        method: "POST",
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(data)
      })
        .then(response => response.json())
        .then(result => {
          // Show success message
          submitBtn.textContent = 'Message Sent!';
          submitBtn.style.backgroundColor = '#27ae60';

          setTimeout(() => {
            submitBtn.textContent = originalText;
            submitBtn.style.backgroundColor = '';
            submitBtn.disabled = false;
            form.reset();
          }, 3000);
        })
        .catch(error => {
          console.error('Error:', error);
          submitBtn.textContent = 'Error sending message';
          submitBtn.style.backgroundColor = '#e74c3c';

          setTimeout(() => {
            submitBtn.textContent = originalText;
            submitBtn.style.backgroundColor = '';
            submitBtn.disabled = false;
          }, 3000);
        });
    }
  });
});

/**
 * Smooth scroll for anchor links
 */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const targetId = this.getAttribute('href');
    if (targetId === '#') return;

    const targetElement = document.querySelector(targetId);
    if (targetElement) {
      e.preventDefault();
      targetElement.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  });
});

/**
 * Parallax effect for decorative elements
 */
function initParallax() {
  const parallaxElements = document.querySelectorAll('[data-parallax]');

  if (parallaxElements.length === 0) return;

  let ticking = false;

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const scrollY = window.pageYOffset;

        parallaxElements.forEach(el => {
          const speed = parseFloat(el.dataset.parallax) || 0.1;
          const yPos = scrollY * speed;
          el.style.transform = `translateY(${yPos}px)`;
        });

        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
}

initParallax();
