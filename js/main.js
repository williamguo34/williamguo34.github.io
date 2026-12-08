const navLinks = Array.from(document.querySelectorAll('nav a[href^="#"]'));
const sections = document.querySelectorAll('main > section[id]');
const experienceSection = document.querySelector('#experience');

function updateCurrentSection() {
  const headerHeight = document.querySelector('.site-header').offsetHeight;
  const readingLine = headerHeight + 40;
  const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  let current = '';

  sections.forEach(section => {
    if (section.getBoundingClientRect().top <= readingLine) current = '#' + section.id;
  });
  if (atBottom) {
    const experienceTop = experienceSection.getBoundingClientRect().top;
    const experienceIsTarget = window.location.hash === '#experience';
    // Short sections may reach the scroll limit before their headings reach the header.
    current = experienceIsTarget && experienceTop >= headerHeight - 1
      ? '#experience'
      : '#contact';
  }

  navLinks.forEach(link => {
    if (link.hash === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}

let sectionUpdate = 0;
function scheduleSectionUpdate() {
  if (sectionUpdate) return;
  sectionUpdate = window.requestAnimationFrame(() => {
    sectionUpdate = 0;
    updateCurrentSection();
  });
}

window.addEventListener('scroll', scheduleSectionUpdate, { passive: true });
window.addEventListener('resize', scheduleSectionUpdate);
window.addEventListener('hashchange', scheduleSectionUpdate);
window.addEventListener('load', scheduleSectionUpdate);
updateCurrentSection();
