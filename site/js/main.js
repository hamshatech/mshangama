/* ==========================================================================
   Mountain of Restoration Church Int'l — Urejesho Church
   Shared site behaviour (all pages)
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------
     1. PAGE LOADER — guaranteed to disappear (never gets stuck on top)
     Hides on window.load, on DOMContentLoaded+delay, and via a hard
     backstop timer — whichever fires first. Removes node entirely.
  ------------------------------------------------------------------ */
  function initLoader() {
    var loader = document.getElementById('site-loader');
    if (!loader) return;
    document.body.classList.add('loader-lock');
    var hidden = false;
    function hideLoader() {
      if (hidden) return;
      hidden = true;
      loader.classList.add('loader-done');
      document.body.classList.remove('loader-lock');
      setTimeout(function () {
        if (loader.parentNode) loader.parentNode.removeChild(loader);
      }, 600);
    }
    window.addEventListener('load', function () { setTimeout(hideLoader, 350); });
    document.addEventListener('DOMContentLoaded', function () { setTimeout(hideLoader, 1800); });
    setTimeout(hideLoader, 2600); // absolute backstop — loader can never linger
  }

  /* ------------------------------------------------------------------
     2. NAVIGATION — sticky shadow, mobile toggle, Ministries submenu
     (Events lives inside the Ministries submenu)
  ------------------------------------------------------------------ */
  function initNav() {
    var header = document.getElementById('siteHeader');
    var toggle = document.getElementById('navToggle');
    var nav = document.getElementById('mainNav');

    function onScroll() {
      if (header) header.classList.toggle('scrolled', window.scrollY > 8);
      var toTop = document.getElementById('toTop');
      if (toTop) toTop.classList.toggle('show', window.scrollY > 480);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (toggle && nav) {
      toggle.addEventListener('click', function () {
        var open = nav.classList.toggle('open');
        toggle.classList.toggle('open', open);
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      });
    }

    // Submenu: click support (touch devices + keyboard), hover handled by CSS
    document.querySelectorAll('.has-sub > .sub-toggle').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        var li = btn.parentElement;
        var open = li.classList.toggle('open');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        // Close other open submenus
        document.querySelectorAll('.has-sub.open').forEach(function (other) {
          if (other !== li) {
            other.classList.remove('open');
            var ob = other.querySelector('.sub-toggle');
            if (ob) ob.setAttribute('aria-expanded', 'false');
          }
        });
      });
    });
    // Click-away closes dropdowns
    document.addEventListener('click', function (e) {
      if (!e.target.closest('.has-sub')) {
        document.querySelectorAll('.has-sub.open').forEach(function (li) {
          li.classList.remove('open');
          var b = li.querySelector('.sub-toggle');
          if (b) b.setAttribute('aria-expanded', 'false');
        });
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        document.querySelectorAll('.has-sub.open').forEach(function (li) {
          li.classList.remove('open');
          var b = li.querySelector('.sub-toggle');
          if (b) b.setAttribute('aria-expanded', 'false');
        });
      }
    });
  }

  /* ------------------------------------------------------------------
     3. SUNDAY SERVICE COUNTDOWN (Africa/Nairobi — UTC+3, no DST)
  ------------------------------------------------------------------ */
  function initCountdown() {
    var box = document.querySelector('[data-countdown]');
    if (!box) return;
    var nums = {
      d: box.querySelector('[data-cd="d"]'),
      h: box.querySelector('[data-cd="h"]'),
      m: box.querySelector('[data-cd="m"]'),
      s: box.querySelector('[data-cd="s"]')
    };
    function nextSunday10AM() {
      // Nairobi = UTC+3 fixed
      var nowUtc = new Date(Date.now());
      var nbiNow = new Date(nowUtc.getTime() + 3 * 3600 * 1000);
      var d = new Date(Date.UTC(nbiNow.getUTCFullYear(), nbiNow.getUTCMonth(), nbiNow.getUTCDate(), 10, 0, 0));
      while (d.getUTCDay() !== 0 || d.getTime() <= (nowUtc.getTime() + 3 * 3600 * 1000)) {
        d.setUTCDate(d.getUTCDate() + 1);
      }
      return d.getTime() - 3 * 3600 * 1000; // back to true UTC ms
    }
    var target = nextSunday10AM();
    function tick() {
      var diff = target - Date.now();
      if (diff <= 0) { target = nextSunday10AM(); diff = target - Date.now(); }
      var sec = Math.floor(diff / 1000);
      var d = Math.floor(sec / 86400);
      var h = Math.floor((sec % 86400) / 3600);
      var m = Math.floor((sec % 3600) / 60);
      var s = sec % 60;
      if (nums.d) nums.d.textContent = d;
      if (nums.h) nums.h.textContent = String(h).padStart(2, '0');
      if (nums.m) nums.m.textContent = String(m).padStart(2, '0');
      if (nums.s) nums.s.textContent = String(s).padStart(2, '0');
    }
    tick();
    setInterval(tick, 1000);
  }

  /* ------------------------------------------------------------------
     4. FORMS — validate, show success, optional WhatsApp hand-off
        <form data-form data-whatsapp="254740317122" data-subject="...">
  ------------------------------------------------------------------ */
  function initForms() {
    document.querySelectorAll('form[data-form]').forEach(function (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!form.checkValidity()) { form.reportValidity(); return; }

        var waNumber = form.getAttribute('data-whatsapp');
        if (waNumber) {
          var lines = [];
          form.querySelectorAll('input, select, textarea').forEach(function (el) {
            if (!el.name || el.type === 'checkbox' || el.type === 'radio') return;
            if (el.value && el.value.trim()) lines.push(el.name + ': ' + el.value.trim());
          });
          var subject = form.getAttribute('data-subject') || 'Website Enquiry';
          var text = encodeURIComponent('Hello Urejesho Church!\n*' + subject + '*\n' + lines.join('\n'));
          window.open('https://wa.me/' + waNumber + '?text=' + text, '_blank');
        }

        // Optional: fire a callback hook BEFORE reset so field values survive
        var hook = form.getAttribute('data-onsuccess');
        if (hook && typeof window[hook] === 'function') window[hook](form);

        var success = form.parentElement
          ? form.parentElement.querySelector('.form-success')
          : form.querySelector('.form-success');
        if (success) success.classList.add('show');
        form.reset();

        if (success) success.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(function () { if (success) success.classList.remove('show'); }, 12000);
      });
    });
  }

  /* ------------------------------------------------------------------
     5. EVENT REGISTRATION → virtual pass modal
  ------------------------------------------------------------------ */
  window.morciEventPass = function (form) {
    var modal = document.getElementById('passModal');
    if (!modal) return;
    var name = (form.querySelector('[name="Full Name"]') || {}).value || 'Beloved Guest';
    var eventSel = form.querySelector('[name="Event"]');
    var eventName = eventSel ? eventSel.value : 'Apostolic Conference 2026';
    var code = '#MORCI-' + Math.floor(1000 + Math.random() * 9000);
    modal.querySelector('[data-pass="name"]').textContent = name;
    modal.querySelector('[data-pass="event"]').textContent = eventName;
    modal.querySelector('[data-pass="code"]').textContent = code;
    openModal('passModal');
  };

  function openModal(id) {
    var m = document.getElementById(id);
    if (m) m.classList.add('open');
  }
  function initModals() {
    document.querySelectorAll('[data-modal-open]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        openModal(btn.getAttribute('data-modal-open'));
      });
    });
    document.querySelectorAll('.modal-overlay').forEach(function (ov) {
      ov.addEventListener('click', function (e) {
        if (e.target === ov) ov.classList.remove('open');
      });
    });
    document.querySelectorAll('.modal-close').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var m = btn.closest('.modal-overlay');
        if (m) m.classList.remove('open');
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-overlay.open').forEach(function (m) { m.classList.remove('open'); });
      }
    });
    document.querySelectorAll('[data-print]').forEach(function (btn) {
      btn.addEventListener('click', function (e) { e.preventDefault(); window.print(); });
    });
  }

  /* ------------------------------------------------------------------
     6. FAQ ACCORDION
  ------------------------------------------------------------------ */
  function initAccordion() {
    document.querySelectorAll('.acc-head').forEach(function (head) {
      head.addEventListener('click', function () {
        var item = head.parentElement;
        var wasOpen = item.classList.contains('open');
        var wrap = item.closest('.accordion');
        if (wrap) wrap.querySelectorAll('.acc-item.open').forEach(function (i) { i.classList.remove('open'); });
        if (!wasOpen) item.classList.add('open');
      });
    });
  }

  /* ------------------------------------------------------------------
     7. FILTER CHIPS — data-filter-group buttons toggle data-tags items
  ------------------------------------------------------------------ */
  function initFilters() {
    document.querySelectorAll('[data-filter-group]').forEach(function (group) {
      var targetSel = group.getAttribute('data-filter-group');
      var items = document.querySelectorAll(targetSel + ' [data-tags]');
      group.querySelectorAll('.chip').forEach(function (chip) {
        chip.addEventListener('click', function () {
          group.querySelectorAll('.chip').forEach(function (c) { c.classList.remove('active'); });
          chip.classList.add('active');
          var f = chip.getAttribute('data-filter');
          items.forEach(function (it) {
            var show = f === 'all' || (it.getAttribute('data-tags') || '').split(' ').indexOf(f) !== -1;
            it.style.display = show ? '' : 'none';
          });
        });
      });
    });
  }

  /* ------------------------------------------------------------------
     8. GALLERY LIGHTBOX — [data-lightbox] grids
  ------------------------------------------------------------------ */
  function initLightbox() {
    var lb = document.getElementById('lightbox');
    if (!lb) return;
    var img = lb.querySelector('img');
    var cap = lb.querySelector('.lb-cap');
    var items = Array.prototype.slice.call(document.querySelectorAll('[data-lightbox] img'));
    var idx = 0;

    function show(i) {
      if (!items.length) return;
      idx = (i + items.length) % items.length;
      var src = items[idx].getAttribute('data-full') || items[idx].src;
      img.src = src;
      img.alt = items[idx].alt || '';
      if (cap) cap.textContent = items[idx].getAttribute('data-caption') || items[idx].alt || '';
      lb.classList.add('open');
    }
    items.forEach(function (it, i) {
      var trigger = it.closest('[data-lightbox-item]') || it;
      trigger.addEventListener('click', function () { show(i); });
    });
    lb.querySelector('.lb-close').addEventListener('click', function () { lb.classList.remove('open'); });
    lb.querySelector('.lb-prev').addEventListener('click', function (e) { e.stopPropagation(); show(idx - 1); });
    lb.querySelector('.lb-next').addEventListener('click', function (e) { e.stopPropagation(); show(idx + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.classList.remove('open'); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
      if (e.key === 'Escape') lb.classList.remove('open');
    });
  }

  /* ------------------------------------------------------------------
     9. YOUTUBE FACADES — click-to-load embeds (fast page loads)
        <button class="yt-facade" data-yt="VIDEO_ID" data-title="...">
        or data-live="UCxxxx" for the channel live stream
  ------------------------------------------------------------------ */
  function initYouTube() {
    document.querySelectorAll('.yt-facade').forEach(function (fac) {
      fac.addEventListener('click', function () {
        var shell = fac.closest('.yt-embed-shell');
        var iframe = document.createElement('iframe');
        var src;
        if (fac.hasAttribute('data-live')) {
          src = 'https://www.youtube-nocookie.com/embed/live_stream?channel=' +
                fac.getAttribute('data-live') + '&autoplay=1';
        } else {
          src = 'https://www.youtube-nocookie.com/embed/' + fac.getAttribute('data-yt') +
                '?autoplay=1&rel=0';
        }
        iframe.src = src;
        iframe.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share');
        iframe.setAttribute('allowfullscreen', '');
        iframe.title = (fac.getAttribute('data-title') || 'YouTube video');
        if (shell) { fac.remove(); shell.appendChild(iframe); }
      });
    });
  }

  /* ------------------------------------------------------------------
     10. DAILY VERSE ROTATOR — [data-rotator] with list below
  ------------------------------------------------------------------ */
  var VERSES = [
    { t: 'Thy word is a lamp unto my feet, and a light unto my path.', r: 'Psalm 119:105' },
    { t: 'I will restore to you the years that the swarming locust has eaten.', r: 'Joel 2:25' },
    { t: 'Behold, I will do a new thing; now it shall spring forth.', r: 'Isaiah 43:19' },
    { t: 'Draw near to God, and He will draw near to you.', r: 'James 4:8' },
    { t: 'With God all things are possible.', r: 'Matthew 19:26' },
    { t: 'The Lord is my shepherd; I shall not want.', r: 'Psalm 23:1' },
    { t: 'He heals the brokenhearted and binds up their wounds.', r: 'Psalm 147:3' },
    { t: 'For I know the plans I have for you, plans for peace and not of evil, to give you a future and a hope.', r: 'Jeremiah 29:11' },
    { t: 'Those who wait on the Lord shall renew their strength.', r: 'Isaiah 40:31' },
    { t: 'If the Son therefore shall make you free, ye shall be free indeed.', r: 'John 8:36' }
  ];
  function initVerses() {
    var box = document.querySelector('[data-rotator]');
    if (!box) return;
    var q = box.querySelector('[data-verse-text]');
    var r = box.querySelector('[data-verse-ref]');
    var btn = box.querySelector('[data-verse-next]');
    var i = Math.floor(Math.random() * VERSES.length);
    function render() {
      var v = VERSES[i % VERSES.length];
      if (q) q.textContent = '“' + v.t + '”';
      if (r) r.textContent = '— ' + v.r;
      i++;
    }
    if (btn) btn.addEventListener('click', render);
    render();
    setInterval(render, 12000);
  }

  /* ------------------------------------------------------------------
     11. PRAYER WALL — "I prayed for this" counters (localStorage)
  ------------------------------------------------------------------ */
  function initPrayerWall() {
    document.querySelectorAll('.prayed-btn').forEach(function (btn) {
      var id = btn.getAttribute('data-wall');
      var countEl = btn.parentElement.querySelector('[data-wall-count]');
      var base = parseInt(btn.getAttribute('data-base') || '0', 10);
      var key = 'morci_prayed_' + id;
      var stored = localStorage.getItem(key);
      var voted = stored === '1';
      var extra = parseInt(localStorage.getItem(key + '_n') || '0', 10);
      function paint() {
        if (countEl) countEl.textContent = (base + extra);
        btn.classList.toggle('prayed', voted);
        btn.textContent = voted ? '✓ You prayed' : 'I prayed for this';
      }
      paint();
      btn.addEventListener('click', function () {
        voted = !voted;
        extra = Math.max(0, extra + (voted ? 1 : -1));
        localStorage.setItem(key, voted ? '1' : '0');
        localStorage.setItem(key + '_n', String(extra));
        paint();
      });
    });
  }

  /* ------------------------------------------------------------------
     12. GIVING CALCULATOR / METHOD PANES → receipt modal
  ------------------------------------------------------------------ */
  function initGiving() {
    var form = document.getElementById('givingForm');
    if (!form) return;
    var methodInputs = form.querySelectorAll('input[name="method"]');
    var panes = form.querySelectorAll('.method-pane');
    function syncMethod() {
      var v = form.querySelector('input[name="method"]:checked');
      v = v ? v.value : 'mpesa';
      panes.forEach(function (p) { p.classList.toggle('active', p.getAttribute('data-pane') === v); });
    }
    methodInputs.forEach(function (i) { i.addEventListener('change', syncMethod); });
    syncMethod();

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var btn = form.querySelector('button[type="submit"]');
      var original = btn ? btn.textContent : '';
      if (btn) { btn.disabled = true; btn.textContent = 'Processing securely…'; }
      setTimeout(function () {
        if (btn) { btn.disabled = false; btn.textContent = original; }
        var name = (form.querySelector('[name="giver"]') || {}).value || 'Friend of Urejesho';
        var fundEl = form.querySelector('[name="fund"]');
        var amtCustom = form.querySelector('[name="amount_custom"]');
        var amtPill = form.querySelector('input[name="amount"]:checked');
        var amount = amtCustom && amtCustom.value ? amtCustom.value : (amtPill ? amtPill.value : '—');
        var method = form.querySelector('input[name="method"]:checked');
        var modal = document.getElementById('receiptModal');
        if (modal) {
          modal.querySelector('[data-rx="name"]').textContent = name;
          modal.querySelector('[data-rx="fund"]').textContent = fundEl ? fundEl.value : '—';
          modal.querySelector('[data-rx="method"]').textContent = method ? method.nextElementSibling.textContent.trim() : '—';
          modal.querySelector('[data-rx="date"]').textContent = new Date().toLocaleString('en-KE', { timeZone: 'Africa/Nairobi' });
          modal.querySelector('[data-rx="amount"]').textContent = (String(amount).match(/^\d+$/) ? 'KES ' + Number(amount).toLocaleString() : amount);
          modal.querySelector('[data-rx="ref"]').textContent = 'MORCI-GIFT-' + Math.floor(100000 + Math.random() * 900000);
          openModal('receiptModal');
        }
      }, 1400);
    });
  }

  /* ------------------------------------------------------------------
     13. FOOTER YEAR + BACK TO TOP
  ------------------------------------------------------------------ */
  function initMisc() {
    document.querySelectorAll('[data-year]').forEach(function (el) {
      el.textContent = new Date().getFullYear();
    });
    var toTop = document.getElementById('toTop');
    if (toTop) toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  }

  /* ------------------------------ boot ------------------------------ */
  initLoader();
  document.addEventListener('DOMContentLoaded', function () {
    initNav();
    initCountdown();
    initForms();
    initModals();
    initAccordion();
    initFilters();
    initLightbox();
    initYouTube();
    initVerses();
    initPrayerWall();
    initGiving();
    initMisc();
  });
})();
