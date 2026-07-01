const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

function setActiveNav() {
  const current = location.pathname.split('/').pop() || 'index.html';
  $$('.nav-links a').forEach(a => {
    const href = a.getAttribute('href');
    if (href === current) a.classList.add('active');
  });
}

function initLoader() {
  const loader = $('#loader');
  if (!loader) return;
  window.addEventListener('load', () => {
    setTimeout(() => loader.classList.add('loaded'), 350);
  });
}

function initTheme() {
  const saved = localStorage.getItem('pucc-theme') || 'dark';
  document.body.dataset.theme = saved;
  const icon = $('.theme-toggle i');
  if (icon) icon.className = saved === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
  $('.theme-toggle')?.addEventListener('click', () => {
    const next = document.body.dataset.theme === 'dark' ? 'light' : 'dark';
    document.body.dataset.theme = next;
    localStorage.setItem('pucc-theme', next);
    if (icon) icon.className = next === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
  });
}

function initHeader() {
  const header = $('.site-header');
  const menu = $('.menu-toggle');
  window.addEventListener('scroll', () => {
    header?.classList.toggle('scrolled', scrollY > 20);
    const docHeight = document.documentElement.scrollHeight - innerHeight;
    const progress = docHeight > 0 ? (scrollY / docHeight) * 100 : 0;
    const bar = $('.progress-bar');
    if (bar) bar.style.width = `${progress}%`;
  });
  menu?.addEventListener('click', () => header.classList.toggle('menu-open'));
  $$('.nav-links a').forEach(link => link.addEventListener('click', () => header?.classList.remove('menu-open')));
}

function initReveal() {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add('visible');
    });
  }, { threshold: 0.12 });
  $$('.reveal').forEach(el => obs.observe(el));
}

function initCounters() {
  const counters = $$('[data-count]');
  if (!counters.length) return;
  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = Number(el.dataset.count || 0);
      const suffix = el.dataset.suffix || '';
      const started = performance.now();
      const duration = 1300;
      function tick(now) {
        const p = Math.min((now - started) / duration, 1);
        const value = Math.floor(target * (1 - Math.pow(1 - p, 3)));
        el.textContent = value + suffix;
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
      obs.unobserve(el);
    });
  }, { threshold: 0.45 });
  counters.forEach(c => obs.observe(c));
}

function wingCards(limit = null) {
  const items = limit ? PUCC_DATA.wings.slice(0, limit) : PUCC_DATA.wings;
  return items.map((wing, i) => `
    <a class="wing-card reveal delay-${i % 3}" href="detail.html?type=wing&id=${wing.id}">
      <div class="wing-image"><img loading="lazy" decoding="async" src="${wing.image}" alt="${wing.name} activity photo"></div>
      <div class="wing-icon"><i class="${wing.icon}"></i></div>
      <span class="chip">${wing.badge}</span>
      <h3>${wing.name}</h3>
      <p>${wing.mission}</p>
      <div class="card-foot"><span>View wing</span><span class="arrow-icon" aria-hidden="true">
  <i class="fa-solid fa-arrow-right"></i>
</span></div>
    </a>
  `).join('');
}

function eventCards(events) {
  return events.map((event, i) => `
    <a class="card event-card reveal delay-${i % 3}" data-type="${event.type}" href="detail.html?type=event&id=${event.id}">
      <div class="card-image"><img loading="lazy" decoding="async" src="${event.image}" alt="${event.title} photo"></div>
      <div class="card-body">
        <span class="chip">${event.status} · ${event.type}</span>
        <h3>${event.title}</h3>
        <p>${event.summary}</p>
        <div class="event-meta"><span>${event.date}</span><span>${event.time}</span></div>
        <div class="card-foot"><span>Event details</span><span class="arrow-icon" aria-hidden="true">
  <i class="fa-solid fa-arrow-right"></i>
</span></div>
      </div>
    </a>
  `).join('');
}

