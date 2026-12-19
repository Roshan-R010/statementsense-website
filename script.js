const workflow = document.querySelector('#how-it-works');
document.querySelectorAll('[data-open-workflow]').forEach(link => {
  link.addEventListener('click', event => {
    event.preventDefault();
    workflow.open = true;
    workflow.querySelector('summary').focus({ preventScroll: true });
    workflow.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  });
});
// One native scroll surface keeps wheel, touch, keys and topic links in sync.
const gallery = document.querySelector('.report-gallery');
const sidebar = document.querySelector('.report-sidebar');
const topicNav = document.querySelector('.report-topics');
const sheetLinks = [...document.querySelectorAll('[data-sheet]')];
const sheets = [...document.querySelectorAll('.report-sheet')];
const mobileReport = matchMedia('(max-width: 700px)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let activeSheet = -1;
let scheduled = false;

function headerHeight() {
  return mobileReport.matches ? sidebar.getBoundingClientRect().height : 0;
}
function highlightSheet(index) {
  if (activeSheet === index) return;
  activeSheet = index;
  sheetLinks.forEach((link, i) => {
    if (i === index) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  // Keep the current topic visible in the phone's horizontal navigation.
  if (mobileReport.matches) {
    const link = sheetLinks[index];
    topicNav.scrollTo({left:link.offsetLeft - topicNav.offsetLeft - (topicNav.clientWidth-link.clientWidth)/2, behavior:'instant'});
  }
}
function updateActiveSheet() {
  scheduled = false;
  const center = headerHeight() + (innerHeight - headerHeight()) / 2;
  let closest = 0;
  let distance = Infinity;
  sheets.forEach((sheet, index) => {
    const rect = sheet.getBoundingClientRect();
    const delta = Math.abs(rect.top + rect.height / 2 - center);
    if (delta < distance) { closest = index; distance = delta; }
  });
  highlightSheet(closest);
}
function scheduleUpdate() {
  if (!scheduled) { scheduled = true; requestAnimationFrame(updateActiveSheet); }
}
function measureSidebar() {
  gallery.style.setProperty('--report-nav-height', `${sidebar.getBoundingClientRect().height}px`);
  scheduleUpdate();
}
sheetLinks.forEach((link, index) => link.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const top = scrollY + sheets[index].getBoundingClientRect().top - headerHeight();
  window.scrollTo({top, behavior: reducedMotion.matches || event.detail === 0 ? 'instant' : 'smooth'});
  scheduleUpdate();
}));
window.addEventListener('scroll', scheduleUpdate, {passive:true});
window.addEventListener('resize', measureSidebar, {passive:true});
window.addEventListener('pageshow', measureSidebar);
new ResizeObserver(measureSidebar).observe(sidebar);
measureSidebar();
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
