(() => {
  const DATA = window.MEDISYNC_DATA;
  const SVG = window.SVG_ENGINE;
  const POSTER = window.POSTER_ENGINE;
  const UML = window.UML_ENGINE;
  const SLIDES = window.SLIDES_ENGINE;

  const state = {
    section: 'poster',
    theme: 'clinical',
    scale: 3,
    includeGrid: true,

    // Slides Studio State
    slides: SLIDES.loadDeck(),
    slideIdx: 0,
    slidePresenting: false,
    slideShowNotes: false,
    slideAutoPlay: false,
    slideAutoTimer: null,
    slideAnimNonce: 0,

    // Canva + Docs Poster Editor State
    poster: POSTER.loadState(),
    posterMode: 'editor', // 'editor' (Canva/Docs) | 'svg' (Vector Preview)
    posterSelectedBlock: 'abstract',
    posterZoom: 0.78,

    // DFD options
    dfdTab: 'level1', // level0 | level1_report | level1 | level2_appt | level2_rx | balancing
    dfdNotation: 'gane-sarson',
    dfdZoom: 0.92,
    dfdSelectedNode: null,
    dfdSelectedArrow: null,
    dfdSimId: 'sim-book',
    dfdSimStep: -1,
    balEntity: 'all',
    balQuery: '',

    // SDLC options
    sdlcView: 'split',
    sdlcActiveStep: 0,
    sdlcQaFailed: false,

    // CRC options
    crcView: 'cards',
    crcLayerFilter: 'all',
    crcScenarioId: 'sc-booking',
    crcSimStep: -1,

    // UML options
    umlType: 'architecture',
    umlZoom: 0.92,

    // SRS options
    srsTab: 'overview',

    // Prototype simulator
    protoRole: 'doctor',
    protoSearch: '',
    protoSpecialty: 'All',
    protoBookedSlot: '5:30 PM',
    protoMeds: [
      { name: 'Tab. Amlodipine 5mg', dose: '0+0+1 (After Dinner)', days: '30 days' },
      { name: 'Tab. Atorvastatin 10mg', dose: '0+0+1 (Bedtime)', days: '30 days' },
    ],
    protoTests: ['12-Lead ECG', 'Fasting Lipid Profile'],
    protoQueue: [
      { serial: '#05', patient: 'Karim Uddin', time: '5:00 PM', status: 'Completed' },
      { serial: '#06', patient: 'Salma Begum', time: '5:15 PM', status: 'In Chamber' },
      { serial: '#07', patient: 'Nafisa Islam', time: '5:30 PM', status: 'Checked-In' },
      { serial: '#08', patient: 'Tariq Hasan', time: '5:45 PM', status: 'Pending' },
    ],
  };

  let modalSvgCache = { filename: 'diagram.svg', svg: '' };
  let toastTimer = null;

  const $main = document.getElementById('app-main');
  const $toast = document.getElementById('toast');
  const $modal = document.getElementById('svg-modal');
  const $modalCode = document.getElementById('modal-code');

  function showToast(msg) {
    $toast.textContent = msg;
    $toast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $toast.classList.add('hidden'), 2800);
  }

  function escHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function openSvgModal(filename, svg) {
    modalSvgCache = { filename, svg };
    $modalCode.textContent = svg;
    $modal.classList.remove('hidden');
  }

  async function exportPng(filename, svg, width, height) {
    try {
      showToast(`Rendering ${state.scale}× High-Res PNG (${Math.round(width * state.scale)}×${Math.round(height * state.scale)}px)...`);
      const res = await SVG.downloadPngFromSvg(filename, svg, width, height, state.scale);
      showToast(`Downloaded ${filename} (${res.width}×${res.height}px)`);
    } catch (err) {
      showToast(`Export error: ${err.message}`);
    }
  }

  function getSvgDimensions(svg) {
    const m = svg.match(/viewBox="0 0 (\d+) (\d+)"/);
    return m ? { width: Number(m[1]), height: Number(m[2]) } : { width: 1200, height: 800 };
  }

  // ---- SECTION 1: CANVA + DOCS POSTER STUDIO (36x48) ----
  function renderPoster() {
    const p = state.poster;
    const theme = SVG.getTheme(state.theme);
    const svg = POSTER.buildPosterSvg(p, { theme: state.theme, includeGrid: state.includeGrid });
    const outW = Math.round(POSTER.W * state.scale);
    const outH = Math.round(POSTER.H * state.scale);
    const fontCss = POSTER.FONT_OPTIONS[p.fontKey] || POSTER.FONT_OPTIONS.sans;

    const headBg = (blockId) =>
      p.sections[blockId]?.headerColor || (p.variant === 'modern' ? theme.accent : theme.headerBg);
    const cardBg = (blockId) => p.sections[blockId]?.bgColor || '#FFFFFF';
    const selClass = (blockId) => (state.posterSelectedBlock === blockId ? 'p-selected' : '');

    const swatchColors = ['#0F172A', '#0F766E', '#1D4ED8', '#047857', '#7C3AED', '#B45309', '#991B1B', ''];
    const bgSwatches = ['#FFFFFF', '#F8FAFC', '#F0FDFA', '#EFF6FF', '#FFFBEB', '#FEF2F2'];

    const editorHtml = `
      <div class="poster-board-wrap">
        <div class="poster-board" style="font-family:${fontCss};transform:scale(${state.posterZoom});margin-bottom:${Math.round((state.posterZoom - 1) * 1400)}px;">
          <!-- Header Row (Title | 36x48 Badge | Student Info) -->
          <div class="poster-header-row" style="background:${theme.headerBg};">
            <div class="poster-header-cell">
              <div class="p-editable" contenteditable="true" data-bind="header.title" style="font-size:21px;font-weight:800;">${escHtml(p.header.title)}</div>
              <div class="p-editable" contenteditable="true" data-bind="header.subtitle" style="font-size:19px;font-weight:800;color:${theme.headerSub};">${escHtml(p.header.subtitle)}</div>
              <div class="p-editable" contenteditable="true" data-bind="header.institution" style="font-size:10.5px;color:#e2e8f0;margin-top:4px;">${escHtml(p.header.institution)}</div>
              <div class="p-editable" contenteditable="true" data-bind="header.courseLine" style="font-family:var(--font-mono);font-size:9.5px;color:${theme.headerSub};">${escHtml(p.header.courseLine)}</div>
            </div>
            <div class="poster-header-cell" style="text-align:center;">
              <div class="p-editable" contenteditable="true" data-bind="header.badgeTitle" style="font-size:11px;font-weight:700;color:${theme.headerSub};">${escHtml(p.header.badgeTitle)}</div>
              <div class="p-editable" contenteditable="true" data-bind="header.sizeLabel" style="font-family:var(--font-mono);font-size:10.5px;margin:4px 0;">${escHtml(p.showSizeBadge ? p.header.sizeLabel : 'PHP 8 · MySQL 8 · DNS')}</div>
              <div class="p-editable" contenteditable="true" data-bind="header.domainTag" style="font-size:9.5px;color:#cbd5e1;">${escHtml(p.header.domainTag)}</div>
              <div class="p-editable" contenteditable="true" data-bind="header.supervisor" style="font-size:9.5px;background:rgba(255,255,255,0.14);padding:3px 8px;border-radius:4px;margin-top:6px;">${escHtml(p.header.supervisor)}</div>
            </div>
            <div class="poster-header-cell">
              <div style="font-size:10.5px;font-weight:700;color:${theme.headerSub};margin-bottom:4px;">STUDENT INFO (${escHtml(DATA.PROJECT_INFO.group.toUpperCase())})</div>
              ${p.header.members
                .map(
                  (m, idx) => `
                <div style="display:flex;justify-content:space-between;gap:8px;font-size:10.5px;margin-bottom:2px;">
                  <span class="p-editable" contenteditable="true" data-member-name="${idx}" style="font-weight:700;">${escHtml(m.name)}</span>
                  <span class="p-editable" contenteditable="true" data-member-id="${idx}" style="font-family:var(--font-mono);color:${theme.headerSub};">${escHtml(m.id)}</span>
                </div>`
                )
                .join('')}
              <div class="p-editable" contenteditable="true" data-bind="header.submittedLine" style="font-size:9px;color:#cbd5e1;margin-top:4px;">${escHtml(p.header.submittedLine)}</div>
            </div>
          </div>

          <!-- Main 2-Column Template -->
          <div class="poster-main-grid">
            <!-- Left Column -->
            <div class="poster-left-col">
              <div class="p-card ${selClass('abstract')}" data-select-block="abstract" style="background:${cardBg('abstract')};">
                <div class="p-card-head" style="background:${headBg('abstract')};">
                  <span class="p-editable" contenteditable="true" data-sec-title="abstract">${escHtml(p.sections.abstract.title)}</span>
                </div>
                <div class="p-card-body">
                  <div class="p-editable" contenteditable="true" data-sec-body="abstract" style="font-size:${p.sections.abstract.fontSize + 1}px;">${escHtml(p.sections.abstract.body)}</div>
                </div>
              </div>

              <div class="p-card ${selClass('problem')}" data-select-block="problem" style="background:${cardBg('problem')};">
                <div class="p-card-head" style="background:${headBg('problem')};">
                  <span class="p-editable" contenteditable="true" data-sec-title="problem">${escHtml(p.sections.problem.title)}</span>
                </div>
                <div class="p-card-body">
                  <div class="p-editable" contenteditable="true" data-sec-body="problem" style="font-size:${p.sections.problem.fontSize + 1}px;">${escHtml(p.sections.problem.body)}</div>
                </div>
              </div>

              <div class="p-card ${selClass('motivation')}" data-select-block="motivation" style="background:${cardBg('motivation')};">
                <div class="p-card-head" style="background:${headBg('motivation')};">
                  <span class="p-editable" contenteditable="true" data-sec-title="motivation">${escHtml(p.sections.motivation.title)}</span>
                </div>
                <div class="p-card-body">
                  <div class="p-editable" contenteditable="true" data-bind="sections.motivation.motivationText" style="font-size:10px;color:${theme.muted};font-weight:600;margin-bottom:6px;">${escHtml(p.sections.motivation.motivationText)}</div>
                  <div style="font-size:10px;font-weight:800;color:${theme.accent};border-top:1px solid ${theme.grid};padding-top:5px;margin-bottom:4px;">KEY OBJECTIVES:</div>
                  <ol style="margin:0;padding-left:16px;font-size:${p.sections.motivation.fontSize + 1}px;display:flex;flex-direction:column;gap:4px;">
                    ${p.sections.motivation.objectives
                      .map((o, i) => `<li class="p-editable" contenteditable="true" data-obj-idx="${i}">${escHtml(o)}</li>`)
                      .join('')}
                  </ol>
                </div>
              </div>

              <div class="p-card ${selClass('literature')}" data-select-block="literature" style="background:${cardBg('literature')};">
                <div class="p-card-head" style="background:${headBg('literature')};">
                  <span class="p-editable" contenteditable="true" data-sec-title="literature">${escHtml(p.sections.literature.title)}</span>
                </div>
                <div class="p-card-body" style="padding:7px;">
                  <table class="p-mini-table">
                    <thead><tr><th>Platform</th><th>Subdomain</th><th>Rx</th><th>Privacy</th></tr></thead>
                    <tbody>
                      ${p.sections.literature.rows
                        .map(
                          (r, i) => `
                        <tr style="${r.system.includes('MediSync') ? `background:${theme.accentSoft};font-weight:700;` : ''}">
                          <td class="p-editable" contenteditable="true" data-lit-cell="${i}:system">${escHtml(r.system)}</td>
                          <td class="p-editable" contenteditable="true" data-lit-cell="${i}:subdomain">${escHtml(r.subdomain)}</td>
                          <td class="p-editable" contenteditable="true" data-lit-cell="${i}:rx">${escHtml(r.rx)}</td>
                          <td class="p-editable" contenteditable="true" data-lit-cell="${i}:privacy">${escHtml(r.privacy)}</td>
                        </tr>`
                        )
                        .join('')}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <!-- Right Column: Methodology -->
            <div class="poster-methodology-wrap">
              <div class="poster-methodology-bar p-editable" contenteditable="true" data-sec-title="methodology" style="background:${headBg('methodology')};">${escHtml(p.sections.methodology.title)}</div>
              <div class="poster-methodology-inner">
                <!-- Prototype Design -->
                <div class="p-card ${selClass('prototype')}" data-select-block="prototype" style="background:${cardBg('prototype')};">
                  <div class="p-card-head" style="background:${headBg('prototype')};">
                    <span class="p-editable" contenteditable="true" data-sec-title="prototype">${escHtml(p.sections.prototype.title)}</span>
                  </div>
                  <div class="p-card-body">
                    ${
                      p.customProtoImg
                        ? `<img src="${escHtml(p.customProtoImg)}" alt="Uploaded Prototype" style="width:100%;max-height:190px;object-fit:contain;border-radius:4px;" />`
                        : `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
                            <div style="border:1px solid #cbd5e1;border-radius:6px;padding:7px;background:#fff;">
                              <div style="font-family:var(--font-mono);font-size:8.5px;color:${theme.accent};font-weight:700;">medisync.com/directory</div>
                              <div style="font-weight:700;font-size:10px;margin:3px 0;">Patient Discovery Portal</div>
                              <div style="background:${theme.accentSoft};padding:5px;border-radius:4px;font-size:8.5px;">Dr. A. Rahman · Cardiology<br/>Slot: 5:30 PM · Serial #07</div>
                            </div>
                            <div style="border:1.5px solid ${theme.accent};border-radius:6px;padding:7px;background:#fff;">
                              <div style="font-family:var(--font-mono);font-size:8.5px;color:${theme.accent};font-weight:700;">drrahman.medisync.com/rx</div>
                              <div style="font-weight:700;font-size:10px;margin:3px 0;">Smart Digital Rx Panel</div>
                              <div style="background:#fffbeb;padding:5px;border-radius:4px;font-size:8.5px;">Auto-Sync Date/Time<br/>Tab. Atorvastatin + ECG → PDF</div>
                            </div>
                            <div style="border:1px solid #cbd5e1;border-radius:6px;padding:7px;background:#fff;">
                              <div style="font-family:var(--font-mono);font-size:8.5px;color:#0f172a;font-weight:700;">assistant/queue-panel</div>
                              <div style="font-weight:700;font-size:10px;margin:3px 0;">Assistant Scoped Queue</div>
                              <div style="background:#fef2f2;color:#991b1b;padding:5px;border-radius:4px;font-size:8.5px;font-weight:700;">#07 Checked-In · Rx LOCKED</div>
                            </div>
                          </div>`
                    }
                  </div>
                </div>

                <!-- 2 Sub-columns -->
                <div class="poster-sub-cols">
                  <div class="poster-sub-stack">
                    <!-- SRS -->
                    <div class="p-card ${selClass('srs')}" data-select-block="srs" style="background:${cardBg('srs')};">
                      <div class="p-card-head" style="background:${headBg('srs')};">
                        <span class="p-editable" contenteditable="true" data-sec-title="srs">${escHtml(p.sections.srs.title)}</span>
                      </div>
                      <div class="p-card-body" style="font-size:9.8px;">
                        <strong style="color:${theme.accent};">Functional:</strong>
                        <ul style="margin:2px 0 6px;padding-left:15px;">
                          ${p.sections.srs.functional.map((f, i) => `<li class="p-editable" contenteditable="true" data-srs-fn="${i}">${escHtml(f)}</li>`).join('')}
                        </ul>
                        <strong style="color:${theme.accent};">Non-Functional:</strong>
                        <ul style="margin:2px 0 0;padding-left:15px;">
                          ${p.sections.srs.nonFunctional.map((f, i) => `<li class="p-editable" contenteditable="true" data-srs-nf="${i}">${escHtml(f)}</li>`).join('')}
                        </ul>
                      </div>
                    </div>

                    <!-- SDLC Table -->
                    <div class="p-card ${selClass('sdlc')}" data-select-block="sdlc" style="background:${cardBg('sdlc')};">
                      <div class="p-card-head" style="background:${headBg('sdlc')};">
                        <span class="p-editable" contenteditable="true" data-sec-title="sdlc">${escHtml(p.sections.sdlc.title)}</span>
                      </div>
                      <div class="p-card-body" style="padding:7px;">
                        <table class="p-mini-table">
                          <thead><tr><th>Phase</th><th>Sprint</th><th>Deliverable</th></tr></thead>
                          <tbody>
                            ${p.sections.sdlc.rows
                              .map(
                                (r, i) => `
                              <tr>
                                <td class="p-editable" contenteditable="true" data-sdlc-cell="${i}:phase"><strong>${escHtml(r.phase)}</strong></td>
                                <td class="p-editable" contenteditable="true" data-sdlc-cell="${i}:sprint">${escHtml(r.sprint)}</td>
                                <td class="p-editable" contenteditable="true" data-sdlc-cell="${i}:deliverable">${escHtml(r.deliverable)}</td>
                              </tr>`
                              )
                              .join('')}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <!-- DFD Mini Preview -->
                    <div class="p-card ${selClass('dfd')}" data-select-block="dfd" style="background:${cardBg('dfd')};">
                      <div class="p-card-head" style="background:${headBg('dfd')};">
                        <span class="p-editable" contenteditable="true" data-sec-title="dfd">${escHtml(p.sections.dfd.title)}</span>
                      </div>
                      <div class="p-card-body" style="padding:6px;">
                        ${SVG.buildDfdSvg(p.posterDfd === 'level0' ? DATA.DFD_SPECS.level0 : DATA.DFD_SPECS.level1, { theme: state.theme, includeGrid: false })}
                      </div>
                    </div>
                  </div>

                  <div class="poster-sub-stack">
                    <!-- UML Use Case -->
                    <div class="p-card ${selClass('usecase')}" data-select-block="usecase" style="background:${cardBg('usecase')};">
                      <div class="p-card-head" style="background:${headBg('usecase')};">
                        <span class="p-editable" contenteditable="true" data-sec-title="usecase">${escHtml(p.sections.usecase.title)}</span>
                      </div>
                      <div class="p-card-body" style="padding:6px;">
                        ${UML.buildUseCaseSvg({ theme: state.theme, includeGrid: false })}
                      </div>
                    </div>

                    <!-- UML S & C -->
                    <div class="p-card ${selClass('umlsc')}" data-select-block="umlsc" style="background:${cardBg('umlsc')};">
                      <div class="p-card-head" style="background:${headBg('umlsc')};">
                        <span class="p-editable" contenteditable="true" data-sec-title="umlsc">${escHtml(p.sections.umlsc.title)}</span>
                      </div>
                      <div class="p-card-body" style="padding:6px;">
                        ${p.posterUmlSc === 'collaboration' ? UML.buildCollaborationSvg({ theme: state.theme, includeGrid: false }) : UML.buildSequenceSvg({ theme: state.theme, includeGrid: false })}
                      </div>
                    </div>

                    <!-- UML Class -->
                    <div class="p-card ${selClass('umlclass')}" data-select-block="umlclass" style="background:${cardBg('umlclass')};">
                      <div class="p-card-head" style="background:${headBg('umlclass')};">
                        <span class="p-editable" contenteditable="true" data-sec-title="umlclass">${escHtml(p.sections.umlclass.title)}</span>
                      </div>
                      <div class="p-card-body" style="padding:6px;">
                        ${UML.buildClassDiagramSvg({ theme: state.theme, includeGrid: false })}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Footer Row -->
          <div class="poster-footer-row">
            <div class="p-card ${selClass('impact')}" data-select-block="impact" style="background:${cardBg('impact')};">
              <div class="p-card-head" style="background:${headBg('impact')};">
                <span class="p-editable" contenteditable="true" data-sec-title="impact">${escHtml(p.sections.impact.title)}</span>
              </div>
              <div class="p-card-body">
                <div class="p-editable" contenteditable="true" data-sec-body="impact">${escHtml(p.sections.impact.body)}</div>
              </div>
            </div>

            <div class="p-card ${selClass('conclusion')}" data-select-block="conclusion" style="background:${cardBg('conclusion')};">
              <div class="p-card-head" style="background:${headBg('conclusion')};">
                <span class="p-editable" contenteditable="true" data-sec-title="conclusion">${escHtml(p.sections.conclusion.title)}</span>
              </div>
              <div class="p-card-body">
                <div class="p-editable" contenteditable="true" data-sec-body="conclusion">${escHtml(p.sections.conclusion.body)}</div>
              </div>
            </div>

            <div class="p-card ${selClass('references')}" data-select-block="references" style="background:${cardBg('references')};">
              <div class="p-card-head" style="background:${headBg('references')};">
                <span class="p-editable" contenteditable="true" data-sec-title="references">${escHtml(p.sections.references.title)}</span>
              </div>
              <div class="p-card-body" style="font-size:9px;">
                ${p.sections.references.items
                  .map((r, i) => `<div class="p-editable" contenteditable="true" data-ref-idx="${i}" style="margin-bottom:4px;">${escHtml(r)}</div>`)
                  .join('')}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    const svgPreviewHtml = `
      <div class="canvas-viewport" style="max-height:80vh;">
        <div class="svg-sheet" style="width:${Math.round(POSTER.W * state.posterZoom)}px;">${svg}</div>
      </div>
    `;

    const selSec = p.sections[state.posterSelectedBlock] || p.sections.abstract;

    $main.innerHTML = `
      <div class="section-header no-print">
        <div>
          <h1 class="section-title">Canva &amp; Docs Poster Studio (36 in × 48 in)</h1>
          <p class="section-desc">Click directly on any heading, paragraph, table cell, or reference on the poster to edit like Google Docs — customize colors &amp; fonts like Canva, then export up to 4× Ultra PNG.</p>
        </div>
        <div class="toolbar-group">
          <div class="segmented">
            <button type="button" class="seg-btn ${state.posterMode === 'editor' ? 'active' : ''}" data-pmode="editor">Docs / Canva Editor</button>
            <button type="button" class="seg-btn ${state.posterMode === 'svg' ? 'active' : ''}" data-pmode="svg">Vector Print Preview</button>
          </div>
          <button type="button" class="btn-outline" id="btn-poster-reset">Reset Defaults</button>
          <button type="button" class="btn-outline" id="btn-poster-src">SVG XML</button>
          <button type="button" class="btn-outline" id="btn-poster-svg">Download .svg</button>
          <button type="button" class="btn-primary" id="btn-poster-png">Download ${state.scale}× PNG (${outW}×${outH})</button>
          <button type="button" class="btn-amber" id="btn-poster-print">Print / PDF</button>
        </div>
      </div>

      <div class="docs-toolbar no-print">
        <div class="toolbar-group">
          <span style="font-size:12px;font-weight:700;color:var(--accent);">Style &amp; Layout:</span>
          <select id="p-font-sel" class="select-compact">
            <option value="sans" ${p.fontKey === 'sans' ? 'selected' : ''}>Font: Modern Sans</option>
            <option value="serif" ${p.fontKey === 'serif' ? 'selected' : ''}>Font: Academic Serif</option>
            <option value="mono" ${p.fontKey === 'mono' ? 'selected' : ''}>Font: Technical Mono</option>
          </select>
          <div class="segmented">
            <button type="button" class="seg-btn ${p.variant === 'classroom' ? 'active' : ''}" data-pvar="classroom">Classic Template</button>
            <button type="button" class="seg-btn ${p.variant === 'modern' ? 'active' : ''}" data-pvar="modern">Modern Rounded</button>
          </div>
          <div class="segmented">
            <button type="button" class="seg-btn ${p.posterDfd === 'level0' ? 'active' : ''}" data-pdfd="level0">DFD: L0</button>
            <button type="button" class="seg-btn ${p.posterDfd === 'level1' ? 'active' : ''}" data-pdfd="level1">DFD: L1</button>
          </div>
          <div class="segmented">
            <button type="button" class="seg-btn ${p.posterUmlSc === 'sequence' ? 'active' : ''}" data-puml="sequence">UML: Sequence</button>
            <button type="button" class="seg-btn ${p.posterUmlSc === 'collaboration' ? 'active' : ''}" data-puml="collaboration">UML: Collab</button>
          </div>
        </div>
        <div class="toolbar-group">
          <button type="button" class="btn-outline" id="pzoom-out">-</button>
          <span style="font-family:var(--font-mono);font-size:12px;min-width:44px;text-align:center;">${Math.round(state.posterZoom * 100)}%</span>
          <button type="button" class="btn-outline" id="pzoom-in">+</button>
          <button type="button" class="btn-outline" id="pzoom-fit">Fit</button>
        </div>
      </div>

      <div class="studio-grid">
        <div class="canvas-panel">
          ${state.posterMode === 'editor' ? editorHtml : svgPreviewHtml}
        </div>

        <aside class="inspector-panel no-print">
          <div>
            <div class="insp-kicker">Canva Block Inspector</div>
            <h2 class="insp-title">${escHtml(selSec.title || 'Poster Block')}</h2>
            <p style="margin:3px 0 0;font-size:11.5px;color:var(--text-light);">Click any card on the poster to customize its style &amp; content.</p>
          </div>

          <div class="insp-block">
            <div class="insp-label">Header Bar Color</div>
            <div class="color-swatches">
              ${swatchColors
                .map(
                  (c) => `<button type="button" class="swatch-btn ${(selSec.headerColor || '') === c ? 'active' : ''}" data-hcolor="${c}" style="background:${c || theme.headerBg};${!c ? 'border:1px dashed #64748b;' : ''}" title="${c || 'Theme Default'}"></button>`
                )
                .join('')}
            </div>
          </div>

          ${
            selSec.bgColor !== undefined
              ? `<div class="insp-block">
                  <div class="insp-label">Card Background Fill</div>
                  <div class="color-swatches">
                    ${bgSwatches
                      .map(
                        (c) => `<button type="button" class="swatch-btn ${(selSec.bgColor || '#FFFFFF') === c ? 'active' : ''}" data-bcolor="${c}" style="background:${c};border:1px solid #cbd5e1;" title="${c}"></button>`
                      )
                      .join('')}
                  </div>
                </div>`
              : ''
          }

          ${
            selSec.fontSize !== undefined
              ? `<div class="insp-block">
                  <div class="insp-label">Text Size (${selSec.fontSize}pt)</div>
                  <input type="range" id="insp-fsize" min="7.2" max="12.5" step="0.2" value="${selSec.fontSize}" style="width:100%;" />
                </div>`
              : ''
          }

          <div class="insp-block">
            <div class="insp-label">Prototype UI Image (Optional Upload)</div>
            <input type="file" id="proto-img-upload" accept="image/*" style="font-size:11.5px;width:100%;" />
            ${
              p.customProtoImg
                ? `<button type="button" class="btn-outline" id="btn-clear-proto-img" style="margin-top:6px;">Remove Uploaded Image</button>`
                : ''
            }
          </div>

          <div class="insp-block">
            <div class="insp-label">Poster Options</div>
            <label style="display:flex;align-items:center;gap:8px;font-size:12px;cursor:pointer;">
              <input type="checkbox" id="chk-size-badge" ${p.showSizeBadge ? 'checked' : ''} />
              <span>Show "Poster Size: 36 in × 48 in"</span>
            </label>
          </div>

          <div class="insp-block">
            <div class="insp-label">Quick Jump to Section</div>
            <div class="pill-list">
              ${['abstract', 'problem', 'motivation', 'literature', 'prototype', 'srs', 'sdlc', 'dfd', 'usecase', 'umlsc', 'umlclass', 'impact', 'conclusion', 'references']
                .map(
                  (k) => `<button type="button" class="btn-outline ${state.posterSelectedBlock === k ? 'active' : ''}" style="padding:4px 8px;font-size:11px;" data-select-block="${k}">${k}</button>`
                )
                .join('')}
            </div>
          </div>
        </aside>
      </div>
    `;

    // Wire Poster Toolbar & Inspector Events
    document.querySelectorAll('[data-pmode]').forEach((b) =>
      b.addEventListener('click', () => {
        state.posterMode = b.dataset.pmode;
        render();
      })
    );
    document.getElementById('p-font-sel').addEventListener('change', (e) => {
      p.fontKey = e.target.value;
      POSTER.saveState(p);
      render();
    });
    document.querySelectorAll('[data-pvar]').forEach((b) =>
      b.addEventListener('click', () => {
        p.variant = b.dataset.pvar;
        POSTER.saveState(p);
        render();
      })
    );
    document.querySelectorAll('[data-pdfd]').forEach((b) =>
      b.addEventListener('click', () => {
        p.posterDfd = b.dataset.pdfd;
        POSTER.saveState(p);
        render();
      })
    );
    document.querySelectorAll('[data-puml]').forEach((b) =>
      b.addEventListener('click', () => {
        p.posterUmlSc = b.dataset.puml;
        POSTER.saveState(p);
        render();
      })
    );
    document.getElementById('pzoom-out').addEventListener('click', () => {
      state.posterZoom = Math.max(0.45, +(state.posterZoom - 0.08).toFixed(2));
      render();
    });
    document.getElementById('pzoom-in').addEventListener('click', () => {
      state.posterZoom = Math.min(1.25, +(state.posterZoom + 0.08).toFixed(2));
      render();
    });
    document.getElementById('pzoom-fit').addEventListener('click', () => {
      state.posterZoom = 0.78;
      render();
    });

    document.getElementById('btn-poster-reset').addEventListener('click', () => {
      state.poster = POSTER.createDefaultState();
      POSTER.saveState(state.poster);
      showToast('Poster reset to original PDF content');
      render();
    });
    document.getElementById('btn-poster-src').addEventListener('click', () =>
      openSvgModal('medisync-poster-36x48.svg', POSTER.buildPosterSvg(state.poster, { theme: state.theme, includeGrid: state.includeGrid }))
    );
    document.getElementById('btn-poster-svg').addEventListener('click', () => {
      const freshSvg = POSTER.buildPosterSvg(state.poster, { theme: state.theme, includeGrid: state.includeGrid });
      SVG.downloadSvgFile('medisync-poster-36x48.svg', freshSvg);
      showToast('Downloaded medisync-poster-36x48.svg');
    });
    document.getElementById('btn-poster-png').addEventListener('click', () => {
      const freshSvg = POSTER.buildPosterSvg(state.poster, { theme: state.theme, includeGrid: state.includeGrid });
      exportPng(`medisync-poster-36x48-${state.scale}x.png`, freshSvg, POSTER.W, POSTER.H);
    });
    document.getElementById('btn-poster-print').addEventListener('click', () => window.print());

    // Block Selection & Canva Swatches
    document.querySelectorAll('[data-select-block]').forEach((el) =>
      el.addEventListener('click', (e) => {
        if (e.target.closest('.p-editable') && document.activeElement === e.target) return;
        const blk = el.dataset.selectBlock;
        if (state.posterSelectedBlock !== blk) {
          state.posterSelectedBlock = blk;
          render();
        }
      })
    );
    document.querySelectorAll('[data-hcolor]').forEach((b) =>
      b.addEventListener('click', () => {
        if (p.sections[state.posterSelectedBlock]) {
          p.sections[state.posterSelectedBlock].headerColor = b.dataset.hcolor;
          POSTER.saveState(p);
          render();
        }
      })
    );
    document.querySelectorAll('[data-bcolor]').forEach((b) =>
      b.addEventListener('click', () => {
        if (p.sections[state.posterSelectedBlock]) {
          p.sections[state.posterSelectedBlock].bgColor = b.dataset.bcolor;
          POSTER.saveState(p);
          render();
        }
      })
    );
    const fsizeEl = document.getElementById('insp-fsize');
    if (fsizeEl) {
      fsizeEl.addEventListener('input', (e) => {
        p.sections[state.posterSelectedBlock].fontSize = Number(e.target.value);
        POSTER.saveState(p);
        render();
      });
    }
    document.getElementById('chk-size-badge').addEventListener('change', (e) => {
      p.showSizeBadge = e.target.checked;
      POSTER.saveState(p);
      render();
    });
    document.getElementById('proto-img-upload').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        p.customProtoImg = String(reader.result || '');
        POSTER.saveState(p);
        showToast('Prototype image embedded into poster');
        render();
      };
      reader.readAsDataURL(file);
    });
    const clearProtoBtn = document.getElementById('btn-clear-proto-img');
    if (clearProtoBtn) {
      clearProtoBtn.addEventListener('click', () => {
        p.customProtoImg = '';
        POSTER.saveState(p);
        render();
      });
    }

    // Inline Docs-style ContentEditable Two-Way Binding
    document.querySelectorAll('[contenteditable="true"]').forEach((el) => {
      el.addEventListener('input', () => {
        const val = el.innerText.trim();
        if (el.dataset.bind) {
          const parts = el.dataset.bind.split('.');
          let ref = p;
          for (let i = 0; i < parts.length - 1; i++) ref = ref[parts[i]];
          ref[parts[parts.length - 1]] = val;
        } else if (el.dataset.secTitle) {
          p.sections[el.dataset.secTitle].title = val;
        } else if (el.dataset.secBody) {
          p.sections[el.dataset.secBody].body = val;
        } else if (el.dataset.memberName !== undefined) {
          p.header.members[Number(el.dataset.memberName)].name = val;
        } else if (el.dataset.memberId !== undefined) {
          p.header.members[Number(el.dataset.memberId)].id = val;
        } else if (el.dataset.objIdx !== undefined) {
          p.sections.motivation.objectives[Number(el.dataset.objIdx)] = val;
        } else if (el.dataset.srsFn !== undefined) {
          p.sections.srs.functional[Number(el.dataset.srsFn)] = val;
        } else if (el.dataset.srsNf !== undefined) {
          p.sections.srs.nonFunctional[Number(el.dataset.srsNf)] = val;
        } else if (el.dataset.refIdx !== undefined) {
          p.sections.references.items[Number(el.dataset.refIdx)] = val;
        } else if (el.dataset.litCell) {
          const [idx, key] = el.dataset.litCell.split(':');
          p.sections.literature.rows[Number(idx)][key] = val;
        } else if (el.dataset.sdlcCell) {
          const [idx, key] = el.dataset.sdlcCell.split(':');
          p.sections.sdlc.rows[Number(idx)][key] = val;
        }
        POSTER.saveState(p);
      });
    });
  }

  // ---- SECTION 2: DFD SIMULATOR (L0, L1 REPORT, L1 FULL, L2, BALANCING) ----
  function renderDfd() {
    const isBalancing = state.dfdTab === 'balancing';
    const spec = isBalancing ? DATA.DFD_SPECS.level1 : DATA.DFD_SPECS[state.dfdTab];
    const sim = DATA.DFD_SIMULATIONS.find((s) => s.id === state.dfdSimId) || DATA.DFD_SIMULATIONS[0];
    const activeSimObj =
      state.dfdSimStep >= 0 && state.dfdTab === sim.level ? sim.steps[state.dfdSimStep] : null;

    const svg = !isBalancing
      ? SVG.buildDfdSvg(spec, {
          theme: state.theme,
          includeGrid: state.includeGrid,
          notation: state.dfdNotation,
          selectedNodeId: state.dfdSelectedNode,
          selectedArrowId: state.dfdSelectedArrow,
          simNodeId: activeSimObj?.nodeId,
          simArrowId: activeSimObj?.arrowId,
        })
      : '';

    $main.innerHTML = `
      <div class="section-header no-print">
        <div>
          <h1 class="section-title">Data Flow Diagram (DFD) Studio — Level 0, Level 1 &amp; Level 2</h1>
          <p class="section-desc">Includes both the Lab Report 4-Process model and Full 6-Process + MySQL D1–D5 decomposition, Balancing Matrix &amp; Flow Simulator.</p>
        </div>
        <div class="toolbar-group">
          <div class="segmented">
            ${[
              ['level0', 'Level 0 (Context)'],
              ['level1_report', 'Level 1 (Lab Report 4-Proc)'],
              ['level1', 'Level 1 (Full 6-Proc)'],
              ['level2_appt', 'Level 2 (3.0 Booking)'],
              ['level2_rx', 'Level 2 (4.0 Smart Rx)'],
              ['balancing', 'Balancing Matrix'],
            ]
              .map(([id, lbl]) => `<button type="button" class="seg-btn ${state.dfdTab === id ? 'active' : ''}" data-dfdtab="${id}">${lbl}</button>`)
              .join('')}
          </div>

          ${
            !isBalancing
              ? `<div class="segmented">
                  <button type="button" class="seg-btn ${state.dfdNotation === 'gane-sarson' ? 'active' : ''}" data-not="gane-sarson">Gane &amp; Sarson</button>
                  <button type="button" class="seg-btn ${state.dfdNotation === 'yourdon-demarco' ? 'active' : ''}" data-not="yourdon-demarco">Yourdon &amp; DeMarco</button>
                </div>
                <button type="button" class="btn-outline" id="btn-dfd-src">SVG XML</button>
                <button type="button" class="btn-outline" id="btn-dfd-svg">Download .svg</button>
                <button type="button" class="btn-primary" id="btn-dfd-png">Download ${state.scale}× PNG</button>`
              : ''
          }
        </div>
      </div>

      ${isBalancing ? renderBalancingHtml() : renderDfdWorkspaceHtml(spec, svg, sim, activeSimObj)}
    `;

    document.querySelectorAll('[data-dfdtab]').forEach((b) =>
      b.addEventListener('click', () => {
        state.dfdTab = b.dataset.dfdtab;
        state.dfdSelectedNode = null;
        state.dfdSelectedArrow = null;
        state.dfdSimStep = -1;
        render();
      })
    );
    document.querySelectorAll('[data-not]').forEach((b) =>
      b.addEventListener('click', () => {
        state.dfdNotation = b.dataset.not;
        render();
      })
    );

    if (isBalancing) {
      document.querySelectorAll('[data-balf]').forEach((b) =>
        b.addEventListener('click', () => {
          state.balEntity = b.dataset.balf;
          render();
        })
      );
      document.getElementById('bal-search').addEventListener('input', (e) => {
        state.balQuery = e.target.value;
        render();
      });
      return;
    }

    document.getElementById('dzoom-out').addEventListener('click', () => {
      state.dfdZoom = Math.max(0.55, +(state.dfdZoom - 0.1).toFixed(2));
      render();
    });
    document.getElementById('dzoom-in').addEventListener('click', () => {
      state.dfdZoom = Math.min(1.5, +(state.dfdZoom + 0.1).toFixed(2));
      render();
    });
    document.getElementById('dzoom-reset').addEventListener('click', () => {
      state.dfdZoom = 0.92;
      render();
    });
    document.getElementById('btn-dfd-src').addEventListener('click', () => openSvgModal(`medisync-${state.dfdTab}-dfd.svg`, svg));
    document.getElementById('btn-dfd-svg').addEventListener('click', () => {
      SVG.downloadSvgFile(`medisync-${state.dfdTab}-dfd.svg`, svg);
      showToast(`Downloaded medisync-${state.dfdTab}-dfd.svg`);
    });
    document.getElementById('btn-dfd-png').addEventListener('click', () =>
      exportPng(`medisync-${state.dfdTab}-dfd-${state.scale}x.png`, svg, spec.width, spec.height)
    );

    document.querySelectorAll('[data-node-id]').forEach((el) =>
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        const nid = el.getAttribute('data-node-id');
        state.dfdSelectedArrow = null;
        state.dfdSelectedNode = state.dfdSelectedNode === nid ? null : nid;
        render();
      })
    );
    document.querySelectorAll('[data-arrow-id]').forEach((el) =>
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        const aid = el.getAttribute('data-arrow-id');
        state.dfdSelectedNode = null;
        state.dfdSelectedArrow = state.dfdSelectedArrow === aid ? null : aid;
        render();
      })
    );
    document.querySelectorAll('[data-jump-node]').forEach((el) =>
      el.addEventListener('click', () => {
        state.dfdSelectedArrow = null;
        state.dfdSelectedNode = el.dataset.jumpNode;
        render();
      })
    );
    document.querySelectorAll('[data-jump-arrow]').forEach((el) =>
      el.addEventListener('click', () => {
        state.dfdSelectedNode = null;
        state.dfdSelectedArrow = el.dataset.jumpArrow;
        render();
      })
    );
    const clearBtn = document.getElementById('btn-clear-dfd');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        state.dfdSelectedNode = null;
        state.dfdSelectedArrow = null;
        render();
      });
    }

    const simSel = document.getElementById('dfd-sim-select');
    if (simSel) {
      simSel.addEventListener('change', (e) => {
        state.dfdSimId = e.target.value;
        state.dfdTab = 'level1';
        state.dfdSimStep = 0;
        render();
      });
    }
    const simNext = document.getElementById('dfd-sim-next');
    if (simNext) {
      simNext.addEventListener('click', () => {
        state.dfdTab = 'level1';
        state.dfdSimStep = (state.dfdSimStep + 1) % sim.steps.length;
        render();
      });
    }
    const simReset = document.getElementById('dfd-sim-reset');
    if (simReset) {
      simReset.addEventListener('click', () => {
        state.dfdSimStep = -1;
        render();
      });
    }
  }

  function renderDfdWorkspaceHtml(spec, svg, sim, activeSimObj) {
    const selNode = state.dfdSelectedNode ? DATA.DFD_NODES[state.dfdSelectedNode] : null;
    const selArrow = state.dfdSelectedArrow ? spec.arrows.find((a) => a.id === state.dfdSelectedArrow) : null;

    let inspectorHtml = '';
    if (selArrow) {
      const fromN = DATA.DFD_NODES[selArrow.fromId];
      const toN = DATA.DFD_NODES[selArrow.toId];
      inspectorHtml = `
        <div>
          <div class="insp-kicker">Data Flow · ${escHtml(selArrow.id)}</div>
          <h2 class="insp-title">${escHtml(selArrow.labelLines.join(' '))}</h2>
        </div>
        <div class="chip chip-teal">${escHtml(fromN?.code || selArrow.fromId)} ${escHtml(fromN?.title || '')} → ${escHtml(toN?.code || selArrow.toId)} ${escHtml(toN?.title || '')}</div>
        ${
          selArrow.payload
            ? `<div class="insp-block"><div class="insp-label">Data Attributes</div><div class="pill-list">${selArrow.payload.map((p) => `<span class="chip">${escHtml(p)}</span>`).join('')}</div></div>`
            : ''
        }
        <button type="button" class="btn-outline" id="btn-clear-dfd">Back to diagram summary</button>
      `;
    } else if (selNode) {
      const incoming = spec.arrows.filter((a) => a.toId === selNode.id);
      const outgoing = spec.arrows.filter((a) => a.fromId === selNode.id);
      inspectorHtml = `
        <div>
          <div class="insp-kicker">${selNode.kind.toUpperCase()} · ${escHtml(selNode.code)}</div>
          <h2 class="insp-title">${escHtml(selNode.title)}</h2>
          <p style="font-size:11.5px;color:var(--text-light);margin:4px 0 0;">${escHtml(selNode.ref)}</p>
        </div>
        <p style="font-size:12.5px;color:var(--text-muted);margin:0;">${escHtml(selNode.summary)}</p>
        <div class="insp-block">
          <div class="insp-label">Responsibilities</div>
          <ul style="margin:0;padding-left:16px;font-size:12px;">${selNode.responsibilities.map((r) => `<li>${escHtml(r)}</li>`).join('')}</ul>
        </div>
        ${
          selNode.mysqlColumns
            ? `<div class="insp-block"><div class="insp-label">MySQL Columns (${escHtml(selNode.mysqlTables.join(', '))})</div><div class="pill-list">${selNode.mysqlColumns.map((c) => `<span class="chip chip-amber">${escHtml(c)}</span>`).join('')}</div></div>`
            : ''
        }
        <div class="insp-block">
          <div class="insp-label">Incoming (${incoming.length}) &amp; Outgoing (${outgoing.length})</div>
          ${incoming.map((a) => `<button type="button" class="jump-btn" data-jump-arrow="${escHtml(a.id)}"><span>← ${escHtml(a.labelLines.join(' '))}</span><span class="chip">${escHtml(a.fromId)}</span></button>`).join('')}
          ${outgoing.map((a) => `<button type="button" class="jump-btn" data-jump-arrow="${escHtml(a.id)}"><span>→ ${escHtml(a.labelLines.join(' '))}</span><span class="chip">${escHtml(a.toId)}</span></button>`).join('')}
        </div>
        <button type="button" class="btn-outline" id="btn-clear-dfd">Back to diagram summary</button>
      `;
    } else {
      const entities = spec.nodes.filter((n) => n.kind === 'entity');
      const procs = spec.nodes.filter((n) => n.kind === 'process');
      const stores = spec.nodes.filter((n) => n.kind === 'datastore');
      inspectorHtml = `
        <div>
          <div class="insp-kicker">${escHtml(spec.level.toUpperCase())} INSPECTOR</div>
          <h2 class="insp-title">${escHtml(spec.title)}</h2>
        </div>
        <p style="font-size:12px;color:var(--text-muted);margin:0;">Click any External Entity, Process, Data Store, or Flow arrow on the canvas to isolate connections and inspect MySQL schemas.</p>
        <div class="insp-block">
          <div class="insp-label">External Entities (${entities.length})</div>
          ${entities.map((n) => `<button type="button" class="jump-btn" data-jump-node="${escHtml(n.id)}"><span>${escHtml(n.titleLines.join(' '))}</span><span class="chip">${escHtml(n.code)}</span></button>`).join('')}
        </div>
        <div class="insp-block">
          <div class="insp-label">Processes (${procs.length})</div>
          ${procs.map((n) => `<button type="button" class="jump-btn" data-jump-node="${escHtml(n.id)}"><span>${escHtml(n.titleLines.join(' '))}</span><span class="chip chip-teal">${escHtml(n.code)}</span></button>`).join('')}
        </div>
        ${
          stores.length
            ? `<div class="insp-block"><div class="insp-label">Data Stores (${stores.length})</div>${stores.map((n) => `<button type="button" class="jump-btn" data-jump-node="${escHtml(n.id)}"><span>${escHtml(n.titleLines.join(' '))}</span><span class="chip chip-amber">${escHtml(n.code)}</span></button>`).join('')}</div>`
            : ''
        }
      `;
    }

    return `
      <div class="sim-bar no-print">
        <div class="toolbar-group">
          <span class="sim-step-badge">FLOW SIMULATOR</span>
          <select id="dfd-sim-select" class="select-compact" style="background:#1e293b;color:#fff;border-color:#334155;">
            ${DATA.DFD_SIMULATIONS.map((s) => `<option value="${s.id}" ${s.id === state.dfdSimId ? 'selected' : ''}>${escHtml(s.name)}</option>`).join('')}
          </select>
          <span style="font-size:12.5px;color:#cbd5e1;">
            ${activeSimObj ? `Step ${state.dfdSimStep + 1}/${sim.steps.length}: ${escHtml(activeSimObj.text)}` : 'Click "Start Flow Simulation" to trace live data flow across Level 1.'}
          </span>
        </div>
        <div class="toolbar-group">
          <button type="button" class="btn-primary" id="dfd-sim-next">${state.dfdSimStep < 0 ? 'Start Flow Simulation' : 'Next Step →'}</button>
          <button type="button" class="btn-outline" id="dfd-sim-reset">Reset</button>
        </div>
      </div>

      <div class="studio-grid">
        <div class="canvas-panel">
          <div class="canvas-toolbar no-print">
            <span style="font-size:12px;font-weight:600;color:#475569;">${spec.nodes.length} nodes · ${spec.arrows.length} flows · ${state.dfdNotation === 'yourdon-demarco' ? 'Yourdon & DeMarco' : 'Gane & Sarson'}</span>
            <div class="toolbar-group">
              <button type="button" class="btn-outline" id="dzoom-out">-</button>
              <span style="font-family:var(--font-mono);font-size:12px;min-width:44px;text-align:center;">${Math.round(state.dfdZoom * 100)}%</span>
              <button type="button" class="btn-outline" id="dzoom-in">+</button>
              <button type="button" class="btn-outline" id="dzoom-reset">Reset</button>
            </div>
          </div>
          <div class="canvas-viewport">
            <div class="svg-sheet" style="width:${Math.round(spec.width * state.dfdZoom)}px;">${svg}</div>
          </div>
        </div>
        <aside class="inspector-panel no-print">${inspectorHtml}</aside>
      </div>
    `;
  }

  function renderBalancingHtml() {
    const q = state.balQuery.toLowerCase();
    const rows = DATA.BALANCING_MATRIX.filter((r) => {
      if (state.balEntity !== 'all' && !r.entity.startsWith(state.balEntity)) return false;
      if (q && !JSON.stringify(r).toLowerCase().includes(q)) return false;
      return true;
    });
    return `
      <div class="card">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin-bottom:14px;">
          <div class="segmented">
            ${[['all', 'All Entities'], ['Patient', 'Patient (E1)'], ['Doctor', 'Doctor (E2)'], ['Assistant', 'Assistant (E3)']]
              .map(([id, lbl]) => `<button type="button" class="seg-btn ${state.balEntity === id ? 'active' : ''}" data-balf="${id}">${lbl}</button>`)
              .join('')}
          </div>
          <input type="text" id="bal-search" class="select-compact" value="${escHtml(state.balQuery)}" placeholder="Search flows or stores..." style="width:240px;" />
        </div>
        <div style="overflow-x:auto;">
          <table class="data-table">
            <thead>
              <tr><th>Entity</th><th>Direction</th><th>Level 0 Context Flow</th><th>Level 1 Process</th><th>Level 1 Flow</th><th>MySQL Stores</th><th>Status</th></tr>
            </thead>
            <tbody>
              ${rows
                .map(
                  (r) => `<tr>
                    <td><strong>${escHtml(r.entity)}</strong></td>
                    <td>${escHtml(r.direction)}</td>
                    <td>${escHtml(r.level0Flow)}</td>
                    <td><span class="chip chip-teal">${escHtml(r.level1Process)}</span></td>
                    <td>${escHtml(r.level1Flow)}</td>
                    <td><span class="chip chip-amber">${escHtml(r.dataStores)}</span></td>
                    <td><span style="color:var(--accent);font-weight:700;">✓ Balanced</span></td>
                  </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // ---- SECTION 3: SDLC & WORKFLOW ----
  function renderSdlc() {
    const svg = UML.buildSdlcWorkflowSvg({
      theme: state.theme,
      includeGrid: state.includeGrid,
      activeStep: state.sdlcActiveStep,
      qaFailed: state.sdlcQaFailed,
    });
    const activePhase = DATA.SDLC_PHASES[state.sdlcActiveStep - 1] || null;

    $main.innerHTML = `
      <div class="section-header no-print">
        <div>
          <h1 class="section-title">SDLC &amp; Agile System Development Workflow Simulator</h1>
          <p class="section-desc">Interactive 6-phase Agile SDLC lifecycle from the Proposal, including QA failure feedback loop and exportable SDLC Table &amp; Flowchart.</p>
        </div>
        <div class="toolbar-group">
          <div class="segmented">
            <button type="button" class="seg-btn ${state.sdlcView === 'split' ? 'active' : ''}" data-sview="split">Diagram + Table</button>
            <button type="button" class="seg-btn ${state.sdlcView === 'workflow' ? 'active' : ''}" data-sview="workflow">Workflow Only</button>
            <button type="button" class="seg-btn ${state.sdlcView === 'table' ? 'active' : ''}" data-sview="table">SDLC Table Only</button>
          </div>
          <button type="button" class="btn-outline" id="btn-sdlc-src">SVG XML</button>
          <button type="button" class="btn-outline" id="btn-sdlc-svg">Download .svg</button>
          <button type="button" class="btn-primary" id="btn-sdlc-png">Download ${state.scale}× PNG</button>
        </div>
      </div>

      <div class="sim-bar no-print">
        <div class="toolbar-group">
          <span class="sim-step-badge">SDLC SIMULATOR</span>
          <span style="font-size:12.5px;color:#e2e8f0;">
            ${
              activePhase
                ? `${escHtml(activePhase.phase)} (${escHtml(activePhase.sprint)}) — Gate: ${escHtml(activePhase.gate)}${state.sdlcQaFailed ? ' [QA FAILED → Looping back to Step 3]' : ''}`
                : 'Click any phase in the diagram/table or run the Agile Sprint Simulation.'
            }
          </span>
        </div>
        <div class="toolbar-group">
          <button type="button" class="btn-primary" id="sdlc-next">Step Forward →</button>
          <button type="button" class="btn-amber" id="sdlc-qafail">Simulate QA Fail Loop</button>
          <button type="button" class="btn-outline" id="sdlc-reset">Reset</button>
        </div>
      </div>

      ${
        state.sdlcView !== 'table'
          ? `<div class="canvas-panel" style="margin-bottom:16px;">
              <div class="canvas-viewport" style="max-height:66vh;">
                <div class="svg-sheet" style="width:940px;">${svg}</div>
              </div>
            </div>`
          : ''
      }

      ${
        state.sdlcView !== 'workflow'
          ? `<div class="card">
              <h2 style="margin:0 0 12px;font-size:15px;">Agile SDLC Phases &amp; Deliverables Table</h2>
              <div style="overflow-x:auto;">
                <table class="data-table">
                  <thead>
                    <tr><th>Phase</th><th>Sprint</th><th>Methodology</th><th>Key Activities</th><th>Deliverables</th><th>Owner</th><th>QA Gate</th></tr>
                  </thead>
                  <tbody>
                    ${DATA.SDLC_PHASES.map(
                      (p, idx) => `
                      <tr class="${state.sdlcActiveStep === idx + 1 ? 'row-active' : ''}" data-sdlc-row="${idx + 1}" style="cursor:pointer;">
                        <td><strong>${escHtml(p.phase)}</strong></td>
                        <td><span class="chip chip-teal">${escHtml(p.sprint)}</span></td>
                        <td>${escHtml(p.methodology)}</td>
                        <td>${escHtml(p.activities)}</td>
                        <td>${escHtml(p.deliverables)}</td>
                        <td>${escHtml(p.owner)}</td>
                        <td><strong>${escHtml(p.gate)}</strong></td>
                      </tr>`
                    ).join('')}
                  </tbody>
                </table>
              </div>
            </div>`
          : ''
      }
    `;

    document.querySelectorAll('[data-sview]').forEach((b) =>
      b.addEventListener('click', () => {
        state.sdlcView = b.dataset.sview;
        render();
      })
    );
    document.querySelectorAll('[data-sdlc-step]').forEach((el) =>
      el.addEventListener('click', () => {
        state.sdlcQaFailed = false;
        state.sdlcActiveStep = Number(el.dataset.sdlcStep);
        render();
      })
    );
    document.querySelectorAll('[data-sdlc-row]').forEach((el) =>
      el.addEventListener('click', () => {
        state.sdlcQaFailed = false;
        state.sdlcActiveStep = Number(el.dataset.sdlcRow);
        render();
      })
    );
    document.getElementById('sdlc-next').addEventListener('click', () => {
      state.sdlcQaFailed = false;
      state.sdlcActiveStep = state.sdlcActiveStep >= 6 ? 1 : state.sdlcActiveStep + 1;
      render();
    });
    document.getElementById('sdlc-qafail').addEventListener('click', () => {
      state.sdlcActiveStep = 5;
      state.sdlcQaFailed = true;
      render();
      setTimeout(() => {
        state.sdlcActiveStep = 3;
        state.sdlcQaFailed = false;
        render();
      }, 950);
    });
    document.getElementById('sdlc-reset').addEventListener('click', () => {
      state.sdlcActiveStep = 0;
      state.sdlcQaFailed = false;
      render();
    });
    document.getElementById('btn-sdlc-src').addEventListener('click', () => openSvgModal('medisync-sdlc-workflow.svg', svg));
    document.getElementById('btn-sdlc-svg').addEventListener('click', () => {
      SVG.downloadSvgFile('medisync-sdlc-workflow.svg', svg);
      showToast('Downloaded medisync-sdlc-workflow.svg');
    });
    document.getElementById('btn-sdlc-png').addEventListener('click', () =>
      exportPng(`medisync-sdlc-workflow-${state.scale}x.png`, svg, 1080, 680)
    );
  }

  // ---- SECTION: SLIDES STUDIO & ANIMATED PRESENTER (.PPTX) ----
  function renderSlideCanvas(sl, idx, total, isEditable, animKey) {
    const th = SLIDES.SLIDE_THEMES[sl.theme] || SLIDES.SLIDE_THEMES.teal;
    const svgVis = !sl.imageDataUrl && sl.diagramId ? SLIDES.getDiagramSvg(sl.diagramId, 'clinical') : '';
    const hasVisual = Boolean(sl.imageDataUrl || svgVis);
    const edAttr = isEditable ? 'contenteditable="true"' : '';
    const edCls = isEditable ? 'p-editable' : '';
    const animCls = `anim-${sl.transition || 'slide'}`;

    const visualHtml = hasVisual
      ? `<div class="slide-visual-box">
          ${sl.imageDataUrl ? `<img src="${escHtml(sl.imageDataUrl)}" alt="Slide graphic" />` : svgVis}
          ${sl.imageCaption || isEditable ? `<div class="slide-caption ${edCls}" ${edAttr} data-sl-field="imageCaption" style="color:${th.muted};">${escHtml(sl.imageCaption || (isEditable ? 'Click to add caption...' : ''))}</div>` : ''}
        </div>`
      : '';

    const bulletsHtml = `
      <ul class="slide-bullets" style="color:${th.text};">
        ${(sl.bullets || [])
          .map(
            (b, bi) => `<li class="${edCls}" ${edAttr} data-sl-bullet="${bi}">${escHtml(b)}</li>`
          )
          .join('')}
      </ul>
    `;

    return `
      <div class="slide-canvas ${animCls} ${!isEditable ? 'is-presenting' : ''}" data-anim-key="${animKey}" style="background:${th.bg};color:${th.text};">
        <div class="slide-accent-bar" style="background:${th.accent};"></div>
        <div class="slide-kicker ${edCls}" ${edAttr} data-sl-field="kicker" style="color:${th.accent};">${escHtml(sl.kicker || '')}</div>
        <h2 class="slide-title ${edCls}" ${edAttr} data-sl-field="title" style="color:${th.text};">${escHtml(sl.title || '')}</h2>
        ${sl.subtitle || isEditable ? `<p class="slide-subtitle ${edCls}" ${edAttr} data-sl-field="subtitle" style="color:${th.muted};">${escHtml(sl.subtitle || '')}</p>` : ''}

        ${
          sl.layout === 'hero'
            ? `<div class="slide-hero-box" style="background:${th.soft};border-color:${th.accent};">${bulletsHtml}</div>`
            : `<div class="slide-body-grid ${hasVisual ? 'has-visual' : ''}">
                <div>${bulletsHtml}</div>
                ${visualHtml}
              </div>`
        }

        <div class="slide-footer" style="color:${th.muted};">
          <span>MediSync · Group 6 · CSE-308</span>
          <span style="font-family:var(--font-mono);font-weight:700;color:${th.accent};">${idx + 1} / ${total}</span>
        </div>
      </div>
    `;
  }

  function renderSlides() {
    if (state.slideIdx >= state.slides.length) state.slideIdx = Math.max(0, state.slides.length - 1);
    const sl = state.slides[state.slideIdx];
    const total = state.slides.length;

    const presenterHtml = state.slidePresenting
      ? `<div class="presenter-overlay" id="presenter-overlay">
          ${renderSlideCanvas(sl, state.slideIdx, total, false, state.slideAnimNonce)}
          ${
            state.slideShowNotes && sl.notes
              ? `<div class="presenter-notes-box"><strong>Speaker Notes:</strong> ${escHtml(sl.notes)}</div>`
              : ''
          }
          <div class="presenter-hud">
            <button type="button" class="btn-outline" id="pres-prev">← Prev</button>
            <span style="font-family:var(--font-mono);font-size:12px;font-weight:700;padding:0 6px;">${state.slideIdx + 1} / ${total}</span>
            <button type="button" class="btn-primary" id="pres-next">Next →</button>
            <button type="button" class="btn-outline ${state.slideAutoPlay ? 'active' : ''}" id="pres-auto">${state.slideAutoPlay ? 'Auto: ON' : 'Auto: OFF'}</button>
            <button type="button" class="btn-outline ${state.slideShowNotes ? 'active' : ''}" id="pres-notes">Notes</button>
            <button type="button" class="btn-outline" id="pres-fs">Fullscreen</button>
            <button type="button" class="btn-amber" id="pres-exit">Exit (Esc)</button>
          </div>
        </div>`
      : '';

    $main.innerHTML = `
      <div class="section-header no-print">
        <div>
          <h1 class="section-title">Presentation Slides Studio &amp; Animated Presenter (.pptx)</h1>
          <p class="section-desc">Edit any slide inline, upload pictures or insert MediSync diagrams, present with smooth animations, and export as a real PowerPoint <code>.pptx</code> file.</p>
        </div>
        <div class="toolbar-group">
          <button type="button" class="btn-outline" id="btn-sl-add">+ New Slide</button>
          <button type="button" class="btn-outline" id="btn-sl-reset">Reset Deck</button>
          <button type="button" class="btn-amber" id="btn-sl-present">▶ Present (Animated)</button>
          <button type="button" class="btn-primary" id="btn-sl-pptx">Download .pptx</button>
        </div>
      </div>

      <div class="slides-workspace">
        <!-- Left Slide Thumbnails -->
        <aside class="slide-thumbs no-print">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
            <span class="insp-label" style="margin:0;">Slides (${total})</span>
            <div style="display:flex;gap:4px;">
              <button type="button" class="btn-outline" style="padding:3px 7px;" id="btn-sl-up" title="Move Up">↑</button>
              <button type="button" class="btn-outline" style="padding:3px 7px;" id="btn-sl-dn" title="Move Down">↓</button>
              <button type="button" class="btn-outline" style="padding:3px 7px;" id="btn-sl-dup" title="Duplicate">⧉</button>
              <button type="button" class="btn-outline" style="padding:3px 7px;color:#b91c1c;" id="btn-sl-del" title="Delete">✕</button>
            </div>
          </div>
          ${state.slides
            .map(
              (s, i) => `
            <button type="button" class="slide-thumb-item ${i === state.slideIdx ? 'active' : ''}" data-sl-idx="${i}">
              <div style="display:flex;justify-content:space-between;font-size:10px;font-family:var(--font-mono);color:var(--accent);font-weight:700;">
                <span>SLIDE ${i + 1}</span>
                <span>${escHtml(s.transition || 'slide')}</span>
              </div>
              <div style="font-size:12px;font-weight:700;color:var(--text);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escHtml(s.title || 'Untitled')}</div>
              <div style="font-size:10.5px;color:var(--text-light);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escHtml(s.diagramId ? 'Diagram: ' + s.diagramId : s.imageDataUrl ? 'Custom Picture' : s.layout)}</div>
            </button>`
            )
            .join('')}
        </aside>

        <!-- Center WYSIWYG Editable Slide -->
        <div class="slide-stage-wrap">
          ${renderSlideCanvas(sl, state.slideIdx, total, true, state.slideAnimNonce)}
        </div>

        <!-- Right Slide Inspector -->
        <aside class="inspector-panel no-print">
          <div>
            <div class="insp-kicker">Slide ${state.slideIdx + 1} Properties</div>
            <h2 class="insp-title">Design, Media &amp; Animation</h2>
          </div>

          <div class="editor-field">
            <label for="sl-layout">Slide Layout</label>
            <select id="sl-layout" class="select-compact">
              <option value="hero" ${sl.layout === 'hero' ? 'selected' : ''}>Title Hero</option>
              <option value="split" ${sl.layout === 'split' ? 'selected' : ''}>Clean Content</option>
              <option value="bullets" ${sl.layout === 'bullets' ? 'selected' : ''}>Bullet List</option>
              <option value="visual" ${sl.layout === 'visual' ? 'selected' : ''}>Visual / Diagram + Bullets</option>
            </select>
          </div>

          <div class="editor-field">
            <label for="sl-theme">Slide Theme</label>
            <select id="sl-theme" class="select-compact">
              ${Object.entries(SLIDES.SLIDE_THEMES)
                .map(([k, v]) => `<option value="${k}" ${sl.theme === k ? 'selected' : ''}>${escHtml(v.name)}</option>`)
                .join('')}
            </select>
          </div>

          <div class="editor-field">
            <label for="sl-anim">Entrance Animation</label>
            <div style="display:flex;gap:6px;">
              <select id="sl-anim" class="select-compact" style="flex:1;">
                <option value="slide" ${sl.transition === 'slide' ? 'selected' : ''}>Slide In</option>
                <option value="fade" ${sl.transition === 'fade' ? 'selected' : ''}>Smooth Fade</option>
                <option value="zoom" ${sl.transition === 'zoom' ? 'selected' : ''}>Zoom Reveal</option>
                <option value="flip" ${sl.transition === 'flip' ? 'selected' : ''}>3D Flip</option>
                <option value="rise" ${sl.transition === 'rise' ? 'selected' : ''}>Rise Up</option>
              </select>
              <button type="button" class="btn-outline" id="btn-sl-replay">Replay</button>
            </div>
          </div>

          <div class="insp-block">
            <div class="insp-label">Insert Picture or MediSync Diagram</div>
            <div class="editor-field">
              <label for="sl-diagram-sel">MediSync Built-in Diagram</label>
              <select id="sl-diagram-sel" class="select-compact">
                ${SLIDES.DIAGRAM_OPTIONS.map((d) => `<option value="${d.id}" ${sl.diagramId === d.id ? 'selected' : ''}>${escHtml(d.label)}</option>`).join('')}
              </select>
            </div>
            <div class="editor-field">
              <label for="sl-img-upload">Or Upload Custom Picture (PNG/JPG)</label>
              <input type="file" id="sl-img-upload" accept="image/*" style="font-size:11.5px;width:100%;" />
            </div>
            ${
              sl.imageDataUrl || sl.diagramId
                ? `<button type="button" class="btn-outline" id="btn-sl-clear-media">Remove Picture / Diagram</button>`
                : ''
            }
          </div>

          <div class="insp-block">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <span class="insp-label" style="margin:0;">Bullet Points (${(sl.bullets || []).length})</span>
              <button type="button" class="btn-outline" style="padding:3px 8px;font-size:11px;" id="btn-sl-add-bullet">+ Bullet</button>
            </div>
            ${(sl.bullets || [])
              .map(
                (b, bi) => `<div style="display:flex;gap:5px;margin-bottom:5px;">
                  <input type="text" class="editor-input" data-sl-binput="${bi}" value="${escHtml(b)}" />
                  <button type="button" class="btn-outline" style="padding:4px 8px;color:#b91c1c;" data-sl-bdel="${bi}">✕</button>
                </div>`
              )
              .join('')}
          </div>

          <div class="insp-block">
            <div class="editor-field">
              <label for="sl-notes">Speaker Notes (Saved in PPTX &amp; Presenter)</label>
              <textarea id="sl-notes" class="editor-textarea">${escHtml(sl.notes || '')}</textarea>
            </div>
          </div>
        </aside>
      </div>
      ${presenterHtml}
    `;

    // Wire Slide Thumbnails & Top Actions
    document.querySelectorAll('[data-sl-idx]').forEach((b) =>
      b.addEventListener('click', () => {
        state.slideIdx = Number(b.dataset.slIdx);
        state.slideAnimNonce++;
        render();
      })
    );
    document.getElementById('btn-sl-add').addEventListener('click', () => {
      const nextNum = state.slides.length + 1;
      state.slides.splice(state.slideIdx + 1, 0, {
        id: 'sl-' + Date.now(),
        layout: 'visual',
        theme: 'teal',
        transition: 'slide',
        kicker: `SLIDE ${nextNum}`,
        title: 'New Custom Slide',
        subtitle: 'Click here to edit subtitle or add a picture / diagram',
        bullets: ['First key point (click to edit)', 'Second key point'],
        diagramId: '',
        imageDataUrl: '',
        imageCaption: '',
        notes: '',
      });
      state.slideIdx += 1;
      SLIDES.saveDeck(state.slides);
      render();
    });
    document.getElementById('btn-sl-dup').addEventListener('click', () => {
      const copy = JSON.parse(JSON.stringify(sl));
      copy.id = 'sl-' + Date.now();
      copy.title = copy.title + ' (Copy)';
      state.slides.splice(state.slideIdx + 1, 0, copy);
      state.slideIdx += 1;
      SLIDES.saveDeck(state.slides);
      render();
    });
    document.getElementById('btn-sl-up').addEventListener('click', () => {
      if (state.slideIdx <= 0) return;
      const tmp = state.slides[state.slideIdx - 1];
      state.slides[state.slideIdx - 1] = state.slides[state.slideIdx];
      state.slides[state.slideIdx] = tmp;
      state.slideIdx -= 1;
      SLIDES.saveDeck(state.slides);
      render();
    });
    document.getElementById('btn-sl-dn').addEventListener('click', () => {
      if (state.slideIdx >= state.slides.length - 1) return;
      const tmp = state.slides[state.slideIdx + 1];
      state.slides[state.slideIdx + 1] = state.slides[state.slideIdx];
      state.slides[state.slideIdx] = tmp;
      state.slideIdx += 1;
      SLIDES.saveDeck(state.slides);
      render();
    });
    document.getElementById('btn-sl-del').addEventListener('click', () => {
      if (state.slides.length <= 1) {
        showToast('At least 1 slide is required');
        return;
      }
      state.slides.splice(state.slideIdx, 1);
      state.slideIdx = Math.max(0, state.slideIdx - 1);
      SLIDES.saveDeck(state.slides);
      render();
    });
    document.getElementById('btn-sl-reset').addEventListener('click', () => {
      state.slides = SLIDES.createDefaultDeck();
      state.slideIdx = 0;
      SLIDES.saveDeck(state.slides);
      showToast('Slides reset to default MediSync deck');
      render();
    });

    // Inspector Listeners
    document.getElementById('sl-layout').addEventListener('change', (e) => {
      sl.layout = e.target.value;
      SLIDES.saveDeck(state.slides);
      render();
    });
    document.getElementById('sl-theme').addEventListener('change', (e) => {
      sl.theme = e.target.value;
      SLIDES.saveDeck(state.slides);
      render();
    });
    document.getElementById('sl-anim').addEventListener('change', (e) => {
      sl.transition = e.target.value;
      state.slideAnimNonce++;
      SLIDES.saveDeck(state.slides);
      render();
    });
    document.getElementById('btn-sl-replay').addEventListener('click', () => {
      state.slideAnimNonce++;
      render();
    });
    document.getElementById('sl-diagram-sel').addEventListener('change', (e) => {
      sl.diagramId = e.target.value;
      if (sl.diagramId) {
        sl.imageDataUrl = '';
        if (sl.layout === 'hero' || sl.layout === 'bullets') sl.layout = 'visual';
      }
      SLIDES.saveDeck(state.slides);
      render();
    });
    document.getElementById('sl-img-upload').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        sl.imageDataUrl = String(reader.result || '');
        sl.diagramId = '';
        if (sl.layout === 'hero' || sl.layout === 'bullets') sl.layout = 'visual';
        if (!sl.imageCaption) sl.imageCaption = file.name;
        SLIDES.saveDeck(state.slides);
        showToast('Picture added to slide');
        render();
      };
      reader.readAsDataURL(file);
    });
    const clrMedia = document.getElementById('btn-sl-clear-media');
    if (clrMedia) {
      clrMedia.addEventListener('click', () => {
        sl.imageDataUrl = '';
        sl.diagramId = '';
        sl.imageCaption = '';
        SLIDES.saveDeck(state.slides);
        render();
      });
    }
    document.getElementById('btn-sl-add-bullet').addEventListener('click', () => {
      sl.bullets = sl.bullets || [];
      sl.bullets.push('New bullet point');
      SLIDES.saveDeck(state.slides);
      render();
    });
    document.querySelectorAll('[data-sl-binput]').forEach((inp) =>
      inp.addEventListener('input', () => {
        sl.bullets[Number(inp.dataset.slBinput)] = inp.value;
        SLIDES.saveDeck(state.slides);
        const li = document.querySelector(`[data-sl-bullet="${inp.dataset.slBinput}"]`);
        if (li) li.textContent = inp.value;
      })
    );
    document.querySelectorAll('[data-sl-bdel]').forEach((btn) =>
      btn.addEventListener('click', () => {
        sl.bullets.splice(Number(btn.dataset.slBdel), 1);
        SLIDES.saveDeck(state.slides);
        render();
      })
    );
    document.getElementById('sl-notes').addEventListener('input', (e) => {
      sl.notes = e.target.value;
      SLIDES.saveDeck(state.slides);
    });

    // Inline WYSIWYG Slide ContentEditable Binding
    document.querySelectorAll('.slide-stage-wrap [contenteditable="true"]').forEach((el) => {
      el.addEventListener('input', () => {
        const val = el.innerText.trim();
        if (el.dataset.slField) {
          sl[el.dataset.slField] = val;
        } else if (el.dataset.slBullet !== undefined) {
          const bi = Number(el.dataset.slBullet);
          sl.bullets[bi] = val;
          const inp = document.querySelector(`[data-sl-binput="${bi}"]`);
          if (inp) inp.value = val;
        }
        SLIDES.saveDeck(state.slides);
      });
    });

    // Present & PPTX Download
    document.getElementById('btn-sl-present').addEventListener('click', () => {
      state.slidePresenting = true;
      state.slideAnimNonce++;
      render();
      const ov = document.getElementById('presenter-overlay');
      if (ov && ov.requestFullscreen) {
        ov.requestFullscreen().catch(() => {});
      }
    });
    document.getElementById('btn-sl-pptx').addEventListener('click', async () => {
      try {
        showToast('Building PowerPoint (.pptx) with embedded diagrams & pictures...');
        await SLIDES.exportPptx(state.slides, 'MediSync-Presentation.pptx');
        showToast('Downloaded MediSync-Presentation.pptx');
      } catch (err) {
        showToast('PPTX Export Error: ' + err.message);
      }
    });

    // Presenter HUD Controls
    if (state.slidePresenting) {
      document.getElementById('pres-prev').addEventListener('click', () => {
        state.slideIdx = (state.slideIdx - 1 + total) % total;
        state.slideAnimNonce++;
        render();
      });
      document.getElementById('pres-next').addEventListener('click', () => {
        state.slideIdx = (state.slideIdx + 1) % total;
        state.slideAnimNonce++;
        render();
      });
      document.getElementById('pres-auto').addEventListener('click', () => {
        state.slideAutoPlay = !state.slideAutoPlay;
        clearInterval(state.slideAutoTimer);
        if (state.slideAutoPlay) {
          state.slideAutoTimer = setInterval(() => {
            if (!state.slidePresenting) {
              clearInterval(state.slideAutoTimer);
              return;
            }
            state.slideIdx = (state.slideIdx + 1) % state.slides.length;
            state.slideAnimNonce++;
            render();
          }, 5000);
        }
        render();
      });
      document.getElementById('pres-notes').addEventListener('click', () => {
        state.slideShowNotes = !state.slideShowNotes;
        render();
      });
      document.getElementById('pres-fs').addEventListener('click', () => {
        const ov = document.getElementById('presenter-overlay');
        if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
        else if (ov && ov.requestFullscreen) ov.requestFullscreen().catch(() => {});
      });
      document.getElementById('pres-exit').addEventListener('click', () => {
        state.slidePresenting = false;
        state.slideAutoPlay = false;
        clearInterval(state.slideAutoTimer);
        if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
        render();
      });
    }
  }

  // ---- SECTION 4: CRC CARDS STUDIO ----
  function renderCrc() {
    const layers = ['all', ...new Set(DATA.CRC_CARDS.map((c) => c.layer))];
    const filteredCards = DATA.CRC_CARDS.filter((c) => state.crcLayerFilter === 'all' || c.layer === state.crcLayerFilter);
    const scenario = DATA.CRC_SCENARIOS.find((s) => s.id === state.crcScenarioId) || DATA.CRC_SCENARIOS[0];
    const activeStep = state.crcSimStep >= 0 ? scenario.steps[state.crcSimStep] : null;
    const sheetSvg = UML.buildCrcSheetSvg({ theme: state.theme, includeGrid: state.includeGrid });
    const dims = getSvgDimensions(sheetSvg);

    $main.innerHTML = `
      <div class="section-header no-print">
        <div>
          <h1 class="section-title">CRC (Class-Responsibility-Collaborator) Cards Studio</h1>
          <p class="section-desc">10 domain, controller, routing, and persistence CRC cards with interactive Collaboration Scenario Simulator &amp; High-Res Sheet Export.</p>
        </div>
        <div class="toolbar-group">
          <div class="segmented">
            <button type="button" class="seg-btn ${state.crcView === 'cards' ? 'active' : ''}" data-cview="cards">Index Cards</button>
            <button type="button" class="seg-btn ${state.crcView === 'table' ? 'active' : ''}" data-cview="table">Summary Matrix</button>
          </div>
          <button type="button" class="btn-outline" id="btn-crc-src">Sheet SVG XML</button>
          <button type="button" class="btn-outline" id="btn-crc-svg">Download .svg</button>
          <button type="button" class="btn-primary" id="btn-crc-png">Download ${state.scale}× PNG</button>
        </div>
      </div>

      <div class="sim-bar no-print">
        <div class="toolbar-group">
          <span class="sim-step-badge">CRC COLLABORATION</span>
          <select id="crc-scen-sel" class="select-compact" style="background:#1e293b;color:#fff;border-color:#334155;">
            ${DATA.CRC_SCENARIOS.map((s) => `<option value="${s.id}" ${s.id === state.crcScenarioId ? 'selected' : ''}>${escHtml(s.name)}</option>`).join('')}
          </select>
          <span style="font-size:12.5px;color:#cbd5e1;">
            ${activeStep ? `Step ${state.crcSimStep + 1}/${scenario.steps.length} [${activeStep.card.replace('CRC-', '')}]: ${escHtml(activeStep.action)}` : 'Run scenario to trace how classes collaborate.'}
          </span>
        </div>
        <div class="toolbar-group">
          <button type="button" class="btn-primary" id="crc-sim-next">${state.crcSimStep < 0 ? 'Simulate Scenario' : 'Next Class →'}</button>
          <button type="button" class="btn-outline" id="crc-sim-reset">Reset</button>
        </div>
      </div>

      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px;" class="no-print">
        ${layers
          .map((l) => `<button type="button" class="btn-outline ${state.crcLayerFilter === l ? 'active' : ''}" data-clayer="${escHtml(l)}">${l === 'all' ? 'All Layers (10)' : escHtml(l)}</button>`)
          .join('')}
      </div>

      ${
        state.crcView === 'cards'
          ? `<div class="crc-grid">
              ${filteredCards
                .map((c) => {
                  const isAct = activeStep && activeStep.card === c.id;
                  const isDim = activeStep && activeStep.card !== c.id;
                  return `
                    <article class="crc-card ${isAct ? 'crc-active' : ''} ${isDim ? 'crc-dim' : ''}" data-crc-id="${escHtml(c.id)}">
                      <div class="crc-head">
                        <span class="crc-class-name">${escHtml(c.className)}</span>
                        <span class="crc-layer-tag">${escHtml(c.layer)}</span>
                      </div>
                      <div style="padding:5px 12px;background:#f8fafc;border-bottom:1px solid #e2e8f0;font-size:10.5px;color:#475569;display:flex;justify-content:space-between;">
                        <span>Super: <strong>${escHtml(c.superclass)}</strong></span>
                        <span>Sub: <strong>${escHtml(c.subclasses)}</strong></span>
                      </div>
                      <div class="crc-body">
                        <div class="crc-col">
                          <div class="crc-col-title">Responsibilities</div>
                          <ul class="crc-list">
                            ${c.responsibilities.map((r) => `<li>${escHtml(r)}</li>`).join('')}
                          </ul>
                        </div>
                        <div class="crc-col">
                          <div class="crc-col-title">Collaborators</div>
                          <div style="display:flex;flex-direction:column;gap:5px;">
                            ${c.collaborators.map((col) => `<span class="chip chip-teal">${escHtml(col)}</span>`).join('')}
                          </div>
                        </div>
                      </div>
                    </article>
                  `;
                })
                .join('')}
            </div>`
          : `<div class="card" style="overflow-x:auto;">
              <table class="data-table">
                <thead><tr><th>Class</th><th>Layer</th><th>Superclass</th><th>Responsibilities</th><th>Collaborators</th></tr></thead>
                <tbody>
                  ${filteredCards
                    .map(
                      (c) => `<tr>
                        <td><strong>${escHtml(c.className)}</strong></td>
                        <td><span class="chip">${escHtml(c.layer)}</span></td>
                        <td>${escHtml(c.superclass)}</td>
                        <td><ul style="margin:0;padding-left:16px;">${c.responsibilities.map((r) => `<li>${escHtml(r)}</li>`).join('')}</ul></td>
                        <td>${c.collaborators.map((col) => `<span class="chip chip-teal" style="margin:2px;display:inline-block;">${escHtml(col)}</span>`).join('')}</td>
                      </tr>`
                    )
                    .join('')}
                </tbody>
              </table>
            </div>`
      }
    `;

    document.querySelectorAll('[data-cview]').forEach((b) =>
      b.addEventListener('click', () => {
        state.crcView = b.dataset.cview;
        render();
      })
    );
    document.querySelectorAll('[data-clayer]').forEach((b) =>
      b.addEventListener('click', () => {
        state.crcLayerFilter = b.dataset.clayer;
        render();
      })
    );
    document.getElementById('crc-scen-sel').addEventListener('change', (e) => {
      state.crcScenarioId = e.target.value;
      state.crcSimStep = 0;
      render();
    });
    document.getElementById('crc-sim-next').addEventListener('click', () => {
      state.crcSimStep = (state.crcSimStep + 1) % scenario.steps.length;
      render();
    });
    document.getElementById('crc-sim-reset').addEventListener('click', () => {
      state.crcSimStep = -1;
      render();
    });
    document.getElementById('btn-crc-src').addEventListener('click', () => openSvgModal('medisync-crc-cards.svg', sheetSvg));
    document.getElementById('btn-crc-svg').addEventListener('click', () => {
      SVG.downloadSvgFile('medisync-crc-cards.svg', sheetSvg);
      showToast('Downloaded medisync-crc-cards.svg');
    });
    document.getElementById('btn-crc-png').addEventListener('click', () =>
      exportPng(`medisync-crc-cards-${state.scale}x.png`, sheetSvg, dims.width, dims.height)
    );
  }

  // ---- SECTION 5: UML & SYSTEM ARCHITECTURE ----
  function renderUml() {
    const builders = {
      architecture: { title: 'System Architecture Diagram', fn: UML.buildArchitectureSvg, file: 'medisync-architecture' },
      usecase: { title: 'UML Use Case Diagram', fn: UML.buildUseCaseSvg, file: 'medisync-uml-usecase' },
      class: { title: 'UML Class Diagram', fn: UML.buildClassDiagramSvg, file: 'medisync-uml-class' },
      sequence: { title: 'UML Sequence Diagram (UML S)', fn: UML.buildSequenceSvg, file: 'medisync-uml-sequence' },
      collaboration: { title: 'UML Collaboration Diagram (UML C)', fn: UML.buildCollaborationSvg, file: 'medisync-uml-collaboration' },
    };
    const current = builders[state.umlType] || builders.architecture;
    const svg = current.fn({ theme: state.theme, includeGrid: state.includeGrid });
    const dims = getSvgDimensions(svg);

    $main.innerHTML = `
      <div class="section-header no-print">
        <div>
          <h1 class="section-title">UML &amp; System Architecture Diagrams</h1>
          <p class="section-desc">Every structural &amp; behavioral diagram required across the SRS &amp; Poster: Architecture, Use Case, Class, Sequence (S), and Collaboration (C).</p>
        </div>
        <div class="toolbar-group">
          <div class="segmented">
            ${Object.entries(builders)
              .map(([k, v]) => `<button type="button" class="seg-btn ${state.umlType === k ? 'active' : ''}" data-utype="${k}">${escHtml(v.title.replace(' Diagram', '').replace('UML ', ''))}</button>`)
              .join('')}
          </div>
          <button type="button" class="btn-outline" id="btn-uml-src">SVG XML</button>
          <button type="button" class="btn-outline" id="btn-uml-svg">Download .svg</button>
          <button type="button" class="btn-primary" id="btn-uml-png">Download ${state.scale}× PNG</button>
        </div>
      </div>

      <div class="canvas-panel">
        <div class="canvas-toolbar no-print">
          <span style="font-size:12px;font-weight:700;color:var(--ink);">${escHtml(current.title)} · ${dims.width}×${dims.height} logical → ${Math.round(dims.width * state.scale)}×${Math.round(dims.height * state.scale)}px PNG</span>
          <div class="toolbar-group">
            <button type="button" class="btn-outline" id="uzoom-out">-</button>
            <span style="font-family:var(--font-mono);font-size:12px;min-width:44px;text-align:center;">${Math.round(state.umlZoom * 100)}%</span>
            <button type="button" class="btn-outline" id="uzoom-in">+</button>
            <button type="button" class="btn-outline" id="uzoom-reset">Reset</button>
          </div>
        </div>
        <div class="canvas-viewport">
          <div class="svg-sheet" style="width:${Math.round(dims.width * state.umlZoom)}px;">${svg}</div>
        </div>
      </div>
    `;

    document.querySelectorAll('[data-utype]').forEach((b) =>
      b.addEventListener('click', () => {
        state.umlType = b.dataset.utype;
        render();
      })
    );
    document.getElementById('uzoom-out').addEventListener('click', () => {
      state.umlZoom = Math.max(0.55, +(state.umlZoom - 0.1).toFixed(2));
      render();
    });
    document.getElementById('uzoom-in').addEventListener('click', () => {
      state.umlZoom = Math.min(1.5, +(state.umlZoom + 0.1).toFixed(2));
      render();
    });
    document.getElementById('uzoom-reset').addEventListener('click', () => {
      state.umlZoom = 0.92;
      render();
    });
    document.getElementById('btn-uml-src').addEventListener('click', () => openSvgModal(`${current.file}.svg`, svg));
    document.getElementById('btn-uml-svg').addEventListener('click', () => {
      SVG.downloadSvgFile(`${current.file}.svg`, svg);
      showToast(`Downloaded ${current.file}.svg`);
    });
    document.getElementById('btn-uml-png').addEventListener('click', () =>
      exportPng(`${current.file}-${state.scale}x.png`, svg, dims.width, dims.height)
    );
  }

  // ---- SECTION 6: PROPOSAL & SRS HUB ----
  function renderSrs() {
    const p = DATA.PROPOSAL_SRS;
    const info = DATA.PROJECT_INFO;

    $main.innerHTML = `
      <div class="section-header no-print">
        <div>
          <h1 class="section-title">Project Proposal &amp; SRS Documentation Hub</h1>
          <p class="section-desc">Complete synthesized specifications from the Proposal, SRS, and DFD Reports: Objectives, Literature Review, Feasibility, Features, NFRs, Schema &amp; IEEE References.</p>
        </div>
        <div class="toolbar-group">
          <div class="segmented">
            ${[
              ['overview', 'Proposal & Feasibility'],
              ['features', 'System Features & Interfaces'],
              ['nfr', 'Non-Functional Req.'],
              ['schema', 'MySQL Schema (D1–D5)'],
              ['references', 'Impact & IEEE Refs'],
            ]
              .map(([k, lbl]) => `<button type="button" class="seg-btn ${state.srsTab === k ? 'active' : ''}" data-srstab="${k}">${lbl}</button>`)
              .join('')}
          </div>
          <button type="button" class="btn-amber" id="btn-srs-print">Print / Save PDF</button>
        </div>
      </div>

      ${
        state.srsTab === 'overview'
          ? `
        <div class="grid-2" style="margin-bottom:16px;">
          <div class="card">
            <h2 style="margin:0 0 8px;font-size:15px;">Abstract &amp; Overview</h2>
            <p style="margin:0 0 12px;color:var(--text-muted);">${escHtml(p.abstract)}</p>
            <h3 style="margin:0 0 6px;font-size:13.5px;">Problem Domain</h3>
            <p style="margin:0 0 12px;color:var(--text-muted);">${escHtml(p.problemDomain)}</p>
            <h3 style="margin:0 0 6px;font-size:13.5px;">Motivation</h3>
            <p style="margin:0;color:var(--text-muted);">${escHtml(p.motivation)}</p>
          </div>
          <div class="card">
            <h2 style="margin:0 0 10px;font-size:15px;">6 Core Project Objectives</h2>
            <ol style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:7px;">
              ${p.objectives.map((o) => `<li>${escHtml(o)}</li>`).join('')}
            </ol>
            <div style="margin-top:16px;padding-top:12px;border-top:1px solid var(--border);font-size:12px;color:var(--text-muted);">
              <strong>Tech Stack:</strong> ${escHtml(info.stack)}
            </div>
          </div>
        </div>
        <div class="card" style="margin-bottom:16px;overflow-x:auto;">
          <h2 style="margin:0 0 10px;font-size:15px;">Literature Review Comparison Matrix</h2>
          <table class="data-table">
            <thead><tr><th>System / Model</th><th>Doctor Directory</th><th>Custom Sub-domain</th><th>Digital Prescription</th><th>Assistant Delegation</th><th>Privacy Model</th></tr></thead>
            <tbody>
              ${p.literatureReview
                .map(
                  (r) => `<tr class="${r.system.includes('MediSync') ? 'row-active' : ''}">
                    <td><strong>${escHtml(r.system)}</strong></td>
                    <td>${escHtml(r.directory)}</td>
                    <td>${escHtml(r.subdomain)}</td>
                    <td>${escHtml(r.digitalRx)}</td>
                    <td>${escHtml(r.assistantScope)}</td>
                    <td>${escHtml(r.privacy)}</td>
                  </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
        <div class="grid-3">
          ${p.feasibility
            .map(
              (f) => `<div class="card">
                <div class="insp-kicker">${escHtml(f.type)}</div>
                <p style="font-weight:700;margin:6px 0 8px;">${escHtml(f.summary)}</p>
                <ul style="margin:0;padding-left:16px;font-size:12px;color:var(--text-muted);">${f.details.map((d) => `<li>${escHtml(d)}</li>`).join('')}</ul>
              </div>`
            )
            .join('')}
        </div>`
          : ''
      }

      ${
        state.srsTab === 'features'
          ? `
        <div class="grid-2" style="margin-bottom:16px;">
          ${p.systemFeatures
            .map(
              (sf) => `<div class="card">
                <span class="chip chip-teal">${escHtml(sf.id)} · ${escHtml(sf.priority)}</span>
                <h2 style="margin:8px 0 6px;font-size:15px;">${escHtml(sf.name)}</h2>
                <p style="margin:0 0 6px;font-size:12.5px;"><strong>Stimulus:</strong> ${escHtml(sf.stimulus)}</p>
                <p style="margin:0 0 10px;font-size:12.5px;"><strong>Response:</strong> ${escHtml(sf.response)}</p>
                <div class="insp-label">Functional Requirements</div>
                <ul style="margin:0;padding-left:16px;font-size:12px;color:var(--text-muted);">${sf.requirements.map((r) => `<li>${escHtml(r)}</li>`).join('')}</ul>
              </div>`
            )
            .join('')}
        </div>
        <div class="card">
          <h2 style="margin:0 0 12px;font-size:15px;">External Interface Requirements (SRS Section 4.4)</h2>
          <div class="grid-2">
            <div><strong>User Interfaces:</strong><ul>${p.interfaces.user.map((x) => `<li>${escHtml(x)}</li>`).join('')}</ul></div>
            <div><strong>Hardware Interfaces:</strong><ul>${p.interfaces.hardware.map((x) => `<li>${escHtml(x)}</li>`).join('')}</ul></div>
            <div><strong>Software Interfaces:</strong><ul>${p.interfaces.software.map((x) => `<li>${escHtml(x)}</li>`).join('')}</ul></div>
            <div><strong>Communication Interfaces:</strong><ul>${p.interfaces.communication.map((x) => `<li>${escHtml(x)}</li>`).join('')}</ul></div>
          </div>
        </div>`
          : ''
      }

      ${
        state.srsTab === 'nfr'
          ? `<div class="card">
              <h2 style="margin:0 0 12px;font-size:15px;">Non-Functional Requirements &amp; Quality Targets</h2>
              <table class="data-table">
                <thead><tr><th>Quality Attribute</th><th>Specification &amp; Measurable Target</th></tr></thead>
                <tbody>
                  ${p.nonFunctional.map((n) => `<tr><td><span class="chip chip-teal">${escHtml(n.metric)}</span></td><td>${escHtml(n.target)}</td></tr>`).join('')}
                </tbody>
              </table>
            </div>`
          : ''
      }

      ${
        state.srsTab === 'schema'
          ? `<div class="grid-2">
              ${['D1', 'D2', 'D3', 'D4', 'D5']
                .map((id) => {
                  const d = DATA.DFD_NODES[id];
                  return `<div class="card">
                    <div class="insp-kicker">DATA STORE ${escHtml(d.code)} · TABLES: ${escHtml(d.mysqlTables.join(', '))}</div>
                    <h2 style="margin:4px 0 8px;font-size:15px;">${escHtml(d.title)}</h2>
                    <p style="margin:0 0 10px;font-size:12.5px;color:var(--text-muted);">${escHtml(d.summary)}</p>
                    <div class="pill-list">${d.mysqlColumns.map((c) => `<span class="chip chip-amber">${escHtml(c)}</span>`).join('')}</div>
                  </div>`;
                })
                .join('')}
            </div>`
          : ''
      }

      ${
        state.srsTab === 'references'
          ? `<div class="grid-2">
              <div class="card">
                <h2 style="margin:0 0 8px;font-size:15px;">Social Impact &amp; Benefit</h2>
                <p style="margin:0 0 14px;color:var(--text-muted);">${escHtml(p.socialImpact)}</p>
                <h2 style="margin:0 0 8px;font-size:15px;">Conclusion</h2>
                <p style="margin:0;color:var(--text-muted);">${escHtml(p.conclusion)}</p>
              </div>
              <div class="card">
                <h2 style="margin:0 0 10px;font-size:15px;">IEEE Format References</h2>
                <div style="display:flex;flex-direction:column;gap:10px;font-size:12.5px;">
                  ${p.ieeeReferences.map((r) => `<div style="padding:10px;background:var(--surface-muted);border-radius:8px;border:1px solid var(--border);">${escHtml(r)}</div>`).join('')}
                </div>
              </div>
            </div>`
          : ''
      }
    `;

    document.querySelectorAll('[data-srstab]').forEach((b) =>
      b.addEventListener('click', () => {
        state.srsTab = b.dataset.srstab;
        render();
      })
    );
    document.getElementById('btn-srs-print').addEventListener('click', () => window.print());
  }

  // ---- SECTION 7: UI/UX PROTOTYPE SIMULATOR ----
  function renderPrototype() {
    const sheetSvg = UML.buildPrototypeSheetSvg({ theme: state.theme, includeGrid: state.includeGrid });
    const dims = getSvgDimensions(sheetSvg);
    const syncedTime = new Date().toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    const doctors = [
      { name: 'Dr. A. Rahman, MBBS, FCPS', spec: 'Cardiology', slug: 'drrahman.medisync.com', chamber: 'Dhanmondi, Dhaka', slots: ['5:00 PM', '5:30 PM', '6:00 PM'] },
      { name: 'Dr. Farhana Chowdhury, MD', spec: 'Dermatology', slug: 'drfarhana.medisync.com', chamber: 'Uttara, Dhaka', slots: ['4:30 PM', '5:15 PM', '6:30 PM'] },
      { name: 'Dr. Mahmudul Hasan, FCPS', spec: 'Medicine', slug: 'drmahmud.medisync.com', chamber: 'Mirpur, Dhaka', slots: ['6:00 PM', '6:30 PM', '7:00 PM'] },
    ].filter((d) => {
      if (state.protoSpecialty !== 'All' && d.spec !== state.protoSpecialty) return false;
      if (state.protoSearch && !JSON.stringify(d).toLowerCase().includes(state.protoSearch.toLowerCase())) return false;
      return true;
    });

    $main.innerHTML = `
      <div class="section-header no-print">
        <div>
          <h1 class="section-title">UI/UX Prototype Simulator (3 User Portals)</h1>
          <p class="section-desc">Interactive wireframe simulator demonstrating Patient Discovery, Doctor Wildcard Sub-domain &amp; Auto-Synced Smart Rx, and Assistant Scoped Queue.</p>
        </div>
        <div class="toolbar-group">
          <div class="segmented">
            <button type="button" class="seg-btn ${state.protoRole === 'patient' ? 'active' : ''}" data-prole="patient">1. Patient Portal</button>
            <button type="button" class="seg-btn ${state.protoRole === 'doctor' ? 'active' : ''}" data-prole="doctor">2. Doctor Sub-domain &amp; Rx</button>
            <button type="button" class="seg-btn ${state.protoRole === 'assistant' ? 'active' : ''}" data-prole="assistant">3. Assistant Queue</button>
          </div>
          <button type="button" class="btn-outline" id="btn-proto-svg">Download Wireframes .svg</button>
          <button type="button" class="btn-primary" id="btn-proto-png">Download ${state.scale}× PNG</button>
        </div>
      </div>

      ${
        state.protoRole === 'patient'
          ? `<div class="browser-frame">
              <div class="browser-chrome">
                <div class="browser-dots"><span></span><span></span><span></span></div>
                <div class="browser-url">https://medisync.com/directory?specialty=${encodeURIComponent(state.protoSpecialty)}</div>
              </div>
              <div style="padding:18px;">
                <div style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:16px;">
                  <input type="text" id="proto-q" class="select-compact" value="${escHtml(state.protoSearch)}" placeholder="Search doctor name or chamber..." style="flex:1;min-width:220px;" />
                  <select id="proto-spec" class="select-compact">
                    <option value="All" ${state.protoSpecialty === 'All' ? 'selected' : ''}>All Specialties</option>
                    <option value="Cardiology" ${state.protoSpecialty === 'Cardiology' ? 'selected' : ''}>Cardiology</option>
                    <option value="Dermatology" ${state.protoSpecialty === 'Dermatology' ? 'selected' : ''}>Dermatology</option>
                    <option value="Medicine" ${state.protoSpecialty === 'Medicine' ? 'selected' : ''}>Medicine</option>
                  </select>
                </div>
                <div class="grid-3">
                  ${doctors
                    .map(
                      (d) => `<div class="card">
                        <span class="chip chip-teal">${escHtml(d.spec)}</span>
                        <h3 style="margin:8px 0 4px;">${escHtml(d.name)}</h3>
                        <div style="font-family:var(--font-mono);font-size:11.5px;color:var(--accent);margin-bottom:6px;">${escHtml(d.slug)}</div>
                        <div style="font-size:12px;color:var(--text-muted);margin-bottom:10px;">Chamber: ${escHtml(d.chamber)}</div>
                        <div style="display:flex;flex-wrap:wrap;gap:6px;">
                          ${d.slots
                            .map((sl) => `<button type="button" class="btn-outline ${state.protoBookedSlot === sl ? 'active' : ''}" data-slot="${escHtml(sl)}">${escHtml(sl)}</button>`)
                            .join('')}
                        </div>
                      </div>`
                    )
                    .join('')}
                </div>
                <div style="margin-top:16px;padding:12px 14px;background:var(--accent-tint);border:1px solid #99f6e4;border-radius:8px;font-size:12.5px;">
                  <strong>Double-Booking Guard Active:</strong> Selected slot <strong>${escHtml(state.protoBookedSlot)}</strong> → Assigned Chamber Serial <strong>#07</strong> (Confirmed).
                </div>
              </div>
            </div>`
          : ''
      }

      ${
        state.protoRole === 'doctor'
          ? `<div class="browser-frame">
              <div class="browser-chrome">
                <div class="browser-dots"><span></span><span></span><span></span></div>
                <div class="browser-url">https://drrahman.medisync.com/admin/prescription-generator</div>
              </div>
              <div class="grid-2" style="padding:18px;">
                <div>
                  <h3 style="margin:0 0 10px;">Smart Digital Prescription Builder</h3>
                  <div style="padding:10px;background:var(--amber-soft);border:1px solid #fcd34d;border-radius:8px;font-family:var(--font-mono);font-size:11.5px;margin-bottom:12px;">
                    AUTO-SYNCED SERVER TIME: ${escHtml(syncedTime)}
                  </div>
                  <div style="display:flex;gap:8px;margin-bottom:10px;">
                    <input type="text" id="rx-med-name" class="select-compact" placeholder="Medicine (e.g. Tab. Napa 500mg)" style="flex:1;" />
                    <input type="text" id="rx-med-dose" class="select-compact" placeholder="1+0+1 (5d)" style="width:130px;" />
                    <button type="button" class="btn-primary" id="btn-add-med">+ Add</button>
                  </div>
                  <div style="display:flex;gap:8px;margin-bottom:12px;">
                    <input type="text" id="rx-test-name" class="select-compact" placeholder="Diagnostic Test (e.g. CBC, Chest X-Ray)" style="flex:1;" />
                    <button type="button" class="btn-outline" id="btn-add-test">+ Test</button>
                  </div>
                  <button type="button" class="btn-amber" id="btn-rx-print">Print Physical-Standard Rx (PDF)</button>
                </div>
                <div class="rx-paper">
                  <div style="display:flex;justify-content:space-between;border-bottom:2px solid #0f172a;padding-bottom:8px;margin-bottom:10px;">
                    <div>
                      <strong style="font-size:14px;">Dr. A. Rahman, MBBS, FCPS (Cardiology)</strong>
                      <div style="font-size:11px;color:#475569;">drrahman.medisync.com · Dhanmondi Chamber, Dhaka</div>
                    </div>
                    <div style="text-align:right;font-family:var(--font-mono);font-size:10.5px;">
                      <div>Date: ${escHtml(syncedTime)}</div>
                      <div>Serial: #07 · Encrypted</div>
                    </div>
                  </div>
                  <div style="font-size:12px;margin-bottom:10px;"><strong>Patient:</strong> Nafisa Islam · Age: 29Y · Gender: Female</div>
                  <div style="font-weight:800;font-size:15px;color:var(--accent);margin-bottom:6px;">℞</div>
                  <ol style="margin:0 0 12px;padding-left:18px;">
                    ${state.protoMeds.map((m) => `<li><strong>${escHtml(m.name)}</strong> — ${escHtml(m.dose)} (${escHtml(m.days)})</li>`).join('')}
                  </ol>
                  <div style="font-size:11.5px;"><strong>Diagnostic Tests:</strong> ${state.protoTests.map((t) => `<span class="chip" style="margin-right:4px;">${escHtml(t)}</span>`).join('')}</div>
                </div>
              </div>
            </div>`
          : ''
      }

      ${
        state.protoRole === 'assistant'
          ? `<div class="browser-frame">
              <div class="browser-chrome">
                <div class="browser-dots"><span></span><span></span><span></span></div>
                <div class="browser-url">https://drrahman.medisync.com/assistant/queue</div>
              </div>
              <div style="padding:18px;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
                  <div>
                    <h3 style="margin:0;">Assistant Scoped Appointment Queue</h3>
                    <p style="margin:2px 0 0;font-size:12px;color:var(--text-muted);">Permission Scope from D5: <code>can_manage_appointments = TRUE</code> · <code>can_view_rx = FALSE</code></p>
                  </div>
                  <span class="chip" style="background:#fee2e2;color:#991b1b;border-color:#fca5a5;">Prescription History: LOCKED</span>
                </div>
                <table class="data-table">
                  <thead><tr><th>Serial</th><th>Patient</th><th>Slot</th><th>Status</th><th>Action</th></tr></thead>
                  <tbody>
                    ${state.protoQueue
                      .map(
                        (q, i) => `<tr>
                          <td><strong>${escHtml(q.serial)}</strong></td>
                          <td>${escHtml(q.patient)}</td>
                          <td>${escHtml(q.time)}</td>
                          <td><span class="chip chip-teal">${escHtml(q.status)}</span></td>
                          <td><button type="button" class="btn-outline" data-qcycle="${i}">Cycle Status</button></td>
                        </tr>`
                      )
                      .join('')}
                  </tbody>
                </table>
              </div>
            </div>`
          : ''
      }
    `;

    document.querySelectorAll('[data-prole]').forEach((b) =>
      b.addEventListener('click', () => {
        state.protoRole = b.dataset.prole;
        render();
      })
    );
    document.getElementById('btn-proto-svg').addEventListener('click', () => {
      SVG.downloadSvgFile('medisync-ui-prototype-wireframes.svg', sheetSvg);
      showToast('Downloaded medisync-ui-prototype-wireframes.svg');
    });
    document.getElementById('btn-proto-png').addEventListener('click', () =>
      exportPng(`medisync-ui-prototype-wireframes-${state.scale}x.png`, sheetSvg, dims.width, dims.height)
    );

    if (state.protoRole === 'patient') {
      document.getElementById('proto-q').addEventListener('input', (e) => {
        state.protoSearch = e.target.value;
        render();
      });
      document.getElementById('proto-spec').addEventListener('change', (e) => {
        state.protoSpecialty = e.target.value;
        render();
      });
      document.querySelectorAll('[data-slot]').forEach((b) =>
        b.addEventListener('click', () => {
          state.protoBookedSlot = b.dataset.slot;
          showToast(`Booked slot ${state.protoBookedSlot} (Serial #07)`);
          render();
        })
      );
    } else if (state.protoRole === 'doctor') {
      document.getElementById('btn-add-med').addEventListener('click', () => {
        const name = document.getElementById('rx-med-name').value.trim();
        const dose = document.getElementById('rx-med-dose').value.trim() || '1+0+1';
        if (name) {
          state.protoMeds.push({ name, dose, days: '7 days' });
          render();
        }
      });
      document.getElementById('btn-add-test').addEventListener('click', () => {
        const t = document.getElementById('rx-test-name').value.trim();
        if (t) {
          state.protoTests.push(t);
          render();
        }
      });
      document.getElementById('btn-rx-print').addEventListener('click', () => window.print());
    } else {
      document.querySelectorAll('[data-qcycle]').forEach((b) =>
        b.addEventListener('click', () => {
          const idx = Number(b.dataset.qcycle);
          const order = ['Pending', 'Checked-In', 'In Chamber', 'Completed'];
          const cur = order.indexOf(state.protoQueue[idx].status);
          state.protoQueue[idx].status = order[(cur + 1) % order.length];
          render();
        })
      );
    }
  }

  // ---- SECTION 8: EXPORT ALL CENTER ----
  function renderExports() {
    const items = [
      { id: 'poster', name: 'Academic Poster (36" × 48" Customized)', file: 'medisync-poster-36x48', getSvg: () => POSTER.buildPosterSvg(state.poster, { theme: state.theme, includeGrid: state.includeGrid }) },
      { id: 'dfd0', name: 'DFD Level 0 (Context Diagram)', file: 'medisync-level0-dfd', getSvg: () => SVG.buildDfdSvg(DATA.DFD_SPECS.level0, { theme: state.theme, includeGrid: state.includeGrid, notation: state.dfdNotation }) },
      { id: 'dfd1r', name: 'DFD Level 1 (Lab Report 4-Process Model)', file: 'medisync-level1-labreport-dfd', getSvg: () => SVG.buildDfdSvg(DATA.DFD_SPECS.level1_report, { theme: state.theme, includeGrid: state.includeGrid, notation: state.dfdNotation }) },
      { id: 'dfd1', name: 'DFD Level 1 (Full 6-Process + D1–D5)', file: 'medisync-level1-dfd', getSvg: () => SVG.buildDfdSvg(DATA.DFD_SPECS.level1, { theme: state.theme, includeGrid: state.includeGrid, notation: state.dfdNotation }) },
      { id: 'dfd2a', name: 'DFD Level 2 (Process 3.0 Appointment & Queue)', file: 'medisync-level2-appointment-dfd', getSvg: () => SVG.buildDfdSvg(DATA.DFD_SPECS.level2_appt, { theme: state.theme, includeGrid: state.includeGrid, notation: state.dfdNotation }) },
      { id: 'dfd2r', name: 'DFD Level 2 (Process 4.0 Smart Prescription)', file: 'medisync-level2-prescription-dfd', getSvg: () => SVG.buildDfdSvg(DATA.DFD_SPECS.level2_rx, { theme: state.theme, includeGrid: state.includeGrid, notation: state.dfdNotation }) },
      { id: 'sdlc', name: 'SDLC Agile Workflow Diagram', file: 'medisync-sdlc-workflow', getSvg: () => UML.buildSdlcWorkflowSvg({ theme: state.theme, includeGrid: state.includeGrid }) },
      { id: 'crc', name: 'CRC Cards Full Sheet (10 Classes)', file: 'medisync-crc-cards', getSvg: () => UML.buildCrcSheetSvg({ theme: state.theme, includeGrid: state.includeGrid }) },
      { id: 'arch', name: 'System Architecture Diagram (SRS Fig. 1)', file: 'medisync-architecture', getSvg: () => UML.buildArchitectureSvg({ theme: state.theme, includeGrid: state.includeGrid }) },
      { id: 'uc', name: 'UML Use Case Diagram', file: 'medisync-uml-usecase', getSvg: () => UML.buildUseCaseSvg({ theme: state.theme, includeGrid: state.includeGrid }) },
      { id: 'cls', name: 'UML Class Diagram', file: 'medisync-uml-class', getSvg: () => UML.buildClassDiagramSvg({ theme: state.theme, includeGrid: state.includeGrid }) },
      { id: 'seq', name: 'UML Sequence Diagram (UML S)', file: 'medisync-uml-sequence', getSvg: () => UML.buildSequenceSvg({ theme: state.theme, includeGrid: state.includeGrid }) },
      { id: 'col', name: 'UML Collaboration Diagram (UML C)', file: 'medisync-uml-collaboration', getSvg: () => UML.buildCollaborationSvg({ theme: state.theme, includeGrid: state.includeGrid }) },
      { id: 'proto', name: 'UI/UX Prototype Wireframes Sheet', file: 'medisync-ui-prototype-wireframes', getSvg: () => UML.buildPrototypeSheetSvg({ theme: state.theme, includeGrid: state.includeGrid }) },
    ];

    $main.innerHTML = `
      <div class="section-header no-print">
        <div>
          <h1 class="section-title">High-Resolution Export Center (All 14 Deliverables)</h1>
          <p class="section-desc">Download your edited Poster, DFDs (L0/L1 Report/L1 Full/L2), SDLC, CRC, UML, Architecture, or UI/UX Wireframes in lossless SVG or ${state.scale}× High-Resolution PNG.</p>
        </div>
        <div class="toolbar-group">
          <span class="chip chip-teal">Theme: ${escHtml(SVG.getTheme(state.theme).name)}</span>
          <span class="chip chip-amber">PNG Scale: ${state.scale}×</span>
          <button type="button" class="btn-primary" id="btn-exp-pptx">Download Presentation .pptx</button>
        </div>
      </div>

      <div class="card" style="overflow-x:auto;">
        <table class="data-table">
          <thead><tr><th>Deliverable</th><th>Logical SVG</th><th>PNG Resolution (${state.scale}×)</th><th>Exports</th></tr></thead>
          <tbody>
            ${items
              .map((it, idx) => {
                const d = getSvgDimensions(it.getSvg());
                return `<tr>
                  <td><strong>${escHtml(it.name)}</strong></td>
                  <td><span class="chip">${d.width} × ${d.height}</span></td>
                  <td><span class="chip chip-teal">${Math.round(d.width * state.scale)} × ${Math.round(d.height * state.scale)} px</span></td>
                  <td>
                    <div class="toolbar-group">
                      <button type="button" class="btn-outline" data-exp-src="${idx}">View XML</button>
                      <button type="button" class="btn-outline" data-exp-svg="${idx}">.svg</button>
                      <button type="button" class="btn-primary" data-exp-png="${idx}">High-Res .png</button>
                    </div>
                  </td>
                </tr>`;
              })
              .join('')}
          </tbody>
        </table>
      </div>
    `;

    document.querySelectorAll('[data-exp-src]').forEach((b) =>
      b.addEventListener('click', () => {
        const it = items[Number(b.dataset.expSrc)];
        openSvgModal(`${it.file}.svg`, it.getSvg());
      })
    );
    document.querySelectorAll('[data-exp-svg]').forEach((b) =>
      b.addEventListener('click', () => {
        const it = items[Number(b.dataset.expSvg)];
        SVG.downloadSvgFile(`${it.file}.svg`, it.getSvg());
        showToast(`Downloaded ${it.file}.svg`);
      })
    );
    document.querySelectorAll('[data-exp-png]').forEach((b) =>
      b.addEventListener('click', () => {
        const it = items[Number(b.dataset.expPng)];
        const svg = it.getSvg();
        const d = getSvgDimensions(svg);
        exportPng(`${it.file}-${state.scale}x.png`, svg, d.width, d.height);
      })
    );
    document.getElementById('btn-exp-pptx').addEventListener('click', async () => {
      try {
        showToast('Generating MediSync-Presentation.pptx...');
        await SLIDES.exportPptx(state.slides, 'MediSync-Presentation.pptx');
        showToast('Downloaded MediSync-Presentation.pptx');
      } catch (err) {
        showToast('PPTX Export Error: ' + err.message);
      }
    });
  }

  function render() {
    document.querySelectorAll('.nav-tab').forEach((tab) => {
      tab.classList.toggle('active', tab.dataset.section === state.section);
    });

    switch (state.section) {
      case 'poster':
        renderPoster();
        break;
      case 'slides':
        renderSlides();
        break;
      case 'dfd':
        renderDfd();
        break;
      case 'sdlc':
        renderSdlc();
        break;
      case 'crc':
        renderCrc();
        break;
      case 'uml':
        renderUml();
        break;
      case 'srs':
        renderSrs();
        break;
      case 'prototype':
        renderPrototype();
        break;
      case 'exports':
        renderExports();
        break;
      default:
        renderPoster();
    }
  }

  document.querySelectorAll('.nav-tab').forEach((tab) =>
    tab.addEventListener('click', () => {
      state.section = tab.dataset.section;
      render();
    })
  );
  document.getElementById('brand-home').addEventListener('click', () => {
    state.section = 'poster';
    render();
  });
  document.getElementById('global-theme').addEventListener('change', (e) => {
    state.theme = e.target.value;
    render();
  });
  document.getElementById('global-scale').addEventListener('change', (e) => {
    state.scale = Number(e.target.value);
    render();
  });
  const gridBtn = document.getElementById('btn-global-grid');
  gridBtn.addEventListener('click', () => {
    state.includeGrid = !state.includeGrid;
    gridBtn.classList.toggle('active', state.includeGrid);
    gridBtn.textContent = `Grid ${state.includeGrid ? 'ON' : 'OFF'}`;
    render();
  });

  document.getElementById('modal-close-btn').addEventListener('click', () => $modal.classList.add('hidden'));
  $modal.addEventListener('click', (e) => {
    if (e.target === $modal) $modal.classList.add('hidden');
  });
  document.getElementById('modal-copy-btn').addEventListener('click', async () => {
    await SVG.copyText(modalSvgCache.svg);
    showToast('SVG XML copied to clipboard');
  });
  document.getElementById('modal-download-btn').addEventListener('click', () => {
    SVG.downloadSvgFile(modalSvgCache.filename, modalSvgCache.svg);
    showToast(`Downloaded ${modalSvgCache.filename}`);
  });

  window.addEventListener('keydown', (e) => {
    if (!state.slidePresenting) return;
    if (e.key === 'ArrowRight' || e.key === ' ') {
      e.preventDefault();
      state.slideIdx = (state.slideIdx + 1) % state.slides.length;
      state.slideAnimNonce++;
      render();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      state.slideIdx = (state.slideIdx - 1 + state.slides.length) % state.slides.length;
      state.slideAnimNonce++;
      render();
    } else if (e.key === 'Escape') {
      state.slidePresenting = false;
      state.slideAutoPlay = false;
      clearInterval(state.slideAutoTimer);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      render();
    }
  });

  render();
})();
