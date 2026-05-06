(() => {
  'use strict';

  // Zoom control: chặn pinch-zoom toàn site, nhưng ALLOW khi lightbox album mở.
  // viewport meta handled in open()/close() để iOS tuân thủ.
  const viewportMeta = document.querySelector('meta[name="viewport"]');
  const VIEWPORT_LOCKED  = 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover';
  const VIEWPORT_ZOOMABLE = 'width=device-width, initial-scale=1.0, maximum-scale=5.0, user-scalable=yes, viewport-fit=cover';
  const isLightboxOpen = () => {
    const lb = document.getElementById('lightbox');
    return lb && lb.classList.contains('is-open');
  };
  document.addEventListener('gesturestart', (e) => {
    if (isLightboxOpen()) return;
    e.preventDefault();
  }, { passive: false });
  document.addEventListener('gesturechange', (e) => {
    if (isLightboxOpen()) return;
    e.preventDefault();
  }, { passive: false });

  // ============================================================
  // GOOGLE SHEETS CONFIG
  // ------------------------------------------------------------
  // Paste "Publish to web → CSV" URLs cho từng tab trong file
  // MOONVILLA_ADMIN.md. Nếu trống, site dùng dữ liệu fallback
  // trong file này (xem biến FALLBACK bên dưới).
  // ============================================================
  const SHEETS_CONFIG = {
    bookedDates: '', // Tab "LichTrong"
    prices:      '', // Tab "BangGia"
    contact:     '', // Tab "LienHe"
    gallery:     '', // Tab "Gallery"
    hero:        '', // Tab "HeroBanner"
    videos:      '', // Tab "Video"
    blog:        '', // Tab "Blog" (dùng bởi build-blog.js — không fetch client-side)
    faq:         '', // Tab "FAQ" (dùng bởi Cloudflare Worker — không fetch client-side)
  };

  // Capture mode — disables animation & fixes viewport-height elements
  const captureMode = new URLSearchParams(location.search).has('capture');
  if (captureMode) document.documentElement.classList.add('is-capture');

  // ============================================================
  // CSV FETCH + PARSE UTILITIES
  // ============================================================
  const parseCSV = (text) => {
    // Minimal CSV parser: handles quoted fields with commas.
    const rows = [];
    let row = [], field = '', inQuotes = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i], next = text[i + 1];
      if (inQuotes) {
        if (ch === '"' && next === '"') { field += '"'; i++; }
        else if (ch === '"') { inQuotes = false; }
        else { field += ch; }
      } else {
        if (ch === '"') { inQuotes = true; }
        else if (ch === ',') { row.push(field); field = ''; }
        else if (ch === '\n' || ch === '\r') {
          if (field !== '' || row.length) { row.push(field); rows.push(row); }
          row = []; field = '';
          if (ch === '\r' && next === '\n') i++;
        } else { field += ch; }
      }
    }
    if (field !== '' || row.length) { row.push(field); rows.push(row); }
    return rows;
  };

  const fetchCSV = async (url) => {
    if (!url) return null;
    try {
      const res = await fetch(url, { cache: 'no-store' });
      if (!res.ok) return null;
      return parseCSV(await res.text());
    } catch (err) {
      console.warn('[sheets] fetch failed:', err);
      return null;
    }
  };

  // Convert rows (after header) into array of objects keyed by header row
  const rowsToObjects = (rows) => {
    if (!rows || rows.length < 2) return [];
    const headers = rows[0].map(h => (h || '').trim().toLowerCase());
    return rows.slice(1)
      .filter(r => r.some(c => (c || '').trim() !== ''))
      .map(r => {
        const obj = {};
        headers.forEach((h, i) => { obj[h] = (r[i] || '').trim(); });
        return obj;
      });
  };

  // ============================================================
  // FALLBACK DATA — dùng khi Google Sheets chưa được cấu hình
  // ============================================================
  let bookedDates = new Set([
    '2026-04-18', '2026-04-19',
    '2026-04-25', '2026-04-26', '2026-04-27',
    '2026-04-30', '2026-05-01', '2026-05-02', '2026-05-03',
    '2026-05-16', '2026-05-17',
    '2026-06-06', '2026-06-07',
    '2026-06-13', '2026-06-14',
    '2026-07-11', '2026-07-12',
    '2026-07-25', '2026-07-26',
    '2026-08-15', '2026-08-16',
    '2026-08-29', '2026-08-30',
    '2026-09-02', '2026-09-03',
    '2026-10-10', '2026-10-11',
    '2026-11-21', '2026-11-22',
    '2026-12-24', '2026-12-25',
    '2026-12-31', '2027-01-01', '2027-01-02',
  ]);

  // Re-render hook for calendar — gán bởi calendar block, gọi sau khi data đổi
  let rerenderCalendar = () => {};

  // ======= MOBILE MENU =======
  const toggle = document.querySelector('.nav__toggle');
  const menu = document.querySelector('.nav__menu');
  const backdrop = document.querySelector('.nav__backdrop');
  if (toggle && menu) {
    const closeMenu = () => {
      menu.classList.remove('is-open');
      toggle.classList.remove('is-active');
      if (backdrop) backdrop.classList.remove('is-visible');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    };
    const openMenu = () => {
      menu.classList.add('is-open');
      toggle.classList.add('is-active');
      if (backdrop) backdrop.classList.add('is-visible');
      toggle.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
    };
    toggle.addEventListener('click', () => {
      menu.classList.contains('is-open') ? closeMenu() : openMenu();
    });
    if (backdrop) backdrop.addEventListener('click', closeMenu);
    menu.querySelectorAll('a').forEach(a =>
      a.addEventListener('click', closeMenu)
    );
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu.classList.contains('is-open')) closeMenu();
    });
  }

  // ======= HERO CAROUSEL =======
  const hero = document.querySelector('.hero');
  if (hero) {
    const slides = hero.querySelectorAll('.hero__bg img');
    const dots = hero.querySelectorAll('.hero__dots button');
    const prev = hero.querySelector('.hero__arrow--prev');
    const next = hero.querySelector('.hero__arrow--next');
    const count = slides.length;
    let idx = 0;
    let timer = null;
    const INTERVAL = 6000;

    const show = (i) => {
      idx = ((i % count) + count) % count;
      slides.forEach((s, n) => s.classList.toggle('is-active', n === idx));
      dots.forEach((d, n) => d.classList.toggle('is-active', n === idx));
    };
    const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
    const start = () => {
      stop();
      if (count > 1 && !captureMode) timer = setInterval(() => show(idx + 1), INTERVAL);
    };
    const restart = () => { start(); };

    if (prev) prev.addEventListener('click', () => { show(idx - 1); restart(); });
    if (next) next.addEventListener('click', () => { show(idx + 1); restart(); });
    dots.forEach((d, n) => d.addEventListener('click', () => { show(n); restart(); }));

    // Pause auto-play when hovering
    hero.addEventListener('mouseenter', stop);
    hero.addEventListener('mouseleave', start);

    // Keyboard navigation (disabled when lightbox is open)
    document.addEventListener('keydown', (e) => {
      const lb = document.getElementById('lightbox');
      if (lb && lb.classList.contains('is-open')) return;
      if (e.key === 'ArrowLeft') { show(idx - 1); restart(); }
      else if (e.key === 'ArrowRight') { show(idx + 1); restart(); }
    });

    show(0);
    start();
  }

  // ======= SCROLL REVEAL =======
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reveals = document.querySelectorAll('.reveal');

  if (captureMode || prefersReduced || !('IntersectionObserver' in window)) {
    reveals.forEach(el => el.classList.add('is-visible'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
    reveals.forEach(el => io.observe(el));
  }

  // ======= LIGHTBOX =======
  // Gallery data — ảnh webp 2026 trong images/webp/2026/
  const LOCAL_BASE = 'images/webp/2026/';
  // Helper: sinh array "{prefix}-01.webp" ... "{prefix}-NN.webp"
  const gen = (prefix, count, start = 1) =>
    Array.from({ length: count }, (_, i) =>
      `${prefix}-${String(start + i).padStart(2, '0')}.webp`);
  const galleries = {
    pool: {
      title: 'Bể bơi vô cực 120m² & Thác nước',
      images: gen('pool/be-boi-vo-cuc-120m2-thac-nuoc', 20),
    },
    bedroom: {
      title: '8 Phòng ngủ & Nội thất 5*',
      images: gen('phong-ngu/phong-ngu', 16),
    },
    bbq: {
      title: 'BBQ Sân vườn 800m²',
      images: gen('bbq/bbq', 35),
    },
    karaoke: {
      title: 'Không gian giải trí & Ăn uống',
      images: gen('khoanh-khac/khoanh-khac-tai-moon-villa', 19),
    },
    mountain: {
      title: 'View núi & Sân golf Tam Đảo',
      images: [
        ...gen('view/view-nui-san-golf-tam-dao', 3),
        ...gen('xe-dien/xe-dien-san-golf', 3),
      ],
    },
    architecture: {
      title: 'Kiến trúc tối giản 5*',
      images: gen('kien-truc/kien-truc-toi-gian-5', 20),
    },
    teambuilding: {
      title: 'Team Building & Lửa trại',
      images: [
        ...gen('teambuilding/team-building-lua-trai', 12),
        ...gen('training/training-dao-tao', 8),
      ],
    },
    events: {
      title: 'Tổ chức sự kiện chuyên nghiệp',
      images: [
        ...gen('events/to-chuc-su-kien-chuyen-nghiep', 12),
        ...gen('giang-sinh/giang-sinh', 8),
      ],
    },
  };
  const imgUrl = (relPath) => `${LOCAL_BASE}${relPath}`;

  const lightbox = document.getElementById('lightbox');
  if (lightbox) {
    const imageEl = lightbox.querySelector('.lightbox__image');
    const captionEl = lightbox.querySelector('.lightbox__caption');
    const currentEl = lightbox.querySelector('.lightbox__current');
    const totalEl = lightbox.querySelector('.lightbox__total');
    const closeBtn = lightbox.querySelector('.lightbox__close');
    const prevBtn = lightbox.querySelector('.lightbox__arrow--prev');
    const nextBtn = lightbox.querySelector('.lightbox__arrow--next');

    let currentGallery = null;
    let currentIndex = 0;

    const preload = (ids) => {
      ids.forEach((id) => {
        const img = new Image();
        img.src = imgUrl(id);
      });
    };

    const show = (index) => {
      if (!currentGallery) return;
      const imgs = currentGallery.images;
      currentIndex = ((index % imgs.length) + imgs.length) % imgs.length;
      lightbox.classList.add('is-loading');
      const newImg = new Image();
      newImg.onload = () => {
        imageEl.src = newImg.src;
        imageEl.alt = currentGallery.title;
        lightbox.classList.remove('is-loading');
      };
      newImg.src = imgUrl(imgs[currentIndex]);
      captionEl.textContent = currentGallery.title;
      currentEl.textContent = String(currentIndex + 1);
      totalEl.textContent = String(imgs.length);
      // Hide arrows if only 1 image
      const multi = imgs.length > 1;
      prevBtn.style.display = multi ? '' : 'none';
      nextBtn.style.display = multi ? '' : 'none';
    };

    const isMobileVp = () => window.matchMedia('(max-width: 720px)').matches;

    const renderVertical = (gallery) => {
      const figure = lightbox.querySelector('.lightbox__figure');
      let vlist = figure.querySelector('.lightbox__vlist');
      if (!vlist) {
        vlist = document.createElement('div');
        vlist.className = 'lightbox__vlist';
        figure.appendChild(vlist);
      } else {
        vlist.innerHTML = '';
      }
      const title = document.createElement('h3');
      title.className = 'lightbox__vtitle';
      title.textContent = gallery.title;
      vlist.appendChild(title);
      gallery.images.forEach((id, i) => {
        const img = document.createElement('img');
        img.className = 'lightbox__vimage';
        img.src = imgUrl(id);
        img.alt = `${gallery.title} — ảnh ${i + 1}`;
        vlist.appendChild(img);
      });
    };

    const open = (key) => {
      if (!galleries[key]) return;
      currentGallery = galleries[key];
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      // Cho phép pinch-zoom ảnh trong lightbox
      if (viewportMeta) viewportMeta.content = VIEWPORT_ZOOMABLE;
      if (isMobileVp()) {
        lightbox.classList.add('lightbox--vertical');
        renderVertical(currentGallery);
        requestAnimationFrame(() => { lightbox.scrollTop = 0; });
      } else {
        preload(currentGallery.images);
        show(0);
      }
    };

    const close = () => {
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      // Khoá lại zoom khi ra khỏi lightbox
      if (viewportMeta) viewportMeta.content = VIEWPORT_LOCKED;
      setTimeout(() => {
        if (!lightbox.classList.contains('is-open')) {
          lightbox.classList.remove('lightbox--vertical');
          const vlist = lightbox.querySelector('.lightbox__vlist');
          if (vlist) vlist.innerHTML = '';
          imageEl.src = '';
          currentGallery = null;
        }
      }, 400);
    };

    // Wire feature buttons
    document.querySelectorAll('.feature[data-gallery]').forEach((btn) => {
      btn.addEventListener('click', () => open(btn.dataset.gallery));
    });

    // Modal controls
    closeBtn.addEventListener('click', close);
    prevBtn.addEventListener('click', () => show(currentIndex - 1));
    nextBtn.addEventListener('click', () => show(currentIndex + 1));

    // Click outside the figure closes
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) close();
    });

    // Keyboard: ESC closes, arrows navigate
    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      else if (!lightbox.classList.contains('lightbox--vertical')) {
        if (e.key === 'ArrowLeft') show(currentIndex - 1);
        else if (e.key === 'ArrowRight') show(currentIndex + 1);
      }
    });

    // Touch swipe on mobile (desktop mode only — vertical mode uses native scroll)
    let touchStartX = 0;
    lightbox.addEventListener('touchstart', (e) => {
      touchStartX = e.touches[0].clientX;
    }, { passive: true });
    lightbox.addEventListener('touchend', (e) => {
      if (lightbox.classList.contains('lightbox--vertical')) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 50) show(currentIndex + (dx < 0 ? 1 : -1));
    }, { passive: true });
  }

  // ======= AUTO-ROTATE: FEATURE CARDS + GALLERY =======
  if (!captureMode && !prefersReduced) {
    const FEATURE_MS = 4500;
    const GALLERY_MS = 5200;

    const makeSlideshow = (wrap, filenames, startDelay, intervalMs, hoverTarget) => {
      if (!wrap || !filenames || filenames.length < 2) return;
      const firstImg = wrap.querySelector('img');
      if (!firstImg) return;

      wrap.classList.add('js-slideshow');
      firstImg.classList.add('is-active');
      const existingSrc = (firstImg.getAttribute('src') || '').split('/').pop();
      filenames.forEach((fn) => {
        if (fn === existingSrc) return;
        const im = document.createElement('img');
        im.src = imgUrl(fn);
        im.alt = firstImg.alt || '';
        im.loading = 'lazy';
        im.decoding = 'async';
        wrap.appendChild(im);
      });

      const slides = wrap.querySelectorAll('img');
      if (slides.length < 2) return;

      let curr = 0;
      let intervalId = null;
      let pendingStart = null;
      let didStagger = false;

      const advance = () => {
        slides[curr].classList.remove('is-active');
        curr = (curr + 1) % slides.length;
        slides[curr].classList.add('is-active');
      };
      const start = () => {
        if (intervalId || pendingStart) return;
        const begin = () => {
          pendingStart = null;
          intervalId = setInterval(advance, intervalMs);
        };
        if (!didStagger) {
          didStagger = true;
          pendingStart = setTimeout(begin, startDelay);
        } else {
          begin();
        }
      };
      const stop = () => {
        if (pendingStart) { clearTimeout(pendingStart); pendingStart = null; }
        if (intervalId) { clearInterval(intervalId); intervalId = null; }
      };

      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) start();
            else stop();
          });
        }, { threshold: 0.2 });
        io.observe(wrap);
      } else {
        start();
      }

      const target = hoverTarget || wrap;
      target.addEventListener('mouseenter', stop);
      target.addEventListener('mouseleave', start);
    };

    document.querySelectorAll('.feature[data-gallery]').forEach((card, i) => {
      const key = card.dataset.gallery;
      const data = galleries[key];
      if (!data) return;
      const wrap = card.querySelector('.feature__img');
      makeSlideshow(wrap, data.images, i * 550, FEATURE_MS, card);
    });

    const galleryPools = [
      ['banner2.jpg', '387130820_310537228388043_7185651664563429947_n.jpg', '401537355_329731323135300_4628194719568078965_n.jpg', 'banner3.jpg'],
      ['398288191_321874287254337_5430818554572941156_n.jpg', '400776711_326192576822508_4642470122456655472_n.jpg', '400776260_326192506822515_1949987160456842644_n.jpg'],
      ['400771147_326190546822711_1378535367121786747_n.jpg', '398237569_321874180587681_5562805808560047629_n.jpg', '398251463_321874280587671_2480883306801574804_n.jpg', '398226628_321874110587688_3191782800865838403_n.jpg'],
      ['401564383_329731129801986_3167662311114462909_n.jpg', '400642925_326192453489187_443495636465290868_n.jpg', '399634897_329731343135298_4972174932153682533_n.jpg'],
      ['399629083_329730826468683_7778174579508223972_n.jpg', '399548327_326190593489373_603515740155264802_n.jpg', '400617505_326192476822518_5089368522755915088_n.jpg', '399262789_326190616822704_7315574097219789082_n.jpg'],
      ['400609791_326192426822523_7750323712065163956_n.jpg', '401581852_329731179801981_823091000179161251_n.jpg', '399686492_329731219801977_2438436509385149628_n.jpg', '401588898_329730819802017_1478715400851525336_n.jpg'],
    ];
    document.querySelectorAll('.gallery figure').forEach((fig, i) => {
      if (!galleryPools[i]) return;
      makeSlideshow(fig, galleryPools[i], i * 420, GALLERY_MS, fig);
    });
  }

  // ======= CALENDAR =======
  const calendarEl = document.querySelector('.calendar');
  if (calendarEl) {
    const grid = calendarEl.querySelector('#calendar-grid');
    const titleEl = calendarEl.querySelector('.calendar__title');
    const navButtons = calendarEl.querySelectorAll('.calendar__nav');
    const prevBtn = navButtons[0];
    const nextBtn = navButtons[1];

    // `bookedDates` comes from outer scope — reassignable after Sheets fetch
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let currentYear = today.getFullYear();
    let currentMonth = today.getMonth();

    const pad = (n) => String(n).padStart(2, '0');
    const keyOf = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;

    const render = () => {
      titleEl.textContent = `Tháng ${currentMonth + 1} ${currentYear}`;
      grid.innerHTML = '';

      const firstDay = new Date(currentYear, currentMonth, 1).getDay();
      const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

      for (let i = 0; i < firstDay; i++) {
        grid.insertAdjacentHTML('beforeend', '<div class="day day--empty"></div>');
      }

      for (let d = 1; d <= daysInMonth; d++) {
        const date = new Date(currentYear, currentMonth, d);
        const weekday = date.getDay();
        const isWeekend = weekday === 0 || weekday === 6;
        const isPast = date < today;
        const isBooked = bookedDates.has(keyOf(currentYear, currentMonth, d));
        const isToday = date.getTime() === today.getTime();

        let cls = 'day';
        if (isPast && !isToday) cls += ' day--past';
        else if (isBooked) cls += ' day--booked';
        else if (isWeekend) cls += ' day--weekend';
        else cls += ' day--free';
        if (isToday) cls += ' day--selected';

        grid.insertAdjacentHTML('beforeend', `<div class="${cls}">${d}</div>`);
      }

      // Disable prev when already in current month (don't let users browse the past)
      const atCurrent =
        currentYear === today.getFullYear() && currentMonth === today.getMonth();
      prevBtn.disabled = atCurrent;
      prevBtn.classList.toggle('is-disabled', atCurrent);
    };

    prevBtn.addEventListener('click', () => {
      if (prevBtn.disabled) return;
      if (currentMonth === 0) {
        currentMonth = 11;
        currentYear--;
      } else {
        currentMonth--;
      }
      render();
    });

    nextBtn.addEventListener('click', () => {
      if (currentMonth === 11) {
        currentMonth = 0;
        currentYear++;
      } else {
        currentMonth++;
      }
      render();
    });

    rerenderCalendar = render;
    render();
  }

  // ============================================================
  // DYNAMIC CONTENT LOADER — fetch Google Sheets và áp lên DOM
  // ============================================================
  const setText = (selector, value) => {
    if (!value) return;
    document.querySelectorAll(selector).forEach(el => { el.textContent = value; });
  };
  const setAttr = (selector, attr, value) => {
    if (!value) return;
    document.querySelectorAll(selector).forEach(el => { el.setAttribute(attr, value); });
  };

  const loadBookedDates = async () => {
    const rows = await fetchCSV(SHEETS_CONFIG.bookedDates);
    const objs = rowsToObjects(rows);
    if (!objs.length) return;
    const dates = new Set(
      objs.map(o => (o.ngay || o.date || '').trim()).filter(Boolean)
    );
    if (dates.size > 0) {
      bookedDates = dates;
      rerenderCalendar();
    }
  };

  const loadContact = async () => {
    const rows = await fetchCSV(SHEETS_CONFIG.contact);
    const objs = rowsToObjects(rows);
    if (!objs.length) return;
    // Tab "LienHe" format: khoa | gia_tri
    const data = {};
    objs.forEach(o => {
      const k = (o.khoa || o.key || '').toLowerCase();
      if (k) data[k] = o.gia_tri || o.value || '';
    });
    if (data.hotline) {
      const cleanPhone = data.hotline.replace(/[^\d+]/g, '');
      setText('[data-content="hotline"]', data.hotline);
      setAttr('[data-content="hotline-tel"]', 'href', `tel:${cleanPhone}`);
    }
    if (data.zalo) {
      const zaloClean = data.zalo.replace(/[^\d+]/g, '');
      setAttr('[data-content="zalo-link"]', 'href', `https://zalo.me/${zaloClean}`);
    }
    if (data.dia_chi) setText('[data-content="address"]', data.dia_chi);
    if (data.email) {
      setText('[data-content="email"]', data.email);
      setAttr('[data-content="email-link"]', 'href', `mailto:${data.email}`);
    }
    if (data.google_rating) setText('[data-content="google-rating"]', data.google_rating);
    if (data.google_reviews) setText('[data-content="google-reviews"]', data.google_reviews);
  };

  const loadPrices = async () => {
    const rows = await fetchCSV(SHEETS_CONFIG.prices);
    const objs = rowsToObjects(rows);
    if (!objs.length) return;
    // Tab "BangGia" format: loai | gia
    objs.forEach(o => {
      const key = (o.loai || o.key || '').toLowerCase();
      const val = o.gia || o.value || '';
      if (key && val) setText(`[data-content="price-${key}"]`, val);
    });
  };

  const loadGallery = async () => {
    const rows = await fetchCSV(SHEETS_CONFIG.gallery);
    const objs = rowsToObjects(rows);
    if (!objs.length) return;
    const galleryEl = document.querySelector('.gallery');
    if (!galleryEl) return;
    galleryEl.innerHTML = objs
      .map(o => {
        const url = o.url || '';
        const alt = o.mo_ta || o.alt || 'Moon Villa C27';
        return url ? `<figure><img src="${url}" alt="${alt}" loading="lazy"></figure>` : '';
      })
      .join('');
  };

  // Convert a YouTube or TikTok URL to a proper embed URL
  const toEmbedUrl = (url) => {
    if (!url) return '';
    // YouTube variations: youtube.com/watch?v=ID, youtu.be/ID, youtube.com/shorts/ID
    const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/);
    if (yt) return `https://www.youtube.com/embed/${yt[1]}`;
    // TikTok: tiktok.com/@user/video/1234567890
    const tt = url.match(/tiktok\.com\/@[\w.-]+\/video\/(\d+)/);
    if (tt) return `https://www.tiktok.com/embed/v2/${tt[1]}`;
    return url;
  };

  const loadVideos = async () => {
    const rows = await fetchCSV(SHEETS_CONFIG.videos);
    const objs = rowsToObjects(rows);
    if (!objs.length) return;
    const listEl = document.getElementById('video-list');
    if (!listEl) return;
    listEl.innerHTML = objs
      .filter(o => o.url || o.link)
      .map(o => {
        const embed = toEmbedUrl(o.url || o.link);
        const title = o.tieu_de || o.title || 'Video Moon Villa C27';
        const desc = o.mo_ta || o.description || '';
        return `
          <article class="video-item">
            <div class="video-item__embed">
              <iframe src="${embed}" title="${title}" frameborder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerpolicy="strict-origin-when-cross-origin"
                allowfullscreen loading="lazy"></iframe>
            </div>
            <div class="video-item__body">
              <h3>${title}</h3>
              ${desc ? `<p>${desc}</p>` : ''}
            </div>
          </article>`;
      })
      .join('');
  };

  // ======= BOOKING FORM — COPY + OPEN ZALO =======
  // Zalo.me links không hỗ trợ ?text= prefill (Zalo không parse param này).
  // Workaround: copy nội dung formatted vào clipboard + mở Zalo tab mới + hiện
  // feedback inline để khách paste + gửi. Thử async Clipboard API trước, fallback
  // textarea + execCommand('copy') cho iOS Safari cũ.
  const bookingForm = document.getElementById('booking-form');
  const formFeedback = document.getElementById('form-feedback');
  if (bookingForm) {
    const copyToClipboard = async (text) => {
      if (navigator.clipboard && window.isSecureContext) {
        try { await navigator.clipboard.writeText(text); return true; }
        catch (_) { /* fallback */ }
      }
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (_) {}
      document.body.removeChild(ta);
      return ok;
    };

    bookingForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const data = new FormData(bookingForm);
      const hoTen = (data.get('ho_ten') || '').trim();
      const sdt = (data.get('sdt') || '').trim();
      const ngay = (data.get('ngay') || '').trim();
      const soKhach = (data.get('so_khach') || '').trim();
      const ghiChu = (data.get('ghi_chu') || '').trim();

      // Format ngày dd/mm/yyyy cho dễ đọc
      let ngayFormatted = ngay;
      if (ngay) {
        const d = new Date(ngay);
        if (!isNaN(d.getTime())) {
          ngayFormatted = `${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')}/${d.getFullYear()}`;
        }
      }

      const lines = [
        'Chào Moon Villa C27, mình muốn đặt villa ạ!',
        '',
        `👤 Họ tên: ${hoTen}`,
        `📞 SĐT: ${sdt}`,
      ];
      if (ngayFormatted) lines.push(`📅 Ngày nhận phòng: ${ngayFormatted}`);
      if (soKhach) lines.push(`👥 Số khách: ${soKhach} người`);
      if (ghiChu) lines.push(`📝 Ghi chú: ${ghiChu}`);
      lines.push('', 'Mong được Moon Villa tư vấn thêm. Cảm ơn!');
      const message = lines.join('\n');

      const copied = await copyToClipboard(message);

      // Hiện feedback inline
      if (formFeedback) {
        formFeedback.hidden = false;
        formFeedback.classList.add('is-visible');
        // Scroll feedback vào viewport trên mobile
        setTimeout(() => {
          formFeedback.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);
      }

      // Mở Zalo trong tab mới
      const zaloLink = document.querySelector('[data-content="zalo-link"]');
      const zaloBase = (zaloLink && zaloLink.href) || 'https://zalo.me/0962090938';
      window.open(zaloBase, '_blank', 'noopener');

      // Nếu clipboard API fail, hiện tin nhắn trong feedback để khách tự copy
      if (!copied && formFeedback) {
        const sub = formFeedback.querySelector('span');
        if (sub) {
          sub.innerHTML = 'Không tự copy được. <button type="button" class="link-btn" id="show-msg-btn">Hiện tin nhắn</button> để copy thủ công.';
          const btn = document.getElementById('show-msg-btn');
          if (btn) btn.addEventListener('click', () => {
            const pre = document.createElement('pre');
            pre.className = 'form-feedback__msg';
            pre.textContent = message;
            sub.replaceWith(pre);
          });
        }
      }
    });
  }

  // ======= CALENDAR URGENCY BADGES =======
  const updateUrgencyBadges = () => {
    const weekendEl = document.getElementById('urgency-weekend');
    const bookingsEl = document.getElementById('urgency-bookings');
    if (!weekendEl || !bookingsEl) return;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const year = today.getFullYear();
    const month = today.getMonth();
    const monthName = `tháng ${month + 1}/${year}`;

    // Đếm số ngày đã book trong tháng hiện tại
    const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}`;
    let bookedThisMonth = 0;
    bookedDates.forEach(d => {
      if (typeof d === 'string' && d.startsWith(monthPrefix)) bookedThisMonth++;
    });

    // Đếm ngày cuối tuần (T6/T7/CN) còn trống từ hôm nay đến hết tháng
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    let weekendFree = 0;
    for (let d = today.getDate(); d <= daysInMonth; d++) {
      const date = new Date(year, month, d);
      const dow = date.getDay(); // 0=CN, 5=T6, 6=T7
      const isWeekend = dow === 0 || dow === 5 || dow === 6;
      if (!isWeekend) continue;
      const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      if (!bookedDates.has(key)) weekendFree++;
    }

    // Hiển thị
    if (weekendFree > 0) {
      weekendEl.innerHTML = `Cuối tuần ${monthName} còn <strong>${weekendFree} ngày</strong> trống`;
    } else {
      weekendEl.innerHTML = `Cuối tuần ${monthName} <strong>đã kín lịch</strong>`;
    }

    if (bookedThisMonth > 0) {
      bookingsEl.innerHTML = `Đã có <strong>${bookedThisMonth} booking</strong> trong ${monthName}`;
    } else {
      bookingsEl.innerHTML = `<strong>${monthName}</strong> hiện còn trống — đặt sớm giữ chỗ`;
    }
  };
  updateUrgencyBadges();

  // ======= STICKY BOOKING BAR (mobile) =======
  const stickyBar = document.getElementById('sticky-bar');
  const heroEl = document.querySelector('.hero');
  if (stickyBar && heroEl && !captureMode) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        // Show sticky bar khi hero đã scroll ra khỏi viewport
        if (entry.intersectionRatio < 0.25) {
          stickyBar.classList.add('is-visible');
          stickyBar.setAttribute('aria-hidden', 'false');
        } else {
          stickyBar.classList.remove('is-visible');
          stickyBar.setAttribute('aria-hidden', 'true');
        }
      });
    }, { threshold: [0, 0.25, 0.5, 1] });
    io.observe(heroEl);
  }

  // ======= LOAD DYNAMIC CONTENT FROM GOOGLE SHEETS =======
  // Fetch parallel; after bookedDates resolved, recompute urgency badges
  (async () => {
    await Promise.all([
      loadBookedDates(),
      loadContact(),
      loadPrices(),
      loadGallery(),
      loadVideos(),
    ]);
    updateUrgencyBadges();
  })();
})();
