const viewer = document.querySelector('dialog');
let gallery = [];
let activeFigure = 0;

function showFigure(index) {
  activeFigure = (index + gallery.length) % gallery.length;
  const source = gallery[activeFigure];
  const image = viewer.querySelector('img');
  image.src = source.src;
  image.alt = source.alt;
  image.parentElement.scrollLeft = 0;
  viewer.querySelector('p').textContent = source.alt;
}

document.querySelectorAll('.figure-art').forEach(button => {
  button.addEventListener('click', () => {
    gallery = Array.from(button.closest('article').querySelectorAll('.figure-art img'));
    viewer.querySelectorAll('#prev, #next').forEach(control => {
      control.hidden = gallery.length < 2;
    });
    showFigure(gallery.indexOf(button.querySelector('img')));
    viewer.showModal();
  });
});
viewer.querySelector('#prev').onclick = () => showFigure(activeFigure - 1);
viewer.querySelector('#next').onclick = () => showFigure(activeFigure + 1);
viewer.querySelector('#close').onclick = () => viewer.close();
viewer.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') showFigure(activeFigure - 1);
  if (event.key === 'ArrowRight') showFigure(activeFigure + 1);
});
viewer.addEventListener('click', event => {
  if (event.target === viewer) viewer.close();
});
