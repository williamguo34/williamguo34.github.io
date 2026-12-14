const header = document.querySelector('.site-header');
const navLinks = Array.from(document.querySelectorAll('nav a[href^="#"]'));
const sections = document.querySelectorAll('main > section[id]');
const experienceSection = document.querySelector('#experience');

function updateCurrentSection() {
  const headerHeight = header.offsetHeight;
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

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const touchPreview = matchMedia('(hover: none) and (pointer: coarse)');
const previews = new Map();

function canPreview() {
  return !reduceMotion.matches && !navigator.connection?.saveData && !document.hidden;
}

// Desktop previews total about 620 KiB. Give them the full reading time to buffer.
function warmPreviews() {
  if (canPreview() && !touchPreview.matches) {
    previews.forEach(preview => preview.prepare());
  }
}

document.querySelectorAll('.preview').forEach(preview => {
  const card = preview.closest('a');
  const player = document.createElement('video');
  player.defaultMuted = true;
  player.loop = true;
  player.playsInline = true;
  player.preload = 'auto';
  player.setAttribute('aria-hidden', 'true');
  let active = false;
  let request = 0;
  let startupTimer;
  let animation;

  function stopVideo() {
    clearTimeout(startupTimer);
    request++;
    player.pause();
    player.classList.remove('playing');
  }

  // Animated WebP works even when the browser requires a click for muted video.
  function showAnimation() {
    if (!active || animation?.isConnected) return;
    stopVideo();
    if (!animation) {
      animation = new Image();
      animation.alt = '';
      animation.src = preview.dataset.video.replace('.mp4', '.webp');
      animation.onerror = () => {
        animation.remove();
        animation = null;
      };
    }
    preview.append(animation);
  }

  function prepare() {
    if (!player.src || player.error) {
      player.src = preview.dataset.video;
      preview.append(player);
    }
  }
  function stop() {
    active = false;
    stopVideo();
    animation?.remove();
  }
  function start() {
    if (active || !canPreview()) return;
    active = true;
    const id = ++request;
    prepare();
    player.muted = true;
    const initialTime = player.currentTime;
    // Some browsers leave play() pending indefinitely.
    startupTimer = setTimeout(() => {
      if (id === request && (player.paused || player.currentTime === initialTime)) showAnimation();
    }, 350);
    if (player.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) player.classList.add('playing');
    player.play().catch(() => {
      if (id === request) showAnimation();
    });
  }
  player.addEventListener('playing', () => {
    if (active && !player.paused) player.classList.add('playing');
  });
  player.addEventListener('error', showAnimation);
  card.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') start();
  });
  card.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse') stop();
  });
  previews.set(preview, {prepare, start, stop});
});

// On touch screens, play only the preview nearest the center after scrolling settles.
let selectedPreview;
let previewTimer;
function selectPreview() {
  let next;
  let distance = Infinity;
  if (touchPreview.matches && canPreview()) {
    for (const [element, preview] of previews) {
      const {top, bottom, height} = element.getBoundingClientRect();
      const offset = Math.abs((top + bottom - innerHeight) / 2);
      if (Math.min(bottom, innerHeight) - Math.max(top, 0) >= height * .7 && offset < distance) {
        distance = offset;
        next = preview;
      }
    }
  }
  if (next === selectedPreview) return;
  selectedPreview?.stop();
  selectedPreview = next;
  next?.start();
}
function schedulePreview() {
  if (!touchPreview.matches) return;
  clearTimeout(previewTimer);
  previewTimer = setTimeout(selectPreview, 150);
}
function resetPreviews() {
  clearTimeout(previewTimer);
  previews.forEach(preview => preview.stop());
  selectedPreview = undefined;
}
window.addEventListener('scroll', schedulePreview, {passive:true});
window.addEventListener('resize', schedulePreview);
function refreshPreviews() {
  resetPreviews();
  if (document.hidden) return;
  warmPreviews();
  schedulePreview();
}
refreshPreviews();
window.addEventListener('pageshow', event => {
  if (event.persisted) refreshPreviews();
});
window.addEventListener('pagehide', resetPreviews);
document.addEventListener('visibilitychange', refreshPreviews);
reduceMotion.addEventListener('change', refreshPreviews);
touchPreview.addEventListener('change', refreshPreviews);

const reveal = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    entry.target.classList.add('reveal');
    reveal.unobserve(entry.target);
  }
});
document.querySelectorAll('.research-card, .background-grid').forEach(block => reveal.observe(block));
