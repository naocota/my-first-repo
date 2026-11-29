// F-04: 今見ているセクションのタブを色で示す
const tabs = document.querySelectorAll('.tab[data-target]');
const sections = [...tabs].map(t => document.getElementById(t.dataset.target));

function setActive(id) {
  tabs.forEach(t => {
    const on = t.dataset.target === id;
    t.classList.toggle('is-active', on);
    if (on) t.setAttribute('aria-current', 'true');
    else t.removeAttribute('aria-current');
  });
}

function updateActive() {
  // 画面の上から 40% の位置にあるセクションを「今見ている」とする
  const line = window.innerHeight * 0.4;
  let current = sections[0].id;
  for (const s of sections) {
    if (s.getBoundingClientRect().top <= line) current = s.id;
  }
  // ページ最下部まで来たら最後のセクション
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
    current = sections[sections.length - 1].id;
  }
  setActive(current);
}

// タブを押したあとは、スクロールが終わるまで押したタブの色を保つ
let locked = false;
let unlockTimer;
function unlock() {
  locked = false;
  updateActive();
}

window.addEventListener('scroll', () => { if (!locked) updateActive(); }, { passive: true });
window.addEventListener('scrollend', () => { if (locked) { clearTimeout(unlockTimer); unlock(); } });
window.addEventListener('resize', updateActive);
tabs.forEach(t => t.addEventListener('click', () => {
  setActive(t.dataset.target);
  locked = true;
  clearTimeout(unlockTimer);
  unlockTimer = setTimeout(unlock, 1500); // scrollend に未対応のブラウザ用
}));
updateActive();
