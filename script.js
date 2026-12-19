// The sample report. The page itself scrolls (no inner scroll box). The topic list follows: on wide
// screens it is the sidebar; on phones it is a strip stuck to the top whose current topic slides to
// the middle, with the topics already passed sliding off to the left.
const sidebar = document.querySelector('.report-sidebar');
const topicNav = document.querySelector('.report-topics');
const sheetLinks = [...document.querySelectorAll('[data-sheet]')];
const sheets = [...document.querySelectorAll('.report-sheet')];
const phone = matchMedia('(max-width: 700px)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let activeSheet = -1;
let scheduled = false;

function stuckHeight() {
  return phone.matches ? sidebar.getBoundingClientRect().height : 0;
}
function centreTopic(link, behavior) {
  if (!phone.matches) return;
  const left = link.offsetLeft - (topicNav.clientWidth - link.offsetWidth) / 2;
  topicNav.scrollTo({left, behavior});
}
function highlightSheet(index, force) {
  if (activeSheet === index && !force) return;
  activeSheet = index;
  sheetLinks.forEach((link, i) => {
    link.toggleAttribute('aria-current', i === index);
    link.classList.toggle('is-past', i < index);
  });
  centreTopic(sheetLinks[index], reducedMotion.matches ? 'instant' : 'smooth');
}
function updateActiveSheet() {
  scheduled = false;
  const top = stuckHeight();
  const line = top + (innerHeight - top) * (phone.matches ? 0.35 : 0.5);
  let closest = 0;
  sheets.forEach((sheet, index) => {
    if (sheet.getBoundingClientRect().top <= line) closest = index;
  });
  highlightSheet(closest);
}
function scheduleUpdate() {
  if (!scheduled) { scheduled = true; requestAnimationFrame(updateActiveSheet); }
}
sheetLinks.forEach((link, index) => link.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const behavior = reducedMotion.matches || event.detail === 0 ? 'instant' : 'smooth';
  const y = scrollY + sheets[index].getBoundingClientRect().top - stuckHeight() + 1;
  window.scrollTo({top: y, behavior});
}));
window.addEventListener('scroll', scheduleUpdate, {passive: true});
window.addEventListener('resize', () => { if (activeSheet >= 0) highlightSheet(activeSheet, true); scheduleUpdate(); }, {passive: true});
phone.addEventListener('change', () => highlightSheet(Math.max(activeSheet, 0), true));
updateActiveSheet();
const priceNumbers = [...document.querySelectorAll('[data-price]')];
const formatPrice = value => `₹${new Intl.NumberFormat('en-IN').format(value)}`;
const pricingSection = document.querySelector('#pricing');
if (pricingSection && priceNumbers.length) {
  const priceObserver = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    priceObserver.disconnect();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const duration = 850;
    const start = performance.now();
    function update(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      priceNumbers.forEach(number => {
        const target = Number(number.dataset.price);
        number.textContent = formatPrice(Math.round(target * eased));
      });
      if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
  }, { threshold: 0.35 });
  priceObserver.observe(pricingSection);
}
// Keep section links smooth without relying on the browser's instant hash jump.
document.querySelectorAll('.header-nav a[href^="#"], .sample-link[href^="#"], .floating-contact[href^="#"]').forEach(link => {
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    event.preventDefault();
    const top = scrollY + target.getBoundingClientRect().top;
    window.scrollTo({top, behavior: reducedMotion.matches || event.detail === 0 ? 'instant' : 'smooth'});
    history.pushState(null, '', link.getAttribute('href'));
  });
});

const floatingContact = document.querySelector('.floating-contact');
const contactSection = document.querySelector('#contact');
let floatScheduled = false;
function updateFloatingContact() {
  floatScheduled = false;
  const afterHero = scrollY > innerHeight * 0.65;
  const beforeContact = contactSection.getBoundingClientRect().top > innerHeight * 0.75;
  floatingContact.classList.toggle('is-visible', afterHero && beforeContact);
}
function scheduleFloatingContact() {
  if (!floatScheduled) { floatScheduled = true; requestAnimationFrame(updateFloatingContact); }
}
window.addEventListener('scroll', scheduleFloatingContact, {passive:true});
window.addEventListener('resize', scheduleFloatingContact, {passive:true});
window.addEventListener('pageshow', scheduleFloatingContact);
updateFloatingContact();

// Telegram links. On phones, open the Telegram app directly (tg://), which does not go through t.me:
// some mobile networks block or break t.me. If the app does not open (not installed), fall back to the
// t.me page. On computers the t.me link works as usual.
const touchScreen = matchMedia('(pointer: coarse)');
document.querySelectorAll('a[data-telegram]').forEach(link => link.addEventListener('click', event => {
  if (!touchScreen.matches || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const web = link.href;
  let left = false;
  const away = () => { left = true; };
  document.addEventListener('visibilitychange', away, {once: true});
  window.addEventListener('pagehide', away, {once: true});
  window.location.href = `tg://resolve?domain=${encodeURIComponent(link.dataset.telegram)}`;
  setTimeout(() => {
    document.removeEventListener('visibilitychange', away);
    if (!left && document.visibilityState === 'visible') window.location.href = web;
  }, 1500);
}));
