/* ============================================================
 *  SEOUL O’CLOCK 로고 (캔버스) — 메인·상세 페이지 공용
 *   - SEOUL 은 왼쪽 세로(90° 돌림), CLOCK 은 아래 가로 — 왼쪽 아래에서 직각으로 만남
 *   - 가운데 빈 곳에 큰 O(원) + ’
 *     SeoulLogo.draw(canvas, color)                    → O 는 그냥 원
 *     SeoulLogo.draw(canvas, color, { clock: 13.5 })   → O 안에 24시간 바늘 (위 = 00시, 한 바퀴 = 하루)
 *   돌려주는 값: 원의 위치 {cx, cy, r} (시계 돌리기 판정용)
 * ============================================================ */
const SeoulLogo = (() => {
  const LOGO_F = "Pretendard, 'Apple SD Gothic Neo', system-ui, sans-serif";
  const LOGO_AP = "'KoPubWorld Dotum', 'KoPubWorldDotum', Pretendard, sans-serif";   // ’ 만 KoPubWorld 돋움

  /* ── 모양 조절 ── */
  const TRACK = 0.03;    // 글자 사이 간격 (글자 크기 배수)
  const CORNER = 0.3;    // SEOUL 과 CLOCK 사이 틈 (SEOUL 글자 크기 배수)
  const GAP = 0.3;       // 글자와 가운데 O 사이 여백 (글자 크기 배수)
  const O_SIZE = 0.92;   // 가운데 원 크기 (남는 칸 대비, 1 = 꽉)
  const AP_K = 0.62;     // ’ 크기 (원 지름 배수)
  const AP_GAP = 0.04;   // 원과 ’ 사이 간격 (원 지름 배수)
  const RING = 0.085;    // 원 굵기 (원 지름 대비)
  const HAND = 0.035;    // 바늘 굵기 (원 지름 대비)

  function draw(cv, color = '#fff', opt = {}) {
    if (!cv) return null;
    const W = cv.parentElement.clientWidth, H = cv.parentElement.clientHeight, dpr = window.devicePixelRatio || 1;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    const g = cv.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    g.fillStyle = color; g.strokeStyle = color; g.textBaseline = 'alphabetic'; g.textAlign = 'left';

    // 100px 기준 글자 폭 · 대문자 높이
    g.font = `500 100px ${LOGO_F}`;
    const capA = g.measureText('H').actualBoundingBoxAscent / 100;
    const wOf = t => [...t].map(ch => g.measureText(ch).width / 100);
    const wS = wOf('SEOUL'), wC = wOf('CLOCK');
    const sum = a => a.reduce((x, y) => x + y, 0);
    const lenS = sum(wS) + TRACK * 4, lenC = sum(wC) + TRACK * 4;              // 글자 크기 1 일 때 단어 길이

    // 직각: SEOUL 은 왼쪽 세로로 높이 전체(위 → 아래, 글자 위가 오른쪽), CLOCK 은 SEOUL 오른쪽 아래에 가로로 남은 폭 전체
    const Fs = H / lenS;                                                      // SEOUL: 맨 위 ~ 맨 아래
    const sInk = capA * Fs;                                                   // SEOUL 이 차지하는 폭
    const x0 = sInk + CORNER * Fs;                                            // CLOCK 시작
    const Fc = (W - x0) / lenC;                                               // CLOCK: SEOUL 옆 ~ 맨 오른쪽
    const by = H - 0.012 * Fc;                                                // CLOCK 기준선 (둥근 글자 아래 살짝 여유)
    g.font = `500 ${Fs}px ${LOGO_F}`;
    let y = 0;
    [...'SEOUL'].forEach((ch, i) => {                                         // 90° 돌려서 위 → 아래
      g.save(); g.translate(0, y); g.rotate(Math.PI / 2); g.fillText(ch, 0, 0); g.restore();
      y += (wS[i] + TRACK) * Fs;
    });
    g.font = `500 ${Fc}px ${LOGO_F}`;
    let x = x0;
    [...'CLOCK'].forEach((ch, i) => { g.fillText(ch, x, by); x += (wC[i] + TRACK) * Fc; });

    // 가운데: 큰 O(원) + ’ — SEOUL 오른쪽 · CLOCK 위쪽 남는 칸에
    const inL = x0, inB = by - capA * Fc - GAP * Fc, inT = 0;              // 왼쪽은 CLOCK 시작선에 맞춤
    g.font = `500 100px ${LOGO_AP}`;
    const a0 = g.measureText('’'), apR = (a0.actualBoundingBoxLeft + a0.actualBoundingBoxRight) / 100;
    const D = Math.min(inB - inT, (W - inL) / (1 + AP_GAP + apR * AP_K)) * O_SIZE;
    g.font = `500 ${D * AP_K}px ${LOGO_AP}`;
    const ap = g.measureText('’'), apW = ap.actualBoundingBoxLeft + ap.actualBoundingBoxRight;
    const apX = W - apW;                                                      // ’ 오른쪽 끝 = 로고 오른쪽 끝
    const cx = (inL + apX - D * AP_GAP) / 2, cy = (inT + inB) / 2;            // 남는 칸 가운데
    g.fillText('’', apX + ap.actualBoundingBoxLeft, cy - D / 2 + ap.actualBoundingBoxAscent);
    const sw = D * RING, r = D / 2 - sw / 2;
    g.lineWidth = sw;
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();

    // 시계 바늘: 가운데에서 바깥으로 한 줄, 끝은 각지게 (위 = 00시, 시계 방향으로 24시간에 한 바퀴)
    if (opt.clock != null) {
      const t = ((opt.clock % 24) + 24) % 24, ang = t / 24 * Math.PI * 2 - Math.PI / 2;
      const len = r - sw / 2 - D * 0.06;
      g.lineWidth = D * HAND; g.lineCap = 'butt';
      g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len); g.stroke();
    }
    return { cx, cy, r: D / 2 };
  }
  return { draw };
})();
