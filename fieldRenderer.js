import { getZoneById, getVerdantFrontierData } from './zones.js';

const ZONE_PALETTES = {
  sunveil_crossing: { ground: '#1a2b22', accent: '#38b26f' },
  timberline_iron_ridge: { ground: '#212529', accent: '#94a3b8' },
  sunken_marsh_sanctum: { ground: '#18242b', accent: '#2dd4bf' },
  scorched_crags: { ground: '#2b1b17', accent: '#f97316' },
  abyssal_spire_frontier: { ground: '#1e1930', accent: '#a855f7' }
};

function makeSeededRng(seed = 11195) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createFieldRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const floatingPopups = [];
  const verdant = getVerdantFrontierData();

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

  function drawVerdantFrontierWorld(ctx, w, h, state) {
    const { size, outerBorder, playableBounds, mobSpreadRadius } = verdant.world;
    const sp = verdant.spawnAndBank;
    const s1 = verdant.skillingCamps.tier1;
    const s2 = verdant.skillingCamps.tier2;
    const s3 = verdant.skillingCamps.tier3;
    const m1 = verdant.mobPockets.tier1;
    const m2 = verdant.mobPockets.tier2;
    const m3 = verdant.mobPockets.tier3;
    const br = verdant.bridges;

    const rawX = state.player?.x ?? state.location?.x ?? sp.x;
    const rawY = state.player?.y ?? state.location?.y ?? sp.y;
    const playerX = Math.max(playableBounds.min, Math.min(playableBounds.max, rawX));
    const playerY = Math.max(playableBounds.min, Math.min(playableBounds.max, rawY));
    const zoom = state.camera?.zoom ?? 0.52;

    const cx = w * 0.5;
    const cy = h * 0.52;

    // Outer backdrop
    ctx.fillStyle = '#4e5d32';
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(zoom, zoom);
    ctx.translate(-playerX, -playerY);

    // 1. Base meadow & cartographic grid
    ctx.fillStyle = '#8aa654';
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = 'rgba(58, 74, 32, 0.16)';
    ctx.lineWidth = 2;
    for (let g = playableBounds.min; g <= playableBounds.max; g += 480) {
      ctx.beginPath();
      ctx.moveTo(g, playableBounds.min);
      ctx.lineTo(g, playableBounds.max);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(playableBounds.min, g);
      ctx.lineTo(playableBounds.max, g);
      ctx.stroke();
    }

    // 2. Central Tier 2 island
    const t2Center = { x: 2720, y: 2920 };
    ctx.fillStyle = 'rgba(35, 45, 18, 0.30)';
    ctx.beginPath();
    ctx.ellipse(t2Center.x + 14, t2Center.y + 18, 920, 740, -0.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#9aa64b';
    ctx.strokeStyle = '#6c7631';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.ellipse(t2Center.x, t2Center.y, 900, 720, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#b0b85d';
    ctx.beginPath();
    ctx.ellipse(t2Center.x - 10, t2Center.y - 10, 810, 640, -0.1, 0, Math.PI * 2);
    ctx.fill();

    // 3. Northeast Tier 3 highland / crag island
    const t3Center = { x: 4180, y: 1240 };
    ctx.fillStyle = 'rgba(15, 25, 22, 0.32)';
    ctx.beginPath();
    ctx.ellipse(t3Center.x + 14, t3Center.y + 20, 740, 620, 0.14, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#3b5748';
    ctx.strokeStyle = '#263a30';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.ellipse(t3Center.x, t3Center.y, 725, 605, 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#486b56';
    ctx.beginPath();
    ctx.ellipse(t3Center.x - 10, t3Center.y - 12, 645, 530, 0.14, 0, Math.PI * 2);
    ctx.fill();

    // 4. Rivers
    const riverPaths = [
      [
        { x: 1120, y: 5180 },
        { x: 1120, y: 4380 },
        { x: 1420, y: 3740 },
        { x: 1850, y: 3250 },
        { x: 2450, y: 2720 },
        { x: 2920, y: 2380 },
        { x: 2120, y: 960 },
        { x: 2050, y: 220 }
      ],
      [
        { x: 2450, y: 4320 },
        { x: 3350, y: 4520 },
        { x: 4420, y: 2980 },
        { x: 4450, y: 1640 },
        { x: 3880, y: 980 },
        { x: 4120, y: 220 }
      ],
      [
        { x: 220, y: 2820 },
        { x: 880, y: 2820 },
        { x: 1080, y: 1680 },
        { x: 2120, y: 960 }
      ],
      [
        { x: 2980, y: 3180 },
        { x: 3650, y: 3320 },
        { x: 4420, y: 2980 }
      ]
    ];

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const pts of riverPaths) {
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.strokeStyle = '#c7ba86';
      ctx.lineWidth = 112;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.strokeStyle = '#488fb8';
      ctx.lineWidth = 88;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.strokeStyle = '#6db4d9';
      ctx.lineWidth = 30;
      ctx.stroke();
    }

    // 5. Dirt paths connecting Spawn, Bridges, Skilling Camps & Mob Pockets
    const drawTrail = (points) => {
      if (points.length < 2) return;
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y);
      ctx.strokeStyle = '#b8935e';
      ctx.lineWidth = 34;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y);
      ctx.strokeStyle = '#d4b37f';
      ctx.lineWidth = 20;
      ctx.stroke();
    };

    drawTrail([sp, br[0], s1[0], br[2], m1[3], br[3], s1[3], s1[4], m1[7]]);
    drawTrail([sp, m1[0], br[4], m1[1], s1[1], br[5], m1[6], m1[4], m1[5]]);
    drawTrail([s1[0], br[1], m1[2], s1[2], m2[6], m2[1], m2[0], br[6], s3[1], m3[3], m3[2]]);
    drawTrail([s1[2], s2[0], br[8], m2[2], m2[3], m2[7], br[11], s3[2], br[10], m3[0], m3[4], s3[0]]);
    drawTrail([m2[0], m2[4], m2[5], br[7], m3[7], m3[1], br[9], m3[5]]);

    // 6. Ambient 2.5D trees & rocks (deterministic, clear of anchors)
    const rng = makeSeededRng(11195);
    const anchors = [
      { x: sp.x, y: sp.y, r: sp.safeRadius + 60 },
      ...m1.map((p) => ({ x: p.x, y: p.y, r: mobSpreadRadius * 0.72 })),
      ...m2.map((p) => ({ x: p.x, y: p.y, r: mobSpreadRadius * 0.72 })),
      ...m3.map((p) => ({ x: p.x, y: p.y, r: mobSpreadRadius * 0.72 })),
      ...s1.map((p) => ({ x: p.x, y: p.y, r: 150 })),
      ...s2.map((p) => ({ x: p.x, y: p.y, r: 150 })),
      ...s3.map((p) => ({ x: p.x, y: p.y, r: 150 })),
      ...br.map((p) => ({ x: p.x, y: p.y, r: 120 }))
    ];

    for (let i = 0; i < 280; i++) {
      const tx = playableBounds.min + 60 + rng() * (playableBounds.max - playableBounds.min - 120);
      const ty = playableBounds.min + 60 + rng() * (playableBounds.max - playableBounds.min - 120);
      if (anchors.some((a) => Math.hypot(tx - a.x, ty - a.y) < a.r)) continue;

      const inT3 = Math.hypot(tx - t3Center.x, ty - t3Center.y) < 680 || (ty < 2200 && tx > 2400);
      const scale = 0.8 + rng() * 0.55;

      if (i % 7 === 0) {
        ctx.fillStyle = 'rgba(0,0,0,0.22)';
        ctx.beginPath();
        ctx.ellipse(tx + 5 * scale, ty + 8 * scale, 16 * scale, 8 * scale, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#7c848c';
        ctx.strokeStyle = '#4b5056';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(tx, ty, 15 * scale, 10 * scale, 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        continue;
      }

      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.beginPath();
      ctx.ellipse(tx + 8 * scale, ty + 14 * scale, 22 * scale, 11 * scale, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#5c3d24';
      ctx.fillRect(tx - 4 * scale, ty - 14 * scale, 8 * scale, 18 * scale);

      ctx.fillStyle = inT3 ? '#2d5c43' : '#497d38';
      ctx.beginPath();
      ctx.arc(tx, ty - 24 * scale, 22 * scale, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = inT3 ? '#3d7859' : '#629c49';
      ctx.beginPath();
      ctx.arc(tx - 4 * scale, ty - 28 * scale, 15 * scale, 0, Math.PI * 2);
      ctx.fill();
    }

    // 7. Bridges
    for (const b of br) {
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillRect(b.x - 58, b.y - 28, 116, 62);

      ctx.fillStyle = '#7a5230';
      ctx.strokeStyle = '#472d17';
      ctx.lineWidth = 4;
      ctx.fillRect(b.x - 56, b.y - 32, 112, 64);
      ctx.strokeRect(b.x - 56, b.y - 32, 112, 64);

      ctx.fillStyle = '#9c6b40';
      for (let px = -46; px <= 40; px += 14) {
        ctx.fillRect(b.x + px, b.y - 28, 9, 56);
      }
    }

    // 8. Player Spawn & Bank (780, 4520)
    ctx.strokeStyle = 'rgba(120, 220, 255, 0.65)';
    ctx.lineWidth = 4;
    ctx.setLineDash([14, 10]);
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, sp.safeRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#b8b09c';
    ctx.strokeStyle = '#595243';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, 115, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#d99b26';
    ctx.strokeStyle = '#5c3c0c';
    ctx.lineWidth = 4;
    ctx.fillRect(sp.x - 26, sp.y - 18, 52, 36);
    ctx.strokeRect(sp.x - 26, sp.y - 18, 52, 36);

    // 9. Skilling camps
    const drawSkillingCamp = (camp, tier) => {
      const badgeColor = tier === 1 ? '#4ea8de' : tier === 2 ? '#e9c46a' : '#e76f51';
      ctx.fillStyle = 'rgba(255, 248, 220, 0.25)';
      ctx.beginPath();
      ctx.arc(camp.x, camp.y, 88, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f4a261';
      ctx.beginPath();
      ctx.arc(camp.x, camp.y, 14, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = badgeColor;
      ctx.beginPath();
      ctx.arc(camp.x - 42, camp.y - 16, 16, 0, Math.PI * 2);
      ctx.arc(camp.x + 42, camp.y + 14, 16, 0, Math.PI * 2);
      ctx.fill();
    };

    for (const c of s1) drawSkillingCamp(c, 1);
    for (const c of s2) drawSkillingCamp(c, 2);
    for (const c of s3) drawSkillingCamp(c, 3);

    // 10. Mob pockets (spread radius 320)
    const drawMobPocket = (pocket, tier) => {
      const ringColor =
        tier === 1 ? 'rgba(120, 200, 90, 0.35)' :
        tier === 2 ? 'rgba(235, 175, 60, 0.38)' :
                     'rgba(220, 85, 70, 0.42)';
      const markerColor =
        tier === 1 ? '#52b788' :
        tier === 2 ? '#f4a261' :
                     '#e63946';

      ctx.strokeStyle = ringColor;
      ctx.lineWidth = 3;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.arc(pocket.x, pocket.y, mobSpreadRadius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      const offsets = [
        [-48, -24], [48, -20], [0, -52], [-34, 34], [38, 32]
      ];
      for (const [ox, oy] of offsets) {
        ctx.fillStyle = markerColor;
        ctx.strokeStyle = '#222';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(pocket.x + ox, pocket.y + oy, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    };

    for (const p of m1) drawMobPocket(p, 1);
    for (const p of m2) drawMobPocket(p, 2);
    for (const p of m3) drawMobPocket(p, 3);

    // 11. Playable & outer map borders + clean tier pins
    ctx.strokeStyle = '#4d3a22';
    ctx.lineWidth = 10;
    ctx.strokeRect(
      playableBounds.min,
      playableBounds.min,
      playableBounds.max - playableBounds.min,
      playableBounds.max - playableBounds.min
    );

    ctx.strokeStyle = '#8c6d42';
    ctx.lineWidth = 18;
    ctx.strokeRect(
      outerBorder.min,
      outerBorder.min,
      outerBorder.max - outerBorder.min,
      outerBorder.max - outerBorder.min
    );

    if (zoom >= 0.35) {
      const drawPin = (text, x, y, bg = '#f3e5c0') => {
        ctx.font = 'bold 24px system-ui, sans-serif';
        const padX = 16;
        const tw = ctx.measureText(text).width + padX * 2;
        const th = 38;
        ctx.fillStyle = bg;
        ctx.strokeStyle = '#4a351b';
        ctx.lineWidth = 3;
        ctx.fillRect(x - tw / 2, y - th / 2, tw, th);
        ctx.strokeRect(x - tw / 2, y - th / 2, tw, th);
        ctx.fillStyle = '#23170a';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, x, y);
      };

      drawPin('Spawn & Bank', sp.x, sp.y - 140, '#d8f3dc');
      drawPin('Tier 1', 1680, 4050);
      drawPin('Tier 2', t2Center.x, t2Center.y - 40, '#ffe8a3');
      drawPin('Tier 3', t3Center.x - 280, t3Center.y + 180, '#ffccd5');
    }

    // 12. Player Avatar at world (playerX, playerY)
    ctx.fillStyle = '#38bdf8';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(playerX, playerY, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
    return { cx, cy };
  }

  function draw(state) {
    const { w, h } = resize();
    const zone = getZoneById(state.location.zoneId);
    const palette = ZONE_PALETTES[zone.id] || ZONE_PALETTES.sunveil_crossing;
    const isTown = state.location.areaId === zone.town.id;

    let anchorX = w * 0.5;
    let anchorY = h * 0.52;

    if (zone.id === 'sunveil_crossing' || state.mapId === verdant.mapId) {
      const worldCenter = drawVerdantFrontierWorld(ctx, w, h, state);
      anchorX = worldCenter.cx;
      anchorY = worldCenter.cy;
    } else {
      ctx.fillStyle = palette.ground;
      ctx.fillRect(0, 0, w, h);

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

      if (isTown) {
        ctx.strokeStyle = '#e5b84b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(anchorX, anchorY, 56, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = 'rgba(229, 184, 75, 0.12)';
        ctx.fill();
      } else {
        const spots = [
          { dx: -68, dy: -46 },
          { dx: 68, dy: -46 },
          { dx: 0, dy: -82 }
        ];

        spots.forEach((spot, idx) => {
          const sx = anchorX + spot.dx;
          const sy = anchorY + spot.dy;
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

      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(anchorX, anchorY, 14, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Floating XP / Damage / Loot Popups anchored over player screen position
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    for (let i = floatingPopups.length - 1; i >= 0; i--) {
      const p = floatingPopups[i];
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, anchorX + p.xOffset, anchorY + p.yOffset);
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
