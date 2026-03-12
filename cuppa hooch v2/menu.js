/* ============================================
   CUPPA HOOCH — Digital Menu
   menu.js
   ============================================ */

'use strict';

/* ── DOM references ── */
const viewerScreen  = document.getElementById('viewer-screen');
const viewerCtr     = document.getElementById('viewer-counter');
const slidesTrack   = document.getElementById('slides-track');
const dotRow        = document.getElementById('dot-row');
const prevBtn       = document.getElementById('prev-btn');
const nextBtn       = document.getElementById('next-btn');
const closeBtn      = document.getElementById('close-btn');
const fullscreenBtn = document.getElementById('fullscreen-btn');
const fullscreenIcon= document.getElementById('fullscreen-icon');
const slideArea     = document.getElementById('slide-area');

let current = 0;
let total   = 0;
let isCover = false;

/* ══════════════════════════════
   OPEN VIEWER
══════════════════════════════ */
function openViewer(label, images) {
  current = 0;
  total   = images.length;

  /* build slides */
  slidesTrack.innerHTML = '';
  images.forEach((src, i) => {
    const slide = document.createElement('div');
    slide.className = 'slide';

    const img = document.createElement('img');
    img.alt = label + ' — page ' + (i + 1);
    img.src = src;
    img.onerror = function () {
      slide.innerHTML = '';
      slide.appendChild(makePlaceholder(label, i + 1));
    };

    slide.appendChild(img);
    slidesTrack.appendChild(slide);
  });

  /* build dots */
  dotRow.innerHTML = '';
  images.forEach((_, i) => {
    const d = document.createElement('div');
    d.className = 'dot';
    d.addEventListener('click', () => goTo(i));
    dotRow.appendChild(d);
  });

  /* show / hide navigation based on slide count */
  const multi = total > 1;
  prevBtn.style.display   = multi ? '' : 'none';
  nextBtn.style.display   = multi ? '' : 'none';
  dotRow.style.display    = multi ? '' : 'none';
  viewerCtr.style.display = multi ? '' : 'none';

  updateUI();

  viewerScreen.classList.add('open');
  document.body.style.overflow = 'hidden';
}

/* ══════════════════════════════
   CLOSE VIEWER
══════════════════════════════ */
function closeViewer() {
  viewerScreen.classList.remove('open');
  document.body.style.overflow = '';
  resetFitMode();
}

/* ══════════════════════════════
   GO TO SLIDE
══════════════════════════════ */
function goTo(index) {
  current = Math.max(0, Math.min(index, total - 1));
  slidesTrack.style.transform = 'translateX(-' + current * 100 + '%)';
  updateUI();
}

/* ── sync UI to current slide ── */
function updateUI() {
  viewerCtr.textContent = (current + 1) + ' / ' + total;
  prevBtn.disabled = current === 0;
  nextBtn.disabled = current === total - 1;
  document.querySelectorAll('.dot').forEach((d, i) =>
    d.classList.toggle('active', i === current)
  );
}

/* ── placeholder when image fails to load ── */
function makePlaceholder(label, page) {
  const div = document.createElement('div');
  div.className = 'slide-placeholder';
  div.innerHTML =
    '<i class="fa-regular fa-image"></i>' +
    '<span class="ph-title">' + label + ' — Page ' + page + '</span>' +
    '<span class="ph-sub">Add filename in data-images</span>';
  return div;
}

/* ══════════════════════════════
   FIT / FILL TOGGLE
══════════════════════════════ */
fullscreenBtn.addEventListener('click', () => {
  isCover = !isCover;

  document.querySelectorAll('.slide img').forEach(img => {
    img.classList.toggle('cover', isCover);
  });

  fullscreenIcon.className = isCover
    ? 'fa-solid fa-compress'
    : 'fa-solid fa-expand';

  fullscreenBtn.title = isCover ? 'Fit to screen' : 'Fill screen';
});

function resetFitMode() {
  isCover = false;
  document.querySelectorAll('.slide img').forEach(img => img.classList.remove('cover'));
  fullscreenIcon.className = 'fa-solid fa-expand';
  fullscreenBtn.title = 'Fill screen';
}

/* ══════════════════════════════
   EVENTS
══════════════════════════════ */

/* category click */
document.getElementById('cat-grid').addEventListener('click', (e) => {
  const btn = e.target.closest('.cat-btn');
  if (!btn) return;
  const label  = btn.dataset.label;
  const images = btn.dataset.images.split(',').map(s => s.trim()).filter(Boolean);
  if (images.length) openViewer(label, images);
});

/* arrows */
prevBtn.addEventListener('click', () => goTo(current - 1));
nextBtn.addEventListener('click', () => goTo(current + 1));

/* close */
closeBtn.addEventListener('click', closeViewer);

/* keyboard */
document.addEventListener('keydown', (e) => {
  if (!viewerScreen.classList.contains('open')) return;
  if (e.key === 'ArrowLeft')  goTo(current - 1);
  if (e.key === 'ArrowRight') goTo(current + 1);
  if (e.key === 'Escape')     closeViewer();
});

/* touch swipe */
let txStart = 0;
let txDelta = 0;

slideArea.addEventListener('touchstart', (e) => {
  txStart = e.touches[0].clientX;
  txDelta = 0;
}, { passive: true });

slideArea.addEventListener('touchmove', (e) => {
  txDelta = e.touches[0].clientX - txStart;
}, { passive: true });

slideArea.addEventListener('touchend', () => {
  if (Math.abs(txDelta) > 50) {
    txDelta < 0 ? goTo(current + 1) : goTo(current - 1);
  }
});
