import { getZoneById } from './zones.js';

const ZONE_PALETTES = {
  sunveil_crossing: { ground: '#1a2b22', accent: '#38b26f' },
  timberline_iron_ridge: { ground: '#212529', accent: '#94a3b8' },
  sunken_marsh_sanctum: { ground: '#18242b', accent: '#2dd4bf' },
  scorched_crags: { ground: '#2b1b17', accent: '#f97316' },
  abyssal_spire_frontier: { ground: '#1e1930', accent: '#a855f7' }
};

export function createFieldRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const floatingPopups = [];

  let lastW = 0;
  let lastH = 0;
  let lastDpr = 0;

  function spawnPopup(text, color = '#e5b84b') {
    floatingPopups.push({
      text,
      color,
      xOffset: (Math.random() - 0.5) * 44,
      yOffset: -24,
      alpha: 1
    });
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.floor(rect.width));
    const h = Math.max(1, Math.floor(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    if (w !== lastW || h !== lastH || dpr !== lastDpr) {
      lastW = w;
      lastH = h;
      lastDpr = dpr;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w, h };
  }

  function draw(state) {
    const { w, h } = resize();
    const zone = getZoneById(state.location.zoneId);
    const palette = ZONE_PALETTES[zone.id] || ZONE_PALETTES.sunveil_crossing;
    const isTown = state.location.areaId === zone.town.id;

    // Ground fill
    ctx.fillStyle = palette.ground;
    ctx.fillRect(0, 0, w, h);

    // Subtle tile grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.lineWidth = 1;
    const step = 36;
    for (let x = 0; x < w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const cx = w * 0.5;
    const cy = h * 0.52;

    if (isTown) {
      // Safe Town Sanctuary Ring
      ctx.strokeStyle = '#e5b84b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 56, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = 'rgba(229, 184, 75, 0.12)';
      ctx.fill();
    } else {
      // Active Resource Nodes or Combat Targets around player
      const spots = [
        { dx: -68, dy: -46 },
        { dx: 68, dy: -46 },
        { dx: 0, dy: -82 }
      ];

      spots.forEach((spot, idx) => {
        const sx = cx + spot.dx;
        const sy = cy + spot.dy;
        const isPrimary = idx === 2 && Boolean(state.activeAction);

        ctx.fillStyle = isPrimary ? palette.accent : 'rgba(255,255,255,0.16)';
        ctx.beginPath();
        ctx.arc(sx, sy, isPrimary ? 16 : 13, 0, Math.PI * 2);
        ctx.fill();

        if (isPrimary) {
          ctx.strokeStyle = '#facc15';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(sx, sy, 21, 0, Math.PI * 2);
          ctx.stroke();
        }
      });
    }

    // Player Avatar Marker
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(cx, cy, 14, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Floating XP / Damage / Loot Popups
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    for (let i = floatingPopups.length - 1; i >= 0; i--) {
      const p = floatingPopups[i];
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, cx + p.xOffset, cy + p.yOffset);
      p.yOffset -= 0.65;
      p.alpha -= 0.016;
      if (p.alpha <= 0) {
        floatingPopups.splice(i, 1);
      }
    }
    ctx.globalAlpha = 1;
  }

  return { draw, spawnPopup };
}
