window.POSTER_ENGINE = (() => {
  const { PROJECT_INFO, PROPOSAL_SRS, SDLC_PHASES } = window.MEDISYNC_DATA;
  const { getTheme, esc, wrapText, svgHeader } = window.SVG_ENGINE;

  const W = 1080; // 36 inches @ 30px/in logical (scales to 4320x5760 at 4x!)
  const H = 1440; // 48 inches @ 30px/in logical
  const STORAGE_KEY = 'medisync_poster_state_v2';

  const FONT_OPTIONS = {
    sans: 'Segoe UI, Plus Jakarta Sans, system-ui, sans-serif',
    serif: 'Georgia, Cambria, Times New Roman, serif',
    mono: 'Consolas, JetBrains Mono, monospace',
  };

  function createDefaultState() {
    return {
      variant: 'classroom',
      fontKey: 'sans',
      showSizeBadge: true,
      posterDfd: 'level1',
      posterUmlSc: 'sequence',
      customProtoImg: '',
      header: {
        title: 'MediSync — Live Chamber',
        subtitle: 'Smart Prescription Hub',
        institution: `${PROJECT_INFO.institution} · ${PROJECT_INFO.department}`,
        courseLine: `${PROJECT_INFO.courseCode} · Section ${PROJECT_INFO.section} · ${PROJECT_INFO.semester} · ${PROJECT_INFO.group}`,
        badgeTitle: 'SAAS HEALTHCARE HUB',
        sizeLabel: 'Poster Size: 36 in × 48 in',
        domainTag: 'drname.medisync.com',
        supervisor: `Supervisor: ${PROJECT_INFO.teacher}`,
        members: PROJECT_INFO.members.map((m) => ({ name: m.name, id: m.id })),
        submittedLine: `Submitted: ${PROJECT_INFO.submissionDates.proposalAndSrs} / ${PROJECT_INFO.submissionDates.dfdReport}`,
      },
      sections: {
        abstract: {
          title: '1. Abstract',
          body: PROPOSAL_SRS.abstract,
          fontSize: 9.6,
          headerColor: '',
          bgColor: '#FFFFFF',
        },
        problem: {
          title: '2. Problem Domain',
          body: PROPOSAL_SRS.problemDomain,
          fontSize: 9.5,
          headerColor: '',
          bgColor: '#FFFFFF',
        },
        motivation: {
          title: '3. Motivation & Objectives',
          motivationText: PROPOSAL_SRS.motivation,
          objectives: [...PROPOSAL_SRS.objectives],
          fontSize: 8.6,
          headerColor: '',
          bgColor: '#FFFFFF',
        },
        literature: {
          title: '4. Literature Review (Table)',
          rows: PROPOSAL_SRS.literatureReview.map((r) => ({
            system: r.system.split(' (')[0],
            directory: r.directory,
            subdomain: r.subdomain.split(' ')[0],
            rx: r.digitalRx.split(' ')[0],
            privacy: r.privacy.split(' ')[0],
          })),
          fontSize: 8.0,
          headerColor: '',
          bgColor: '#FFFFFF',
        },
        methodology: {
          title: '5. METHODOLOGY — AGILE WORKFLOW, ARCHITECTURE & SYSTEM MODELS (PHP 8 + MYSQL 8 + WILDCARD DNS)',
          headerColor: '',
        },
        prototype: {
          title: 'Prototype Design (UI/UX Design) — Patient Portal · Doctor Sub-domain & Rx · Assistant Queue',
          headerColor: '',
          bgColor: '#FFFFFF',
        },
        srs: {
          title: 'SRS (Functional & Non-Functional)',
          functional: [
            'SF-1: Category doctor search & wildcard sub-domain routing',
            'SF-2: Slot availability check & double-booking prevention',
            'SF-3: Digital Rx with auto-synced date/time & print PDF',
            'SF-4: Password-scoped Assistant appointment access',
          ],
          nonFunctional: [
            'Performance: Directory < 2s · Rx PDF render < 5s',
            'Security: Password hashing, encrypted Rx, sub-domain isolation',
            'Reliability: 24/7/365 uptime (99.9%) · Responsive UI',
            'Maintainability: Modular PHP MVC + MySQL 8.x integrity',
          ],
          footerNote: 'Interfaces: HTTP/HTTPS · Wildcard DNS · TCPDF/DomPDF · SMS/Email',
          fontSize: 8.4,
          headerColor: '',
          bgColor: '#FFFFFF',
        },
        sdlc: {
          title: 'SDLC (Agile Iterative Table)',
          rows: [
            { phase: '1. Requirement & SRS', gate: 'Proposal & SRS Sign-off', sprint: 'Sprint 1', deliverable: 'Proposal & SRS' },
            { phase: '2. MySQL DB & Design', gate: 'DFD Balancing Check', sprint: 'Sprint 2', deliverable: 'ERD, DFD & UML' },
            { phase: '3. Frontend & PHP Dev', gate: 'Module Unit Tests', sprint: 'Sprint 3–4', deliverable: 'Portals & Booking' },
            { phase: '4. Domain & Rx Integr.', gate: 'Security Audit', sprint: 'Sprint 5', deliverable: 'Wildcard DNS & Rx' },
            { phase: '5. Testing & QA Gate', gate: 'Testing & QA Passed?', sprint: 'Sprint 6', deliverable: 'QA & Privacy Report' },
            { phase: '6. Deploy & Handover', gate: 'Production Release', sprint: 'Sprint 7', deliverable: 'Live Hub & Poster' },
          ],
          headerColor: '',
          bgColor: '#FFFFFF',
        },
        dfd: {
          title: 'DFD — Level 1 Decomposition (6 Processes · D1–D5)',
          headerColor: '',
          bgColor: '#FFFFFF',
        },
        usecase: {
          title: 'UML Use Case Diagram',
          headerColor: '',
          bgColor: '#FFFFFF',
        },
        umlsc: {
          title: 'UML S & C — Sequence & Collaboration Flow',
          headerColor: '',
          bgColor: '#FFFFFF',
        },
        umlclass: {
          title: 'UML Class Diagram (Core Domain Entities)',
          headerColor: '',
          bgColor: '#FFFFFF',
        },
        impact: {
          title: '6. Social Impact',
          body: PROPOSAL_SRS.socialImpact,
          fontSize: 9.0,
          headerColor: '',
          bgColor: '#FFFFFF',
        },
        conclusion: {
          title: '7. Conclusion',
          body: PROPOSAL_SRS.conclusion,
          fontSize: 9.0,
          headerColor: '',
          bgColor: '#FFFFFF',
        },
        references: {
          title: '8. References (IEEE Format)',
          items: [...PROPOSAL_SRS.ieeeReferences],
          fontSize: 7.7,
          headerColor: '',
          bgColor: '#FFFFFF',
        },
      },
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      const def = createDefaultState();
      return {
        ...def,
        ...parsed,
        header: { ...def.header, ...(parsed.header || {}) },
        sections: {
          ...def.sections,
          ...(parsed.sections || {}),
          abstract: { ...def.sections.abstract, ...(parsed.sections?.abstract || {}) },
          problem: { ...def.sections.problem, ...(parsed.sections?.problem || {}) },
          motivation: { ...def.sections.motivation, ...(parsed.sections?.motivation || {}) },
          literature: { ...def.sections.literature, ...(parsed.sections?.literature || {}) },
          methodology: { ...def.sections.methodology, ...(parsed.sections?.methodology || {}) },
          prototype: { ...def.sections.prototype, ...(parsed.sections?.prototype || {}) },
          srs: { ...def.sections.srs, ...(parsed.sections?.srs || {}) },
          sdlc: { ...def.sections.sdlc, ...(parsed.sections?.sdlc || {}) },
          dfd: { ...def.sections.dfd, ...(parsed.sections?.dfd || {}) },
          usecase: { ...def.sections.usecase, ...(parsed.sections?.usecase || {}) },
          umlsc: { ...def.sections.umlsc, ...(parsed.sections?.umlsc || {}) },
          umlclass: { ...def.sections.umlclass, ...(parsed.sections?.umlclass || {}) },
          impact: { ...def.sections.impact, ...(parsed.sections?.impact || {}) },
          conclusion: { ...def.sections.conclusion, ...(parsed.sections?.conclusion || {}) },
          references: { ...def.sections.references, ...(parsed.sections?.references || {}) },
        },
      };
    } catch {
      return createDefaultState();
    }
  }

  function saveState(st) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(st));
    } catch {
      // ignore storage quota errors
    }
  }

  function drawSectionBox(x, y, w, h, title, theme, variant, customHeader, customBg, fontFamily) {
    const r = variant === 'modern' ? 8 : 2;
    const headH = 26;
    const headBg = customHeader || (variant === 'modern' ? theme.accent : theme.headerBg);
    const bg = customBg || '#FFFFFF';
    return `
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${esc(bg)}" stroke="${theme.ink}" stroke-width="1.6" />
      <rect x="${x}" y="${y}" width="${w}" height="${headH}" rx="${r}" fill="${esc(headBg)}" />
      <rect x="${x}" y="${y + headH - 6}" width="${w}" height="6" fill="${esc(headBg)}" />
      <text x="${x + 10}" y="${y + 17.5}" font-family="${fontFamily}" font-size="11" font-weight="700" fill="#FFFFFF" letter-spacing="0.03em">${esc(title.toUpperCase())}</text>
    `;
  }

  function drawWrappedLines(x, y, text, maxChars, lineH, fontSize, color, fontFamily, weight = 400) {
    const lines = wrapText(text, maxChars);
    return lines
      .map(
        (ln, i) =>
          `<text x="${x}" y="${y + i * lineH}" font-family="${fontFamily}" font-size="${fontSize}" font-weight="${weight}" fill="${color}">${esc(ln)}</text>`
      )
      .join('\n');
  }

  function buildPosterSvg(st, opts = {}) {
    const state = st || createDefaultState();
    const theme = getTheme(opts.theme || 'clinical');
    const includeGrid = opts.includeGrid !== false;
    const variant = state.variant || 'classroom';
    const fontFamily = FONT_OPTIONS[state.fontKey] || FONT_OPTIONS.sans;
    const sec = state.sections;
    const hdr = state.header;

    const pad = 22;
    const headerH = 114;
    const colGap = 14;
    const leftW = 310;
    const rightW = W - pad * 2 - leftW - colGap;
    const leftX = pad;
    const rightX = pad + leftW + colGap;
    const bodyTop = pad + headerH + 12;
    const footerH = 148;
    const bodyH = H - bodyTop - footerH - pad - 12;

    const titleBoxW = 480;
    const sizeBoxW = 210;

    const headerXml = `
      <rect x="${pad}" y="${pad}" width="${W - pad * 2}" height="${headerH}" rx="${variant === 'modern' ? 10 : 2}" fill="${theme.headerBg}" stroke="${theme.ink}" stroke-width="1.8" />
      <text x="${pad + 18}" y="${pad + 36}" font-family="${fontFamily}" font-size="22" font-weight="800" fill="#FFFFFF">${esc(hdr.title)}</text>
      <text x="${pad + 18}" y="${pad + 62}" font-family="${fontFamily}" font-size="20" font-weight="800" fill="${theme.headerSub}">${esc(hdr.subtitle)}</text>
      <text x="${pad + 18}" y="${pad + 86}" font-family="${fontFamily}" font-size="10.5" fill="#E2E8F0">${esc(hdr.institution)}</text>
      <text x="${pad + 18}" y="${pad + 101}" font-family="Consolas, monospace" font-size="9.5" fill="${theme.headerSub}">${esc(hdr.courseLine)}</text>

      <line x1="${pad + titleBoxW + 8}" y1="${pad + 10}" x2="${pad + titleBoxW + 8}" y2="${pad + headerH - 10}" stroke="rgba(255,255,255,0.28)" stroke-width="1.2" />

      <text x="${pad + titleBoxW + 8 + sizeBoxW / 2}" y="${pad + 32}" text-anchor="middle" font-family="${fontFamily}" font-size="11" font-weight="700" fill="${theme.headerSub}">${esc(hdr.badgeTitle)}</text>
      <text x="${pad + titleBoxW + 8 + sizeBoxW / 2}" y="${pad + 52}" text-anchor="middle" font-family="Consolas, monospace" font-size="10" fill="#FFFFFF">${esc(state.showSizeBadge ? hdr.sizeLabel : 'PHP 8 · MySQL 8 · Wildcard DNS')}</text>
      <text x="${pad + titleBoxW + 8 + sizeBoxW / 2}" y="${pad + 72}" text-anchor="middle" font-family="${fontFamily}" font-size="9.5" fill="#CBD5E1">${esc(hdr.domainTag)}</text>
      <rect x="${pad + titleBoxW + 34}" y="${pad + 82}" width="${sizeBoxW - 52}" height="20" rx="4" fill="rgba(255,255,255,0.14)" />
      <text x="${pad + titleBoxW + 8 + sizeBoxW / 2}" y="${pad + 95}" text-anchor="middle" font-family="${fontFamily}" font-size="9" font-weight="600" fill="#FFFFFF">${esc(hdr.supervisor)}</text>

      <line x1="${pad + titleBoxW + sizeBoxW + 14}" y1="${pad + 10}" x2="${pad + titleBoxW + sizeBoxW + 14}" y2="${pad + headerH - 10}" stroke="rgba(255,255,255,0.28)" stroke-width="1.2" />

      <text x="${pad + titleBoxW + sizeBoxW + 26}" y="${pad + 26}" font-family="${fontFamily}" font-size="10.5" font-weight="700" fill="${theme.headerSub}">STUDENT INFO (${esc(PROJECT_INFO.group.toUpperCase())})</text>
      ${hdr.members
        .slice(0, 3)
        .map(
          (m, idx) => `
          <text x="${pad + titleBoxW + sizeBoxW + 26}" y="${pad + 46 + idx * 21}" font-family="${fontFamily}" font-size="10" font-weight="700" fill="#FFFFFF">${esc(m.name)}</text>
          <text x="${W - pad - 14}" y="${pad + 46 + idx * 21}" text-anchor="end" font-family="Consolas, monospace" font-size="10" fill="${theme.headerSub}">${esc(m.id)}</text>
        `
        )
        .join('')}
      <text x="${pad + titleBoxW + sizeBoxW + 26}" y="${pad + 103}" font-family="${fontFamily}" font-size="8.8" fill="#CBD5E1">${esc(hdr.submittedLine)}</text>
    `;

    const absH = 195;
    const probH = 185;
    const motH = 385;
    const litH = bodyH - absH - probH - motH - 30;
    const absY = bodyTop;
    const probY = absY + absH + 10;
    const motY = probY + probH + 10;
    const litY = motY + motH + 10;

    const leftColXml = `
      ${drawSectionBox(leftX, absY, leftW, absH, sec.abstract.title, theme, variant, sec.abstract.headerColor, sec.abstract.bgColor, fontFamily)}
      ${drawWrappedLines(leftX + 12, absY + 44, sec.abstract.body, 48, 14, sec.abstract.fontSize || 9.6, theme.ink, fontFamily)}

      ${drawSectionBox(leftX, probY, leftW, probH, sec.problem.title, theme, variant, sec.problem.headerColor, sec.problem.bgColor, fontFamily)}
      ${drawWrappedLines(leftX + 12, probY + 44, sec.problem.body, 48, 14, sec.problem.fontSize || 9.5, theme.ink, fontFamily)}

      ${drawSectionBox(leftX, motY, leftW, motH, sec.motivation.title, theme, variant, sec.motivation.headerColor, sec.motivation.bgColor, fontFamily)}
      ${drawWrappedLines(leftX + 12, motY + 42, 'Motivation: ' + sec.motivation.motivationText, 48, 13, 9.0, theme.muted, fontFamily, 600)}
      <line x1="${leftX + 12}" y1="${motY + 124}" x2="${leftX + leftW - 12}" y2="${motY + 124}" stroke="${theme.grid}" stroke-width="1" />
      <text x="${leftX + 12}" y="${motY + 139}" font-family="${fontFamily}" font-size="9.5" font-weight="700" fill="${theme.accent}">KEY OBJECTIVES:</text>
      ${sec.motivation.objectives
        .slice(0, 6)
        .map((obj, idx) => {
          const baseY = motY + 155 + idx * 37;
          const lines = wrapText(`${idx + 1}. ${obj}`, 46);
          return lines
            .slice(0, 3)
            .map(
              (ln, j) =>
                `<text x="${leftX + 12}" y="${baseY + j * 11.5}" font-family="${fontFamily}" font-size="${sec.motivation.fontSize || 8.6}" fill="${theme.ink}">${esc(ln)}</text>`
            )
            .join('');
        })
        .join('')}

      ${drawSectionBox(leftX, litY, leftW, litH, sec.literature.title, theme, variant, sec.literature.headerColor, sec.literature.bgColor, fontFamily)}
      <rect x="${leftX + 10}" y="${litY + 34}" width="${leftW - 20}" height="22" fill="${theme.accentSoft}" />
      <text x="${leftX + 14}" y="${litY + 48}" font-family="${fontFamily}" font-size="8.2" font-weight="700" fill="${theme.ink}">Platform</text>
      <text x="${leftX + 126}" y="${litY + 48}" font-family="${fontFamily}" font-size="8.2" font-weight="700" fill="${theme.ink}">Subdomain</text>
      <text x="${leftX + 186}" y="${litY + 48}" font-family="${fontFamily}" font-size="8.2" font-weight="700" fill="${theme.ink}">Smart Rx</text>
      <text x="${leftX + 246}" y="${litY + 48}" font-family="${fontFamily}" font-size="8.2" font-weight="700" fill="${theme.ink}">Privacy</text>
      ${sec.literature.rows
        .slice(0, 4)
        .map((row, idx) => {
          const ry = litY + 56 + idx * 54;
          const isMe = row.system.includes('MediSync');
          return `
            <rect x="${leftX + 10}" y="${ry}" width="${leftW - 20}" height="52" fill="${isMe ? theme.accentSoft : idx % 2 ? '#F8FAFC' : '#FFFFFF'}" stroke="${theme.grid}" stroke-width="0.8" />
            <text x="${leftX + 14}" y="${ry + 18}" font-family="${fontFamily}" font-size="8" font-weight="${isMe ? 700 : 600}" fill="${isMe ? theme.accent : theme.ink}">${esc(row.system)}</text>
            <text x="${leftX + 14}" y="${ry + 32}" font-family="${fontFamily}" font-size="7.4" fill="${theme.muted}">${esc(row.directory)}</text>
            <text x="${leftX + 126}" y="${ry + 22}" font-family="${fontFamily}" font-size="8" font-weight="${isMe ? 700 : 400}" fill="${theme.ink}">${esc(row.subdomain)}</text>
            <text x="${leftX + 186}" y="${ry + 22}" font-family="${fontFamily}" font-size="8" font-weight="${isMe ? 700 : 400}" fill="${theme.ink}">${esc(row.rx)}</text>
            <text x="${leftX + 246}" y="${ry + 22}" font-family="${fontFamily}" font-size="8" font-weight="${isMe ? 700 : 400}" fill="${theme.ink}">${esc(row.privacy)}</text>
          `;
        })
        .join('')}
    `;

    const methHead = sec.methodology.headerColor || theme.headerBg;
    const methWrapper = `
      <rect x="${rightX}" y="${bodyTop}" width="${rightW}" height="${bodyH}" rx="${variant === 'modern' ? 10 : 2}" fill="#F8FAFC" stroke="${theme.ink}" stroke-width="1.6" />
      <rect x="${rightX}" y="${bodyTop}" width="${rightW}" height="28" rx="${variant === 'modern' ? 10 : 2}" fill="${esc(methHead)}" />
      <rect x="${rightX}" y="${bodyTop + 20}" width="${rightW}" height="8" fill="${esc(methHead)}" />
      <text x="${rightX + 14}" y="${bodyTop + 18.5}" font-family="${fontFamily}" font-size="11.5" font-weight="700" fill="#FFFFFF">${esc(sec.methodology.title)}</text>
    `;

    const inX = rightX + 12;
    const inW = rightW - 24;
    const protoY = bodyTop + 38;
    const protoH = 264;
    const screenW = (inW - 44) / 3;

    const protoInner = state.customProtoImg
      ? `<image href="${esc(state.customProtoImg)}" x="${inX + 12}" y="${protoY + 34}" width="${inW - 24}" height="${protoH - 44}" preserveAspectRatio="xMidYMid meet" />`
      : `
      <rect x="${inX + 12}" y="${protoY + 36}" width="${screenW}" height="214" rx="6" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.4" />
      <rect x="${inX + 12}" y="${protoY + 36}" width="${screenW}" height="24" rx="6" fill="${theme.entityBg}" />
      <text x="${inX + 20}" y="${protoY + 51}" font-family="Consolas, monospace" font-size="8.5" font-weight="700" fill="${theme.accent}">medisync.com/directory</text>
      <text x="${inX + 20}" y="${protoY + 74}" font-family="${fontFamily}" font-size="9.5" font-weight="700" fill="${theme.ink}">Patient Discovery Portal</text>
      <rect x="${inX + 20}" y="${protoY + 82}" width="${screenW - 16}" height="20" rx="4" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="0.8" />
      <text x="${inX + 26}" y="${protoY + 95}" font-family="${fontFamily}" font-size="8" fill="${theme.muted}">Search: Cardiology · Dhaka</text>
      <rect x="${inX + 20}" y="${protoY + 110}" width="${screenW - 16}" height="52" rx="5" fill="${theme.accentSoft}" stroke="${theme.accent}" stroke-width="0.8" />
      <text x="${inX + 28}" y="${protoY + 126}" font-family="${fontFamily}" font-size="8.8" font-weight="700" fill="${theme.ink}">Dr. A. Rahman, FCPS</text>
      <text x="${inX + 28}" y="${protoY + 139}" font-family="Consolas, monospace" font-size="7.5" fill="${theme.accent}">drrahman.medisync.com</text>
      <text x="${inX + 28}" y="${protoY + 153}" font-family="${fontFamily}" font-size="7.8" fill="${theme.muted}">Slot: 5:30 PM · Serial #07</text>
      <rect x="${inX + 20}" y="${protoY + 172}" width="${screenW - 16}" height="22" rx="4" fill="${theme.accent}" />
      <text x="${inX + 12 + screenW / 2}" y="${protoY + 186}" text-anchor="middle" font-family="${fontFamily}" font-size="8.5" font-weight="700" fill="#FFFFFF">Confirm Appointment</text>
      <text x="${inX + 20}" y="${protoY + 212}" font-family="${fontFamily}" font-size="7.6" fill="${theme.muted}">• Double-booking prevention</text>
      <text x="${inX + 20}" y="${protoY + 226}" font-family="${fontFamily}" font-size="7.6" fill="${theme.muted}">• Encrypted Rx History Vault</text>

      <rect x="${inX + 22 + screenW}" y="${protoY + 36}" width="${screenW}" height="214" rx="6" fill="#FFFFFF" stroke="${theme.accent}" stroke-width="1.6" />
      <rect x="${inX + 22 + screenW}" y="${protoY + 36}" width="${screenW}" height="24" rx="6" fill="${theme.accent}" />
      <text x="${inX + 30 + screenW}" y="${protoY + 51}" font-family="Consolas, monospace" font-size="8.5" font-weight="700" fill="#FFFFFF">drrahman.medisync.com/rx</text>
      <text x="${inX + 30 + screenW}" y="${protoY + 74}" font-family="${fontFamily}" font-size="9.5" font-weight="700" fill="${theme.ink}">Smart Digital Rx Panel</text>
      <rect x="${inX + 30 + screenW}" y="${protoY + 82}" width="${screenW - 16}" height="22" rx="4" fill="#FFFBEB" stroke="#F59E0B" stroke-width="0.8" />
      <text x="${inX + 36 + screenW}" y="${protoY + 96}" font-family="Consolas, monospace" font-size="7.6" font-weight="700" fill="#92400E">Auto-Sync: 14-Dec-2026 08:15</text>
      <text x="${inX + 30 + screenW}" y="${protoY + 120}" font-family="${fontFamily}" font-size="8.2" font-weight="700" fill="${theme.ink}">Rx: Tab. Atorvastatin 10mg</text>
      <text x="${inX + 30 + screenW}" y="${protoY + 133}" font-family="${fontFamily}" font-size="7.8" fill="${theme.muted}">0+0+1 (After Dinner) · 30d</text>
      <text x="${inX + 30 + screenW}" y="${protoY + 149}" font-family="${fontFamily}" font-size="8.2" font-weight="700" fill="${theme.ink}">Tests: ECG, Lipid Profile</text>
      <rect x="${inX + 30 + screenW}" y="${protoY + 172}" width="${screenW - 16}" height="22" rx="4" fill="${theme.headerBg}" />
      <text x="${inX + 22 + screenW * 1.5}" y="${protoY + 186}" text-anchor="middle" font-family="${fontFamily}" font-size="8.5" font-weight="700" fill="#FFFFFF">Generate Print PDF (&lt;5s)</text>
      <text x="${inX + 30 + screenW}" y="${protoY + 212}" font-family="${fontFamily}" font-size="7.6" fill="${theme.muted}">• Physical-standard TCPDF print</text>
      <text x="${inX + 30 + screenW}" y="${protoY + 226}" font-family="${fontFamily}" font-size="7.6" fill="${theme.muted}">• Strict patient-doctor privacy</text>

      <rect x="${inX + 32 + screenW * 2}" y="${protoY + 36}" width="${screenW}" height="214" rx="6" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.4" />
      <rect x="${inX + 32 + screenW * 2}" y="${protoY + 36}" width="${screenW}" height="24" rx="6" fill="${theme.entityHead}" />
      <text x="${inX + 40 + screenW * 2}" y="${protoY + 51}" font-family="Consolas, monospace" font-size="8.5" font-weight="700" fill="#FFFFFF">assistant/queue-panel</text>
      <text x="${inX + 40 + screenW * 2}" y="${protoY + 74}" font-family="${fontFamily}" font-size="9.5" font-weight="700" fill="${theme.ink}">Assistant Limited Queue</text>
      <rect x="${inX + 40 + screenW * 2}" y="${protoY + 84}" width="${screenW - 16}" height="24" rx="4" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="0.8" />
      <text x="${inX + 46 + screenW * 2}" y="${protoY + 99}" font-family="Consolas, monospace" font-size="7.8" fill="${theme.ink}">#06 · Completed ✓</text>
      <rect x="${inX + 40 + screenW * 2}" y="${protoY + 114}" width="${screenW - 16}" height="24" rx="4" fill="${theme.accentSoft}" stroke="${theme.accent}" stroke-width="0.8" />
      <text x="${inX + 46 + screenW * 2}" y="${protoY + 129}" font-family="Consolas, monospace" font-size="7.8" font-weight="700" fill="${theme.accent}">#07 · Checked-In ●</text>
      <rect x="${inX + 40 + screenW * 2}" y="${protoY + 144}" width="${screenW - 16}" height="24" rx="4" fill="#FEF2F2" stroke="#FCA5A5" stroke-width="0.8" />
      <text x="${inX + 46 + screenW * 2}" y="${protoY + 159}" font-family="${fontFamily}" font-size="7.6" font-weight="700" fill="#991B1B">Rx History: ACCESS DENIED</text>
      <text x="${inX + 40 + screenW * 2}" y="${protoY + 190}" font-family="${fontFamily}" font-size="7.6" fill="${theme.muted}">• Password-protected login</text>
      <text x="${inX + 40 + screenW * 2}" y="${protoY + 205}" font-family="${fontFamily}" font-size="7.6" fill="${theme.muted}">• can_view_rx = FALSE</text>
      <text x="${inX + 40 + screenW * 2}" y="${protoY + 220}" font-family="${fontFamily}" font-size="7.6" fill="${theme.muted}">• Appointment ops only</text>
    `;

    const protoXml = `
      ${drawSectionBox(inX, protoY, inW, protoH, sec.prototype.title, theme, variant, sec.prototype.headerColor, sec.prototype.bgColor, fontFamily)}
      ${protoInner}
    `;

    const subGap = 12;
    const subColW = (inW - subGap) / 2;
    const subLeftX = inX;
    const subRightX = inX + subColW + subGap;
    const rowTop = protoY + protoH + 12;
    const srsH = 225;
    const sdlcH = 268;
    const dfdH = bodyTop + bodyH - 12 - (rowTop + srsH + 10 + sdlcH + 10);
    const sdlcY = rowTop + srsH + 10;
    const dfdY = sdlcY + sdlcH + 10;
    const ucH = 225;
    const scH = 268;
    const clsH = dfdH;
    const scY = rowTop + ucH + 10;
    const clsY = scY + scH + 10;

    const srsXml = `
      ${drawSectionBox(subLeftX, rowTop, subColW, srsH, sec.srs.title, theme, variant, sec.srs.headerColor, sec.srs.bgColor, fontFamily)}
      <text x="${subLeftX + 12}" y="${rowTop + 42}" font-family="${fontFamily}" font-size="9" font-weight="700" fill="${theme.accent}">Functional Requirements:</text>
      ${sec.srs.functional
        .slice(0, 4)
        .map(
          (line, idx) =>
            `<text x="${subLeftX + 12}" y="${rowTop + 57 + idx * 15}" font-family="${fontFamily}" font-size="${sec.srs.fontSize || 8.4}" fill="${theme.ink}">• ${esc(line)}</text>`
        )
        .join('')}
      <line x1="${subLeftX + 12}" y1="${rowTop + 114}" x2="${subLeftX + subColW - 12}" y2="${rowTop + 114}" stroke="${theme.grid}" stroke-width="1" />
      <text x="${subLeftX + 12}" y="${rowTop + 130}" font-family="${fontFamily}" font-size="9" font-weight="700" fill="${theme.accent}">Non-Functional Targets:</text>
      ${sec.srs.nonFunctional
        .slice(0, 4)
        .map(
          (line, idx) =>
            `<text x="${subLeftX + 12}" y="${rowTop + 146 + idx * 15}" font-family="${fontFamily}" font-size="8.3" fill="${theme.ink}">• ${esc(line)}</text>`
        )
        .join('')}
      <text x="${subLeftX + 12}" y="${rowTop + 207}" font-family="Consolas, monospace" font-size="7.8" fill="${theme.muted}">${esc(sec.srs.footerNote)}</text>
    `;

    const sdlcXml = `
      ${drawSectionBox(subLeftX, sdlcY, subColW, sdlcH, sec.sdlc.title, theme, variant, sec.sdlc.headerColor, sec.sdlc.bgColor, fontFamily)}
      <rect x="${subLeftX + 10}" y="${sdlcY + 34}" width="${subColW - 20}" height="20" fill="${theme.accentSoft}" />
      <text x="${subLeftX + 14}" y="${sdlcY + 47}" font-family="${fontFamily}" font-size="8.2" font-weight="700" fill="${theme.ink}">Phase</text>
      <text x="${subLeftX + 158}" y="${sdlcY + 47}" font-family="${fontFamily}" font-size="8.2" font-weight="700" fill="${theme.ink}">Sprint</text>
      <text x="${subLeftX + 224}" y="${sdlcY + 47}" font-family="${fontFamily}" font-size="8.2" font-weight="700" fill="${theme.ink}">Core Deliverable</text>
      ${sec.sdlc.rows
        .slice(0, 6)
        .map((p, idx) => {
          const ry = sdlcY + 54 + idx * 33;
          return `
            <rect x="${subLeftX + 10}" y="${ry}" width="${subColW - 20}" height="32" fill="${idx % 2 ? '#F8FAFC' : '#FFFFFF'}" stroke="${theme.grid}" stroke-width="0.7" />
            <text x="${subLeftX + 14}" y="${ry + 14}" font-family="${fontFamily}" font-size="8" font-weight="700" fill="${theme.ink}">${esc(p.phase)}</text>
            <text x="${subLeftX + 14}" y="${ry + 25}" font-family="${fontFamily}" font-size="7.2" fill="${theme.muted}">${esc(p.gate)}</text>
            <text x="${subLeftX + 158}" y="${ry + 18}" font-family="Consolas, monospace" font-size="7.6" fill="${theme.accent}">${esc(p.sprint)}</text>
            <text x="${subLeftX + 224}" y="${ry + 18}" font-family="${fontFamily}" font-size="7.5" fill="${theme.ink}">${esc(p.deliverable)}</text>
          `;
        })
        .join('')}
    `;

    const dfdXml =
      state.posterDfd === 'level0'
        ? `
      ${drawSectionBox(subLeftX, dfdY, subColW, dfdH, 'DFD — Level 0 Context Diagram', theme, variant, sec.dfd.headerColor, sec.dfd.bgColor, fontFamily)}
      <rect x="${subLeftX + 16}" y="${dfdY + 75}" width="72" height="72" rx="3" fill="${theme.entityBg}" stroke="${theme.entityBorder}" stroke-width="1.4" />
      <text x="${subLeftX + 52}" y="${dfdY + 115}" text-anchor="middle" font-family="${fontFamily}" font-size="10" font-weight="700" fill="${theme.ink}">Patient</text>
      <rect x="${subLeftX + 125}" y="${dfdY + 65}" width="100" height="90" rx="10" fill="#FFFFFF" stroke="${theme.accent}" stroke-width="1.6" />
      <text x="${subLeftX + 175}" y="${dfdY + 95}" text-anchor="middle" font-family="Consolas, monospace" font-size="8.5" font-weight="700" fill="${theme.accent}">PROCESS 0</text>
      <text x="${subLeftX + 175}" y="${dfdY + 115}" text-anchor="middle" font-family="${fontFamily}" font-size="10" font-weight="700" fill="${theme.ink}">MediSync</text>
      <text x="${subLeftX + 175}" y="${dfdY + 130}" text-anchor="middle" font-family="${fontFamily}" font-size="8" fill="${theme.muted}">Hub</text>
      <rect x="${subLeftX + 262}" y="${dfdY + 75}" width="72" height="72" rx="3" fill="${theme.entityBg}" stroke="${theme.entityBorder}" stroke-width="1.4" />
      <text x="${subLeftX + 298}" y="${dfdY + 115}" text-anchor="middle" font-family="${fontFamily}" font-size="10" font-weight="700" fill="${theme.ink}">Doctor</text>
      <rect x="${subLeftX + 132}" y="${dfdY + 195}" width="86" height="36" rx="3" fill="${theme.entityBg}" stroke="${theme.entityBorder}" stroke-width="1.4" />
      <text x="${subLeftX + 175}" y="${dfdY + 217}" text-anchor="middle" font-family="${fontFamily}" font-size="9.5" font-weight="700" fill="${theme.ink}">Assistant</text>
      <line x1="${subLeftX + 88}" y1="${dfdY + 96}" x2="${subLeftX + 125}" y2="${dfdY + 96}" stroke="${theme.arrow}" stroke-width="1.2" marker-end="url(#arr-dark)" />
      <line x1="${subLeftX + 125}" y1="${dfdY + 128}" x2="${subLeftX + 88}" y2="${dfdY + 128}" stroke="${theme.arrow}" stroke-width="1.2" marker-end="url(#arr-dark)" />
      <line x1="${subLeftX + 262}" y1="${dfdY + 96}" x2="${subLeftX + 225}" y2="${dfdY + 96}" stroke="${theme.arrow}" stroke-width="1.2" marker-end="url(#arr-dark)" />
      <line x1="${subLeftX + 225}" y1="${dfdY + 128}" x2="${subLeftX + 262}" y2="${dfdY + 128}" stroke="${theme.arrow}" stroke-width="1.2" marker-end="url(#arr-dark)" />
      <line x1="${subLeftX + 175}" y1="${dfdY + 155}" x2="${subLeftX + 175}" y2="${dfdY + 195}" stroke="${theme.arrow}" stroke-width="1.2" marker-end="url(#arr-dark)" />
      <text x="${subLeftX + 175}" y="${dfdY + 252}" text-anchor="middle" font-family="${fontFamily}" font-size="8" fill="${theme.muted}">Balanced across Level-1 Processes &amp; MySQL Data Stores (D1–D5)</text>
    `
        : `
      ${drawSectionBox(subLeftX, dfdY, subColW, dfdH, sec.dfd.title, theme, variant, sec.dfd.headerColor, sec.dfd.bgColor, fontFamily)}
      <rect x="${subLeftX + 12}" y="${dfdY + 46}" width="52" height="164" rx="3" fill="${theme.entityBg}" stroke="${theme.entityBorder}" stroke-width="1.2" />
      <text x="${subLeftX + 38}" y="${dfdY + 132}" text-anchor="middle" font-family="${fontFamily}" font-size="9.5" font-weight="700" fill="${theme.ink}">Patient</text>
      ${[
        ['1.0 Auth & RBAC', 44],
        ['2.0 Directory', 86],
        ['3.0 Booking', 128],
        ['5.0 History', 170],
      ]
        .map(
          ([lbl, py]) => `
          <rect x="${subLeftX + 84}" y="${dfdY + py}" width="88" height="32" rx="6" fill="#FFFFFF" stroke="${theme.accent}" stroke-width="1.2" />
          <text x="${subLeftX + 128}" y="${dfdY + py + 20}" text-anchor="middle" font-family="${fontFamily}" font-size="8" font-weight="700" fill="${theme.ink}">${esc(lbl)}</text>
          <line x1="${subLeftX + 64}" y1="${dfdY + py + 16}" x2="${subLeftX + 84}" y2="${dfdY + py + 16}" stroke="${theme.arrow}" stroke-width="1" marker-end="url(#arr-dark)" />
        `
        )
        .join('')}
      ${[
        ['D1 Users', 44],
        ['D2 Doctors', 86],
        ['D3 Appts', 128],
        ['D4 Rx (Priv)', 170],
        ['D5 Perms', 212],
      ]
        .map(
          ([lbl, dy]) => `
          <rect x="${subLeftX + 190}" y="${dfdY + dy}" width="70" height="28" fill="${theme.storeBg}" stroke="${theme.storeBorder}" stroke-width="1.1" />
          <text x="${subLeftX + 225}" y="${dfdY + dy + 18}" text-anchor="middle" font-family="Consolas, monospace" font-size="7.6" font-weight="700" fill="${theme.storeText}">${esc(lbl)}</text>
        `
        )
        .join('')}
      <rect x="${subLeftX + 278}" y="${dfdY + 64}" width="60" height="46" rx="6" fill="#FFFFFF" stroke="${theme.accent}" stroke-width="1.2" />
      <text x="${subLeftX + 308}" y="${dfdY + 85}" text-anchor="middle" font-family="${fontFamily}" font-size="7.6" font-weight="700" fill="${theme.ink}">6.0 Asst</text>
      <text x="${subLeftX + 308}" y="${dfdY + 98}" text-anchor="middle" font-family="${fontFamily}" font-size="7.6" font-weight="700" fill="${theme.ink}">Delegate</text>
      <rect x="${subLeftX + 278}" y="${dfdY + 136}" width="60" height="50" rx="6" fill="#FFFFFF" stroke="${theme.accent}" stroke-width="1.2" />
      <text x="${subLeftX + 308}" y="${dfdY + 158}" text-anchor="middle" font-family="${fontFamily}" font-size="7.6" font-weight="700" fill="${theme.ink}">4.0 Smart</text>
      <text x="${subLeftX + 308}" y="${dfdY + 171}" text-anchor="middle" font-family="${fontFamily}" font-size="7.6" font-weight="700" fill="${theme.ink}">Rx Gen</text>
      <rect x="${subLeftX + 84}" y="${dfdY + 214}" width="88" height="28" rx="3" fill="${theme.entityBg}" stroke="${theme.entityBorder}" stroke-width="1.2" />
      <text x="${subLeftX + 128}" y="${dfdY + 232}" text-anchor="middle" font-family="${fontFamily}" font-size="8.5" font-weight="700" fill="${theme.ink}">Assistant (E3)</text>
      <line x1="${subLeftX + 128}" y1="${dfdY + 214}" x2="${subLeftX + 128}" y2="${dfdY + 160}" stroke="${theme.arrow}" stroke-width="1" />
      <text x="${subLeftX + 175}" y="${dfdY + 256}" text-anchor="middle" font-family="${fontFamily}" font-size="7.8" fill="${theme.muted}">Doctor (E2) connects to 1.0, 2.0, 3.0, 4.0 &amp; 6.0 · Strictly balanced with Level 0</text>
    `;

    const ucXml = `
      ${drawSectionBox(subRightX, rowTop, subColW, ucH, sec.usecase.title, theme, variant, sec.usecase.headerColor, sec.usecase.bgColor, fontFamily)}
      <rect x="${subRightX + 76}" y="${rowTop + 34}" width="${subColW - 152}" height="${ucH - 46}" rx="6" fill="#F8FAFC" stroke="${theme.accent}" stroke-width="1.3" stroke-dasharray="4 3" />
      <text x="${subRightX + subColW / 2}" y="${rowTop + 48}" text-anchor="middle" font-family="${fontFamily}" font-size="8" font-weight="700" fill="${theme.accent}">MediSync System Boundary</text>
      <circle cx="${subRightX + 34}" cy="${rowTop + 82}" r="9" fill="#FFFFFF" stroke="${theme.ink}" stroke-width="1.4" />
      <line x1="${subRightX + 34}" y1="${rowTop + 91}" x2="${subRightX + 34}" y2="${rowTop + 114}" stroke="${theme.ink}" stroke-width="1.4" />
      <line x1="${subRightX + 20}" y1="${rowTop + 100}" x2="${subRightX + 48}" y2="${rowTop + 100}" stroke="${theme.ink}" stroke-width="1.4" />
      <line x1="${subRightX + 34}" y1="${rowTop + 114}" x2="${subRightX + 22}" y2="${rowTop + 130}" stroke="${theme.ink}" stroke-width="1.4" />
      <line x1="${subRightX + 34}" y1="${rowTop + 114}" x2="${subRightX + 46}" y2="${rowTop + 130}" stroke="${theme.ink}" stroke-width="1.4" />
      <text x="${subRightX + 34}" y="${rowTop + 144}" text-anchor="middle" font-family="${fontFamily}" font-size="8.5" font-weight="700" fill="${theme.ink}">Patient</text>
      <circle cx="${subRightX + subColW - 34}" cy="${rowTop + 68}" r="8" fill="#FFFFFF" stroke="${theme.ink}" stroke-width="1.4" />
      <line x1="${subRightX + subColW - 34}" y1="${rowTop + 76}" x2="${subRightX + subColW - 34}" y2="${rowTop + 98}" stroke="${theme.ink}" stroke-width="1.4" />
      <text x="${subRightX + subColW - 34}" y="${rowTop + 112}" text-anchor="middle" font-family="${fontFamily}" font-size="8.5" font-weight="700" fill="${theme.ink}">Doctor</text>
      <circle cx="${subRightX + subColW - 34}" cy="${rowTop + 150}" r="8" fill="#FFFFFF" stroke="${theme.ink}" stroke-width="1.4" />
      <line x1="${subRightX + subColW - 34}" y1="${rowTop + 158}" x2="${subRightX + subColW - 34}" y2="${rowTop + 180}" stroke="${theme.ink}" stroke-width="1.4" />
      <text x="${subRightX + subColW - 34}" y="${rowTop + 194}" text-anchor="middle" font-family="${fontFamily}" font-size="8.5" font-weight="700" fill="${theme.ink}">Assistant</text>
      ${[
        ['Search Doctors', 68],
        ['Book Appointment', 100],
        ['View Private Rx', 132],
        ['Generate Smart Rx', 164],
        ['Manage Queue / Subdomain', 196],
      ]
        .map(
          ([uc, uy]) => `
          <ellipse cx="${subRightX + subColW / 2}" cy="${rowTop + uy}" rx="74" ry="12" fill="#FFFFFF" stroke="${theme.accent}" stroke-width="1.1" />
          <text x="${subRightX + subColW / 2}" y="${rowTop + uy + 3.5}" text-anchor="middle" font-family="${fontFamily}" font-size="8" font-weight="600" fill="${theme.ink}">${esc(uc)}</text>
        `
        )
        .join('')}
      <line x1="${subRightX + 46}" y1="${rowTop + 96}" x2="${subRightX + subColW / 2 - 74}" y2="${rowTop + 68}" stroke="${theme.arrow}" stroke-width="1" />
      <line x1="${subRightX + 46}" y1="${rowTop + 102}" x2="${subRightX + subColW / 2 - 74}" y2="${rowTop + 100}" stroke="${theme.arrow}" stroke-width="1" />
      <line x1="${subRightX + 46}" y1="${rowTop + 110}" x2="${subRightX + subColW / 2 - 74}" y2="${rowTop + 132}" stroke="${theme.arrow}" stroke-width="1" />
      <line x1="${subRightX + subColW - 44}" y1="${rowTop + 86}" x2="${subRightX + subColW / 2 + 74}" y2="${rowTop + 164}" stroke="${theme.arrow}" stroke-width="1" />
      <line x1="${subRightX + subColW - 44}" y1="${rowTop + 164}" x2="${subRightX + subColW / 2 + 74}" y2="${rowTop + 196}" stroke="${theme.arrow}" stroke-width="1" />
    `;

    const scXml =
      state.posterUmlSc === 'sequence'
        ? `
      ${drawSectionBox(subRightX, scY, subColW, scH, sec.umlsc.title, theme, variant, sec.umlsc.headerColor, sec.umlsc.bgColor, fontFamily)}
      ${['Patient', 'Portal UI', 'ApptMgr', 'RxEngine', 'MySQL DB']
        .map((obj, idx) => {
          const lx = subRightX + 36 + idx * 70;
          return `
            <rect x="${lx - 26}" y="${scY + 38}" width="54" height="22" rx="4" fill="${theme.entityBg}" stroke="${theme.accent}" stroke-width="1.1" />
            <text x="${lx + 1}" y="${scY + 52}" text-anchor="middle" font-family="${fontFamily}" font-size="7.6" font-weight="700" fill="${theme.ink}">${esc(obj)}</text>
            <line x1="${lx + 1}" y1="${scY + 60}" x2="${lx + 1}" y2="${scY + 244}" stroke="#94A3B8" stroke-width="1" stroke-dasharray="3 3" />
          `;
        })
        .join('')}
      ${[
        [0, 1, 82, '1: searchSpecialty()'],
        [1, 4, 108, '2: fetchDoctors(D2)'],
        [0, 2, 136, '3: bookSlot(doctorId)'],
        [2, 4, 162, '4: lockSlot(D3) → Serial #07'],
        [3, 4, 192, '5: saveEncryptedRx(D4, timestamp)'],
        [3, 0, 222, '6: renderPrintPDF()'],
      ]
        .map(([fromIdx, toIdx, sy, lbl]) => {
          const x1 = subRightX + 37 + fromIdx * 70;
          const x2 = subRightX + 37 + toIdx * 70;
          const midX = (x1 + x2) / 2;
          return `
            <line x1="${x1}" y1="${scY + sy}" x2="${x2}" y2="${scY + sy}" stroke="${theme.accent}" stroke-width="1.3" marker-end="url(#arr-accent)" />
            <rect x="${midX - 58}" y="${scY + sy - 13}" width="116" height="12" fill="#FFFFFF" />
            <text x="${midX}" y="${scY + sy - 4}" text-anchor="middle" font-family="Consolas, monospace" font-size="7.3" font-weight="700" fill="${theme.ink}">${esc(lbl)}</text>
          `;
        })
        .join('')}
    `
        : `
      ${drawSectionBox(subRightX, scY, subColW, scH, 'UML S & C — Collaboration & CRC Interaction', theme, variant, sec.umlsc.headerColor, sec.umlsc.bgColor, fontFamily)}
      <rect x="${subRightX + 20}" y="${scY + 52}" width="84" height="34" rx="4" fill="${theme.entityBg}" stroke="${theme.ink}" stroke-width="1.3" />
      <text x="${subRightX + 62}" y="${scY + 73}" text-anchor="middle" font-family="${fontFamily}" font-size="8.5" font-weight="700" fill="${theme.ink}">:Patient</text>
      <rect x="${subRightX + 134}" y="${scY + 52}" width="92" height="34" rx="4" fill="${theme.accentSoft}" stroke="${theme.accent}" stroke-width="1.3" />
      <text x="${subRightX + 180}" y="${scY + 73}" text-anchor="middle" font-family="${fontFamily}" font-size="8.5" font-weight="700" fill="${theme.ink}">:ApptManager</text>
      <rect x="${subRightX + 248}" y="${scY + 52}" width="84" height="34" rx="4" fill="${theme.entityBg}" stroke="${theme.ink}" stroke-width="1.3" />
      <text x="${subRightX + 290}" y="${scY + 73}" text-anchor="middle" font-family="${fontFamily}" font-size="8.5" font-weight="700" fill="${theme.ink}">:Doctor</text>
      <rect x="${subRightX + 134}" y="${scY + 140}" width="92" height="34" rx="4" fill="${theme.accentSoft}" stroke="${theme.accent}" stroke-width="1.3" />
      <text x="${subRightX + 180}" y="${scY + 161}" text-anchor="middle" font-family="${fontFamily}" font-size="8.5" font-weight="700" fill="${theme.ink}">:RxEngine</text>
      <rect x="${subRightX + 134}" y="${scY + 214}" width="92" height="32" rx="4" fill="${theme.storeBg}" stroke="${theme.storeBorder}" stroke-width="1.3" />
      <text x="${subRightX + 180}" y="${scY + 234}" text-anchor="middle" font-family="Consolas, monospace" font-size="8.5" font-weight="700" fill="${theme.storeText}">:MySQL DB</text>
      <line x1="${subRightX + 104}" y1="${scY + 69}" x2="${subRightX + 134}" y2="${scY + 69}" stroke="${theme.arrow}" stroke-width="1.2" />
      <text x="${subRightX + 119}" y="${scY + 46}" text-anchor="middle" font-family="Consolas, monospace" font-size="7.2" fill="${theme.ink}">1:book()</text>
      <line x1="${subRightX + 226}" y1="${scY + 69}" x2="${subRightX + 248}" y2="${scY + 69}" stroke="${theme.arrow}" stroke-width="1.2" />
      <text x="${subRightX + 260}" y="${scY + 115}" text-anchor="middle" font-family="Consolas, monospace" font-size="7.2" fill="${theme.ink}">2:createRx()</text>
      <line x1="${subRightX + 290}" y1="${scY + 86}" x2="${subRightX + 226}" y2="${scY + 157}" stroke="${theme.arrow}" stroke-width="1.2" />
      <line x1="${subRightX + 180}" y1="${scY + 174}" x2="${subRightX + 180}" y2="${scY + 214}" stroke="${theme.arrow}" stroke-width="1.2" />
      <text x="${subRightX + 240}" y="${scY + 198}" font-family="Consolas, monospace" font-size="7.2" fill="${theme.ink}">3:encryptSave()</text>
    `;

    const clsXml = `
      ${drawSectionBox(subRightX, clsY, subColW, clsH, sec.umlclass.title, theme, variant, sec.umlclass.headerColor, sec.umlclass.bgColor, fontFamily)}
      ${[
        { x: 14, y: 42, w: 102, h: 78, name: 'User', attrs: ['+userId: int', '+role: enum'], meths: ['+login()', '+verifyRole()'] },
        { x: 128, y: 42, w: 102, h: 78, name: 'Doctor', attrs: ['+slug: string', '+specialty: str'], meths: ['+setSlug()', '+writeRx()'] },
        { x: 242, y: 42, w: 96, h: 78, name: 'Assistant', attrs: ['+permId: int', '+canRx: false'], meths: ['+updateQ()'] },
        { x: 14, y: 152, w: 102, h: 86, name: 'Patient', attrs: ['+patientId: int', '+phone: str'], meths: ['+searchDoc()', '+bookSlot()'] },
        { x: 128, y: 152, w: 102, h: 86, name: 'Appointment', attrs: ['+serialNo: int', '+status: enum'], meths: ['+lockSlot()', '+confirm()'] },
        { x: 242, y: 152, w: 96, h: 86, name: 'Prescription', attrs: ['+rxId: int', '+syncedAt: dt'], meths: ['+addMed()', '+toPDF()'] },
      ]
        .map(
          (c) => `
          <rect x="${subRightX + c.x}" y="${clsY + c.y}" width="${c.w}" height="${c.h}" rx="3" fill="#FFFFFF" stroke="${theme.ink}" stroke-width="1.2" />
          <rect x="${subRightX + c.x}" y="${clsY + c.y}" width="${c.w}" height="18" fill="${theme.accentSoft}" stroke="${theme.ink}" stroke-width="1" />
          <text x="${subRightX + c.x + c.w / 2}" y="${clsY + c.y + 12.5}" text-anchor="middle" font-family="${fontFamily}" font-size="8.2" font-weight="700" fill="${theme.ink}">${esc(c.name)}</text>
          ${c.attrs.map((a, i) => `<text x="${subRightX + c.x + 5}" y="${clsY + c.y + 30 + i * 11}" font-family="Consolas, monospace" font-size="7" fill="${theme.muted}">${esc(a)}</text>`).join('')}
          <line x1="${subRightX + c.x}" y1="${clsY + c.y + 52}" x2="${subRightX + c.x + c.w}" y2="${clsY + c.y + 52}" stroke="${theme.grid}" stroke-width="0.9" />
          ${c.meths.map((m, i) => `<text x="${subRightX + c.x + 5}" y="${clsY + c.y + 64 + i * 11}" font-family="Consolas, monospace" font-size="7" fill="${theme.accent}">${esc(m)}</text>`).join('')}
        `
        )
        .join('')}
      <line x1="${subRightX + 116}" y1="${clsY + 80}" x2="${subRightX + 128}" y2="${clsY + 80}" stroke="${theme.ink}" stroke-width="1.1" />
      <line x1="${subRightX + 230}" y1="${clsY + 80}" x2="${subRightX + 242}" y2="${clsY + 80}" stroke="${theme.ink}" stroke-width="1.1" />
      <line x1="${subRightX + 116}" y1="${clsY + 195}" x2="${subRightX + 128}" y2="${clsY + 195}" stroke="${theme.ink}" stroke-width="1.1" />
      <line x1="${subRightX + 230}" y1="${clsY + 195}" x2="${subRightX + 242}" y2="${clsY + 195}" stroke="${theme.ink}" stroke-width="1.1" />
      <line x1="${subRightX + 179}" y1="${clsY + 120}" x2="${subRightX + 179}" y2="${clsY + 152}" stroke="${theme.ink}" stroke-width="1.1" />
    `;

    const footY = H - pad - footerH;
    const footW = (W - pad * 2 - 24) / 3;
    const footXml = `
      ${drawSectionBox(pad, footY, footW, footerH, sec.impact.title, theme, variant, sec.impact.headerColor, sec.impact.bgColor, fontFamily)}
      ${drawWrappedLines(pad + 12, footY + 44, sec.impact.body, 52, 13.5, sec.impact.fontSize || 9, theme.ink, fontFamily)}

      ${drawSectionBox(pad + footW + 12, footY, footW, footerH, sec.conclusion.title, theme, variant, sec.conclusion.headerColor, sec.conclusion.bgColor, fontFamily)}
      ${drawWrappedLines(pad + footW + 24, footY + 44, sec.conclusion.body, 52, 13.5, sec.conclusion.fontSize || 9, theme.ink, fontFamily)}

      ${drawSectionBox(pad + (footW + 12) * 2, footY, footW, footerH, sec.references.title, theme, variant, sec.references.headerColor, sec.references.bgColor, fontFamily)}
      ${sec.references.items
        .slice(0, 4)
        .map((ref, idx) => {
          const lines = wrapText(ref, 52);
          const base = footY + 42 + idx * 25;
          return lines
            .slice(0, 2)
            .map(
              (ln, j) =>
                `<text x="${pad + (footW + 12) * 2 + 12}" y="${base + j * 10.5}" font-family="${fontFamily}" font-size="${sec.references.fontSize || 7.7}" fill="${theme.ink}">${esc(ln)}</text>`
            )
            .join('');
        })
        .join('')}
    `;

    return `${svgHeader(W, H, theme, includeGrid)}
  ${headerXml}
  ${leftColXml}
  ${methWrapper}
  ${protoXml}
  ${srsXml}
  ${sdlcXml}
  ${dfdXml}
  ${ucXml}
  ${scXml}
  ${clsXml}
  ${footXml}
</svg>`;
  }

  return {
    W,
    H,
    FONT_OPTIONS,
    createDefaultState,
    loadState,
    saveState,
    buildPosterSvg,
  };
})();
