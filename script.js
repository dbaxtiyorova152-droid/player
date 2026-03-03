// ========================
//   State
// ========================
let songs        = [];   // { name, artist, url, file }
let currentIndex = -1;
let isPlaying    = false;
let isShuffle    = false;
let isRepeat     = false;
let eqInterval   = null;

const COLORS = [
  { gradient: "linear-gradient(135deg,#ff4d6d33,#ff8fa333)", bg: "#2a1520" },
  { gradient: "linear-gradient(135deg,#7860ff33,#60b0ff33)", bg: "#151520" },
  { gradient: "linear-gradient(135deg,#00c98833,#ffd16633)", bg: "#15201a" },
  { gradient: "linear-gradient(135deg,#ff8c0033,#ff4d6d33)", bg: "#201815" },
  { gradient: "linear-gradient(135deg,#00bcd433,#7860ff33)", bg: "#151a20" },
];


const audio             = document.getElementById('audioEl');
const playBtn           = document.getElementById('playBtn');
const playIcon          = document.getElementById('playIcon');
const pauseIcon         = document.getElementById('pauseIcon');
const prevBtn           = document.getElementById('prevBtn');
const nextBtn           = document.getElementById('nextBtn');
const shuffleBtn        = document.getElementById('shuffleBtn');
const repeatBtn         = document.getElementById('repeatBtn');
const progressFill      = document.getElementById('progressFill');
const progressContainer = document.getElementById('progressContainer');
const currentTimeEl     = document.getElementById('currentTime');
const totalTimeEl       = document.getElementById('totalTime');
const songTitle         = document.getElementById('songTitle');
const songArtist        = document.getElementById('songArtist');
const volumeSlider      = document.getElementById('volumeSlider');
const volValue          = document.getElementById('volValue');
const playlistItems     = document.getElementById('playlistItems');
const playlistCount     = document.getElementById('playlistCount');
const vinyl             = document.getElementById('vinyl');
const albumArt          = document.getElementById('albumArt');
const eqBars            = document.getElementById('eqBars');
const uploadZone        = document.getElementById('uploadZone');
const fileInput         = document.getElementById('fileInput');


for (let i = 0; i < 12; i++) {
  const bar = document.createElement('div');
  bar.className = 'eq-bar';
  bar.style.height = '4px';
  eqBars.appendChild(bar);
}


function formatTime(sec) {
  if (isNaN(sec)) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function cleanName(filename) {
  
  return filename.replace(/\.[^/.]+$/, '');
}

function parseArtistTitle(name) {
  
  if (name.includes(' - ')) {
    const parts = name.split(' - ');
    return { artist: parts[0].trim(), title: parts.slice(1).join(' - ').trim() };
  }
  return { artist: 'Noma\'lum', title: name };
}


function handleFiles(files) {
  const audioFiles = Array.from(files).filter(f => f.type.startsWith('audio/'));
  if (!audioFiles.length) return;

  audioFiles.forEach(file => {
    const url  = URL.createObjectURL(file);
    const parsed = parseArtistTitle(cleanName(file.name));
    songs.push({
      name:   parsed.title,
      artist: parsed.artist,
      url,
      color:  COLORS[songs.length % COLORS.length]
    });
  });

  renderPlaylist();

  
  if (currentIndex === -1) {
    loadSong(0);
  }
}


function loadSong(index) {
  if (index < 0 || index >= songs.length) return;

  const wasPlaying = isPlaying;
  currentIndex = index;
  const song   = songs[index];

  audio.src = song.url;
  audio.load();

  songTitle.textContent  = song.name;
  songArtist.textContent = song.artist;
  totalTimeEl.textContent   = '0:00';
  currentTimeEl.textContent = '0:00';
  progressFill.style.width  = '0%';

  albumArt.style.setProperty('--art-gradient', song.color.gradient);
  albumArt.style.background = song.color.bg;

  renderPlaylist();

  if (wasPlaying) {
    audio.play().then(() => {
      setPlayState(true);
    });
  }
}


function setPlayState(playing) {
  isPlaying = playing;
  playIcon.style.display  = playing ? 'none'  : 'block';
  pauseIcon.style.display = playing ? 'block' : 'none';
  vinyl.classList.toggle('playing', playing);
  animateEQ();
  renderPlaylist();
}


function togglePlay() {
  if (currentIndex === -1 || songs.length === 0) return;

  if (isPlaying) {
    audio.pause();
    setPlayState(false);
  } else {
    audio.play().then(() => setPlayState(true)).catch(console.error);
  }
}


function goPrev() {
  if (!songs.length) return;
  let idx = isShuffle
    ? Math.floor(Math.random() * songs.length)
    : (currentIndex - 1 + songs.length) % songs.length;
  loadSong(idx);
  if (isPlaying) audio.play();
}

function goNext() {
  if (!songs.length) return;
  let idx = isShuffle
    ? Math.floor(Math.random() * songs.length)
    : (currentIndex + 1) % songs.length;
  loadSong(idx);
  if (isPlaying) audio.play();
}


function animateEQ() {
  clearInterval(eqInterval);
  const bars = eqBars.querySelectorAll('.eq-bar');
  eqInterval = setInterval(() => {
    bars.forEach(bar => {
      bar.style.height = (isPlaying ? Math.random() * 20 + 4 : 4) + 'px';
    });
  }, 120);
}


function renderPlaylist() {
  playlistItems.innerHTML = '';
  playlistCount.textContent = `${songs.length} ta qo'shiq`;

  if (!songs.length) {
    playlistItems.innerHTML = '<div class="empty-msg">Hali qo\'shiq yo\'q 🎶</div>';
    return;
  }

  songs.forEach((song, i) => {
    const item = document.createElement('div');
    item.className = 'playlist-item' + (i === currentIndex ? ' active' : '');

    item.innerHTML = `
      <div class="playing-wave ${i === currentIndex && !isPlaying ? 'paused' : ''}">
        <div class="wave-b"></div><div class="wave-b"></div><div class="wave-b"></div>
      </div>
      <span class="item-num">${i + 1}</span>
      <div class="item-info">
        <div class="item-name">${song.name}</div>
        <div class="item-artist">${song.artist}</div>
      </div>
      <button class="item-del" data-index="${i}" title="O'chirish">✕</button>
    `;

    item.addEventListener('click', (e) => {
      if (e.target.classList.contains('item-del')) return;
      const wasPlaying = isPlaying;
      loadSong(i);
      if (wasPlaying) audio.play().then(() => setPlayState(true));
    });

    playlistItems.appendChild(item);
  });

  // O'chirish tugmalari
  playlistItems.querySelectorAll('.item-del').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const idx = parseInt(btn.dataset.index);
      removeSong(idx);
    });
  });
}


