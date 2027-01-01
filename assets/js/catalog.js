(function () {
  const LANG = document.documentElement.lang || 'ru';
  const DATA_URL = document.body.dataset.catalogJson || 'data/publications.json';
  const BASE_PREFIX = document.body.dataset.basePrefix || '';

  const TYPE_TAGS = ['monograph', 'journal', 'conference', 'abstract', 'textbook'];
  const TOPIC_TAGS = ['goncharov', 'sokolov', 'visniec', 'cartarescu', 'cantemir', 'vampilov', 'pushkin', 'akhmadulina', 'tsvetaeva', 'starostina', 'postmodern'];

  const UI = {
    ru: {
      all_years: 'Все годы',
      read_html: 'Читать HTML',
      open_pdf: 'PDF',
      in_press: 'В печати',
      bib_only: 'Библиография',
      tags: {
        monograph: 'Монография', journal: 'Журналы', conference: 'Конференции', abstract: 'Тезисы', textbook: 'Пособия',
        goncharov: 'Гончаров', sokolov: 'Соколов', visniec: 'Вишнек', cartarescu: 'Кэртэреску', cantemir: 'Кантемир',
        vampilov: 'Вампилов', pushkin: 'Пушкин', akhmadulina: 'Ахмадулина', tsvetaeva: 'Цветаева', starostina: 'Старостина', postmodern: 'Постмодернизм'
      }
    },
    ro: {
      all_years: 'Toți anii',
      read_html: 'Citește HTML',
      open_pdf: 'PDF',
      in_press: 'În curs de apariție',
      bib_only: 'Bibliografie',
      tags: {
        monograph: 'Monografie', journal: 'Reviste', conference: 'Conferințe', abstract: 'Teze', textbook: 'Ghiduri',
        goncharov: 'Goncharov', sokolov: 'Sokolov', visniec: 'Vișniec', cartarescu: 'Cărtărescu', cantemir: 'Cantemir',
        vampilov: 'Vampilov', pushkin: 'Pușkin', akhmadulina: 'Ahmadulina', tsvetaeva: 'Țvetaeva', starostina: 'Starostina', postmodern: 'Postmodernism'
      }
    },
    en: {
      all_years: 'All years',
      read_html: 'Read HTML',
      open_pdf: 'PDF',
      in_press: 'In press',
      bib_only: 'Bibliography only',
      tags: {
        monograph: 'Monograph', journal: 'Journals', conference: 'Conferences', abstract: 'Abstracts', textbook: 'Study Guides',
        goncharov: 'Goncharov', sokolov: 'Sokolov', visniec: 'Vișniec', cartarescu: 'Cărtărescu', cantemir: 'Cantemir',
        vampilov: 'Vampilov', pushkin: 'Pushkin', akhmadulina: 'Akhmadulina', tsvetaeva: 'Tsvetaeva', starostina: 'Starostina', postmodern: 'Postmodernism'
      }
    }
  }[LANG] || {};

  let publications = [];
  let tagCounts = {};
  let activeTag = null;

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function pluralRu(n) {
    const m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return n + ' публикация';
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return n + ' публикации';
    return n + ' публикаций';
  }
  function formatCount(n, total) {
    if (LANG === 'ru') return 'Показано: ' + pluralRu(n) + ' из ' + total;
    if (LANG === 'ro') return 'Afișate: ' + n + ' din ' + total + ' publicații';
    return 'Showing ' + n + ' of ' + total + ' publications';
  }

  function updateChevrons() {
    const up = document.getElementById('chev-up');
    const down = document.getElementById('chev-down');
    if (!up || !down) return;
    const y = window.scrollY || window.pageYOffset || 0;
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    up.classList.toggle('hidden', y <= 180);
    down.classList.toggle('hidden', maxScroll <= 80 || y >= maxScroll - 120);
  }

  function renderTagCloud() {
    const makeBtn = function (k) {
      return '<button class="tag-chip' + (activeTag === k ? ' active' : '') + '" data-tag="' + k + '">' +
        esc(UI.tags[k] || k) + ' <span class="cnt">' + (tagCounts[k] || 0) + '</span></button>';
    };
    document.getElementById('tag-row-types').innerHTML = TYPE_TAGS.map(makeBtn).join('');
    const sortedTopics = TOPIC_TAGS.slice().sort(function (a, b) {
      const diff = (tagCounts[b] || 0) - (tagCounts[a] || 0);
      if (diff !== 0) return diff;
      return String(UI.tags[a] || a).localeCompare(String(UI.tags[b] || b), LANG);
    });
    document.getElementById('tag-row-topics').innerHTML = sortedTopics.map(makeBtn).join('');
  }

  function populateYears() {
    const years = Array.from(new Set(publications.map(function (p) { return p.year; }))).sort(function (a, b) { return b - a; });
    const sel = document.getElementById('f-year');
    sel.innerHTML = '<option value="all">' + esc(UI.all_years) + '</option>' +
      years.map(function (y) { return '<option value="' + y + '">' + y + '</option>'; }).join('');
  }

  function renderCatalog() {
    const q = document.getElementById('f-search').value.trim().toLowerCase();
    const lang = document.getElementById('f-lang').value;
    const year = document.getElementById('f-year').value;

    const filtered = publications.filter(function (p) {
      if (lang !== 'all' && p.lang !== lang) return false;
      if (year !== 'all' && String(p.year) !== year) return false;
      if (activeTag && p.tags.indexOf(activeTag) === -1) return false;
      if (q) {
        const hay = (p.citation + ' ' + (p.meta || '') + ' ' + p.year + ' ' + p.tags.map(function (k) { return UI.tags[k] || k; }).join(' ')).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    let statusTxt = formatCount(filtered.length, publications.length);
    if (activeTag) statusTxt += ' · ' + (UI.tags[activeTag] || activeTag);
    document.getElementById('result-count').textContent = statusTxt;

    const list = document.getElementById('pub-list');
    const empty = document.getElementById('empty-state');
    if (!filtered.length) {
      list.innerHTML = '';
      empty.style.display = 'block';
      updateChevrons();
      return;
    }
    empty.style.display = 'none';

    list.innerHTML = filtered.map(function (p) {
      const hasHtml = Boolean(p.html_url);
      const statusHtml = hasHtml
        ? '<span class="tag-status ready">HTML</span>'
        : (p.in_press ? '<span class="tag-status ready">' + esc(UI.in_press) + '</span>'
                      : '<span class="tag-status">' + esc(UI.bib_only) + '</span>');

      let side = '';
      if (hasHtml) {
        side += '<a href="' + esc(BASE_PREFIX + p.html_url) + '"><strong>' + esc(UI.read_html) + ' →</strong></a>';
      }
      if (p.pdf_urls && p.pdf_urls.length) {
        side += p.pdf_urls.map(function (pdf) {
          return '<a href="' + esc(BASE_PREFIX + pdf.url) + '" target="_blank" rel="noopener">' + esc(pdf.label || UI.open_pdf) + ' ↗</a>';
        }).join('');
      }
      if (p.links && p.links.length) {
        side += '<div class="ext-links-wrap">' + p.links.map(function (l) {
          return '<a href="' + esc(l.url) + '" target="_blank" rel="noopener">' + esc(l.label) + ' ↗</a>';
        }).join('') + '</div>';
      } else if (!hasHtml) {
        side += statusHtml;
      }

      const miniTags = p.tags.map(function (tg) {
        return '<button class="mini-tag" data-tag="' + tg + '">' + esc(UI.tags[tg] || tg) + '</button>';
      }).join('');

      return '<div class="pub-row' + (hasHtml ? ' has-html' : '') + '">' +
        '<div class="pub-year-col">' + p.year + '<div class="pub-num-sub">#' + p.id + '</div></div>' +
        '<div>' +
          '<p class="pub-citation">' + esc(p.citation) + '</p>' +
          (p.meta ? '<div class="pub-meta-line">' + esc(p.meta) + '</div>' : '') +
          '<div class="pub-tags">' +
            '<span class="tag-lang">' + esc(p.lang) + '</span>' +
            miniTags +
            (hasHtml || p.in_press ? statusHtml : '') +
          '</div>' +
        '</div>' +
        '<div class="pub-side">' + side + '</div>' +
      '</div>';
    }).join('');
    updateChevrons();
  }

  document.body.addEventListener('click', function (e) {
    const tg = e.target.closest('[data-tag]');
    if (tg) {
      const key = tg.dataset.tag;
      activeTag = (activeTag === key) ? null : key;
      renderTagCloud();
      renderCatalog();
    }
  });

  ['f-search', 'f-lang', 'f-year'].forEach(function (id) {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('input', renderCatalog);
      el.addEventListener('change', renderCatalog);
    }
  });

  const resetBtn = document.getElementById('btn-reset');
  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      document.getElementById('f-search').value = '';
      document.getElementById('f-lang').value = 'all';
      document.getElementById('f-year').value = 'all';
      activeTag = null;
      renderTagCloud();
      renderCatalog();
    });
  }

  const up = document.getElementById('chev-up');
  const down = document.getElementById('chev-down');
  if (up) up.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  if (down) down.addEventListener('click', function () { window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' }); });
  window.addEventListener('scroll', updateChevrons, { passive: true });
  window.addEventListener('resize', updateChevrons);

  fetch(DATA_URL)
    .then(function (r) { return r.json(); })
    .then(function (data) {
      publications = data;
      tagCounts = {};
      publications.forEach(function (p) {
        p.tags.forEach(function (k) { tagCounts[k] = (tagCounts[k] || 0) + 1; });
      });
      populateYears();
      renderTagCloud();
      renderCatalog();
    })
    .catch(function () {
      document.getElementById('pub-list').innerHTML = '<div class="empty-state">Error loading publications catalog.</div>';
    });
})();
