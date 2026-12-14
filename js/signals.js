// All moving signals are illustrations. Research figures are separate static images.
function wave(ctx, width, height, time, pointer) {
  const dark = ctx.canvas.closest('.contact');
  const phase = time * .42;
  const amplitude = height * .39 * Math.min(1, time / 1.2);
  const offset = Math.sin(phase) * .025;
  const envelope = x => Math.exp(-x * x);
  const step = Math.max(2, width / 640);
  ctx.lineWidth = .85;
  for (let line = 0; line < 34; line++) {
    const layer = line / 33;
    ctx.strokeStyle = dark ? 'rgba(129,181,255,.48)' : 'rgba(36,92,231,.36)';
    ctx.beginPath();
    for (let pixel = 0; pixel <= width + step; pixel += step) {
      const x = pixel / width;
      const position = x + offset - layer * .05;
      const gain = .09 + .92 * envelope((position - .21) * 8)
        + .55 * envelope((position - .48) * 12)
        + .96 * envelope((position - .77) * 8)
        + (pointer !== null ? .4 * envelope((x - pointer) * 14) : 0);
      const carrier = Math.sin(position * 29 + Math.sin(phase + layer * 3) * 1.2);
      const ripple = Math.cos(position * 51 - phase + layer * 3);
      ctx.lineTo(pixel, height / 2 + amplitude * gain * (.74 * carrier + .26 * ripple));
    }
    ctx.stroke();
  }
}

const active = new Set();
let lastFrame = 0;
let animation;
function paint(now) {
  if (now - lastFrame >= 32 || reduceMotion.matches) {
    lastFrame = now;
    for (const render of active) render(reduceMotion.matches ? 3 : now / 1000);
  }
  animation = active.size && !reduceMotion.matches ? requestAnimationFrame(paint) : null;
}

function refresh() {
  cancelAnimationFrame(animation);
  lastFrame = -100;
  paint(performance.now());
}

document.querySelectorAll('canvas.wave').forEach(canvas => {
  const ctx = canvas.getContext('2d');
  let pointer = null;
  function render(time) {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    ctx.save();
    ctx.scale(canvas.width / width, canvas.height / height);
    ctx.clearRect(0, 0, width, height);
    wave(ctx, width, height, time, pointer);
    ctx.restore();
  }
  canvas.onpointermove = event => {
    pointer = event.offsetX / canvas.clientWidth;
  };
  canvas.onpointerleave = () => { pointer = null; };
  new ResizeObserver(([entry]) => {
    const scale = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(entry.contentRect.width * scale);
    canvas.height = Math.round(entry.contentRect.height * scale);
    render(3);
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) active.add(render);
    else active.delete(render);
    refresh();
  }).observe(canvas);
});
reduceMotion.addEventListener('change', refresh);