function removeSong(idx) {
  URL.revokeObjectURL(songs[idx].url);
  songs.splice(idx, 1);

  if (songs.length === 0) {
    audio.pause();
    audio.src = '';
    currentIndex = -1;
    isPlaying    = false;
    setPlayState(false);
    songTitle.textContent  = 'Qo\'shiq yuklanmagan';
    songArtist.textContent = 'Fayl tanlang';
    totalTimeEl.textContent   = '0:00';
    currentTimeEl.textContent = '0:00';
    progressFill.style.width  = '0%';
  } else if (idx === currentIndex) {
    const newIdx = Math.min(idx, songs.length - 1);
    loadSong(newIdx);
    if (isPlaying) audio.play();
  } else if (idx < currentIndex) {
    currentIndex--;
  }

  renderPlaylist();
}


audio.addEventListener('timeupdate', () => {
  if (!audio.duration) return;
  const pct = (audio.currentTime / audio.duration) * 100;
  progressFill.style.width  = pct + '%';
  currentTimeEl.textContent = formatTime(audio.currentTime);
});

audio.addEventListener('loadedmetadata', () => {
  totalTimeEl.textContent = formatTime(audio.duration);
});

audio.addEventListener('ended', () => {
  if (isRepeat) {
    audio.currentTime = 0;
    audio.play();
  } else {
    goNext();
  }
});


progressContainer.addEventListener('click', (e) => {
  if (!audio.duration) return;
  const rect  = progressContainer.getBoundingClientRect();
  const ratio = (e.clientX - rect.left) / rect.width;
  audio.currentTime = ratio * audio.duration;
});


volumeSlider.addEventListener('input', (e) => {
  const val = e.target.value;
  audio.volume = val / 100;
  volValue.textContent = val;
  volumeSlider.style.background =
    `linear-gradient(90deg, rgba(255,255,255,0.6) ${val}%, rgba(255,255,255,0.08) ${val}%)`;
});


playBtn.addEventListener('click', togglePlay);
prevBtn.addEventListener('click', goPrev);
nextBtn.addEventListener('click', goNext);

shuffleBtn.addEventListener('click', () => {
  isShuffle = !isShuffle;
  shuffleBtn.classList.toggle('active', isShuffle);
});

repeatBtn.addEventListener('click', () => {
  isRepeat = !isRepeat;
  repeatBtn.classList.toggle('active', isRepeat);
});


fileInput.addEventListener('change', (e) => {
  handleFiles(e.target.files);
  fileInput.value = '';
});


uploadZone.addEventListener('dragover', (e) => {
  e.preventDefault();
  uploadZone.classList.add('drag-over');
});

uploadZone.addEventListener('dragleave', () => {
  uploadZone.classList.remove('drag-over');
});

uploadZone.addEventListener('drop', (e) => {
  e.preventDefault();
  uploadZone.classList.remove('drag-over');
  handleFiles(e.dataTransfer.files);
});


volumeSlider.dispatchEvent(new Event('input'));
animateEQ();