function achievementCards() {
  return PUCC_DATA.achievements.map((item, i) => `
    <a class="card reveal delay-${i % 3}" href="detail.html?type=achievement&id=${item.id}">
      <div class="card-image"><img loading="lazy" decoding="async" src="${item.image}" alt="${item.title} photo"></div>
      <div class="card-body">
        <span class="chip">${item.type}</span>
        <h3>${item.title}</h3>
        <p>${item.summary}</p>
        <div class="card-foot"><span>Open gallery</span><span class="arrow-icon" aria-hidden="true">
  <i class="fa-solid fa-arrow-right"></i>
</span></div>
      </div>
    </a>
  `).join('');
}

function eventBoard() {
  const board = $('#event-board');
  if (!board) return;
  board.innerHTML = PUCC_DATA.events.map((event, i) => `
    <a class="event-row ${i === 0 ? 'featured' : ''}" href="detail.html?type=event&id=${event.id}">
      <img loading="lazy" decoding="async" src="${event.image}" alt="${event.title}">
      <div><span>${event.type}</span><strong>${event.title}</strong><p>${event.summary}</p></div>
      <time>${event.date}<small>${event.time}</small></time>
      <em>${event.status}</em>
    </a>
  `).join('');
}

function renderDynamicCards() {
  const homeWings = $('#home-wings');
  if (homeWings) homeWings.innerHTML = wingCards(6);
  const wingsGrid = $('#wings-grid');
  if (wingsGrid) wingsGrid.innerHTML = wingCards();
  const eventGrid = $('#events-grid');
  if (eventGrid) eventGrid.innerHTML = eventCards(PUCC_DATA.events);
  const achievements = $('#achievements-grid');
  if (achievements) achievements.innerHTML = achievementCards();
  eventBoard();
  initReveal();
}

function initSlider() {
  const track = $('.slider-track');
  if (!track) return;
  const slides = PUCC_DATA.events.slice(0, 4);
  track.innerHTML = slides.map(slide => `
    <article class="slide">
      <a class="slide-img" href="detail.html?type=event&id=${slide.id}"><img loading="lazy" decoding="async" src="${slide.image}" alt="${slide.title} image"></a>
      <div class="slide-content">
        <span class="chip">${slide.status} · ${slide.type}</span>
        <h3>${slide.title}</h3>
        <p>${slide.summary}</p>
        <a class="btn primary" href="detail.html?type=event&id=${slide.id}">Open Details <i class="fa-solid fa-arrow-right"></i></a>
      </div>
    </article>
  `).join('');
  const dots = $('.dots');
  dots.innerHTML = slides.map((_, i) => `<button class="dot ${i === 0 ? 'active' : ''}" data-slide="${i}" aria-label="Go to slide ${i + 1}"></button>`).join('');
  let index = 0;
  function go(i) {
    index = (i + slides.length) % slides.length;
    track.style.transform = `translateX(-${index * 100}%)`;
    $$('.dot').forEach((d, idx) => d.classList.toggle('active', idx === index));
  }
  $('.next-slide')?.addEventListener('click', () => go(index + 1));
  $('.prev-slide')?.addEventListener('click', () => go(index - 1));
  dots.addEventListener('click', e => {
    if (e.target.matches('.dot')) go(Number(e.target.dataset.slide));
  });
  setInterval(() => go(index + 1), 5600);
}

function initFilters() {
  const grid = $('#events-grid');
  if (!grid) return;
  $$('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const type = btn.dataset.filter;
      const events = type === 'All' ? PUCC_DATA.events : PUCC_DATA.events.filter(e => e.type === type);
      grid.innerHTML = eventCards(events);
      initReveal();
    });
  });
}

function initJoinForm() {
  const form = $('#join-form');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = $('#name')?.value.trim() || 'Applicant';
    const message = $('#form-message');
    message.textContent = `Thanks, ${name}. Your interest form is ready for demo submission.`;
    message.style.display = 'block';
    form.reset();
  });
}

function initFAQ() {
  $$('.faq-item').forEach(item => {
    item.addEventListener('click', () => {
      const active = item.classList.contains('active');
      $$('.faq-item').forEach(x => {
        x.classList.remove('active');
        const icon = $('i', x);
        if (icon) icon.className = 'fa-solid fa-plus';
      });
      if (!active) {
        item.classList.add('active');
        const icon = $('i', item);
        if (icon) icon.className = 'fa-solid fa-minus';
      }
    });
  });
}

