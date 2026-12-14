(() => {
  // Durations and waveform peaks render independently of media downloads.
  const clips = [
    [2.037,[7,7,7,6,5,2,2,31,41,50,62,47,34,34,35,38,35,44,64,55,48,38,16,42,65,72,83,16,9,12,39,48,31,33,32,22,22,89,83,67,43,6,5,14,44,17,32,36,28,24,29,32,28,25,20,8,5,27,28,20,15,95,78,73,61,63,81,35,7,5,5,50,27,10,62,50,46,49,29,10,6,5,5,9],"location-original.wav"],
    [2.02,[1,1,1,1,1,1,1,4,42,48,44,18,9,8,9,11,38,54,64,61,55,64,92,94,90,67,7,16,19,11,26,84,94,95,82,10,3,3,88,89,29,66,62,38,29,42,68,69,44,28,15,12,12,11,70,94,94,93,90,13,2,14,16,52,57,53,50,38,26,11,3,2,1,1,1,1,1,1,1,1,1,1,1,1],"location-speaker.wav"],
    [2.02,[1,1,1,1,1,1,1,6,35,40,40,14,9,9,10,9,11,55,69,64,54,63,79,83,77,54,64,72,59,16,13,14,14,55,86,93,95,84,65,7,3,6,59,24,60,61,52,38,38,56,53,33,29,27,45,80,85,76,52,3,1,1,10,18,59,59,56,54,40,12,7,7,7,6,6,4,2,1,1,1,1,1,1,1],"location-joint.wav"],
    [1.6,[22,21,17,25,20,24,19,18,11,5,4,4,4,4,4,4,4,5,5,7,50,95,87,65,66,82,86,90,94,88,25,26,16,18,20,14,24,21,29,71,80,75,89,62,19,10,14,21,19,33,82,92,94,94,84,25,26,29,31,20,18,23,26,29,28,31,43,55,48,23,26,26,29,29,23,17,25,24,28,26,21,21,13,6],"quantity-original.wav"],
    [1.6,[1,1,1,1,1,1,1,1,1,1,26,48,61,84,87,83,88,86,78,55,35,10,7,5,4,3,4,5,8,9,35,60,66,70,65,45,16,6,23,22,11,8,71,88,95,90,81,52,16,14,12,10,10,13,11,8,17,26,21,17,15,14,13,13,7,5,7,7,6,6,4,5,3,2,1,1,1,1,1,1,1,1,1,1],"quantity-speaker.wav"],
    [1.6,[1,1,1,1,1,1,1,1,1,3,48,66,80,76,77,71,66,82,86,86,88,82,31,16,13,11,11,12,10,8,51,62,33,35,32,13,5,2,7,12,11,10,82,94,95,92,85,44,17,17,16,14,12,12,10,10,17,27,25,20,17,17,15,14,9,6,9,9,7,8,6,6,5,3,2,1,1,1,1,1,1,1,1,1],"quantity-joint.wav"],
    [7.939,[6,4,47,44,64,63,45,71,41,84,95,47,26,45,26,34,28,87,71,36,17,44,38,55,51,37,32,18,7,6,4,37,46,18,82,72,24,17,89,83,71,65,57,37,52,38,42,35,33,17,26,32,5,43,37,51,68,60,34,33,25,7,8,7,81,87,62,71,40,82,62,46,25,40,26,47,49,23,84,52,12,25,12,6],"organization-original.wav"],
    [8.05,[1,1,36,58,61,54,29,45,38,17,54,60,20,56,56,36,85,82,50,47,9,28,53,46,37,28,19,36,40,3,92,95,4,8,72,72,57,58,64,65,35,31,36,37,16,30,25,10,40,42,11,85,76,30,52,53,50,41,29,3,3,3,61,90,13,61,87,75,50,20,39,38,34,61,25,56,55,8,49,34,9,1,1,1],"organization-speaker.wav"],
    [8.3,[1,1,21,20,19,39,26,55,57,87,87,61,30,31,27,93,80,44,14,47,14,26,52,33,32,42,23,15,2,1,1,10,33,59,4,95,86,10,60,70,62,70,68,29,30,44,23,36,37,26,35,38,28,80,13,22,69,62,55,30,26,8,3,1,1,1,73,71,43,39,65,39,22,36,35,43,6,51,33,27,29,5,1,1],"organization-joint.wav"]
  ];
  const card = document.querySelector('.speech');
  const choices = card.querySelectorAll('.choices button');
  const compare = card.querySelector('.compare');
  const sentences = [
    ['We see what is happening in |Turkey|.', 'We see what’s happening in |Turkey|.', 'We see what is happening in |that place|.'],
    ['I have |three| questions.', 'I have |three| questions.', 'I have |some| questions.'],
    ['The European Council', 'The European Council', 'The regional body'].map(subject =>
      '|' + subject + '| invited the Commission to reflect further on these issues with the possibilities offered by the Treaty of Lisbon.')
  ];
  let timer, comparing = false, nearby = false;
  let generation = 0, current = 0;
  const players = ['Original','Speaker Anonymization','Speaker + Content Anonymization'].map((name,i) => {
    compare.before(card.querySelector('template').content.cloneNode(true));
    const row = compare.previousElementSibling;
    const audio = new Audio();
    const button = row.querySelector('button');
    const seek = row.querySelector('input');
    const bars = row.querySelector('.bars');
    const time = row.querySelector('output');
    row.querySelector('.eyebrow').textContent = name;
    seek.setAttribute('aria-label', 'Seek ' + name);
    let source, pending = false, failed = false;
    function update() {
      const t = audio.currentTime;
      seek.value = t;
      time.textContent = (t || Number(seek.max)).toFixed(1) + 's';
      Array.from(bars.children).forEach((bar,j) => bar.classList.toggle('played', j < t / seek.max * bars.childElementCount));
      const action = failed ? 'Retry' : pending ? 'Cancel loading' : audio.paused ? 'Play' : 'Pause';
      button.textContent = failed ? '↻' : pending ? '…' : audio.paused ? '▶' : 'Ⅱ';
      button.title = action + ' ' + name;
      button.setAttribute('aria-label', button.title);
    }
    function prepare() {
      if (!audio.hasAttribute('src') || audio.error) audio.src = source;
    }
    function play() {
      prepare();
      failed = false;
      pending = true;
      update();
      const request = generation;
      audio.play().catch(() => {
        if (request !== generation) return;
        stop();
        failed = true;
        update();
      });
    }
    function pause() {
      pending = false;
      audio.pause();
      update();
    }
    seek.oninput = () => {
      prepare();
      audio.currentTime = Number(seek.value);
      update();
    };
    audio.ontimeupdate = audio.onpause = update;
    audio.onwaiting = () => { pending = !audio.paused; update(); };
    audio.onplaying = () => { pending = false; update(); };
    audio.onerror = () => {
      if (!audio.error || !audio.hasAttribute('src')) return;
      if (pending || !audio.paused || (comparing && current === i)) stop();
      failed = true;
      update();
    };
    button.onclick = () => {
      const start = audio.paused && !pending;
      stop();
      if (start) play();
    };
    audio.onended = () => {
      update();
      if (!comparing || current !== i) return;
      if (i + 1 < players.length) timer = setTimeout(() => players[++current].play(), 400);
      else stop();
    };
    function load(index) {
      const [length, peaks, file] = clips[index * 3 + i];
      source = 'assets/speech/' + file;
      failed = false;
      if (audio.hasAttribute('src')) {
        audio.removeAttribute('src');
        audio.load();
      }
      seek.max = length;
      bars.replaceChildren(...peaks.map(h => {
        const bar = document.createElement('i');
        bar.style.height = h + '%';
        return bar;
      }));
      const text = sentences[index][i].split('|');
      const mark = document.createElement('mark');
      mark.textContent = text[1];
      row.querySelector('.words').replaceChildren(text[0],mark,text[2]);
      update();
    }
    return { audio, load, prepare, play, pause };
  });
  function stop() {
    generation++;
    clearTimeout(timer);
    comparing = false;
    players.forEach(p => p.pause());
    compare.textContent = 'Play comparison';
  }
  function preload() {
    if (nearby && !navigator.connection?.saveData) players.forEach(p => p.prepare());
  }
  compare.onclick = () => {
    if (comparing) return stop();
    stop();
    players.forEach(p => p.audio.currentTime = 0);
    comparing = true;
    current = 0;
    compare.textContent = 'Stop comparison';
    players[0].play();
  };
  choices.forEach((button,i) => button.onclick = () => {
    if (button.getAttribute('aria-pressed') === 'true') return;
    stop();
    choices.forEach(b => b.setAttribute('aria-pressed', b === button));
    players.forEach(p => p.load(i));
    preload();
  });
  choices[0].click();
  new IntersectionObserver(([entry]) => {
    nearby = entry.isIntersecting;
    preload();
  }, {rootMargin: '300px 0px'}).observe(card.querySelector('.listen'));
  window.addEventListener('pagehide', stop);
})();
