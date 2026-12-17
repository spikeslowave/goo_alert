// GOO CREW - shared bits for the big screen (index.html) and the phone controller (play.html)
'use strict';

const GOO = {
  TOPIC: 'gooalert/v1/',
  // Public MQTT relays (WebSocket over TLS), tried in this order by the big screen.
  BROKERS: [
    { url: 'wss://broker.hivemq.com:8884/mqtt' },
    { url: 'wss://broker.emqx.io:8084/mqtt' },
    { url: 'wss://public.cloud.shiftr.io', username: 'public', password: 'public' },
    { url: 'wss://test.mosquitto.org:8081/mqtt' }
  ],
  MAX_PLAYERS: 12,
  COLORS: ['#E5484D', '#3E63DD', '#30A46C', '#F76B9A', '#F76B15', '#FFD23F',
           '#8E4EC6', '#29C4E6', '#B6E35A', '#A0703F', '#F1F1F4', '#5B6170'],
  COLOR_NAMES: ['Red', 'Blue', 'Green', 'Pink', 'Orange', 'Yellow',
                'Purple', 'Cyan', 'Lime', 'Brown', 'White', 'Grey'],
  INK: '#14161F',
  XMAS: true, // Christmas theme: hats, snow, lights, carols
  GOO_BLUE: '#4FD1FF'
};

// Character drawn in a 120 x 132 box; the anchor is the point between the feet (60, 120).
const CRITTER = {
  ghostTail: new Path2D('M22 70 L22 114 Q29 104 37 113 Q45 122 52 113 Q60 104 68 113 Q75 122 83 113 Q91 104 98 114 L98 70 Z'),
  antenna: new Path2D('M60 30 Q61 18 70 12'),
  shade: new Path2D('M93 46 A40 40 0 0 1 40 103 A36 36 0 0 0 93 46 Z'),
  mouth: new Path2D('M52 83 Q60 89 68 83'),
  sad: new Path2D('M52 87 Q60 81 68 87'),
  cap: new Path2D('M21 61 A39 39 0 0 1 99 61 Q60 50 21 61 Z'),
  goo: new Path2D('M101 72 C110 69 117 77 115 85 C113 93 104 96 98 92 C91 88 91 79 96 75 C98 73 99 72 101 72 Z'),
  blade: new Path2D('M0 0 L0 -36 C18 -36 30 -20 15 -5 Z'),
  capDots: [[38, 43], [60, 36], [82, 43], [30, 55], [90, 55], [49, 50], [71, 50]],
  bladeColors: ['#FF5A5F', '#FFD23F', '#3E63DD', '#30A46C']
};

