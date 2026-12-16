// ===== Контакты: впишите свои данные, пустые поля скрываются на сайте =====
const CONTACT = {
  email: '240103047@sdu.edu.kz',
  telegram: '',   // ник без @, например 'nurlykhan_dev'
  whatsapp: '',   // номер только цифрами, например '77001234567'
  github: 'kanatbekov77',
};

// Контактные ссылки
document.querySelectorAll('[data-c]').forEach(a => {
  const k = a.dataset.c, v = CONTACT[k];
  if (!v) { a.remove(); return; }
  a.href = { email: `mailto:${v}`, telegram: `https://t.me/${v}`, whatsapp: `https://wa.me/${v}`, github: `https://github.com/${v}` }[k];
  if (k !== 'email') { a.target = '_blank'; a.rel = 'noopener'; }
  const t = a.querySelector('[data-v]');
  if (t) t.textContent = k === 'telegram' ? '@' + v : k === 'whatsapp' ? '+' + v : v;
});

// Навигация
const nav = document.querySelector('nav.top');
addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 10), { passive: true });
const burger = document.querySelector('.burger'), mnav = document.querySelector('.mnav');
burger?.addEventListener('click', () => {
  const on = mnav.classList.toggle('on');
  burger.setAttribute('aria-expanded', on);
});
mnav?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => mnav.classList.remove('on')));

// Появление при прокрутке
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: .1 });
document.querySelectorAll('.rv').forEach(el => {
  const sib = [...el.parentElement.children].filter(c => c.classList.contains('rv'));
  el.style.transitionDelay = Math.min(sib.indexOf(el), 6) * 60 + 'ms';
  io.observe(el);
});

// Подсветка карточек за курсором
document.querySelectorAll('.sol').forEach(c => c.addEventListener('pointermove', e => {
  const r = c.getBoundingClientRect();
  c.style.setProperty('--x', e.clientX - r.left + 'px');
  c.style.setProperty('--y', e.clientY - r.top + 'px');
}));

// Вкладки каталога
document.querySelectorAll('.tab[data-tab]').forEach(t => t.addEventListener('click', () => {
  document.querySelectorAll('.tab[data-tab]').forEach(x => { x.classList.toggle('on', x === t); x.setAttribute('aria-selected', x === t); });
  document.querySelectorAll('.panel').forEach(p => p.classList.toggle('on', p.id === t.dataset.tab));
}));

// Сменяющееся слово в заголовке
const rot = document.querySelector('.rotator b');
if (rot) {
  const words = JSON.parse(rot.dataset.words); let i = 0;
  setInterval(() => {
    i = (i + 1) % words.length;
    rot.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-12px)' }], { duration: 220, fill: 'forwards' }).onfinish = () => {
      rot.textContent = words[i];
      rot.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 260, fill: 'forwards' });
    };
  }, 2200);
}

// Увеличение скриншотов
const lb = document.getElementById('lb');
if (lb) {
  document.querySelectorAll('.zoom img').forEach(i => i.addEventListener('click', () => { lb.querySelector('img').src = i.src; lb.classList.add('on'); }));
  lb.addEventListener('click', () => lb.classList.remove('on'));
  addEventListener('keydown', e => { if (e.key === 'Escape') lb.classList.remove('on'); });
}

// «Обсудить» на карточке решения сразу отмечает услугу в форме
document.querySelectorAll('[data-want]').forEach(a => a.addEventListener('click', () => {
  const box = [...document.querySelectorAll('form.lead input[name=need]')].find(x => x.value === a.dataset.want);
  if (box) box.checked = true;
}));

// Заявка: собираем текст и отправляем через почту / Telegram / WhatsApp
const toast = m => { const t = document.getElementById('toast'); t.textContent = m; t.classList.add('on'); setTimeout(() => t.classList.remove('on'), 3200); };
const form = document.querySelector('form.lead');
if (form) {
  const text = () => {
    const d = new FormData(form);
    const need = d.getAll('need').join(', ') || 'не выбрано';
    return `Здравствуйте! Заявка с сайта.\n\nИмя: ${d.get('name')}\nКонтакт: ${d.get('contact')}\nКомпания / сфера: ${d.get('biz') || '—'}\nЧто нужно: ${need}\nБюджет: ${d.get('budget')}\nСроки: ${d.get('when')}\n\nЗадача:\n${d.get('task') || '—'}`;
  };
  const ok = () => form.reportValidity();
  const via = form.querySelector('[data-send]');
  if (CONTACT.telegram) form.querySelector('[data-send-tg]').hidden = false;
  if (CONTACT.whatsapp) form.querySelector('[data-send-wa]').hidden = false;
  form.addEventListener('submit', e => {
    e.preventDefault(); if (!ok()) return;
    location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent('Заявка на разработку')}&body=${encodeURIComponent(text())}`;
    toast('Открываю почту с готовым письмом');
  });
  form.querySelector('[data-send-tg]')?.addEventListener('click', async () => {
    if (!ok()) return;
    try { await navigator.clipboard.writeText(text()); toast('Текст заявки скопирован, вставьте его в чат'); } catch {}
    open(`https://t.me/${CONTACT.telegram}`, '_blank');
  });
  form.querySelector('[data-send-wa]')?.addEventListener('click', () => {
    if (!ok()) return;
    open(`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text())}`, '_blank');
  });
}
