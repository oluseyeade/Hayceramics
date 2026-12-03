/* ==========================================================================
   HAYCERAMICS — Interactive 2D HTML5 Canvas Virtual Showroom
   Modular architecture decoupled for future 3D (WebGL) / AR expansion.
   ========================================================================== */

(function () {
  'use strict';

  if (!window.HAY_DATA) return;

  const canvas = document.getElementById('showroomCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const ROOMS = [
    { id: 'living', label: 'Living Room', defaultFloor: 'HC-MB-101', defaultWall: 'HC-ST-204', length: 6.2, width: 4.8 },
    { id: 'bedroom', label: 'Bedroom', defaultFloor: 'HC-WD-405', defaultWall: 'HC-CS-601', length: 4.6, width: 4.0 },
    { id: 'kitchen', label: 'Kitchen', defaultFloor: 'HC-ST-204', defaultWall: 'HC-CN-302', length: 5.0, width: 3.8 },
    { id: 'bathroom', label: 'Bathroom', defaultFloor: 'HC-MB-112', defaultWall: 'HC-CS-601', length: 3.4, width: 2.8 },
    { id: 'dining', label: 'Dining Area', defaultFloor: 'HC-ST-211', defaultWall: 'HC-MT-501', length: 5.2, width: 4.2 },
    { id: 'office', label: 'Office & Commercial', defaultFloor: 'HC-CN-302', defaultWall: 'HC-MB-108', length: 7.5, width: 5.5 }
  ];

  const GROUT_COLORS = {
    ivory: 'rgba(235, 229, 217, 0.72)',
    grey: 'rgba(133, 129, 122, 0.68)',
    charcoal: 'rgba(32, 32, 30, 0.75)'
  };

  /* Engine State (serialisable for Save/Share & future 3D engine adapters) */
  const state = {
    room: 'living',
    activeSurface: 'floor', // 'floor' | 'wall'
    floorSku: 'HC-MB-101',
    wallSku: 'HC-ST-204',
    compareEnabled: false,
    compareSku: 'HC-CN-302',
    splitRatio: 0.5,
    scale: 1.0, // 0.6 .. 1.8
    pattern: 'grid', // 'grid' | 'brick' | 'diagonal' | 'herringbone'
    grout: 'grey',
    categoryFilter: ''
  };

  /* Hydrate from URL params if shared or linked from Catalogue / Product Detail */
  const params = new URLSearchParams(window.location.search);
  if (params.get('room') && ROOMS.some((r) => r.id === params.get('room'))) {
    state.room = params.get('room');
    const rm = ROOMS.find((r) => r.id === state.room);
    state.floorSku = rm.defaultFloor;
    state.wallSku = rm.defaultWall;
  }
  if (params.get('floor')) state.floorSku = window.HAY_DATA.getBySku(params.get('floor')).sku;
  if (params.get('wall')) state.wallSku = window.HAY_DATA.getBySku(params.get('wall')).sku;
  if (params.get('scale')) state.scale = Math.max(0.6, Math.min(1.8, parseFloat(params.get('scale')) || 1.0));
  if (params.get('pattern')) state.pattern = params.get('pattern');

  /* --- Procedural High-Resolution Offscreen Tile Texture Cache --- */
  const textureCache = new Map();

  function seededRandom(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return function () {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  function getSurfacePatternCanvas(product, pattern, groutKey) {
    const key = [product.sku, pattern, groutKey].join('|');
    if (textureCache.has(key)) return textureCache.get(key);

    const size = 256;
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const g = off.getContext('2d');
    const tex = product.canvasTexture || {
      base: '#EAE4D8',
      secondary: '#DDD4C3',
      vein: '#B99A5D',
      veinSecondary: 'rgba(133,129,122,0.2)',
      style: 'marble',
      gloss: 0.15
    };
    const rand = seededRandom(product.sku.split('').reduce((a, c) => a + c.charCodeAt(0) * 31, 7));

    // Base fill with subtle mineral gradient
    const grad = g.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, tex.base);
    grad.addColorStop(0.55, tex.secondary);
    grad.addColorStop(1, tex.base);
    g.fillStyle = grad;
    g.fillRect(0, 0, size, size);

    // Style-specific surface materiality
    if (tex.style === 'marble') {
      // Flowing diagonal mineral veins
      for (let i = 0; i < 9; i++) {
        g.beginPath();
        let x = rand() * size;
        let y = 0;
        g.moveTo(x, y);
        for (let step = 1; step <= 8; step++) {
          x += (rand() - 0.35) * 44;
          y = (step / 8) * size;
          g.quadraticCurveTo(x + (rand() - 0.5) * 20, y - 16, x, y);
        }
        g.strokeStyle = i % 2 === 0 ? tex.vein : tex.veinSecondary;
        g.globalAlpha = i % 2 === 0 ? 0.36 : 0.45;
        g.lineWidth = i % 3 === 0 ? 2.2 : 1.0;
        g.stroke();
      }
      g.globalAlpha = 1;
    } else if (tex.style === 'travertine') {
      // Soft linear sedimentary bands
      for (let y = 0; y < size; y += 6) {
        g.fillStyle = rand() > 0.5 ? tex.vein : tex.veinSecondary;
        g.globalAlpha = 0.08 + rand() * 0.14;
        g.fillRect(0, y, size, 2 + rand() * 3);
      }
      g.globalAlpha = 1;
    } else if (tex.style === 'concrete') {
      // Subtle trowelled architectural clouds
      for (let i = 0; i < 45; i++) {
        const cx = rand() * size;
        const cy = rand() * size;
        const rad = 18 + rand() * 54;
        const rg = g.createRadialGradient(cx, cy, 2, cx, cy, rad);
        rg.addColorStop(0, i % 2 === 0 ? tex.vein : tex.veinSecondary);
        rg.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = rg;
        g.globalAlpha = 0.16;
        g.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
      }
      g.globalAlpha = 1;
    } else if (tex.style === 'wood') {
      // Organic wood grain lines
      for (let y = 0; y < size; y += 3) {
        g.beginPath();
        g.moveTo(0, y);
        g.bezierCurveTo(size * 0.33, y + (rand() - 0.5) * 4, size * 0.66, y + (rand() - 0.5) * 4, size, y);
        g.strokeStyle = y % 9 === 0 ? tex.vein : tex.veinSecondary;
        g.globalAlpha = 0.25 + rand() * 0.2;
        g.lineWidth = 1;
        g.stroke();
      }
      g.globalAlpha = 1;
    } else if (tex.style === 'metallic') {
      // Brushed oxidised bronze sheen
      for (let i = 0; i < 60; i++) {
        g.fillStyle = i % 3 === 0 ? tex.vein : tex.secondary;
        g.globalAlpha = 0.09 + rand() * 0.14;
        g.fillRect(rand() * size, 0, 4 + rand() * 24, size);
      }
      g.globalAlpha = 1;
    } else if (tex.style === 'fluted') {
      // Crisp vertical fluted ceramic ribs
      const ribW = 16;
      for (let x = 0; x < size; x += ribW) {
        const rg = g.createLinearGradient(x, 0, x + ribW, 0);
        rg.addColorStop(0, tex.secondary);
        rg.addColorStop(0.35, tex.base);
        rg.addColorStop(0.85, tex.vein);
        rg.addColorStop(1, tex.secondary);
        g.fillStyle = rg;
        g.fillRect(x, 0, ribW, size);
      }
    }

    // Tile joint lines according to arrangement
    g.strokeStyle = GROUT_COLORS[groutKey] || GROUT_COLORS.grey;
    g.lineWidth = 2;

    if (pattern === 'grid') {
      const cells = tex.style === 'wood' ? 4 : 2;
      const stepY = size / cells;
      const stepX = tex.style === 'wood' ? size : size / cells;
      for (let y = 0; y <= size; y += stepY) {
        g.beginPath();
        g.moveTo(0, y);
        g.lineTo(size, y);
        g.stroke();
      }
      for (let x = 0; x <= size; x += stepX) {
        g.beginPath();
        g.moveTo(x, 0);
        g.lineTo(x, size);
        g.stroke();
      }
    } else if (pattern === 'brick') {
      const rows = 4;
      const rowH = size / rows;
      for (let r = 0; r < rows; r++) {
        const y = r * rowH;
        g.beginPath();
        g.moveTo(0, y);
        g.lineTo(size, y);
        g.stroke();
        const offset = (r % 2) * (size / 2);
        g.beginPath();
        g.moveTo(offset, y);
        g.lineTo(offset, y + rowH);
        g.stroke();
      }
    } else if (pattern === 'diagonal') {
      g.save();
      g.translate(size / 2, size / 2);
      g.rotate(Math.PI / 4);
      const step = 90;
      for (let p = -size; p <= size; p += step) {
        g.beginPath();
        g.moveTo(p, -size);
        g.lineTo(p, size);
        g.stroke();
        g.beginPath();
        g.moveTo(-size, p);
        g.lineTo(size, p);
        g.stroke();
      }
      g.restore();
    } else if (pattern === 'herringbone') {
      const step = 64;
      for (let y = -size; y < size * 2; y += step) {
        for (let x = -size; x < size * 2; x += step) {
          g.beginPath();
          g.moveTo(x, y);
          g.lineTo(x + step, y + step);
          g.moveTo(x + step, y);
          g.lineTo(x, y + step);
          g.stroke();
        }
      }
    }

    textureCache.set(key, off);
    return off;
  }

  /* --- Perspective-Mapped Floor Renderer --- */
  function drawPerspectiveFloor(g, W, H, horizonY, floorTopY, product, scale, pattern, groutKey) {
    const texCanvas = getSurfacePatternCanvas(product, pattern, groutKey);
    const tex = product.canvasTexture || { gloss: 0.15 };
    const floorH = H - floorTopY;

    // Render horizontal strips in true 1/z perspective so tiles foreshorten naturally
    const slices = 46;
    const vpX = W * 0.5;
    for (let i = 0; i < slices; i++) {
      const t0 = i / slices;
      const t1 = (i + 1) / slices;
      const y0 = floorTopY + t0 * floorH;
      const y1 = floorTopY + t1 * floorH;
      const stripH = Math.ceil(y1 - y0) + 1;

      // Perspective depth Z (closer at bottom, further at back wall)
      const depth = 0.24 + t0 * 1.15;
      const tileW = (138 * scale) * depth;
      const vCoord = ((1.0 / (0.18 + t0 * 0.95)) * (95 / scale)) % texCanvas.height;

      const rowWidth = W * (1.25 + (1 - t0) * 0.4);
      const startX = vpX - rowWidth / 2;

      // Draw tiled strip
      g.save();
      g.beginPath();
      g.rect(0, y0, W, stripH);
      g.clip();

      const tilesAcross = Math.ceil(rowWidth / tileW) + 2;
      const offsetX = (vpX - Math.floor(tilesAcross / 2) * tileW);
      for (let c = -1; c <= tilesAcross; c++) {
        const dx = offsetX + c * tileW;
        g.drawImage(
          texCanvas,
          0,
          Math.floor(Math.abs(vCoord)) % (texCanvas.height - 2),
          texCanvas.width,
          Math.max(2, Math.floor(texCanvas.height / 18)),
          dx,
          y0,
          tileW + 1,
          stripH
        );
      }

      // Subtle atmospheric depth shading near back wall
      const ao = (1 - t0) * 0.22;
      if (ao > 0.01) {
        g.fillStyle = 'rgba(17, 17, 17, ' + ao.toFixed(3) + ')';
        g.fillRect(0, y0, W, stripH);
      }
      g.restore();
    }

    // Converging architectural perspective grout accent lines for crisp spatial realism
    g.save();
    g.beginPath();
    g.rect(0, floorTopY, W, floorH);
    g.clip();
    g.strokeStyle = GROUT_COLORS[groutKey] || GROUT_COLORS.grey;
    g.globalAlpha = 0.42;
    g.lineWidth = 1;
    const cols = Math.max(4, Math.round(9 / scale));
    for (let i = -cols; i <= cols; i++) {
      g.beginPath();
      g.moveTo(vpX + i * (W / (cols * 1.65)), floorTopY);
      g.lineTo(vpX + i * (W / (cols * 0.55)), H);
      g.stroke();
    }
    g.restore();

    // Specular architectural daylight sheen on polished / satin surfaces
    if (tex.gloss && tex.gloss > 0.08) {
      const sheen = g.createLinearGradient(W * 0.88, floorTopY, W * 0.18, H);
      sheen.addColorStop(0, 'rgba(255, 252, 245, ' + (tex.gloss * 0.72).toFixed(2) + ')');
      sheen.addColorStop(0.5, 'rgba(255, 252, 245, 0.02)');
      sheen.addColorStop(1, 'rgba(17, 17, 17, 0.08)');
      g.fillStyle = sheen;
      g.fillRect(0, floorTopY, W, floorH);
    }
  }

  /* --- Accent Back Wall Renderer --- */
  function drawAccentWall(g, W, H, wallX, wallY, wallW, wallH, product, scale, pattern, groutKey) {
    const texCanvas = getSurfacePatternCanvas(product, pattern, groutKey);
    const tilePx = Math.max(60, Math.round(135 * scale));

    g.save();
    g.beginPath();
    g.rect(wallX, wallY, wallW, wallH);
    g.clip();

    for (let y = wallY; y < wallY + wallH; y += tilePx) {
      for (let x = wallX; x < wallX + wallW; x += tilePx) {
        g.drawImage(texCanvas, x, y, tilePx + 1, tilePx + 1);
      }
    }

    // Architectural top cove light glow + soft vignette
    const cove = g.createLinearGradient(wallX, wallY, wallX, wallY + wallH);
    cove.addColorStop(0, 'rgba(255, 246, 224, 0.24)');
    cove.addColorStop(0.18, 'rgba(255, 255, 255, 0)');
    cove.addColorStop(0.85, 'rgba(17, 17, 17, 0.06)');
    cove.addColorStop(1, 'rgba(17, 17, 17, 0.22)');
    g.fillStyle = cove;
    g.fillRect(wallX, wallY, wallW, wallH);
    g.restore();
  }

  /* --- Architectural Room Shell & Minimalist Furniture Overlays (6 Templates) --- */
  function drawRoomArchitecture(g, W, H, roomId) {
    const wallLeft = W * 0.14;
    const wallRight = W * 0.86;
    const wallTop = H * 0.14;
    const wallBottom = H * 0.62;

    // Ceiling
    const ceilGrad = g.createLinearGradient(0, 0, 0, wallTop);
    ceilGrad.addColorStop(0, '#E8E3DA');
    ceilGrad.addColorStop(1, '#F5F2EC');
    g.fillStyle = ceilGrad;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(W, 0);
    g.lineTo(wallRight, wallTop);
    g.lineTo(wallLeft, wallTop);
    g.closePath();
    g.fill();

    // Left Perspective Wall
    const leftGrad = g.createLinearGradient(0, 0, wallLeft, 0);
    leftGrad.addColorStop(0, '#D7D0C4');
    leftGrad.addColorStop(1, '#EAE4DA');
    g.fillStyle = leftGrad;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(wallLeft, wallTop);
    g.lineTo(wallLeft, wallBottom);
    g.lineTo(0, H);
    g.closePath();
    g.fill();

    // Right Perspective Wall with Tall Architectural Daylight Window
    const rightGrad = g.createLinearGradient(wallRight, 0, W, 0);
    rightGrad.addColorStop(0, '#EAE4DA');
    rightGrad.addColorStop(1, '#D5CEC2');
    g.fillStyle = rightGrad;
    g.beginPath();
    g.moveTo(W, 0);
    g.lineTo(wallRight, wallTop);
    g.lineTo(wallRight, wallBottom);
    g.lineTo(W, H);
    g.closePath();
    g.fill();

    // Window opening on right wall (adds natural daylight depth)
    g.save();
    g.beginPath();
    g.moveTo(wallRight + W * 0.025, wallTop + H * 0.05);
    g.lineTo(W - W * 0.015, H * 0.08);
    g.lineTo(W - W * 0.015, H * 0.78);
    g.lineTo(wallRight + W * 0.025, wallBottom - H * 0.02);
    g.closePath();
    const sky = g.createLinearGradient(wallRight, wallTop, W, H * 0.78);
    sky.addColorStop(0, '#E9F0F4');
    sky.addColorStop(0.6, '#FBF9F4');
    sky.addColorStop(1, '#E5DCCA');
    g.fillStyle = sky;
    g.fill();
    g.strokeStyle = '#292929';
    g.lineWidth = 3;
    g.stroke();
    g.restore();

    // Recessed gold cove light strip at top of accent wall
    g.fillStyle = 'rgba(235, 206, 146, 0.85)';
    g.fillRect(wallLeft, wallTop, wallRight - wallLeft, 3);

    // Fine architectural baseboard
    g.fillStyle = '#1E1D1B';
    g.fillRect(wallLeft, wallBottom - 5, wallRight - wallLeft, 5);

    /* Room-Specific Minimalist Luxury Fixtures */
    if (roomId === 'living') {
      // Low sculptural bouclé sofa
      g.fillStyle = 'rgba(17,17,17,0.22)';
      g.beginPath();
      g.ellipse(W * 0.48, wallBottom + H * 0.09, W * 0.25, H * 0.032, 0, 0, Math.PI * 2);
      g.fill();

      g.fillStyle = '#EAE4D8';
      g.fillRect(W * 0.26, wallBottom - H * 0.09, W * 0.44, H * 0.14);
      g.fillStyle = '#DDD5C5';
      g.fillRect(W * 0.26, wallBottom - H * 0.02, W * 0.44, H * 0.07);
      // Minimalist bronze coffee table
      g.fillStyle = 'rgba(17,17,17,0.25)';
      g.fillRect(W * 0.36, wallBottom + H * 0.15, W * 0.24, H * 0.02);
      g.fillStyle = '#232220';
      g.fillRect(W * 0.35, wallBottom + H * 0.11, W * 0.26, H * 0.045);
      g.fillStyle = '#B99A5D';
      g.fillRect(W * 0.35, wallBottom + H * 0.11, W * 0.26, 2);
      // Framed minimalist artwork on feature wall
      g.strokeStyle = '#B99A5D';
      g.lineWidth = 2;
      g.strokeRect(W * 0.39, wallTop + H * 0.08, W * 0.22, H * 0.22);
      g.fillStyle = 'rgba(17, 17, 17, 0.28)';
      g.fillRect(W * 0.39 + 4, wallTop + H * 0.08 + 4, W * 0.22 - 8, H * 0.22 - 8);
    } else if (roomId === 'bedroom') {
      // Sculptural platform bed & floating nightstands
      g.fillStyle = 'rgba(17,17,17,0.24)';
      g.fillRect(W * 0.29, wallBottom + H * 0.14, W * 0.42, H * 0.025);
      // Headboard
      g.fillStyle = '#2B2927';
      g.fillRect(W * 0.28, wallBottom - H * 0.16, W * 0.44, H * 0.16);
      // Mattress & linen
      g.fillStyle = '#F7F4EE';
      g.fillRect(W * 0.30, wallBottom - H * 0.04, W * 0.40, H * 0.16);
      g.fillStyle = '#C7B8A1';
      g.fillRect(W * 0.30, wallBottom + H * 0.04, W * 0.40, H * 0.08);
      // Floating nightstands
      g.fillStyle = '#4A3B2D';
      g.fillRect(W * 0.19, wallBottom - H * 0.05, W * 0.08, H * 0.05);
      g.fillRect(W * 0.73, wallBottom - H * 0.05, W * 0.08, H * 0.05);
      // Pendant globes
      g.strokeStyle = '#B99A5D';
      g.lineWidth = 1.5;
      [W * 0.23, W * 0.77].forEach((px) => {
        g.beginPath();
        g.moveTo(px, wallTop);
        g.lineTo(px, wallBottom - H * 0.14);
        g.stroke();
        g.fillStyle = '#FAF3DF';
        g.beginPath();
        g.arc(px, wallBottom - H * 0.13, 8, 0, Math.PI * 2);
        g.fill();
      });
    } else if (roomId === 'kitchen') {
      // Tall upper cabinets flanking recessed tile backsplash
      g.fillStyle = '#3B3027';
      g.fillRect(wallLeft, wallTop + 3, W * 0.11, wallBottom - wallTop - 3);
      g.fillRect(wallRight - W * 0.11, wallTop + 3, W * 0.11, wallBottom - wallTop - 3);
      g.fillRect(wallLeft + W * 0.11, wallTop + 3, (wallRight - wallLeft) - W * 0.22, H * 0.12);
      // Monolithic Kitchen Island
      g.fillStyle = 'rgba(17,17,17,0.28)';
      g.fillRect(W * 0.26, wallBottom + H * 0.15, W * 0.48, H * 0.025);
      g.fillStyle = '#262523';
      g.fillRect(W * 0.25, wallBottom - H * 0.04, W * 0.50, H * 0.19);
      // Stone island countertop slab
      g.fillStyle = '#F2EDE3';
      g.fillRect(W * 0.245, wallBottom - H * 0.055, W * 0.51, H * 0.022);
      // Linear gold architectural pendant
      g.fillStyle = '#B99A5D';
      g.fillRect(W * 0.36, wallTop + H * 0.16, W * 0.28, 4);
      g.strokeStyle = 'rgba(185,154,93,0.7)';
      g.beginPath();
      g.moveTo(W * 0.4, wallTop);
      g.lineTo(W * 0.4, wallTop + H * 0.16);
      g.moveTo(W * 0.6, wallTop);
      g.lineTo(W * 0.6, wallTop + H * 0.16);
      g.stroke();
    } else if (roomId === 'bathroom') {
      // Backlit circular architectural mirror
      const mx = W * 0.36;
      const my = wallTop + H * 0.21;
      const glow = g.createRadialGradient(mx, my, 24, mx, my, 64);
      glow.addColorStop(0, 'rgba(255, 245, 215, 0.7)');
      glow.addColorStop(1, 'rgba(255, 245, 215, 0)');
      g.fillStyle = glow;
      g.beginPath();
      g.arc(mx, my, 64, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#DCE0E2';
      g.beginPath();
      g.arc(mx, my, 42, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = '#B99A5D';
      g.lineWidth = 2;
      g.stroke();

      // Floating stone vanity
      g.fillStyle = '#D9CEBC';
      g.fillRect(W * 0.24, wallBottom - H * 0.10, W * 0.24, H * 0.075);
      // Freestanding soaking tub
      g.fillStyle = 'rgba(17,17,17,0.22)';
      g.beginPath();
      g.ellipse(W * 0.65, wallBottom + H * 0.07, W * 0.15, H * 0.026, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#FAF8F4';
      g.beginPath();
      g.roundRect ? g.roundRect(W * 0.51, wallBottom - H * 0.08, W * 0.28, H * 0.15, [6, 6, 36, 36]) : g.rect(W * 0.51, wallBottom - H * 0.08, W * 0.28, H * 0.15);
      g.fill();
      g.strokeStyle = '#D8D2C6';
      g.lineWidth = 1.5;
      g.stroke();
    } else if (roomId === 'dining') {
      // Sculptural dining table & bronze chandelier
      g.fillStyle = 'rgba(17,17,17,0.25)';
      g.beginPath();
      g.ellipse(W * 0.5, wallBottom + H * 0.15, W * 0.26, H * 0.03, 0, 0, Math.PI * 2);
      g.fill();
      // Pedestal legs
      g.fillStyle = '#2B241E';
      g.fillRect(W * 0.34, wallBottom + H * 0.01, W * 0.045, H * 0.14);
      g.fillRect(W * 0.615, wallBottom + H * 0.01, W * 0.045, H * 0.14);
      // Tabletop
      g.fillStyle = '#4A392C';
      g.fillRect(W * 0.26, wallBottom - H * 0.01, W * 0.48, H * 0.028);
      // Minimalist chairs behind table
      g.fillStyle = '#DFD7C8';
      [0.32, 0.45, 0.58].forEach((cx) => {
        g.fillRect(W * cx, wallBottom - H * 0.11, W * 0.08, H * 0.095);
      });
      // Architectural chandelier
      g.strokeStyle = '#B99A5D';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(W * 0.5, wallTop);
      g.lineTo(W * 0.5, wallTop + H * 0.14);
      g.stroke();
      g.strokeRect(W * 0.37, wallTop + H * 0.14, W * 0.26, H * 0.03);
    } else if (roomId === 'office') {
      // Commercial reception / executive suite with monolithic desk & timber slats
      g.fillStyle = '#3A2E24';
      for (let sx = wallLeft + 8; sx < wallLeft + W * 0.09; sx += 11) {
        g.fillRect(sx, wallTop + 3, 5, wallBottom - wallTop - 3);
      }
      g.fillStyle = 'rgba(17,17,17,0.26)';
      g.fillRect(W * 0.30, wallBottom + H * 0.13, W * 0.42, H * 0.025);
      // Monolithic stone reception desk
      g.fillStyle = '#1D1C1A';
      g.fillRect(W * 0.29, wallBottom - H * 0.05, W * 0.44, H * 0.18);
      // Subtle gold LED recess under reception counter
      g.fillStyle = '#B99A5D';
      g.fillRect(W * 0.29, wallBottom + H * 0.12, W * 0.44, 3);
      // Brand plaque silhouette on back feature wall
      g.strokeStyle = 'rgba(185, 154, 93, 0.7)';
      g.lineWidth = 1.5;
      g.strokeRect(W * 0.40, wallTop + H * 0.13, W * 0.20, H * 0.075);
      g.fillStyle = 'rgba(250, 249, 246, 0.8)';
      g.font = '600 13px Montserrat, sans-serif';
      g.textAlign = 'center';
      g.fillText('HAYCERAMICS', W * 0.50, wallTop + H * 0.175);
    }
  }

  /* --- Full Scene Render (with optional Split Comparison Mode) --- */
  function renderSceneHalf(g, W, H, floorProd, wallProd) {
    const wallLeft = W * 0.14;
    const wallRight = W * 0.86;
    const wallTop = H * 0.14;
    const wallBottom = H * 0.62;

    // 1. Back Accent Wall
    drawAccentWall(g, W, H, wallLeft, wallTop, wallRight - wallLeft, wallBottom - wallTop, wallProd, state.scale, state.pattern, state.grout);
    // 2. Perspective Floor
    drawPerspectiveFloor(g, W, H, wallTop, wallBottom, floorProd, state.scale, state.pattern, state.grout);
    // 3. Architectural Shell & Furniture
    drawRoomArchitecture(g, W, H, state.room);
  }

  function render() {
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    const floorProdA = window.HAY_DATA.getBySku(state.floorSku);
    const wallProdA = window.HAY_DATA.getBySku(state.wallSku);

    renderSceneHalf(ctx, W, H, floorProdA, wallProdA);

    if (state.compareEnabled) {
      const splitX = Math.round(W * state.splitRatio);
      const compareProd = window.HAY_DATA.getBySku(state.compareSku);
      const floorProdB = state.activeSurface === 'floor' ? compareProd : floorProdA;
      const wallProdB = state.activeSurface === 'wall' ? compareProd : wallProdA;

      ctx.save();
      ctx.beginPath();
      ctx.rect(splitX, 0, W - splitX, H);
      ctx.clip();
      renderSceneHalf(ctx, W, H, floorProdB, wallProdB);
      ctx.restore();

      // Gold architectural comparison divider
      ctx.fillStyle = '#B99A5D';
      ctx.fillRect(splitX - 1.5, 0, 3, H);

      // Drag handle circle
      ctx.fillStyle = '#111111';
      ctx.beginPath();
      ctx.arc(splitX, H * 0.5, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#B99A5D';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#FAF9F6';
      ctx.font = '600 12px Montserrat, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('◄ ►', splitX, H * 0.5);

      // Side A & B subtle labels
      const labelA = state.activeSurface === 'floor' ? floorProdA.name : wallProdA.name;
      const labelB = compareProd.name;
      drawPillLabel(ctx, 18, 18, 'A: ' + labelA);
      drawPillLabel(ctx, W - 18, 18, 'B: ' + labelB, true);
    }

    syncHUD();
  }

  function drawPillLabel(g, x, y, text, alignRight) {
    g.save();
    g.font = '600 12px Montserrat, sans-serif';
    const tw = g.measureText(text).width + 24;
    const rx = alignRight ? x - tw : x;
    g.fillStyle = 'rgba(17, 17, 17, 0.82)';
    g.fillRect(rx, y, tw, 28);
    g.strokeStyle = 'rgba(185, 154, 93, 0.6)';
    g.lineWidth = 1;
    g.strokeRect(rx, y, tw, 28);
    g.fillStyle = '#FAF9F6';
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.fillText(text, rx + 12, y + 14);
    g.restore();
  }

  /* --- UI Binding --- */
  const roomTabsEl = document.getElementById('roomTabs');
  const tilePickerEl = document.getElementById('tilePickerGrid');
  const targetBtns = document.querySelectorAll('[data-surface-target]');
  const catFilterEl = document.getElementById('vsCategoryFilter');
  const scaleSlider = document.getElementById('vsScaleSlider');
  const scaleValue = document.getElementById('vsScaleValue');
  const patternSelect = document.getElementById('vsPatternSelect');
  const groutSelect = document.getElementById('vsGroutSelect');
  const compareToggle = document.getElementById('vsCompareToggle');
  const compareSelectWrap = document.getElementById('vsCompareSelectWrap');
  const compareSelect = document.getElementById('vsCompareSelect');
  const resetBtn = document.getElementById('vsResetBtn');
  const saveBtn = document.getElementById('vsSaveBtn');
  const shareBtn = document.getElementById('vsShareBtn');
  const downloadBtn = document.getElementById('vsDownloadBtn');
  const hudRoom = document.getElementById('hudRoom');
  const hudFloor = document.getElementById('hudFloor');
  const hudWall = document.getElementById('hudWall');
  const savedDesignsEl = document.getElementById('savedDesignsGrid');

  /* Quick Room Estimator Elements */
  const estLen = document.getElementById('vsEstLen');
  const estWid = document.getElementById('vsEstWid');
  const estWaste = document.getElementById('vsEstWaste');
  const estSummary = document.getElementById('vsEstSummary');
  const estAddBagBtn = document.getElementById('vsEstAddBag');
  const estQuoteLink = document.getElementById('vsEstQuoteLink');

  function renderRoomTabs() {
    if (!roomTabsEl) return;
    roomTabsEl.innerHTML = ROOMS.map(
      (r) =>
        `<button type="button" class="room-tab-btn ${r.id === state.room ? 'is-active' : ''}" data-room-id="${r.id}">${r.label}</button>`
    ).join('');
    roomTabsEl.querySelectorAll('.room-tab-btn').forEach((btn) => {
      btn.addEventListener('click', function () {
        const rm = ROOMS.find((r) => r.id === this.dataset.roomId);
        if (!rm) return;
        state.room = rm.id;
        if (estLen) estLen.value = rm.length;
        if (estWid) estWid.value = rm.width;
        renderRoomTabs();
        render();
        updateQuickEstimator();
      });
    });
  }

  function renderTilePicker() {
    if (!tilePickerEl) return;
    const selectedSku = state.activeSurface === 'floor' ? state.floorSku : state.wallSku;
    const list = window.HAY_DATA.products.filter(
      (p) => !state.categoryFilter || p.collection === state.categoryFilter
    );
    tilePickerEl.innerHTML = list
      .map(
        (p) => `
        <button type="button" class="tile-pick-card ${p.sku === selectedSku ? 'is-selected' : ''}" data-pick-sku="${p.sku}">
          <img src="../${p.image}" alt="${p.name}" class="tile-pick-card__swatch">
          <div>
            <div class="tile-pick-card__name">${p.name}</div>
            <div class="tile-pick-card__meta">${p.dimensions} · ${p.finish}</div>
          </div>
        </button>`
      )
      .join('');

    tilePickerEl.querySelectorAll('.tile-pick-card').forEach((btn) => {
      btn.addEventListener('click', function () {
        const sku = this.dataset.pickSku;
        if (state.activeSurface === 'floor') state.floorSku = sku;
        else state.wallSku = sku;
        renderTilePicker();
        render();
        updateQuickEstimator();
      });
    });
  }

  function syncHUD() {
    const rm = ROOMS.find((r) => r.id === state.room);
    const fl = window.HAY_DATA.getBySku(state.floorSku);
    const wl = window.HAY_DATA.getBySku(state.wallSku);
    if (hudRoom) hudRoom.textContent = rm ? rm.label : state.room;
    if (hudFloor) hudFloor.textContent = fl.name + ' (' + fl.dimensions + ')';
    if (hudWall) hudWall.textContent = wl.name + ' (' + wl.finish + ')';
  }

  function updateQuickEstimator() {
    if (!estLen || !estWid || !estSummary) return;
    const fl = window.HAY_DATA.getBySku(state.floorSku);
    const wl = window.HAY_DATA.getBySku(state.wallSku);
    const len = Math.max(1, parseFloat(estLen.value) || 5);
    const wid = Math.max(1, parseFloat(estWid.value) || 4);
    const wastePct = parseFloat(estWaste ? estWaste.value : 10) || 10;
    const netArea = len * wid;
    const totalArea = netArea * (1 + wastePct / 100);
    const cartons = Math.max(1, Math.ceil(totalArea / fl.cartonCoverage));
    const supplied = cartons * fl.cartonCoverage;
    const cost = supplied * fl.pricePerSqm;
    const money = window.HAY_CONFIG && window.HAY_CONFIG.formatNGN
      ? window.HAY_CONFIG.formatNGN(cost)
      : (window.HAY_STORE ? window.HAY_STORE.formatMoney(cost) : '₦' + Math.round(cost).toLocaleString('en-NG'));

    estSummary.innerHTML = `
      <div class="calc-summary-row" style="display:flex;justify-content:space-between;padding:0.3rem 0;font-size:0.82rem;"><span>Floor Surface:</span><strong>${fl.name}</strong></div>
      <div class="calc-summary-row" style="display:flex;justify-content:space-between;padding:0.3rem 0;font-size:0.82rem;"><span>Room Area (+${wastePct}% waste):</span><strong>${netArea.toFixed(1)} m&sup2; &rarr; ${totalArea.toFixed(1)} m&sup2;</strong></div>
      <div class="calc-summary-row" style="display:flex;justify-content:space-between;padding:0.3rem 0;font-size:0.82rem;"><span>Cartons Required (Rounded Up):</span><strong style="color:var(--color-gold);">${cartons} cartons (${supplied.toFixed(2)} m&sup2;)</strong></div>
      <div class="calc-summary-row" style="display:flex;justify-content:space-between;padding:0.45rem 0 0;border-top:1px solid var(--border-on-dark);margin-top:0.35rem;font-size:0.9rem;"><span>Indicative Floor Material Cost:</span><strong style="color:var(--color-gold);">${money}</strong></div>
    `;

    if (estAddBagBtn) {
      estAddBagBtn.onclick = () => {
        if (!window.HAY_STORE) return;
        window.HAY_STORE.addToCart(fl.sku, cartons, 'From Virtual Showroom (' + netArea.toFixed(1) + ' m² floor)');
        window.HAY_STORE.setCartOpen(true, 'bag');
      };
    }

    if (estQuoteLink) {
      estQuoteLink.href =
        'contact.html?sku=' +
        encodeURIComponent(fl.sku) +
        '&wall=' +
        encodeURIComponent(wl.sku) +
        '&room=' +
        encodeURIComponent(state.room) +
        '&area=' +
        encodeURIComponent(netArea.toFixed(2)) +
        '&cartons=' +
        encodeURIComponent(cartons) +
        '#quotation';
    }
  }

  function renderSavedDesigns() {
    if (!savedDesignsEl || !window.HAY_STORE) return;
    const list = window.HAY_STORE.getSavedDesigns();
    if (!list.length) {
      savedDesignsEl.innerHTML =
        '<p style="grid-column:1/-1;color:var(--color-muted);font-size:0.84rem;">No showroom designs saved yet. Click "Save Design" above to bookmark your floor and wall pairing locally.</p>';
      return;
    }
    savedDesignsEl.innerHTML = list
      .map(
        (d) => `
        <div class="saved-design-card">
          <div class="saved-design-card__title">${d.roomLabel}</div>
          <div class="saved-design-card__meta"><strong>Floor:</strong> ${d.floorName}</div>
          <div class="saved-design-card__meta"><strong>Wall:</strong> ${d.wallName}</div>
          <div class="saved-design-card__meta">${d.pattern} · Scale ${d.scale}x · ${d.savedAt}</div>
          <div class="saved-design-card__actions">
            <button type="button" class="cart-text-btn" data-load-design="${d.id}">Load</button>
            <button type="button" class="cart-text-btn cart-text-btn--muted" data-del-design="${d.id}">Delete</button>
          </div>
        </div>`
      )
      .join('');

    savedDesignsEl.querySelectorAll('[data-load-design]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const d = window.HAY_STORE.getSavedDesigns().find((x) => x.id === btn.dataset.loadDesign);
        if (!d) return;
        state.room = d.room;
        state.floorSku = d.floorSku;
        state.wallSku = d.wallSku;
        state.scale = parseFloat(d.scale) || 1.0;
        state.pattern = d.pattern || 'grid';
        syncControlsFromState();
        renderRoomTabs();
        renderTilePicker();
        render();
        updateQuickEstimator();
        window.HAY_STORE.showToast('Loaded saved design: ' + d.roomLabel);
      });
    });

    savedDesignsEl.querySelectorAll('[data-del-design]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.HAY_STORE.deleteDesign(btn.dataset.delDesign);
        renderSavedDesigns();
      });
    });
  }

  function syncControlsFromState() {
    if (scaleSlider) scaleSlider.value = String(state.scale);
    if (scaleValue) scaleValue.textContent = state.scale.toFixed(1) + 'x';
    if (patternSelect) patternSelect.value = state.pattern;
    if (groutSelect) groutSelect.value = state.grout;
  }

  /* Interactive Split Divider Dragging */
  let isDraggingSplit = false;
  function updateSplitFromClientX(clientX) {
    const rect = canvas.getBoundingClientRect();
    const ratio = (clientX - rect.left) / rect.width;
    state.splitRatio = Math.max(0.12, Math.min(0.88, ratio));
    render();
  }

  canvas.addEventListener('mousedown', (e) => {
    if (!state.compareEnabled) return;
    isDraggingSplit = true;
    updateSplitFromClientX(e.clientX);
  });
  window.addEventListener('mousemove', (e) => {
    if (isDraggingSplit) updateSplitFromClientX(e.clientX);
  });
  window.addEventListener('mouseup', () => {
    isDraggingSplit = false;
  });
  canvas.addEventListener('touchstart', (e) => {
    if (!state.compareEnabled || !e.touches[0]) return;
    isDraggingSplit = true;
    updateSplitFromClientX(e.touches[0].clientX);
  }, { passive: true });
  window.addEventListener('touchmove', (e) => {
    if (isDraggingSplit && e.touches[0]) updateSplitFromClientX(e.touches[0].clientX);
  }, { passive: true });
  window.addEventListener('touchend', () => {
    isDraggingSplit = false;
  });

  /* Surface Target Buttons */
  targetBtns.forEach((btn) => {
    btn.addEventListener('click', function () {
      state.activeSurface = this.dataset.surfaceTarget;
      targetBtns.forEach((b) => b.classList.toggle('is-active', b === this));
      renderTilePicker();
      render();
    });
  });

  if (catFilterEl) {
    catFilterEl.innerHTML =
      '<option value="">All Collections</option>' +
      window.HAY_DATA.collections.map((c) => `<option value="${c.id}">${c.name}</option>`).join('');
    catFilterEl.addEventListener('change', function () {
      state.categoryFilter = this.value;
      renderTilePicker();
    });
  }

  if (compareSelect) {
    compareSelect.innerHTML = window.HAY_DATA.products
      .map((p) => `<option value="${p.sku}" ${p.sku === state.compareSku ? 'selected' : ''}>${p.name} (${p.finish})</option>`)
      .join('');
    compareSelect.addEventListener('change', function () {
      state.compareSku = this.value;
      render();
    });
  }

  if (scaleSlider) {
    scaleSlider.addEventListener('input', function () {
      state.scale = parseFloat(this.value);
      if (scaleValue) scaleValue.textContent = state.scale.toFixed(1) + 'x';
      render();
    });
  }

  if (patternSelect) {
    patternSelect.addEventListener('change', function () {
      state.pattern = this.value;
      render();
    });
  }

  if (groutSelect) {
    groutSelect.addEventListener('change', function () {
      state.grout = this.value;
      render();
    });
  }

  if (compareToggle) {
    compareToggle.addEventListener('click', function () {
      state.compareEnabled = !state.compareEnabled;
      this.classList.toggle('btn--gold', state.compareEnabled);
      this.classList.toggle('btn--outline-dark', !state.compareEnabled);
      this.textContent = state.compareEnabled ? 'Exit Split Compare' : 'Split Compare';
      if (compareSelectWrap) compareSelectWrap.style.display = state.compareEnabled ? 'block' : 'none';
      canvas.style.cursor = state.compareEnabled ? 'ew-resize' : 'default';
      render();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      const rm = ROOMS.find((r) => r.id === state.room) || ROOMS[0];
      state.floorSku = rm.defaultFloor;
      state.wallSku = rm.defaultWall;
      state.scale = 1.0;
      state.pattern = 'grid';
      state.grout = 'grey';
      state.compareEnabled = false;
      if (compareToggle) {
        compareToggle.classList.remove('btn--gold');
        compareToggle.classList.add('btn--outline-dark');
        compareToggle.textContent = 'Split Compare';
      }
      if (compareSelectWrap) compareSelectWrap.style.display = 'none';
      canvas.style.cursor = 'default';
      syncControlsFromState();
      renderTilePicker();
      render();
      updateQuickEstimator();
      if (window.HAY_STORE) window.HAY_STORE.showToast('Visualisation reset to default architectural pairing.');
    });
  }

  if (saveBtn) {
    saveBtn.addEventListener('click', () => {
      if (!window.HAY_STORE) return;
      const rm = ROOMS.find((r) => r.id === state.room);
      const fl = window.HAY_DATA.getBySku(state.floorSku);
      const wl = window.HAY_DATA.getBySku(state.wallSku);
      window.HAY_STORE.saveDesign({
        room: state.room,
        roomLabel: rm ? rm.label : state.room,
        floorSku: fl.sku,
        floorName: fl.name,
        wallSku: wl.sku,
        wallName: wl.name,
        scale: state.scale.toFixed(1),
        pattern: state.pattern
      });
      renderSavedDesigns();
    });
  }

  if (shareBtn) {
    shareBtn.addEventListener('click', () => {
      const url = new URL(window.location.href);
      url.searchParams.set('room', state.room);
      url.searchParams.set('floor', state.floorSku);
      url.searchParams.set('wall', state.wallSku);
      url.searchParams.set('scale', state.scale.toFixed(1));
      url.searchParams.set('pattern', state.pattern);
      const shareStr = url.toString();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(shareStr).then(() => {
          if (window.HAY_STORE) window.HAY_STORE.showToast('Shareable showroom link copied to clipboard.');
        }).catch(() => {
          window.prompt('Copy your shareable HAYCERAMICS showroom link:', shareStr);
        });
      } else {
        window.prompt('Copy your shareable HAYCERAMICS showroom link:', shareStr);
      }
    });
  }

  if (downloadBtn) {
    downloadBtn.addEventListener('click', () => {
      const link = document.createElement('a');
      link.download = 'hayceramics-' + state.room + '-' + state.floorSku.toLowerCase() + '.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
      if (window.HAY_STORE) window.HAY_STORE.showToast('Downloaded room visualisation preview (PNG).');
    });
  }

  [estLen, estWid, estWaste].forEach((el) => {
    if (el) el.addEventListener('input', updateQuickEstimator);
    if (el) el.addEventListener('change', updateQuickEstimator);
  });

  // Expose engine API for future 3D/AR adapters
  window.HAY_VISUALISER = { state, render, ROOMS };

  syncControlsFromState();
  renderRoomTabs();
  renderTilePicker();
  render();
  updateQuickEstimator();
  renderSavedDesigns();
})();
