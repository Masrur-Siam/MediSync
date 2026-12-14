window.SVG_ENGINE = (() => {
  const THEMES = {
    clinical: {
      name: 'Clinical Teal',
      bg: '#FFFFFF',
      grid: '#E2E8F0',
      ink: '#0F172A',
      muted: '#475569',
      accent: '#0F766E',
      accentSoft: '#CCFBF1',
      accentText: '#CCFBF1',
      entityBg: '#F8FAFC',
      entityBorder: '#0F172A',
      entityHead: '#0F172A',
      storeBg: '#FFFBEB',
      storeCol: '#FEF3C7',
      storeBorder: '#B45309',
      storeText: '#92400E',
      arrow: '#334155',
      shadow: '#CBD5E1',
      headerBg: '#0F172A',
      headerSub: '#99F6E4',
    },
    navy: {
      name: 'Royal Navy Academic',
      bg: '#FFFFFF',
      grid: '#E2E8F0',
      ink: '#0F172A',
      muted: '#475569',
      accent: '#1D4ED8',
      accentSoft: '#DBEAFE',
      accentText: '#DBEAFE',
      entityBg: '#F8FAFC',
      entityBorder: '#1E293B',
      entityHead: '#1E293B',
      storeBg: '#FEFCE8',
      storeCol: '#FEF08A',
      storeBorder: '#A16207',
      storeText: '#854D0E',
      arrow: '#334155',
      shadow: '#CBD5E1',
      headerBg: '#1E3A8A',
      headerSub: '#BFDBFE',
    },
    emerald: {
      name: 'Medical Emerald',
      bg: '#FFFFFF',
      grid: '#D1FAE5',
      ink: '#064E3B',
      muted: '#374151',
      accent: '#047857',
      accentSoft: '#D1FAE5',
      accentText: '#ECFDF5',
      entityBg: '#F9FAFB',
      entityBorder: '#064E3B',
      entityHead: '#064E3B',
      storeBg: '#FFFBEB',
      storeCol: '#FDE68A',
      storeBorder: '#B45309',
      storeText: '#78350F',
      arrow: '#1F2937',
      shadow: '#A7F3D0',
      headerBg: '#064E3B',
      headerSub: '#A7F3D0',
    },
    mono: {
      name: 'Print Monochrome',
      bg: '#FFFFFF',
      grid: '#E5E7EB',
      ink: '#111827',
      muted: '#4B5563',
      accent: '#111827',
      accentSoft: '#F3F4F6',
      accentText: '#FFFFFF',
      entityBg: '#FFFFFF',
      entityBorder: '#111827',
      entityHead: '#111827',
      storeBg: '#F9FAFB',
      storeCol: '#E5E7EB',
      storeBorder: '#111827',
      storeText: '#111827',
      arrow: '#111827',
      shadow: '#D1D5DB',
      headerBg: '#111827',
      headerSub: '#E5E7EB',
    },
  };

  function getTheme(key) {
    return THEMES[key] || THEMES.clinical;
  }

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  function wrapText(text, maxChars) {
    const words = String(text).split(/\s+/);
    const lines = [];
    let current = '';
    for (const w of words) {
      if (!current) {
        current = w;
      } else if ((current + ' ' + w).length <= maxChars) {
        current += ' ' + w;
      } else {
        lines.push(current);
        current = w;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  function svgHeader(width, height, theme, includeGrid, extraDefs = '') {
    const gridDef = includeGrid
      ? `<pattern id="bp-grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M 24 0 L 0 0 0 24" fill="none" stroke="${theme.grid}" stroke-width="0.65" /></pattern>`
      : '';
    const gridRect = includeGrid
      ? `<rect width="${width}" height="${height}" fill="url(#bp-grid)" data-bg="true" />`
      : '';

    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <defs>
    <marker id="arr-dark" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1.5 L 9.5 5 L 0 8.5 z" fill="${theme.arrow}" />
    </marker>
    <marker id="arr-accent" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7.5" markerHeight="7.5" orient="auto-start-reverse">
      <path d="M 0 1.5 L 9.5 5 L 0 8.5 z" fill="${theme.accent}" />
    </marker>
    <marker id="arr-open" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
      <path d="M 1 1.5 L 9 5 L 1 8.5" fill="none" stroke="${theme.ink}" stroke-width="1.4" />
    </marker>
    ${gridDef}
    ${extraDefs}
  </defs>
  <rect width="${width}" height="${height}" fill="${theme.bg}" data-bg="true" />
  ${gridRect}`;
  }

  function buildArrowPath(arrow) {
    const pts = arrow.points;
    if (!pts || pts.length < 2) return '';
    if (!arrow.bridgeAt) {
      return pts.map(([x, y], idx) => `${idx === 0 ? 'M' : 'L'} ${x} ${y}`).join(' ');
    }
    const [bx, by] = arrow.bridgeAt;
    const r = 7;
    const commands = [`M ${pts[0][0]} ${pts[0][1]}`];
    for (let i = 1; i < pts.length; i++) {
      const [x1, y1] = pts[i - 1];
      const [x2, y2] = pts[i];
      if (Math.abs(x1 - bx) < 1 && Math.abs(x2 - bx) < 1 && ((y1 < by && y2 > by) || (y1 > by && y2 < by))) {
        const dir = y2 > y1 ? 1 : -1;
        commands.push(`L ${bx} ${by - dir * r}`);
        commands.push(`A ${r} ${r} 0 0 ${dir > 0 ? 1 : 0} ${bx} ${by + dir * r}`);
      }
      commands.push(`L ${x2} ${y2}`);
    }
    return commands.join(' ');
  }

  function getLabelBoxDimensions(lines) {
    const maxLen = Math.max(...lines.map((l) => l.length), 4);
    return { w: Math.max(56, Math.round(maxLen * 6.3 + 16)), h: lines.length * 14 + 6 };
  }

  function buildDfdSvg(spec, opts = {}) {
    const theme = getTheme(opts.theme);
    const includeGrid = opts.includeGrid !== false;
    const notation = opts.notation || 'gane-sarson'; // 'gane-sarson' | 'yourdon-demarco'
    const selectedNodeId = opts.selectedNodeId || null;
    const selectedArrowId = opts.selectedArrowId || null;
    const activeSimNode = opts.simNodeId || null;
    const activeSimArrow = opts.simArrowId || null;

    const focusNode = activeSimNode || selectedNodeId;
    const focusArrow = activeSimArrow || selectedArrowId;
    const hasFocus = Boolean(focusNode || focusArrow);

    const hasDatastore = spec.nodes.some((n) => n.kind === 'datastore');
    const { width, height, title, subtitle } = spec;

    const arrowXml = spec.arrows
      .map((arrow) => {
        let highlighted = true;
        if (focusArrow) highlighted = arrow.id === focusArrow;
        else if (focusNode) highlighted = arrow.fromId === focusNode || arrow.toId === focusNode;
        const opacity = !hasFocus || highlighted ? 1 : 0.2;
        const isActive = hasFocus && highlighted;

        const pathD = buildArrowPath(arrow);
        const { w: boxW, h: boxH } = getLabelBoxDimensions(arrow.labelLines);
        const [lx, ly] = arrow.labelPos;
        const topY = ly - boxH / 2;

        return `<g class="interactive-el" data-arrow-id="${esc(arrow.id)}" style="opacity:${opacity};cursor:pointer;">
          <path d="${pathD}" fill="none" stroke="transparent" stroke-width="14" />
          <path d="${pathD}" fill="none" stroke="${isActive ? theme.accent : theme.arrow}" stroke-width="${isActive ? 2.3 : 1.55}" stroke-linejoin="round" marker-end="url(#${isActive ? 'arr-accent' : 'arr-dark'})" />
          <rect x="${lx - boxW / 2}" y="${topY}" width="${boxW}" height="${boxH}" rx="3" fill="${isActive ? theme.accentSoft : '#FFFFFF'}" fill-opacity="0.96" stroke="${isActive ? theme.accent : 'none'}" stroke-width="${isActive ? 1 : 0}" />
          ${arrow.labelLines
            .map(
              (line, idx) =>
                `<text x="${lx}" y="${topY + 13 + idx * 13}" text-anchor="middle" font-family="Segoe UI, system-ui, sans-serif" font-size="10.5" font-weight="${isActive ? 700 : 500}" fill="${isActive ? theme.accent : theme.ink}">${esc(line)}</text>`
            )
            .join('')}
        </g>`;
      })
      .join('\n');

    const nodeXml = spec.nodes
      .map((node) => {
        let highlighted = true;
        if (focusNode) {
          highlighted =
            node.id === focusNode ||
            spec.arrows.some(
              (a) => (a.fromId === focusNode && a.toId === node.id) || (a.toId === focusNode && a.fromId === node.id)
            );
        } else if (focusArrow) {
          const target = spec.arrows.find((a) => a.id === focusArrow);
          if (target) highlighted = node.id === target.fromId || node.id === target.toId;
        }
        const opacity = !hasFocus || highlighted ? 1 : 0.25;
        const isSelected = node.id === focusNode;
        const { x, y, w, h, kind, code, titleLines, subtitle: sub } = node;

        if (kind === 'entity') {
          const bodyCenterY = y + 28 + (h - 28) / 2;
          const titleStartY = sub ? bodyCenterY - 8 : bodyCenterY + 4;
          return `<g class="interactive-el" data-node-id="${esc(node.id)}" style="opacity:${opacity};cursor:pointer;">
            <rect x="${x + 4}" y="${y + 4}" width="${w}" height="${h}" rx="3" fill="${theme.shadow}" />
            <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${theme.entityBg}" stroke="${isSelected ? theme.accent : theme.entityBorder}" stroke-width="${isSelected ? 2.6 : 1.8}" />
            <rect x="${x}" y="${y}" width="${w}" height="28" rx="3" fill="${isSelected ? theme.accent : theme.entityHead}" />
            <rect x="${x}" y="${y + 22}" width="${w}" height="6" fill="${isSelected ? theme.accent : theme.entityHead}" />
            <text x="${x + w / 2}" y="${y + 18}" text-anchor="middle" font-family="Consolas, monospace" font-size="10.5" font-weight="700" fill="#FFFFFF">${esc(code)} · EXTERNAL ENTITY</text>
            ${titleLines
              .map(
                (line, idx) =>
                  `<text x="${x + w / 2}" y="${titleStartY + idx * 18}" text-anchor="middle" font-family="Segoe UI, system-ui, sans-serif" font-size="15" font-weight="700" fill="${theme.ink}">${esc(line)}</text>`
              )
              .join('')}
            ${sub ? `<text x="${x + w / 2}" y="${titleStartY + titleLines.length * 18 + 2}" text-anchor="middle" font-family="Segoe UI, system-ui, sans-serif" font-size="10.5" fill="${theme.muted}">${esc(sub)}</text>` : ''}
          </g>`;
        }

        if (kind === 'process') {
          if (notation === 'yourdon-demarco') {
            const cx = x + w / 2;
            const cy = y + h / 2;
            const rx = w / 2;
            const ry = Math.max(h / 2, 54);
            const startY = cy - (titleLines.length * 16) / 2 + 16;
            return `<g class="interactive-el" data-node-id="${esc(node.id)}" style="opacity:${opacity};cursor:pointer;">
              <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#FFFFFF" stroke="${theme.accent}" stroke-width="${isSelected ? 2.8 : 2}" />
              <line x1="${cx - rx * 0.85}" y1="${cy - ry * 0.45}" x2="${cx + rx * 0.85}" y2="${cy - ry * 0.45}" stroke="${theme.accent}" stroke-width="1.2" />
              <text x="${cx}" y="${cy - ry * 0.56}" text-anchor="middle" font-family="Consolas, monospace" font-size="11" font-weight="700" fill="${theme.accent}">${esc(code)}</text>
              ${titleLines
                .map(
                  (line, idx) =>
                    `<text x="${cx}" y="${startY + idx * 17}" text-anchor="middle" font-family="Segoe UI, system-ui, sans-serif" font-size="13" font-weight="700" fill="${theme.ink}">${esc(line)}</text>`
                )
                .join('')}
            </g>`;
          }

          const headerH = 28;
          const bodyCenterY = y + headerH + (h - headerH) / 2;
          const blockHeight = titleLines.length * 17 + (sub ? 16 : 0);
          const startY = bodyCenterY - blockHeight / 2 + 12;
          return `<g class="interactive-el" data-node-id="${esc(node.id)}" style="opacity:${opacity};cursor:pointer;">
            ${isSelected ? `<rect x="${x - 4}" y="${y - 4}" width="${w + 8}" height="${h + 8}" rx="15" fill="none" stroke="${theme.accent}" stroke-width="2" stroke-dasharray="5 3" />` : ''}
            <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="#FFFFFF" stroke="${theme.accent}" stroke-width="${isSelected ? 2.6 : 1.8}" />
            <path d="M ${x + 12} ${y} H ${x + w - 12} A 12 12 0 0 1 ${x + w} ${y + 12} V ${y + headerH} H ${x} V ${y + 12} A 12 12 0 0 1 ${x + 12} ${y} Z" fill="${theme.accent}" />
            <text x="${x + 14}" y="${y + 18}" text-anchor="start" font-family="Consolas, monospace" font-size="11" font-weight="700" fill="${theme.accentText}">PROCESS ${esc(code)}</text>
            ${titleLines
              .map(
                (line, idx) =>
                  `<text x="${x + w / 2}" y="${startY + idx * 18}" text-anchor="middle" font-family="Segoe UI, system-ui, sans-serif" font-size="13.5" font-weight="700" fill="${theme.ink}">${esc(line)}</text>`
              )
              .join('')}
            ${sub ? `<text x="${x + w / 2}" y="${startY + titleLines.length * 18 + 2}" text-anchor="middle" font-family="Segoe UI, system-ui, sans-serif" font-size="10.5" fill="${theme.muted}">${esc(sub)}</text>` : ''}
          </g>`;
        }

        // Data Store
        if (notation === 'yourdon-demarco') {
          return `<g class="interactive-el" data-node-id="${esc(node.id)}" style="opacity:${opacity};cursor:pointer;">
            <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${theme.storeBg}" />
            <line x1="${x}" y1="${y}" x2="${x + w}" y2="${y}" stroke="${isSelected ? theme.accent : theme.storeBorder}" stroke-width="${isSelected ? 2.6 : 2}" />
            <line x1="${x}" y1="${y + h}" x2="${x + w}" y2="${y + h}" stroke="${isSelected ? theme.accent : theme.storeBorder}" stroke-width="${isSelected ? 2.6 : 2}" />
            ${titleLines
              .map(
                (line, idx) =>
                  `<text x="${x + w / 2}" y="${y + h / 2 + 4 + idx * 14}" text-anchor="middle" font-family="Segoe UI, system-ui, sans-serif" font-size="11.5" font-weight="700" fill="${theme.ink}">${esc(code)} · ${esc(line)}</text>`
              )
              .join('')}
          </g>`;
        }

        const idColW = 42;
        return `<g class="interactive-el" data-node-id="${esc(node.id)}" style="opacity:${opacity};cursor:pointer;">
          <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${theme.storeBg}" />
          <rect x="${x}" y="${y}" width="${idColW}" height="${h}" fill="${theme.storeCol}" />
          <path d="M ${x + w} ${y} H ${x} V ${y + h} H ${x + w}" fill="none" stroke="${isSelected ? theme.accent : theme.storeBorder}" stroke-width="${isSelected ? 2.5 : 1.8}" />
          <line x1="${x + idColW}" y1="${y}" x2="${x + idColW}" y2="${y + h}" stroke="${theme.storeBorder}" stroke-width="1.5" />
          <text x="${x + idColW / 2}" y="${y + h / 2 + 4}" text-anchor="middle" font-family="Consolas, monospace" font-size="12" font-weight="700" fill="${theme.storeText}">${esc(code)}</text>
          ${titleLines
            .map(
              (line, idx) =>
                `<text x="${x + idColW + (w - idColW) / 2}" y="${y + h / 2 + 4 + idx * 14}" text-anchor="middle" font-family="Segoe UI, system-ui, sans-serif" font-size="11.5" font-weight="600" fill="${theme.ink}">${esc(line)}</text>`
            )
            .join('')}
        </g>`;
      })
      .join('\n');

    const notationLabel = notation === 'yourdon-demarco' ? 'Yourdon & DeMarco Notation' : 'Gane & Sarson Notation';

    return `${svgHeader(width, height, theme, includeGrid)}
  <text x="44" y="34" font-family="Segoe UI, system-ui, sans-serif" font-size="17" font-weight="700" fill="${theme.ink}">${esc(title)}</text>
  <text x="44" y="52" font-family="Segoe UI, system-ui, sans-serif" font-size="11.5" fill="${theme.muted}">${esc(subtitle)} · ${esc(notationLabel)}</text>
  <g id="legend">
    <rect x="${width - 430}" y="22" width="18" height="14" rx="2" fill="${theme.entityBg}" stroke="${theme.entityBorder}" stroke-width="1.5" />
    <text x="${width - 406}" y="33" font-family="Segoe UI, system-ui, sans-serif" font-size="11" fill="${theme.ink}">External Entity</text>
    <rect x="${width - 310}" y="22" width="20" height="14" rx="${notation === 'yourdon-demarco' ? 10 : 5}" fill="#FFFFFF" stroke="${theme.accent}" stroke-width="1.5" />
    <text x="${width - 284}" y="33" font-family="Segoe UI, system-ui, sans-serif" font-size="11" fill="${theme.ink}">Process</text>
    ${hasDatastore ? `<path d="M ${width - 208} 22 H ${width - 226} V 36 H ${width - 208}" fill="${theme.storeBg}" stroke="${theme.storeBorder}" stroke-width="1.5" /><text x="${width - 202}" y="33" font-family="Segoe UI, system-ui, sans-serif" font-size="11" fill="${theme.ink}">Data Store</text>` : ''}
    <line x1="${width - 122}" y1="29" x2="${width - 96}" y2="29" stroke="${theme.arrow}" stroke-width="1.5" marker-end="url(#arr-dark)" />
    <text x="${width - 90}" y="33" font-family="Segoe UI, system-ui, sans-serif" font-size="11" fill="${theme.ink}">Data Flow</text>
  </g>
  <line x1="44" y1="62" x2="${width - 44}" y2="62" stroke="${theme.grid}" stroke-width="1.2" />
  ${arrowXml}
  ${nodeXml}
</svg>`;
  }

  function downloadSvgFile(filename, svgString) {
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function downloadPngFromSvg(filename, svgString, width, height, scale = 3) {
    return new Promise((resolve, reject) => {
      const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(width * scale);
        canvas.height = Math.round(height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(url);
          reject(new Error('Canvas 2D context unavailable'));
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.scale(scale, scale);
        ctx.drawImage(img, 0, 0, width, height);
        URL.revokeObjectURL(url);

        canvas.toBlob((pngBlob) => {
          if (!pngBlob) {
            reject(new Error('PNG encoding failed'));
            return;
          }
          const pngUrl = URL.createObjectURL(pngBlob);
          const a = document.createElement('a');
          a.href = pngUrl;
          a.download = filename;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(() => URL.revokeObjectURL(pngUrl), 1000);
          resolve({ width: canvas.width, height: canvas.height });
        }, 'image/png');
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Failed to rasterize SVG'));
      };
      img.src = url;
    });
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const el = document.createElement('textarea');
      el.value = text;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
  }

  return {
    THEMES,
    getTheme,
    esc,
    wrapText,
    svgHeader,
    buildDfdSvg,
    downloadSvgFile,
    downloadPngFromSvg,
    copyText,
  };
})();
