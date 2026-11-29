// 今週の出店予定（schedule.html）
// 出店場所は曜日ごとに決まっている前提。日付は「開いた日の週（月〜日）」を自動で計算する。

// ▼ 出店予定の内容はここを書きかえる（月曜から日曜の順）
const WEEK_PLAN = [
  { place: '渋谷サクラステージ前 広場', hours: [['11:30', '15:00'], ['17:00', '20:30']] },
  { place: '大手町サンケイビル 仲通り', hours: [['11:30', '14:30']] },
  { place: '六本木ヒルズ アリーナ横', hours: [['11:30', '15:00'], ['17:00', '21:00']] },
  { closed: true, title: 'お休み（仕込み・定休日）', reason: 'サルサ＆カルニタスの丹念な仕込み日のため終日休業' },
  { place: '中目黒 高架下イベントスペース', hours: [['11:30', '15:00'], ['17:30', '22:00']], tag: 'ナイト営業' },
  { place: '代々木公園 フードフェス広場', hours: [['10:30', '19:00']] },
  { place: '横浜赤レンガ倉庫 イベント広場', hours: [['10:30', '18:30']] },
];

const DOW = ['月', '火', '水', '木', '金', '土', '日'];
const ICON = 'assets/schedule/';

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function md(d) { return `${d.getMonth() + 1}/${d.getDate()}`; }
function toMin(hhmm) { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; }
function mapUrl(place) { return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(place); }
function hoursText(hours) { return hours.map(([a, b]) => `${a} - ${b}`).join(' / '); }

// 今日の営業状況（営業中・開店前・休憩中・終了）
function todayStatus(hours, now) {
  const t = now.getHours() * 60 + now.getMinutes();
  for (let i = 0; i < hours.length; i++) {
    const [open, close] = hours[i];
    if (t < toMin(open)) return { cls: '', text: i === 0 ? `本日 ${open} から営業` : `次は ${open} から営業` };
    if (t < toMin(close)) return { cls: 'tag--live', text: '現在営業中！' };
  }
  return { cls: 'tag--done', text: '本日の営業は終了しました' };
}

function dateBadge(d, i, isToday) {
  const dowCls = i === 5 ? ' date__dow--sat' : i === 6 ? ' date__dow--sun' : '';
  return `
    <div class="date">
      ${isToday ? '<span class="date__today">今日</span>' : `<span class="date__month">${d.getMonth() + 1}月</span>`}
      <span class="date__day">${d.getDate()}</span>
      <span class="date__dow${dowCls}">（${DOW[i]}）</span>
    </div>`;
}

function dayItem(plan, d, i, isToday, now) {
  const label = `${md(d)}（${DOW[i]}）${isToday ? ' 今日' : ''}`;

  if (plan.closed) {
    return `
    <li class="day day--closed${isToday ? ' day--today' : ''}" aria-label="${label} お休み">
      <div class="day__row">
        ${dateBadge(d, i, isToday)}
        <div class="day__info">
          <p class="day__place"><img src="${ICON}icon-closed.svg" alt="" width="15" height="15"><span class="day__name">${esc(plan.title)}</span></p>
          <p class="day__time"><img src="${ICON}icon-info-closed.svg" alt="" width="13.3333" height="13.3333"><span>${esc(plan.reason)}</span></p>
        </div>
      </div>
      <div class="day__actions"><span class="status-pill">休業日</span></div>
    </li>`;
  }

  const tags = [];
  if (isToday) {
    const st = todayStatus(plan.hours, now);
    tags.push(`<span class="tag ${st.cls}">${st.text}</span>`);
  }
  if (plan.tag) tags.push(`<span class="tag">${esc(plan.tag)}</span>`);
  const note = isToday && plan.hours.length > 1 ? '<p class="day__note">ランチ＆ディナー営業を実施します！</p>' : '';
  const pinIcon = isToday
    ? `<img src="${ICON}icon-flame.svg" alt="" width="13.3333" height="15">`
    : `<img src="${ICON}icon-pin.svg" alt="" width="10.5" height="15">`;
  const clockIcon = isToday ? 'icon-clock-today.svg' : 'icon-clock.svg';
  const button = isToday
    ? `<img src="${ICON}icon-explore.svg" alt="" width="16.6667" height="16.6667">地図を見る`
    : `<img src="${ICON}icon-map.svg" alt="" width="13.5" height="13.5">地図`;

  return `
    <li class="day${isToday ? ' day--today' : ''}" aria-label="${label}">
      <div class="day__row">
        ${dateBadge(d, i, isToday)}
        <div class="day__info">
          <h2 class="day__place">${pinIcon}<span class="day__name">${esc(plan.place)}</span></h2>
          ${tags.length ? `<p class="day__tags">${tags.join('')}</p>` : ''}
          <p class="day__time"><img src="${ICON}${clockIcon}" alt="" width="13.3333" height="13.3333"><span>${hoursText(plan.hours)}</span></p>
          ${note}
        </div>
      </div>
      <div class="day__actions">
        <a class="map-btn" href="${mapUrl(plan.place)}" target="_blank" rel="noopener" aria-label="${esc(plan.place)}の地図をGoogleマップで開く">${button}</a>
      </div>
    </li>`;
}

function render(now = new Date()) {
  const todayIdx = (now.getDay() + 6) % 7; // 月曜=0 … 日曜=6
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - todayIdx);
  const days = WEEK_PLAN.map((_, i) => new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i));

  document.getElementById('period').textContent = `${md(days[0])}（月）〜 ${md(days[6])}（日）`;
  document.getElementById('week').innerHTML =
    WEEK_PLAN.map((plan, i) => dayItem(plan, days[i], i, i === todayIdx, now)).join('');

  // 上の帯：今日がお休みなら表示を変える
  const pill = document.getElementById('live-pill');
  const closedToday = WEEK_PLAN[todayIdx].closed;
  pill.classList.toggle('is-closed', !!closedToday);
  document.getElementById('live-pill-text').textContent = closedToday
    ? '本日はお休みです・また明日お待ちしています'
    : '本日営業中・焼きたてタコスをお届け';
}

render();
// 開いたままでも「営業中」などの表示が変わるよう、1分ごとに更新
setInterval(render, 60 * 1000);