function renderDetailPage() {
  const detail = $('#detail-root');
  if (!detail) return;
  const params = new URLSearchParams(location.search);
  const type = params.get('type') || 'event';
  const id = params.get('id') || 'uiux-hackathon-2026';
  let item;
  if (type === 'wing') item = PUCC_DATA.wings.find(x => x.id === id);
  if (type === 'event') item = PUCC_DATA.events.find(x => x.id === id);
  if (type === 'achievement') item = PUCC_DATA.achievements.find(x => x.id === id);
  if (!item) item = PUCC_DATA.events[0];
  const highlights = (item.highlights || item.activities || []).map(x => `<li>${x}</li>`).join('');
  const pageType = type === 'wing' ? 'Official PUCC Wing' : type === 'achievement' ? 'Achievement Detail' : 'Event Detail';
  detail.innerHTML = `
    <section class="page-hero">
      <div class="wrap two-col">
        <div class="reveal">
          <p class="kicker light">${pageType}</p>
          <h1 class="title">${item.name || item.title}</h1>
          <p class="subtitle">${item.mission || item.summary}</p>
          <div class="btn-row"><a class="btn light" href="${type === 'wing' ? 'wings.html' : type === 'achievement' ? 'achievements.html' : 'events.html'}">← Back</a><a class="btn primary" href="join.html">Join PUCC</a></div>
        </div>
        <a class="detail-hero-img reveal delay-1" href="${item.image}"><img loading="lazy" decoding="async" src="${item.image}" alt="${item.name || item.title} detail image"></a>
      </div>
    </section>
    <section class="section">
      <div class="wrap two-col">
        <div class="info-panel reveal">
          <p class="kicker">Overview</p>
          <h3>Why this matters</h3>
          <p>${item.details || item.gain || item.summary}</p>
          ${item.gain ? `<p><strong>What members gain:</strong> ${item.gain}</p>` : ''}
        </div>
        <div class="info-panel reveal delay-1">
          <p class="kicker">Key points</p>
          <h3>Highlights</h3>
          <ul class="list-check">${highlights}</ul>
        </div>
      </div>
    </section>
    <section class="section wings-service">
      <div class="wrap">
        <div class="section-head reveal">
          <div><p class="kicker light">More to explore</p><h2 class="title">Continue through the PUCC site</h2></div>
          <a class="btn light" href="index.html">Home</a>
        </div>
        <div class="card-grid">
          <a class="card reveal" href="about.html"><div class="card-image"><img loading="lazy" src="assets/images/team-group.jpg" alt="About PUCC"></div><div class="card-body"><span class="chip">About</span><h3>PUCC story and timeline</h3><p>Founding, approval, vision, and club identity.</p><div class="card-foot"><span>Open</span><span class="arrow-icon" aria-hidden="true">
  <i class="fa-solid fa-arrow-right"></i>
</span></div></div></a>
          <a class="card reveal delay-1" href="events.html"><div class="card-image"><img loading="lazy" src="assets/images/event-uiux.jpg" alt="Events"></div><div class="card-body"><span class="chip">Events</span><h3>Upcoming and past events</h3><p>Competitions, workshops, bootcamps, and seminars.</p><div class="card-foot"><span>Open</span><span class="arrow-icon" aria-hidden="true">
  <i class="fa-solid fa-arrow-right"></i>
</span></div></div></a>
          <a class="card reveal delay-2" href="join.html"><div class="card-image"><img loading="lazy" src="assets/images/hero-software.jpg" alt="Join PUCC"></div><div class="card-body"><span class="chip">Join</span><h3>Membership process</h3><p>2-step process, fees, form, contact, and socials.</p><div class="card-foot"><span>Open</span><span class="arrow-icon" aria-hidden="true">
  <i class="fa-solid fa-arrow-right"></i>
</span></div></div></a>
        </div>
      </div>
    </section>
  `;
  initReveal();
}

function init() {
  initLoader();
  initTheme();
  setActiveNav();
  initHeader();
  renderDynamicCards();
  initSlider();
  initCounters();
  initFilters();
  initJoinForm();
  initFAQ();
  renderDetailPage();
}
document.addEventListener('DOMContentLoaded', init);
