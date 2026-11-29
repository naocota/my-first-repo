// メニューページ：今見ているカテゴリのボタンに色を付ける
const pills = document.querySelectorAll('.cat-pill');
const sections = [...pills].map(p => document.getElementById(p.dataset.target));

function setActive(id) {
  pills.forEach(p => {
    const on = p.dataset.target === id;
    p.classList.toggle('is-active', on);
    if (on) {
      p.setAttribute('aria-current', 'true');
      p.scrollIntoView({ block: 'nearest', inline: 'nearest' }); // 横にはみ出したボタンも見えるように
    } else {
      p.removeAttribute('aria-current');
    }
  });
}

function updateActive() {
  const line = window.innerHeight * 0.35;
  let current = sections[0].id;
  for (const s of sections) {
    if (s.getBoundingClientRect().top <= line) current = s.id;
  }
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
    current = sections[sections.length - 1].id;
  }
  setActive(current);
}

// ボタンを押したあとは、スクロールが終わるまで押したボタンの色を保つ
let locked = false;
let timer;
function unlock() { locked = false; updateActive(); }

window.addEventListener('scroll', () => { if (!locked) updateActive(); }, { passive: true });
window.addEventListener('scrollend', () => { if (locked) { clearTimeout(timer); unlock(); } });
pills.forEach(p => p.addEventListener('click', () => {
  setActive(p.dataset.target);
  locked = true;
  clearTimeout(timer);
  timer = setTimeout(unlock, 1500);
}));
updateActive();
