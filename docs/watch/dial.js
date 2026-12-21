// A browser demo of Raster 90. The glyphs, icons and weather frames all
// come from one unmodified copy of the project's published artwork data.
(async () => {
  const response = await fetch('artwork.json');
  if (!response.ok) return;
  const art = await response.json();
  const { fonts, palette, motion, weather, utility, cell_scale: cell } = art;
  if (art.schema_version !== 1 || cell !== 3 || motion.frames !== 8 || motion.fps !== 4) return;

  const el = id => document.getElementById(id);
  const canvas = el('dial');
  const face = canvas.getContext('2d');
  const loupe = el('icon').getContext('2d');
  const useTime = el('local');
  const play = el('replay');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const samples = {
    14: ['晴间多云', '21°C', '一朵云，遮住了半个太阳。'],
    6: ['下雨', '13°C', '下雨了。看看云底下的蓝点。'],
    7: ['下雪', '-3°C', '雨点换成雪花，慢慢地飘下来。'],
    9: ['雷雨', '18°C', '留神看，一道小闪电。']
  };
  const week = ['SUN','MON','TUE','WED','THU','FRI','SAT'];
  const months = 'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ');
  const two = n => String(n).padStart(2, '0');
  const inner = art.frame_cells * cell;
  const origin = (canvas.width - inner) / 2;
  const colors = Object.fromEntries(Object.entries(palette).map(([key, rgb]) =>
    [key, 'rgb(' + rgb.slice(0, 3).join(',') + ')']));
  const conditions = document.querySelectorAll('input[name=weather]');
  let selected = Number(document.querySelector('input[name=weather]:checked').value);
  let timer;
  let clock;
  let frame = 0;
  let running = false;

  function stamp(ctx, rows, left, top, scale) {
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch === '0' || ch === '.' || ch === ' ') continue;
        ctx.fillStyle = colors[ch] || '#fff';
        ctx.fillRect(left + x * scale, top + y * scale, scale, scale);
      }
    });
  }

  // Use the centered 466-pixel reference layout. Both icon and value move
  // together, including the two blank cells before the value.
  function row(font, text, band, icon) {
    const width = [...text].reduce((n, letter) => n + font.advance_cells[letter], 0)
      + (icon ? art.icon_storage_cells + 2 : 0);
    let left = origin + (art.frame_cells - width) * cell / 2;
    const top = origin + band * cell;
    if (icon) {
      stamp(face, icon, left, top, cell);
      left += (art.icon_storage_cells + 2) * cell;
    }
    for (const ch of text) {
      stamp(face, font.glyphs[ch], left, top + (font === fonts.compact ? 4 * cell : 0), cell);
      left += font.advance_cells[ch] * cell;
    }
  }

  function render() {
    const now = new Date();
    const time = useTime.checked ? two(now.getHours()) + ':' + two(now.getMinutes()) : '10:08';
    const date = useTime.checked
      ? [week[now.getDay()], two(now.getDate()), months[now.getMonth()]].join(' ')
      : 'SAT 15 AUG';
    const [name, temp] = samples[selected];
    const icon = weather.find(x => x.phase === 'day' && x.condition === selected);
    const pixels = motion.families[icon.motion][frame];
    face.fillStyle = loupe.fillStyle = '#000';
    face.fillRect(0, 0, canvas.width, canvas.height);
    loupe.fillRect(0, 0, 96, 96);
    row(fonts.compact, temp, 15, pixels);
    row(fonts.compact, date, 37);
    row(fonts.clean, time, 59);
    row(fonts.compact, '03642', 97, utility.find(item => item.id === 'steps').rows);
    row(fonts.compact, '82%', 119, utility.find(item => item.id === 'battery').rows);
    stamp(loupe, pixels, 0, 0, 6);
    canvas.setAttribute('aria-label', [date, time, name, temp, '3642 步', '电量 82%'].join('，'));
  }

  function stop() {
    clearTimeout(timer);
    frame = 0;
    running = false;
    play.innerHTML = '动一下 <span aria-hidden="true">▶</span>';
    render();
  }

  function tick() {
    if (frame === motion.frames - 1 || document.hidden) { stop(); return; }
    frame++;
    render();
    timer = setTimeout(tick, 1000 / motion.fps);
  }

  function once() {
    stop();
    if (document.hidden) return;
    running = true;
    play.innerHTML = '停下来 <span aria-hidden="true">■</span>';
    timer = setTimeout(tick, 1000 / motion.fps);
  }

  function setClock() {
    clearTimeout(clock);
    render();
    el('dial-caption').textContent = useTime.checked
      ? '日期和时间取自本机，天气、步数和电量为示例。'
      : '表盘预览，使用示例数据。';
    if (useTime.checked && !document.hidden)
      clock = setTimeout(setClock, 60025 - Date.now() % 60000);
  }

  conditions.forEach(input => input.addEventListener('change', () => {
    selected = Number(input.value);
    el('detail').textContent = samples[selected][2];
    if (reduce.matches) stop();
    else once();
  }));
  play.addEventListener('click', () => running ? stop() : once());
  useTime.addEventListener('change', setClock);
  reduce.addEventListener('change', stop);
  document.addEventListener('visibilitychange', () => { stop(); setClock(); });

  el('detail').textContent = samples[selected][2];
  setClock();
  el('still').hidden = true;
  el('fallback').hidden = true;
  canvas.hidden = false;
  document.querySelector('.demo').hidden = false;
})().catch(() => {
  // The original static face and full public visual guide work without scripting.
});
