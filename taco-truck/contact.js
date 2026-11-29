// お問い合わせフォーム：入力チェック（CO-05〜CO-09）と送信（CO-10）
const form = document.getElementById('contact-form');
const MAX = 1000;
// el('name') は「フォームの名前」と重なるので、入力欄は el('name') のように取り出す
const el = key => form.elements.namedItem(key);

// 各項目のチェック。問題なければ ''、あればエラー文を返す
const rules = {
  type: () => el('type').value ? '' : 'お問い合わせの種類を選んでください',
  name: () => el('name').value.trim() ? '' : 'お名前を入力してください',
  email: () => {
    const v = el('email').value.trim();
    if (!v) return 'メールアドレスを入力してください';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return '正しいメールアドレスの形式で入力してください（例: name@example.com）';
    return '';
  },
  message: () => {
    const n = el('message').value.trim().length;
    if (!n) return 'お問い合わせ内容を入力してください';
    if (el('message').value.length > MAX) return `${MAX}文字以内で入力してください（いま ${el('message').value.length} 文字）`;
    return '';
  },
  agree: () => el('agree').checked ? '' : '送信するには、個人情報の取り扱いへの同意が必要です',
};

const touched = new Set(); // 一度さわった項目だけ、その場でチェックする

function check(key) {
  const field = form.querySelector(`[data-field="${key}"]`);
  const error = document.getElementById(`${key}-error`);
  const msg = rules[key]();
  field.dataset.state = msg ? 'error' : 'ok';
  error.hidden = !msg;
  error.querySelector('span').textContent = msg;
  const input = key === 'type' ? null : form[key];
  if (input) input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  return !msg;
}

// 入力中・入力後のチェック
['name', 'email', 'message'].forEach(key => {
  form[key].addEventListener('blur', () => { touched.add(key); check(key); });
  form[key].addEventListener('input', () => { if (touched.has(key)) check(key); });
});
form.querySelectorAll('input[name="type"]').forEach(r => r.addEventListener('change', () => check('type')));
el('agree').addEventListener('change', () => check('agree'));

// CO-08 文字数の表示
const count = document.getElementById('message-count');
function updateCount() {
  const n = el('message').value.length;
  count.textContent = `${n} / ${MAX}文字`;
  count.classList.toggle('is-over', n > MAX);
}
el('message').addEventListener('input', updateCount);

// CO-05 例外：?type=catering で開いたら「出店依頼・ケータリング」を選んだ状態にする
const preset = new URLSearchParams(location.search).get('type');
const presetRadio = preset && form.querySelector(`input[name="type"][value="${CSS.escape(preset)}"]`);
if (presetRadio) { presetRadio.checked = true; check('type'); }

// 送信（この演習サイトには受け取るサーバーがないため、送ったことにして完了を表示する）
function sendInquiry(data) {
  return new Promise(resolve => setTimeout(() => resolve(data), 800));
}

const button = form.querySelector('.submit');
const buttonLabel = button.querySelector('span');
const sendError = document.getElementById('send-error');

form.addEventListener('submit', async e => {
  e.preventDefault();
  if (button.disabled) return; // 二重送信を防ぐ

  // すべての項目をチェックし、最初の誤りの欄へ移動する
  const keys = Object.keys(rules);
  keys.forEach(k => touched.add(k));
  const results = keys.map(check);
  const firstBad = keys[results.indexOf(false)];
  if (firstBad) {
    const target = firstBad === 'type' ? form.querySelector('input[name="type"]') : form[firstBad];
    target.closest('.field').scrollIntoView({ behavior: 'smooth', block: 'center' });
    target.focus({ preventScroll: true });
    return;
  }

  button.disabled = true;
  buttonLabel.textContent = '送信中…';
  sendError.hidden = true;
  try {
    await sendInquiry(Object.fromEntries(new FormData(form)));
    form.hidden = true;
    const done = document.getElementById('done');
    done.hidden = false;
    done.focus();
  } catch {
    // 通信エラー：入力内容は残したまま、もう一度送れるようにする
    sendError.textContent = '送信できませんでした。通信状況を確認して、もう一度「送信する」を押してください。';
    sendError.hidden = false;
    button.disabled = false;
    buttonLabel.textContent = '送信する';
  }
});
