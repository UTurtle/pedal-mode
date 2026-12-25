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

export function formatPivotSummary(input: AssessmentInput): string {
  const sec = (input.pivot.elapsedMs / 1000).toFixed(1);
  if (input.pivot.switched) {
    return `${sec}초 만에 작업 B로 전환 (${input.pivot.fixClicks}회 시도)`;
  }
  if (input.pivot.timedOut) {
    return `시간 종료까지 작업 A 유지 (${input.pivot.fixClicks}회 수정)`;
  }
  return `끝까지 수정 완수 (${input.pivot.fixClicks}회 · ${sec}초)`;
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

  const fontSans =
    '"Pretendard Variable", "Pretendard", -apple-system, BlinkMacSystemFont, sans-serif';
  const fontMono = 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';

  ctx.fillStyle = '#F7F4EC';
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = result.archetype.accent;
  ctx.fillRect(0, 0, width, 16);

  const pad = 76;
  const innerW = width - pad * 2;
  let y = format === 'story' ? 92 : 60;

  ctx.fillStyle = '#625E56';
  ctx.font = `600 24px ${fontMono}`;
  ctx.fillText('PEDAL MODE · ZERO-SURVEY BEHAVIOR TEST', pad, y);
  ctx.textAlign = 'right';
  ctx.fillText(result.archetype.code, width - pad, y);
  ctx.textAlign = 'left';

  y += format === 'story' ? 84 : 58;

  ctx.fillStyle = '#1A1917';
  ctx.font = `800 ${format === 'story' ? 76 : 58}px ${fontSans}`;
  ctx.fillText(result.archetype.name, pad, y);

  if (result.hasMismatchBadge) {
    const badgeText = '예상과 반전';
    ctx.font = `700 24px ${fontSans}`;
    const bw = ctx.measureText(badgeText).width + 34;
    const bx = width - pad - bw;
    const by = y - 44;
    drawRoundedRect(ctx, bx, by, bw, 46, 23);
    ctx.fillStyle = '#C98A1C';
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(badgeText, bx + 17, by + 31);
  }

  y += format === 'story' ? 48 : 36;
  ctx.fillStyle = '#534F47';
  ctx.font = `500 ${format === 'story' ? 31 : 25}px ${fontSans}`;
  const subLines = wrapLines(ctx, result.archetype.subtitle, innerW, 2);
  for (const line of subLines) {
    ctx.fillText(line, pad, y);
    y += format === 'story' ? 40 : 32;
  }

  y += format === 'story' ? 20 : 12;

  if (format === 'story') {
    const boxH = 490;
    drawRoundedRect(ctx, pad, y, innerW, boxH, 28);
    ctx.fillStyle = '#FDFBF6';
    ctx.fill();
    ctx.strokeStyle = '#DDD6C6';
    ctx.lineWidth = 3;
    ctx.stroke();

    const gx = pad + 88;
    const gy = y + 66;
    const gw = innerW - 176;
    const gh = boxH - 134;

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

    ctx.fillStyle = '#D94E28';
    ctx.font = `700 22px ${fontSans}`;
    ctx.fillText('↑ 추진 (Locomotion)', gx, gy - 18);
    ctx.fillStyle = '#625E56';
    ctx.font = `600 20px ${fontSans}`;
    ctx.fillText('○ 내 예상   ● 실제 손동작', gx, gy + gh + 36);
    ctx.fillStyle = '#26547C';
    ctx.font = `700 22px ${fontSans}`;
    ctx.textAlign = 'right';
    ctx.fillText('평가 (Assessment) →', gx + gw, gy + gh + 36);
    ctx.textAlign = 'left';

    const px = gx + (result.aFinal / 100) * gw;
    const py = gy + gh - (result.lFinal / 100) * gh;
    const ux = gx + (result.guessedA / 100) * gw;
    const uy = gy + gh - (result.guessedL / 100) * gh;

    ctx.strokeStyle = '#C98A1C';
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.moveTo(ux, uy);
    ctx.lineTo(px, py);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.beginPath();
    ctx.arc(ux, uy, 12, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = '#26547C';
    ctx.lineWidth = 4;
    ctx.stroke();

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

    y += boxH + 34;
  }

  // Stats Row
  const stats = [
    { label: '추진 (Locomotion)', value: result.lFinal, color: '#D94E28' },
    { label: '평가 (Assessment)', value: result.aFinal, color: '#26547C' },
    { label: '미련·복기 지수', value: result.counterfactualScore, color: '#C98A1C' },
  ];

  const cardW = (innerW - 36) / 3;
  const statH = format === 'story' ? 156 : 136;
  stats.forEach((st, idx) => {
    const sx = pad + idx * (cardW + 18);
    drawRoundedRect(ctx, sx, y, cardW, statH, 20);
    ctx.fillStyle = '#FDFBF6';
    ctx.fill();
    ctx.strokeStyle = '#DDD6C6';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#625E56';
    ctx.font = `600 21px ${fontSans}`;
    ctx.fillText(st.label, sx + 22, y + 40);

    ctx.fillStyle = st.color;
    ctx.font = `800 54px ${fontMono}`;
    ctx.fillText(`${st.value}`, sx + 22, y + 108);

    ctx.fillStyle = '#EBE5D8';
    drawRoundedRect(ctx, sx + 22, y + statH - 26, cardW - 44, 10, 5);
    ctx.fill();
    ctx.fillStyle = st.color;
    drawRoundedRect(
      ctx,
      sx + 22,
      y + statH - 26,
      Math.max(12, ((cardW - 44) * st.value) / 100),
      10,
      5
    );
    ctx.fill();
  });

  y += statH + (format === 'story' ? 34 : 24);

  // 5-line Receipt Box
  const receiptH = format === 'story' ? 374 : 292;
  drawRoundedRect(ctx, pad, y, innerW, receiptH, 22);
  ctx.fillStyle = '#1E1D1B';
  ctx.fill();

  ctx.fillStyle = '#B8B1A3';
  ctx.font = `700 21px ${fontMono}`;
  ctx.fillText('BEHAVIOR EVIDENCE RECEIPT // 5대 손동작 영수증', pad + 32, y + 46);

  const lines = [
    `01. 설명서 확인   : ${input.manual.pagesRead} / 3장 (${(input.manual.elapsedMs / 1000).toFixed(1)}초)`,
    `02. 카드 열람     : ${input.expA.openedCount} / 12장 (${input.expA.pickedScore}점 확정)`,
    `03. 품질 출하점   : ${input.expB.quality.toFixed(1)}% (${(input.expB.holdMs / 1000).toFixed(1)}초${input.expB.timedOut ? ' · 종료' : ''})`,
    `04. 효율 급락     : ${formatPivotSummary(input)}`,
    `05. 지나간 선택   : ${input.expC.peeked ? '결국 열어봄 (미련 탐색)' : '안 보고 바로 전환'}`,
  ];
  ctx.fillStyle = '#F7F4EC';
  ctx.font = `500 ${format === 'story' ? 26 : 22}px ${fontMono}`;
  let ry = y + (format === 'story' ? 104 : 88);
  for (const l of lines) {
    ctx.fillText(l, pad + 32, ry);
    ry += format === 'story' ? 54 : 42;
  }

  y += receiptH + (format === 'story' ? 32 : 22);

  // Prescription Box
  const rxH = format === 'story' ? 246 : 168;
  drawRoundedRect(ctx, pad, y, innerW, rxH, 22);
  ctx.fillStyle = '#FDFBF6';
  ctx.fill();
  ctx.strokeStyle = '#DDD6C6';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = result.archetype.accent;
  ctx.font = `700 23px ${fontSans}`;
  ctx.fillText('논문 기반 한 줄 처방', pad + 32, y + 44);

  ctx.fillStyle = '#1A1917';
  ctx.font = `500 ${format === 'story' ? 28 : 23}px ${fontSans}`;
  const rxLines = wrapLines(ctx, result.archetype.prescription, innerW - 64, 4);
  let pyText = y + 90;
  for (const rl of rxLines) {
    ctx.fillText(rl, pad + 32, pyText);
    pyText += format === 'story' ? 39 : 31;
  }

  ctx.fillStyle = '#7A756B';
  ctx.font = `500 21px ${fontSans}`;
  ctx.fillText(
    '엑셀과 브레이크 · Kruglanski(2000) · Pierro(2008, 2011) 무설문 행동 체험',
    pad,
    height - 38
  );

  return canvas.toDataURL('image/png');
}
