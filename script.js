(() => {
  'use strict';

  const DAY_RATE = 60;    // 2:00 PM (14) to 8:00 PM (20)
  const PRIME_RATE = 100; // 8:00 PM (20) to 2:00 AM (26)

  // --- Animated Gaming Motion Background (Canvas) ---
  function initGamingMotionBg() {
    const canvas = document.getElementById('gamingBgCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let pointerX = 0;
    let pointerY = 0;

    const symbols = ['△', '○', '×', '□'];
    const colors = [
      'rgba(255, 36, 66, 0.34)',
      'rgba(255, 92, 26, 0.28)',
      'rgba(225, 29, 72, 0.26)',
      'rgba(255, 255, 255, 0.16)'
    ];

    const particles = [];
    const PARTICLE_COUNT = 28;

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function createParticle(randomY = false) {
      const isSymbol = Math.random() < 0.48;
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : height + 30 + Math.random() * 80,
        vx: (Math.random() - 0.5) * 0.35,
        vy: -(0.35 + Math.random() * 0.75),
        size: isSymbol ? 14 + Math.random() * 14 : 1.5 + Math.random() * 2.5,
        isSymbol,
        symbol: symbols[Math.floor(Math.random() * symbols.length)],
        color: colors[Math.floor(Math.random() * colors.length)],
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.012,
        depth: 0.4 + Math.random() * 0.8
      };
    }

    resize();
    for (let i = 0; i < PARTICLE_COUNT; i += 1) {
      particles.push(createParticle(true));
    }

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', (e) => {
      pointerX = (e.clientX / Math.max(width, 1) - 0.5) * 24;
      pointerY = (e.clientY / Math.max(height, 1) - 0.5) * 18;
    }, { passive: true });

    let gridOffset = 0;

    function drawFrame() {
      ctx.clearRect(0, 0, width, height);

      // Subtle moving perspective gaming grid in lower half
      const horizonY = height * 0.52;
      const vanishX = width * 0.5 + pointerX * 0.8;
      ctx.save();
      ctx.strokeStyle = 'rgba(225, 29, 72, 0.13)';
      ctx.lineWidth = 1;

      const cols = 14;
      for (let i = -cols; i <= cols; i += 1) {
        const bottomX = vanishX + i * (width / 7);
        ctx.beginPath();
        ctx.moveTo(vanishX + i * 16, horizonY);
        ctx.lineTo(bottomX, height);
        ctx.stroke();
      }

      const rows = 9;
      for (let r = 0; r < rows; r += 1) {
        const progress = ((r / rows) + gridOffset) % 1;
        const eased = progress * progress;
        const y = horizonY + eased * (height - horizonY);
        ctx.strokeStyle = `rgba(225, 29, 72, ${(0.04 + eased * 0.15).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      ctx.restore();

      // Drifting PlayStation symbols & neon embers
      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        if (!prefersReduced) {
          p.x += p.vx;
          p.y += p.vy;
          p.angle += p.spin;
          if (p.y < -40) {
            particles[i] = createParticle(false);
          }
        }

        const drawX = p.x + pointerX * p.depth * 0.45;
        const drawY = p.y + pointerY * p.depth * 0.45;

        ctx.save();
        ctx.translate(drawX, drawY);
        ctx.rotate(p.angle);
        ctx.fillStyle = p.color;
        ctx.shadowColor = 'rgba(255, 36, 66, 0.55)';
        ctx.shadowBlur = p.isSymbol ? 12 : 8;

        if (p.isSymbol) {
          ctx.font = `700 ${p.size}px Cairo, sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(p.symbol, 0, 0);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (!prefersReduced) {
        gridOffset = (gridOffset + 0.0022) % 1;
        window.requestAnimationFrame(drawFrame);
      }
    }

    drawFrame();
  }

  initGamingMotionBg();

  // --- Mobile Drawer Toggle ---
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!isOpen));
      mobileDrawer.hidden = isOpen;
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        menuToggle.setAttribute('aria-expanded', 'false');
        mobileDrawer.hidden = true;
      });
    });
  }

  // --- Live Lounge Status (2 PM - 2 AM) ---
  function updateLiveStatus() {
    const now = new Date();
    const hour = now.getHours();
    const pill = document.getElementById('liveStatusPill');
    const statusText = document.getElementById('liveStatusText');
    const hudWindow = document.getElementById('hudCurrentWindow');
    const hudRate = document.getElementById('hudCurrentRate');
    const hudPerPerson = document.getElementById('hudPerPerson');
    const mobileStickyRate = document.getElementById('mobileStickyRate');

    if (!pill || !statusText) return;

    pill.classList.remove('is-prime', 'is-closed');

    if (hour >= 14 && hour < 20) {
      statusText.textContent = 'مفتوح الآن · 60 جنيه/ساعة';
      if (hudWindow) hudWindow.textContent = '2:00 م – 8:00 م';
      if (hudRate) hudRate.textContent = '60 جنيه / ساعة';
      if (hudPerPerson) hudPerPerson.textContent = '15 جنيه / للفرد';
      if (mobileStickyRate) mobileStickyRate.textContent = 'الآن: 60 ج/س';
    } else if (hour >= 20 || hour < 2) {
      pill.classList.add('is-prime');
      statusText.textContent = 'سهرة البرايم · 100 جنيه/ساعة';
      if (hudWindow) hudWindow.textContent = '8:00 م – 2:00 ص';
      if (hudRate) hudRate.textContent = '100 جنيه / ساعة';
      if (hudPerPerson) hudPerPerson.textContent = '25 جنيه / للفرد';
      if (mobileStickyRate) mobileStickyRate.textContent = 'الآن: 100 ج/س';
    } else {
      pill.classList.add('is-closed');
      statusText.textContent = 'نفتح 2:00 ظهراً · 60 جنيه/ساعة';
      if (hudWindow) hudWindow.textContent = 'يفتح 2:00 ظهراً';
      if (hudRate) hudRate.textContent = 'تبدأ من 60 جنيه/س';
      if (hudPerPerson) hudPerPerson.textContent = 'من 15 جنيه / للفرد';
      if (mobileStickyRate) mobileStickyRate.textContent = '60 / 100 جنيه';
    }
  }

  updateLiveStatus();
  setInterval(updateLiveStatus, 60000);

  // --- Game Library Filter & Search ---
  const filterTabs = document.querySelectorAll('.filter-tab');
  const gameSearch = document.getElementById('gameSearch');
  const gameCards = document.querySelectorAll('#gamesGrid .game-card');
  const noGamesMsg = document.getElementById('noGamesMsg');

  let activeCategory = 'all';

  function filterGames() {
    const query = (gameSearch?.value || '').trim().toLowerCase();
    let visibleCount = 0;

    gameCards.forEach((card) => {
      const categories = (card.dataset.category || '').split(' ');
      const titleText = (card.dataset.title || '') + ' ' + card.textContent.toLowerCase();
      const matchesCat = activeCategory === 'all' || categories.includes(activeCategory);
      const matchesQuery = !query || titleText.includes(query);

      const show = matchesCat && matchesQuery;
      card.hidden = !show;
      if (show) visibleCount += 1;
    });

    if (noGamesMsg) {
      noGamesMsg.hidden = visibleCount > 0;
    }
  }

  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      filterTabs.forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      activeCategory = tab.dataset.filter || 'all';
      filterGames();
    });
  });

  if (gameSearch) {
    gameSearch.addEventListener('input', filterGames);
  }

  // --- Interactive Price Calculator & Booking ---
  const startTimeSelect = document.getElementById('startTime');
  const durationSelect = document.getElementById('durationHours');
  const playerBtns = document.querySelectorAll('.player-btn');
  const gameChoiceSelect = document.getElementById('gameChoice');
  const bookingForm = document.getElementById('bookingForm');

  const sumTimeRange = document.getElementById('sumTimeRange');
  const sumPlayers = document.getElementById('sumPlayers');
  const sumDayHours = document.getElementById('sumDayHours');
  const sumPrimeHours = document.getElementById('sumPrimeHours');
  const sumTotal = document.getElementById('sumTotal');
  const sumSplit = document.getElementById('sumSplit');
  const sumNote = document.getElementById('sumNote');

  let selectedPlayers = 2;

  function formatHourAr(h24) {
    const normalized = h24 % 24;
    const suffix = normalized >= 12 ? 'م' : 'ص';
    const h12 = normalized % 12 === 0 ? 12 : normalized % 12;
    return `${h12}:00 ${suffix}`;
  }

  function formatPlayersLabel(count) {
    if (count === 1) return 'لاعب واحد (نفس السعر)';
    if (count === 2) return '2 لاعبين (نفس السعر)';
    return `${count} لاعبين (نفس السعر)`;
  }

  function calculateSession() {
    const startHour = parseInt(startTimeSelect?.value || '20', 10);
    const requestedDuration = parseInt(durationSelect?.value || '2', 10);

    // Clamp end hour at 2:00 AM (26)
    const maxHoursOpen = Math.max(1, 26 - startHour);
    const effectiveHours = Math.min(requestedDuration, maxHoursOpen);

    let dayHours = 0;
    let primeHours = 0;

    for (let i = 0; i < effectiveHours; i += 1) {
      const h = startHour + i;
      if (h >= 14 && h < 20) {
        dayHours += 1;
      } else {
        primeHours += 1;
      }
    }

    const dayCost = dayHours * DAY_RATE;
    const primeCost = primeHours * PRIME_RATE;
    const totalCost = dayCost + primeCost;
    const perPerson = Math.round((totalCost / selectedPlayers) * 10) / 10;

    const timeRangeText = `${formatHourAr(startHour)} – ${formatHourAr(startHour + effectiveHours)}`;

    if (sumTimeRange) sumTimeRange.textContent = timeRangeText;
    if (sumPlayers) sumPlayers.textContent = formatPlayersLabel(selectedPlayers);
    if (sumDayHours) sumDayHours.textContent = `${dayHours} ساعة · ${dayCost} جنيه`;
    if (sumPrimeHours) sumPrimeHours.textContent = `${primeHours} ساعة · ${primeCost} جنيه`;
    if (sumTotal) sumTotal.innerHTML = `${totalCost} <span>جنيه</span>`;
    if (sumSplit) sumSplit.textContent = `${perPerson} جنيه / للفرد`;
    if (sumNote) {
      if (requestedDuration > maxHoursOpen) {
        sumNote.textContent = `صالة PS Mahala تغلق الساعة 2:00 صباحاً، لذلك تم ضبط الجلسة على ${effectiveHours} ساعة حتى الإغلاق.`;
      } else {
        sumNote.textContent = 'يشمل حتى 4 أذرع تحكم ودخول كامل لألعاب GTA 6 و FIFA و EA Sports والمزيد.';
      }
    }

    return {
      startHour,
      effectiveHours,
      dayHours,
      primeHours,
      totalCost,
      perPerson,
      timeRangeText
    };
  }

  playerBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      playerBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      selectedPlayers = parseInt(btn.dataset.players || '2', 10);
      calculateSession();
    });
  });

  startTimeSelect?.addEventListener('change', calculateSession);
  durationSelect?.addEventListener('change', calculateSession);

  // Pre-select links from flagship / pricing cards
  document.querySelectorAll('[data-preselect-game]').forEach((link) => {
    link.addEventListener('click', () => {
      const game = link.getAttribute('data-preselect-game');
      if (gameChoiceSelect && game) {
        gameChoiceSelect.value = game;
      }
    });
  });

  document.querySelectorAll('[data-preselect-time]').forEach((link) => {
    link.addEventListener('click', () => {
      const t = link.getAttribute('data-preselect-time');
      if (startTimeSelect && t) {
        startTimeSelect.value = String(parseInt(t, 10));
        calculateSession();
      }
    });
  });

  calculateSession();

  // --- Digital Gaming Pass Modal ---
  const ticketModal = document.getElementById('ticketModal');
  const ticketCode = document.getElementById('ticketCode');
  const ticketDetails = document.getElementById('ticketDetails');
  const closeModalBtn = document.getElementById('closeModal');
  const doneTicketBtn = document.getElementById('doneTicketBtn');
  const copyTicketBtn = document.getElementById('copyTicketBtn');

  let lastPassSummary = '';

  function closeTicket() {
    if (ticketModal) ticketModal.hidden = true;
  }

  closeModalBtn?.addEventListener('click', closeTicket);
  doneTicketBtn?.addEventListener('click', closeTicket);
  ticketModal?.addEventListener('click', (e) => {
    if (e.target === ticketModal) closeTicket();
  });

  bookingForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const calc = calculateSession();
    const playerName = (document.getElementById('playerName')?.value || 'لاعب').trim();
    const playerPhone = (document.getElementById('playerPhone')?.value || '').trim();
    const game = gameChoiceSelect?.value || 'EA Sports FC / FIFA';
    const code = `#PSM-${Math.floor(1000 + Math.random() * 9000)}`;

    if (ticketCode) ticketCode.textContent = code;
    if (ticketDetails) {
      ticketDetails.innerHTML = `
        <div class="ticket-line"><span>الاسم</span><strong>${escapeHtml(playerName)}</strong></div>
        <div class="ticket-line"><span>الموبايل</span><strong>${escapeHtml(playerPhone)}</strong></div>
        <div class="ticket-line"><span>اللعبة</span><strong>${escapeHtml(game)}</strong></div>
        <div class="ticket-line"><span>الموعد</span><strong>${calc.timeRangeText} (${calc.effectiveHours} ساعة)</strong></div>
        <div class="ticket-line"><span>عدد اللاعبين</span><strong>${selectedPlayers}</strong></div>
        <div class="ticket-line"><span>الإجمالي</span><strong>${calc.totalCost} جنيه (${calc.perPerson} ج/فرد)</strong></div>
      `;
    }

    lastPassSummary =
      `تذكرة حجز PS Mahala ${code}\n` +
      `الاسم: ${playerName}\n` +
      `الموبايل: ${playerPhone}\n` +
      `اللعبة: ${game}\n` +
      `الموعد: ${calc.timeRangeText} (${calc.effectiveHours} ساعة)\n` +
      `عدد اللاعبين: ${selectedPlayers}\n` +
      `الإجمالي: ${calc.totalCost} جنيه`;

    if (copyTicketBtn) copyTicketBtn.textContent = 'نسخ تفاصيل الحجز';
    if (ticketModal) ticketModal.hidden = false;
  });

  copyTicketBtn?.addEventListener('click', async () => {
    if (!lastPassSummary) return;
    try {
      await navigator.clipboard.writeText(lastPassSummary);
      copyTicketBtn.textContent = 'تم النسخ بنجاح!';
    } catch {
      copyTicketBtn.textContent = 'التذكرة جاهزة بالأعلى';
    }
  });

  function escapeHtml(str) {
    return str.replace(/[&<>"']/g, (m) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[m]));
  }
})();
