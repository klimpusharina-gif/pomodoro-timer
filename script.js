const $ = id => document.getElementById(id);

let mode = 'pomodoro', phase = 'work', time = 1500, cycle = 0, end = 0, timer = null;

function fmt(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return m + ':' + s;
}

function dur() {
  if (mode === 'free' || phase === 'work') return +$('work').value * 60;
  if (phase === 'short') return +$('short').value * 60;
  return +$('long').value * 60;
}

function show() {
  $('display').textContent = fmt(time);
  $('phase').textContent = { work: 'Работа', short: 'Короткий перерыв', long: 'Длинный перерыв' }[phase];
  $('cycles').textContent = 'Циклов: ' + cycle;
  $('startBtn').disabled = !!timer;
  document.title = fmt(time);
  localStorage.p = JSON.stringify({ mode, phase, time, cycle });
}

function tick() {
  time = Math.max(0, Math.round((end - new Date().getTime()) / 1000));
  if (time <= 0) next();
  else show();
}

function start() {
  if (timer) return;
  if (time <= 0) time = dur();
  end = new Date().getTime() + time * 1000;
  timer = setInterval(tick, 200);
  show();
}

function pause() {
  clearInterval(timer);
  timer = null;
  show();
}

function reset() {
  pause();
  phase = 'work';
  cycle = 0;
  time = 0;
  show();
}

function next() {
  if (mode === 'free') return reset();
  if (phase === 'work') {
    cycle++;
    phase = cycle % 4 === 0 ? 'long' : 'short';
  } else if (phase === 'short') {
    phase = 'work';
  } else {
    return reset();
  }
  time = dur();
  if (timer) end = new Date().getTime() + time * 1000;
  show();
}

$('startBtn').onclick = start;
$('pauseBtn').onclick = pause;
$('resetBtn').onclick = reset;
$('skipBtn').onclick = next;
$('themeBtn').onclick = () => document.body.classList.toggle('dark');

document.querySelectorAll('.tab').forEach(tab => tab.onclick = () => {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  tab.classList.add('active');
  mode = tab.dataset.mode;
  reset();
});

if (localStorage.p) {
  const d = JSON.parse(localStorage.p);
  if (d.mode) { mode = d.mode; phase = d.phase; time = d.time; cycle = d.cycle; }
}

show();