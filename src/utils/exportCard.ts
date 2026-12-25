import { AssessmentInput, AssessmentResult } from '../engine/scoring';

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 4
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, maxLines);
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function renderShareCardPng(
  result: AssessmentResult,
  input: AssessmentInput,
  format: 'story' | 'square'
): string {
  const width = 1080;
  const height = format === 'story' ? 1920 : 1080;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  const fontSans = '"Pretendard Variable", "Pretendard", -apple-system, BlinkMacSystemFont, sans-serif';
  const fontMono = 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';

  // Background paper
  ctx.fillStyle = '#F7F4EC';
  ctx.fillRect(0, 0, width, height);

  // Subtle top accent bar
  ctx.fillStyle = result.archetype.accent;
  ctx.fillRect(0, 0, width, 16);

  const pad = 76;
  const innerW = width - pad * 2;
  let y = format === 'story' ? 96 : 64;

  // Header eyebrow
  ctx.fillStyle = '#625E56';
  ctx.font = `600 24px ${fontMono}`;
  ctx.fillText('PEDAL MODE · KRUGLANSKI (2000)', pad, y);
  ctx.textAlign = 'right';
  ctx.fillText(result.archetype.code, width - pad, y);
  ctx.textAlign = 'left';

  y += format === 'story' ? 84 : 58;

  // Title
  ctx.fillStyle = '#1A1917';
  ctx.font = `800 ${format === 'story' ? 76 : 60}px ${fontSans}`;
  ctx.fillText(result.archetype.name, pad, y);

  if (result.hasMismatchBadge) {
    const badgeText = '언행불일치 주의';
    ctx.font = `700 24px ${fontSans}`;
    const bw = ctx.measureText(badgeText).width + 32;
    const bx = width - pad - bw;
    const by = y - 42;
    drawRoundedRect(ctx, bx, by, bw, 46, 23);
    ctx.fillStyle = '#C98A1C';
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(badgeText, bx + 16, by + 31);
  }

  y += format === 'story' ? 50 : 38;
  ctx.fillStyle = '#534F47';
  ctx.font = `500 ${format === 'story' ? 32 : 26}px ${fontSans}`;
  const subLines = wrapLines(ctx, result.archetype.subtitle, innerW, 2);
  for (const line of subLines) {
    ctx.fillText(line, pad, y);
    y += format === 'story' ? 42 : 34;
  }

  y += format === 'story' ? 26 : 14;

  if (format === 'story') {
    // 2D Quadrant Panel (Story)
    const boxH = 540;
    drawRoundedRect(ctx, pad, y, innerW, boxH, 28);
    ctx.fillStyle = '#FDFBF6';
    ctx.fill();
    ctx.strokeStyle = '#DDD6C6';
    ctx.lineWidth = 3;
    ctx.stroke();

    const gx = pad + 90;
    const gy = y + 70;
    const gw = innerW - 180;
    const gh = boxH - 140;

    // Crosshairs
    ctx.strokeStyle = '#D5CEBE';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(gx + gw / 2, gy);
    ctx.lineTo(gx + gw / 2, gy + gh);
    ctx.moveTo(gx, gy + gh / 2);
    ctx.lineTo(gx + gw, gy + gh / 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = '#CFC7B4';
    ctx.strokeRect(gx, gy, gw, gh);

    // Axis labels & dot legend
    ctx.fillStyle = '#D94E28';
    ctx.font = `700 22px ${fontSans}`;
    ctx.fillText('↑ 추진 (Locomotion)', gx, gy - 20);
    ctx.fillStyle = '#625E56';
    ctx.font = `600 20px ${fontSans}`;
    ctx.fillText('○ 말(선택)   ○ 손(행동)   ● 최종', gx, gy + gh + 36);
    ctx.fillStyle = '#26547C';
    ctx.font = `700 22px ${fontSans}`;
    ctx.textAlign = 'right';
    ctx.fillText('평가 (Assessment) →', gx + gw, gy + gh + 36);
    ctx.textAlign = 'left';

    const px = gx + (result.aFinal / 100) * gw;
    const py = gy + gh - (result.lFinal / 100) * gh;
    const cx = gx + (result.aChoice / 100) * gw;
    const cy = gy + gh - (result.lChoice / 100) * gh;
    const bx = gx + (result.aBeh / 100) * gw;
    const by = gy + gh - (result.lBeh / 100) * gh;

    ctx.strokeStyle = '#C98A1C';
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(bx, by);
    ctx.stroke();
    ctx.setLineDash([]);

    // Choice dot
    ctx.beginPath();
    ctx.arc(cx, cy, 12, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = '#26547C';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Behavior dot
    ctx.beginPath();
    ctx.arc(bx, by, 12, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = '#C98A1C';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Final point
    ctx.beginPath();
    ctx.arc(px, py, 30, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(217, 78, 40, 0.2)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(px, py, 14, 0, Math.PI * 2);
    ctx.fillStyle = '#D94E28';
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4;
    ctx.stroke();

    y += boxH + 44;
  }

  // Stats Row
  const stats = [
    { label: '추진 (Locomotion)', value: result.lFinal, color: '#D94E28' },
    { label: '평가 (Assessment)', value: result.aFinal, color: '#26547C' },
    { label: '미련·복기 지수', value: result.counterfactualScore, color: '#C98A1C' },
  ];

  const cardW = (innerW - 36) / 3;
  const statH = format === 'story' ? 168 : 148;
  stats.forEach((st, idx) => {
    const sx = pad + idx * (cardW + 18);
    drawRoundedRect(ctx, sx, y, cardW, statH, 20);
    ctx.fillStyle = '#FDFBF6';
    ctx.fill();
    ctx.strokeStyle = '#DDD6C6';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#625E56';
    ctx.font = `600 22px ${fontSans}`;
    ctx.fillText(st.label, sx + 24, y + 44);

    ctx.fillStyle = st.color;
    ctx.font = `800 58px ${fontMono}`;
    ctx.fillText(`${st.value}`, sx + 24, y + 118);

    // Bar
    ctx.fillStyle = '#EBE5D8';
    drawRoundedRect(ctx, sx + 24, y + statH - 28, cardW - 48, 10, 5);
    ctx.fill();
    ctx.fillStyle = st.color;
    drawRoundedRect(
      ctx,
      sx + 24,
      y + statH - 28,
      Math.max(12, ((cardW - 48) * st.value) / 100),
      10,
      5
    );
    ctx.fill();
  });

  y += statH + (format === 'story' ? 42 : 28);

  // Receipt Box
  const receiptH = format === 'story' ? 280 : 216;
  drawRoundedRect(ctx, pad, y, innerW, receiptH, 22);
  ctx.fillStyle = '#1E1D1B';
  ctx.fill();

  ctx.fillStyle = '#B8B1A3';
  ctx.font = `700 22px ${fontMono}`;
  ctx.fillText('BEHAVIOR EVIDENCE RECEIPT // 행동 증거 영수증', pad + 34, y + 48);

  const lines = [
    `01. 블라인드 카드 열람  :  ${input.expA.openedCount} / 12장 (${input.expA.pickedScore}점 확정)`,
    `02. 품질 홀드 출하점    :  ${input.expB.quality.toFixed(1)}% (${(input.expB.holdMs / 1000).toFixed(1)}초${input.expB.timedOut ? ' · 시간초과' : ''})`,
    `03. 지나간 선택 확인    :  ${input.expC.peeked ? '결국 확인함 (반사실적 탐색)' : '안 보고 바로 전환'}`,
  ];
  ctx.fillStyle = '#F7F4EC';
  ctx.font = `500 ${format === 'story' ? 28 : 24}px ${fontMono}`;
  let ry = y + (format === 'story' ? 110 : 96);
  for (const l of lines) {
    ctx.fillText(l, pad + 34, ry);
    ry += format === 'story' ? 56 : 44;
  }

  y += receiptH + (format === 'story' ? 42 : 28);

  // Prescription Box
  const rxH = format === 'story' ? 260 : 186;
  drawRoundedRect(ctx, pad, y, innerW, rxH, 22);
  ctx.fillStyle = '#FDFBF6';
  ctx.fill();
  ctx.strokeStyle = '#DDD6C6';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = result.archetype.accent;
  ctx.font = `700 24px ${fontSans}`;
  ctx.fillText('논문 기반 한 줄 처방', pad + 34, y + 48);

  ctx.fillStyle = '#1A1917';
  ctx.font = `500 ${format === 'story' ? 30 : 25}px ${fontSans}`;
  const rxLines = wrapLines(ctx, result.archetype.prescription, innerW - 68, 4);
  let pyText = y + 96;
  for (const rl of rxLines) {
    ctx.fillText(rl, pad + 34, pyText);
    pyText += format === 'story' ? 42 : 34;
  }

  // Footer
  ctx.fillStyle = '#7A756B';
  ctx.font = `500 22px ${fontSans}`;
  ctx.fillText(
    '엑셀과 브레이크 · Kruglanski(2000) · Pierro(2008, 2011) 이론 기반 2분 체험판',
    pad,
    height - 44
  );

  return canvas.toDataURL('image/png');
}
