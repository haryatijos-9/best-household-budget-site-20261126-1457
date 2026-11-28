// BudgetBoard charts: small canvas charts drawn with no library at all.
// Donut (spending share), grouped bars (planned vs spent) and a trend line.
function setupCanvas(canvas, height) {
  const dpr = window.devicePixelRatio || 1;
  const width = canvas.clientWidth || 600;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.height = height + 'px';
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  return { ctx, width, height };
}

export function drawDonut(canvas, slices) {
  const { ctx, width, height } = setupCanvas(canvas, 240);
  const cx = width / 2;
  const cy = height / 2;
  const radius = Math.min(width, height) / 2 - 14;
  const total = slices.reduce((s, x) => s + x.value, 0) || 1;
  let angle = -Math.PI / 2;
  for (const slice of slices) {
    const sweep = (slice.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = slice.color;
    ctx.fill();
    angle += sweep;
  }
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.58, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.fillStyle = '#1c2b21';
  ctx.font = '800 22px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('$' + Math.round(total).toLocaleString('en-US'), cx, cy - 2);
  ctx.fillStyle = '#5c6f61';
  ctx.font = '600 12px system-ui, sans-serif';
  ctx.fillText('spent in November', cx, cy + 18);
}

export function drawBars(canvas, rows) {
  const shown = rows.filter((r) => r.planned > 0 || r.spent > 0);
  const { ctx, width, height } = setupCanvas(canvas, Math.max(220, shown.length * 44 + 30));
  const labelW = 108;
  const max = Math.max(...shown.map((r) => Math.max(r.planned, r.spent)), 1);
  const trackW = width - labelW - 70;
  shown.forEach((row, i) => {
    const y = 14 + i * 44;
    ctx.fillStyle = '#1c2b21';
    ctx.font = '600 12px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(row.name, 0, y + 8);
    ctx.fillStyle = '#e9ede6';
    ctx.fillRect(labelW, y, trackW, 10);
    ctx.fillStyle = '#9db8a4';
    ctx.fillRect(labelW, y, (row.planned / max) * trackW, 10);
    ctx.fillStyle = row.spent > row.planned ? '#b42318' : '#14532d';
    ctx.fillRect(labelW, y + 14, (row.spent / max) * trackW, 10);
    ctx.fillStyle = '#5c6f61';
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillText('$' + Math.round(row.spent).toLocaleString('en-US'), labelW + trackW + 6, y + 22);
  });
  ctx.fillStyle = '#5c6f61';
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillText('▬ planned', labelW, height - 8);
  ctx.fillStyle = '#14532d';
  ctx.fillText('▬ spent', labelW + 90, height - 8);
}

export function drawTrend(canvas, months) {
  const { ctx, width, height } = setupCanvas(canvas, 240);
  const padL = 46;
  const padR = 12;
  const padT = 14;
  const padB = 28;
  const max = Math.max(...months.map((m) => Math.max(m.income, m.spent))) * 1.08;
  const x = (i) => padL + (i * (width - padL - padR)) / (months.length - 1);
  const y = (v) => padT + (1 - v / max) * (height - padT - padB);
  ctx.strokeStyle = '#dfe5dc';
  ctx.lineWidth = 1;
  for (let g = 0; g <= 4; g += 1) {
    const gy = padT + (g / 4) * (height - padT - padB);
    ctx.beginPath();
    ctx.moveTo(padL, gy);
    ctx.lineTo(width - padR, gy);
    ctx.stroke();
    ctx.fillStyle = '#5c6f61';
    ctx.font = '11px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('$' + Math.round((max * (1 - g / 4)) / 1000) + 'k', padL - 6, gy + 4);
  }
  const line = (key, color) => {
    ctx.beginPath();
    months.forEach((m, i) => {
      if (i === 0) ctx.moveTo(x(i), y(m[key]));
      else ctx.lineTo(x(i), y(m[key]));
    });
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    months.forEach((m, i) => {
      ctx.beginPath();
      ctx.arc(x(i), y(m[key]), 3.5, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
    });
  };
  line('income', '#0369a1');
  line('spent', '#d97706');
  ctx.fillStyle = '#5c6f61';
  ctx.font = '11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  months.forEach((m, i) => ctx.fillText(m.month, x(i), height - 8));
  ctx.textAlign = 'left';
  ctx.fillStyle = '#0369a1';
  ctx.fillText('● income', padL, height - 8 + 0);
}