// o: {color, goo, pin, cap, ghost, t, moving, facing, spin, alpha, hurt}
function drawCritter(ctx, x, y, size, o) {
  const s = size / 120;
  const t = o.t || 0;
  const ink = GOO.INK;
  const facing = o.facing || 1;
  const bob = o.ghost ? Math.sin(t * 3) * 5 : (o.moving ? -Math.abs(Math.sin(t * 13)) * 5 : 0);
  const step = o.moving && !o.ghost ? Math.sin(t * 13) * 4 : 0;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s * facing, s);
  ctx.translate(-60, -120);
  ctx.globalAlpha *= (o.alpha == null ? 1 : o.alpha) * (o.ghost ? 0.6 : 1);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (!o.ghost) {
    ctx.save();
    ctx.globalAlpha *= 0.3;
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.ellipse(60, 124, 34, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.translate(0, bob);

  ctx.strokeStyle = ink;
  ctx.fillStyle = o.color;
  if (o.ghost) {
    ctx.lineWidth = 6;
    ctx.fill(CRITTER.ghostTail);
    ctx.stroke(CRITTER.ghostTail);
  } else {
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(43, 111 + step, 14, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(77, 111 - step, 14, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }

  // antenna (electrode on a wire)
  ctx.lineWidth = 4;
  ctx.stroke(CRITTER.antenna);
  ctx.fillStyle = '#C9CED8';
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.arc(72, 10, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // body
  ctx.fillStyle = o.color;
  ctx.beginPath(); ctx.arc(60, 68, 40, 0, Math.PI * 2); ctx.fill();
  ctx.save(); ctx.globalAlpha *= 0.2; ctx.fillStyle = '#000'; ctx.fill(CRITTER.shade); ctx.restore();
  ctx.save(); ctx.globalAlpha *= 0.55; ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.ellipse(43, 46, 10, 6, -0.56, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(60, 68, 40, 0, Math.PI * 2); ctx.stroke();

  // face
  ctx.fillStyle = '#fff';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(47, 64, 9, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(73, 64, 9, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = ink;
  const py = o.ghost ? 61 : 67;
  if (o.hurt) {
    ctx.lineWidth = 3.5;
    [[47, 64], [73, 64]].forEach(([ex, ey]) => {
      ctx.beginPath(); ctx.moveTo(ex - 5, ey - 5); ctx.lineTo(ex + 5, ey + 5); ctx.moveTo(ex + 5, ey - 5); ctx.lineTo(ex - 5, ey + 5); ctx.stroke();
    });
  } else {
    ctx.beginPath(); ctx.arc(49, py, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(75, py, 4.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.lineWidth = 4;
  ctx.stroke(o.hurt || o.ghost ? CRITTER.sad : CRITTER.mouth);

  if (o.shades && !o.ghost) {
    // sunglasses over the eyes
    ctx.fillStyle = '#14161F';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(34, 56, 25, 17, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(61, 56, 25, 17, 7); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(57, 61); ctx.lineTo(63, 61); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(34, 60); ctx.lineTo(22, 57); ctx.moveTo(86, 60); ctx.lineTo(98, 57); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    ctx.beginPath(); ctx.roundRect(38, 59, 8, 4, 2); ctx.fill();
    ctx.beginPath(); ctx.roundRect(65, 59, 8, 4, 2); ctx.fill();
  }
  if (o.cap && !o.ghost) {
    ctx.fillStyle = '#F4F1E8';
    ctx.lineWidth = 5;
    ctx.fill(CRITTER.cap); ctx.stroke(CRITTER.cap);
    ctx.fillStyle = '#2B2F3A';
    CRITTER.capDots.forEach(([cx, cy]) => { ctx.beginPath(); ctx.arc(cx, cy, 3.6, 0, Math.PI * 2); ctx.fill(); });
  }
  if (o.xmas && !o.cap) drawSantaHat(ctx);
  if (o.goo && !o.ghost) drawPasteBrush(ctx, o.color, t);
  if (o.pin || o.ghost) {
    ctx.strokeStyle = '#8A5A2B';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(8, -14); ctx.lineTo(15, 88); ctx.stroke();
    ctx.strokeStyle = ink;
    ctx.fillStyle = o.color;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(16, 88, 9, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.save();
    ctx.translate(8, -16);
    ctx.rotate(o.spin || 0);
    ctx.lineWidth = 3.5;
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = CRITTER.bladeColors[i];
      ctx.fill(CRITTER.blade); ctx.stroke(CRITTER.blade);
      ctx.rotate(Math.PI / 2);
    }
    ctx.fillStyle = '#fff';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

// Wide wallpaper-paste brush held down at the side, loaded with dripping goo
const BRUSH = {
  arm: new Path2D('M96 76 Q114 84 108 92'),
  goo: new Path2D('M-21 6 C-15 2 15 2 21 6 L21 14 C18 14 17 24 13 24 C9 24 9 16 6 16 C4 16 4 30 1 30 C-3 30 -3 16 -6 16 C-9 16 -9 22 -14 22 C-18 22 -18 15 -21 14 Z'),
  drop: new Path2D('M0 -6.5 C3.5 -1.5 3.5 3.5 0 3.5 C-3.5 3.5 -3.5 -1.5 0 -6.5 Z'),
  drips: [[1, 36, 0], [13, 30, 0.55], [-14, 28, 1.0]]
};
function drawPasteBrush(ctx, color, t) {
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = GOO.INK; ctx.lineWidth = 12; ctx.stroke(BRUSH.arm);
  ctx.strokeStyle = color; ctx.lineWidth = 6; ctx.stroke(BRUSH.arm);
  ctx.translate(113, 100);
  ctx.scale(1.2, 1.2);
  ctx.strokeStyle = GOO.INK; ctx.lineWidth = 4;
  ctx.fillStyle = '#C68B4E'; ctx.beginPath(); ctx.roundRect(-5, -34, 10, 22, 5); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#A0703F'; ctx.beginPath(); ctx.roundRect(-21, -14, 42, 12, 4); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#7A4E2D'; ctx.fillRect(-19, -2, 38, 14); ctx.strokeRect(-19, -2, 38, 14);
  ctx.fillStyle = GOO.GOO_BLUE; ctx.fill(BRUSH.goo); ctx.stroke(BRUSH.goo);
  ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.ellipse(-8, 8, 5, 2.2, 0, 0, Math.PI * 2); ctx.fill();
  // falling drops
  ctx.lineWidth = 2.5;
  for (const [dx, dy, off] of BRUSH.drips) {
    const p = ((t + off) / 1.5) % 1;
    ctx.save();
    ctx.globalAlpha *= p < 0.15 ? p / 0.15 : 1 - p;
    ctx.translate(dx, dy + 18 * p);
    ctx.fillStyle = GOO.GOO_BLUE; ctx.fill(BRUSH.drop); ctx.stroke(BRUSH.drop);
    ctx.restore();
  }
  ctx.restore();
}
// Santa hat in the character's 120 x 132 box
const HAT = {
  cone: new Path2D('M24 48 C26 22 50 8 74 10 C92 11 104 22 110 40 C102 32 92 28 84 30 C88 36 92 42 96 48 Z'),
  band: new Path2D('M20 50 C40 40 80 40 100 50 C102 56 98 60 96 60 C78 52 42 52 24 60 C20 60 18 56 20 50 Z')
};
function drawSantaHat(ctx) {
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = GOO.INK;
  ctx.lineWidth = 5;
  ctx.fillStyle = '#D62839';
  ctx.fill(HAT.cone); ctx.stroke(HAT.cone);
  ctx.fillStyle = 'rgba(255,255,255,.25)';
  ctx.beginPath(); ctx.ellipse(52, 24, 10, 5, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.fill(HAT.band); ctx.stroke(HAT.band);
  ctx.beginPath(); ctx.arc(110, 42, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
}
function drawHolly(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = GOO.INK; ctx.lineWidth = 2.5; ctx.lineJoin = 'round';
  const leaf = new Path2D('M0 0 C6 -6 10 -4 14 -10 C16 -4 22 -4 24 -2 C20 2 22 6 18 10 C14 6 8 8 0 0 Z');
  ctx.fillStyle = '#2E8B57';
  ctx.save(); ctx.rotate(-0.5); ctx.fill(leaf); ctx.stroke(leaf); ctx.restore();
  ctx.save(); ctx.scale(-1, 1); ctx.rotate(-0.5); ctx.fill(leaf); ctx.stroke(leaf); ctx.restore();
  ctx.fillStyle = '#E5484D';
  [[-4, -4], [4, -4], [0, 2]].forEach(([bx, by]) => { ctx.beginPath(); ctx.arc(bx, by, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
  ctx.restore();
}
function heartPath(ctx, x, y, s) {
  ctx.beginPath();
  ctx.moveTo(x, y + 9 * s);
  ctx.bezierCurveTo(x - 7 * s, y + 3 * s, x - 10 * s, y, x - 10 * s, y - 4 * s);
  ctx.bezierCurveTo(x - 10 * s, y - 7 * s, x - 7.5 * s, y - 9 * s, x - 5 * s, y - 9 * s);
  ctx.bezierCurveTo(x - 3 * s, y - 9 * s, x - 1 * s, y - 7.5 * s, x, y - 6 * s);
  ctx.bezierCurveTo(x + 1 * s, y - 7.5 * s, x + 3 * s, y - 9 * s, x + 5 * s, y - 9 * s);
  ctx.bezierCurveTo(x + 7.5 * s, y - 9 * s, x + 10 * s, y - 7 * s, x + 10 * s, y - 4 * s);
  ctx.bezierCurveTo(x + 10 * s, y, x + 7 * s, y + 3 * s, x, y + 9 * s);
  ctx.closePath();
}

function drawGlassesIcon(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#14161F';
  ctx.strokeStyle = GOO.INK;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(-15, -5, 13, 10, 4); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(2, -5, 13, 10, 4); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(-2, -2); ctx.lineTo(2, -2); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.6)';
  ctx.fillRect(-12, -3, 4, 2); ctx.fillRect(5, -3, 4, 2);
  ctx.restore();
}
function drawPinwheelIcon(ctx, x, y, r, spin) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(spin || 0);
  const k = r / 36;
  ctx.scale(k, k);
  ctx.strokeStyle = GOO.INK;
  ctx.lineWidth = 3.5;
  ctx.lineJoin = 'round';
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = CRITTER.bladeColors[i];
    ctx.fill(CRITTER.blade); ctx.stroke(CRITTER.blade);
    ctx.rotate(Math.PI / 2);
  }
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
}
