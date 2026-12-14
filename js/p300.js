// Illustrative row/column scan. The strongest row and column intersect at P.
const matrix = document.querySelector('.matrix');
const play = document.querySelector('#play');
const decoded = document.querySelector('#decoded');
const step = document.querySelector('#step');
const cells = Array.from(matrix.textContent, letter => {
  const cell = document.createElement('span');
  cell.textContent = letter;
  return cell;
});
matrix.replaceChildren(...cells);
const sequence = [2, 10, 0, 7, 4, 9, 1, 6, 5, 11, 3, 8];
const scores = [0.12, 0.08, 0.91, 0.21, 0.16, 0.09, 0.11, 0.17, 0.06, 0.86, 0.15, 0.23];
const totals = cells.map((_, i) => scores[Math.floor(i / 6)] + scores[6 + i % 6]);
const winner = totals.indexOf(Math.max(...totals));
const score = document.querySelector('#score');
let frame = 0;
let timer;
function render() {
  const group = sequence[frame];
  const done = frame === sequence.length;
  step.textContent = done ? 'Selected' : group < 6 ? 'Row ' + (group + 1) : 'Column ' + (group - 5);
  score.textContent = done ? '–' : scores[group].toFixed(2);
  decoded.textContent = done ? cells[winner].textContent : '–';
  cells.forEach((cell, i) => {
    const active = group === Math.floor(i / 6) || group === 6 + i % 6;
    cell.classList.toggle('lit', active);
    cell.classList.toggle('hit', done ? i === winner : active && scores[group] > 0.5);
  });
}
function toggle() {
  if (timer) {
    clearInterval(timer);
    timer = null;
    play.textContent = 'Play';
  } else {
    play.textContent = 'Pause';
    timer = setInterval(() => {
      frame = (frame + 1) % (sequence.length + 1);
      render();
    }, 950);
  }
}
render();
play.hidden = false;
play.addEventListener('click', toggle);
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) toggle();
