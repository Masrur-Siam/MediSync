window.UML_ENGINE = (() => {
  const { CRC_CARDS } = window.MEDISYNC_DATA;
  const { getTheme, esc, wrapText, svgHeader } = window.SVG_ENGINE;

  // 1. SDLC Workflow Diagram (Proposal Fig. 1)
  function buildSdlcWorkflowSvg(opts = {}) {
    const theme = getTheme(opts.theme);
    const includeGrid = opts.includeGrid !== false;
    const activeStep = opts.activeStep || 0; // 1..6 or 0
    const qaFailed = Boolean(opts.qaFailed);
    const W = 1080;
    const H = 680;

    const steps = [
      { id: 1, y: 88, title: '1. Requirement Analysis & SRS', sub: 'Gather Doctor, Patient & Assistant specs' },
      { id: 2, y: 170, title: '2. Database (MySQL) & System Design', sub: 'Normalized schema, DFD L0/L1/L2 & UML models' },
      { id: 3, y: 252, title: '3. Frontend & Backend (PHP) Development', sub: 'HTML/CSS/JS portals + PHP 8 MVC controllers' },
      { id: 4, y: 334, title: '4. Integration of Domain & Prescription Modules', sub: 'Wildcard DNS routing + TCPDF auto-synced Rx' },
    ];

    const step5Active = activeStep === 5;
    const step6Active = activeStep === 6;

    return `${svgHeader(W, H, theme, includeGrid)}
  <text x="44" y="34" font-family="Segoe UI, system-ui, sans-serif" font-size="17" font-weight="700" fill="${theme.ink}">MediSync — Agile System Development Workflow (SDLC)</text>
  <text x="44" y="52" font-family="Segoe UI, system-ui, sans-serif" font-size="11.5" fill="${theme.muted}">Iterative Agile Lifecycle with QA Feedback Loop · Green University of Bangladesh · CSE-308</text>
  <line x1="44" y1="62" x2="${W - 44}" y2="62" stroke="${theme.grid}" stroke-width="1" />

  ${steps
    .map((s) => {
      const isAct = activeStep === s.id;
      return `
      <g data-sdlc-step="${s.id}" style="cursor:pointer;">
        <rect x="300" y="${s.y}" width="440" height="54" rx="8" fill="${isAct ? theme.accentSoft : '#FFFFFF'}" stroke="${isAct ? theme.accent : theme.ink}" stroke-width="${isAct ? 2.6 : 1.6}" />
        <text x="520" y="${s.y + 23}" text-anchor="middle" font-family="Segoe UI, system-ui, sans-serif" font-size="13.5" font-weight="700" fill="${theme.ink}">${esc(s.title)}</text>
        <text x="520" y="${s.y + 41}" text-anchor="middle" font-family="Segoe UI, system-ui, sans-serif" font-size="10.5" fill="${theme.muted}">${esc(s.sub)}</text>
      </g>
      <line x1="520" y1="${s.y + 54}" x2="520" y2="${s.y + 82}" stroke="${theme.arrow}" stroke-width="1.8" marker-end="url(#arr-dark)" />
    `;
    })
    .join('')}

  <!-- Step 5 Diamond: Testing & QA Passed? -->
  <g data-sdlc-step="5" style="cursor:pointer;">
    <polygon points="520,416 690,478 520,540 350,478" fill="${step5Active ? (qaFailed ? '#FEE2E2' : theme.accentSoft) : '#ECFDF5'}" stroke="${step5Active ? (qaFailed ? '#DC2626' : theme.accent) : theme.accent}" stroke-width="${step5Active ? 2.8 : 1.8}" />
    <text x="520" y="473" text-anchor="middle" font-family="Segoe UI, system-ui, sans-serif" font-size="13" font-weight="700" fill="${theme.ink}">5. Testing &amp; QA Passed?</text>
    <text x="520" y="492" text-anchor="middle" font-family="Segoe UI, system-ui, sans-serif" font-size="10" fill="${theme.muted}">Privacy, Double-Booking &amp; &lt;5s PDF</text>
  </g>

  <!-- No Loop back to Step 3 -->
  <path d="M 690 478 H 845 V 279 H 740" fill="none" stroke="${qaFailed ? '#DC2626' : theme.arrow}" stroke-width="${qaFailed ? 2.6 : 1.8}" marker-end="url(#arr-dark)" />
  <rect x="752" y="466" width="84" height="22" rx="4" fill="${qaFailed ? '#FEE2E2' : '#FFFFFF'}" stroke="${qaFailed ? '#DC2626' : theme.grid}" stroke-width="1" />
  <text x="794" y="481" text-anchor="middle" font-family="Segoe UI, system-ui, sans-serif" font-size="11" font-weight="700" fill="${qaFailed ? '#B91C1C' : theme.ink}">No (Iterate)</text>

  <!-- Yes -> Step 6 -->
  <line x1="520" y1="540" x2="520" y2="578" stroke="${theme.accent}" stroke-width="2" marker-end="url(#arr-accent)" />
  <rect x="530" y="546" width="46" height="20" rx="4" fill="#FFFFFF" />
  <text x="553" y="560" text-anchor="middle" font-family="Segoe UI, system-ui, sans-serif" font-size="11" font-weight="700" fill="${theme.accent}">Yes</text>

  <!-- Step 6 Deployment & Handover -->
  <g data-sdlc-step="6" style="cursor:pointer;">
    <rect x="320" y="578" width="400" height="58" rx="10" fill="${step6Active ? theme.accent : theme.headerBg}" stroke="${theme.ink}" stroke-width="1.8" />
    <text x="520" y="604" text-anchor="middle" font-family="Segoe UI, system-ui, sans-serif" font-size="14" font-weight="700" fill="#FFFFFF">6. Deployment &amp; Handover</text>
    <text x="520" y="622" text-anchor="middle" font-family="Segoe UI, system-ui, sans-serif" font-size="10.5" fill="${theme.headerSub}">LAMP / VPS Wildcard DNS · Live Chamber Production</text>
  </g>
</svg>`;
  }

  // 2. System Architecture Diagram (SRS Fig. 1)
  function buildArchitectureSvg(opts = {}) {
    const theme = getTheme(opts.theme);
    const includeGrid = opts.includeGrid !== false;
    const W = 1200;
    const H = 680;
    return `${svgHeader(W, H, theme, includeGrid)}
  <text x="44" y="34" font-family="Segoe UI, system-ui, sans-serif" font-size="17" font-weight="700" fill="${theme.ink}">MediSync — System Architecture Diagram</text>
  <text x="44" y="52" font-family="Segoe UI, system-ui, sans-serif" font-size="11.5" fill="${theme.muted}">Three-Role Client Layer · Centralized SaaS Hub · Wildcard DNS &amp; MySQL 8.x Persistence</text>
  <line x1="44" y1="62" x2="${W - 44}" y2="62" stroke="${theme.grid}" stroke-width="1" />

  <!-- Top User Actors -->
  ${[
    { x: 140, title: 'Patient', sub: 'Search & Book / View Rx', flow: 'search & book' },
    { x: 490, title: 'Doctor', sub: 'Admin Panel & Prescribe', flow: 'consult & prescribe' },
    { x: 840, title: 'Assistant', sub: 'Scoped Queue Control', flow: 'manage schedule' },
  ]
    .map(
      (a) => `
    <rect x="${a.x}" y="94" width="220" height="66" rx="8" fill="${theme.entityBg}" stroke="${theme.entityBorder}" stroke-width="1.8" />
    <text x="${a.x + 110}" y="123" text-anchor="middle" font-family="Segoe UI, system-ui, sans-serif" font-size="15" font-weight="700" fill="${theme.ink}">${esc(a.title)}</text>
    <text x="${a.x + 110}" y="143" text-anchor="middle" font-family="Segoe UI, system-ui, sans-serif" font-size="10.5" fill="${theme.muted}">${esc(a.sub)}</text>
    <line x1="${a.x + 110}" y1="160" x2="${a.x + 110}" y2="224" stroke="${theme.arrow}" stroke-width="1.8" marker-end="url(#arr-dark)" />
    <rect x="${a.x + 42}" y="178" width="136" height="20" rx="4" fill="#FFFFFF" />
    <text x="${a.x + 110}" y="192" text-anchor="middle" font-family="Segoe UI, system-ui, sans-serif" font-size="10.5" font-style="italic" fill="${theme.accent}">${esc(a.flow)}</text>
  `
    )
    .join('')}

  <!-- Central Hub -->
  <rect x="110" y="224" width="980" height="86" rx="12" fill="${theme.accentSoft}" stroke="${theme.accent}" stroke-width="2.2" />
  <text x="600" y="260" text-anchor="middle" font-family="Segoe UI, system-ui, sans-serif" font-size="17" font-weight="800" fill="${theme.ink}">MediSync Platform (Central SaaS Hub · PHP 8 MVC)</text>
  <text x="600" y="284" text-anchor="middle" font-family="Segoe UI, system-ui, sans-serif" font-size="11.5" fill="${theme.muted}">Role-Based Authentication · Session Isolation · HTTPS · TCPDF / DomPDF Engine</text>

  <!-- 4 Core System Modules -->
  ${[
    { x: 110, title: 'Doctor Directory', title2: '& Search', sub: 'Category & Slot Filter (<2s)' },
    { x: 365, title: 'Appointment', title2: 'Booking', sub: 'Double-Booking Lock & Serials' },
    { x: 620, title: 'Digital Prescription', title2: 'Generation', sub: 'Auto Date/Time & Print (<5s)' },
    { x: 875, title: 'Subdomain Routing', title2: '(Wildcard DNS)', sub: 'drname.medisync.com Isolation' },
  ]
    .map(
      (m) => `
    <line x1="${m.x + 107}" y1="310" x2="${m.x + 107}" y2="366" stroke="${theme.arrow}" stroke-width="1.8" marker-end="url(#arr-dark)" />
    <rect x="${m.x}" y="366" width="215" height="98" rx="10" fill="#FFFFFF" stroke="${theme.accent}" stroke-width="1.8" />
    <text x="${m.x + 107}" y="398" text-anchor="middle" font-family="Segoe UI, system-ui, sans-serif" font-size="13.5" font-weight="700" fill="${theme.ink}">${esc(m.title)}</text>
    <text x="${m.x + 107}" y="418" text-anchor="middle" font-family="Segoe UI, system-ui, sans-serif" font-size="13.5" font-weight="700" fill="${theme.ink}">${esc(m.title2)}</text>
    <text x="${m.x + 107}" y="445" text-anchor="middle" font-family="Segoe UI, system-ui, sans-serif" font-size="10" fill="${theme.muted}">${esc(m.sub)}</text>
    <line x1="${m.x + 107}" y1="464" x2="${m.x + 107}" y2="528" stroke="${theme.arrow}" stroke-width="1.8" marker-end="url(#arr-dark)" />
  `
    )
    .join('')}

  <!-- MySQL Database Layer -->
  <rect x="110" y="528" width="980" height="96" rx="12" fill="${theme.storeBg}" stroke="${theme.storeBorder}" stroke-width="2.2" />
  <text x="600" y="564" text-anchor="middle" font-family="Segoe UI, system-ui, sans-serif" font-size="16" font-weight="800" fill="${theme.storeText}">MySQL 8.x Relational Database</text>
  <text x="600" y="590" text-anchor="middle" font-family="Consolas, monospace" font-size="11.5" fill="${theme.ink}">users · doctors · specialties · chamber_schedules · appointments · prescriptions · assistant_permissions</text>
</svg>`;
  }

  // 3. UML Use Case Diagram
  function buildUseCaseSvg(opts = {}) {
    const theme = getTheme(opts.theme);
    const includeGrid = opts.includeGrid !== false;
    const W = 1220;
    const H = 740;

    function stickActor(x, y, label, sub) {
      return `
        <g>
          <circle cx="${x}" cy="${y}" r="16" fill="#FFFFFF" stroke="${theme.ink}" stroke-width="2" />
          <line x1="${x}" y1="${y + 16}" x2="${x}" y2="${y + 56}" stroke="${theme.ink}" stroke-width="2" />
          <line x1="${x - 24}" y1="${y + 30}" x2="${x + 24}" y2="${y + 30}" stroke="${theme.ink}" stroke-width="2" />
          <line x1="${x}" y1="${y + 56}" x2="${x - 20}" y2="${y + 84}" stroke="${theme.ink}" stroke-width="2" />
          <line x1="${x}" y1="${y + 56}" x2="${x + 20}" y2="${y + 84}" stroke="${theme.ink}" stroke-width="2" />
          <text x="${x}" y="${y + 105}" text-anchor="middle" font-family="Segoe UI, system-ui, sans-serif" font-size="14" font-weight="700" fill="${theme.ink}">${label}</text>
          <text x="${x}" y="${y + 122}" text-anchor="middle" font-family="Segoe UI, system-ui, sans-serif" font-size="10" fill="${theme.muted}">${sub}</text>
        </g>
      `;
    }

    const useCases = [
      { id: 'UC1', cx: 480, cy: 130, rx: 125, ry: 28, text: 'Search Doctor Directory' },
      { id: 'UC2', cx: 480, cy: 215, rx: 125, ry: 28, text: 'Book Chamber Appointment' },
      { id: 'UC3', cx: 480, cy: 300, rx: 125, ry: 28, text: 'View Private Prescription History' },
      { id: 'UC4', cx: 790, cy: 165, rx: 120, ry: 28, text: 'Authenticate & Verify Role' },
      { id: 'UC5', cx: 520, cy: 405, rx: 130, ry: 28, text: 'Manage Profile & Sub-domain' },
      { id: 'UC6', cx: 520, cy: 495, rx: 135, ry: 28, text: 'Generate Smart Digital Rx' },
      { id: 'UC7', cx: 810, cy: 495, rx: 118, ry: 28, text: 'Auto-Sync Date/Time & Print' },
      { id: 'UC8', cx: 520, cy: 585, rx: 130, ry: 28, text: 'Delegate Assistant Access' },
      { id: 'UC9', cx: 770, cy: 645, rx: 130, ry: 28, text: 'Manage Appointment Queue' },
    ];

    return `${svgHeader(W, H, theme, includeGrid)}
  <text x="44" y="34" font-family="Segoe UI, system-ui, sans-serif" font-size="17" font-weight="700" fill="${theme.ink}">MediSync — UML Use Case Diagram</text>
  <text x="44" y="52" font-family="Segoe UI, system-ui, sans-serif" font-size="11.5" fill="${theme.muted}">Actors (Patient, Doctor, Assistant) · System Boundary · &lt;&lt;include&gt;&gt; Dependencies</text>
  <line x1="44" y1="62" x2="${W - 44}" y2="62" stroke="${theme.grid}" stroke-width="1" />

  <!-- System Boundary -->
  <rect x="260" y="80" width="700" height="625" rx="14" fill="#FFFFFF" stroke="${theme.accent}" stroke-width="2.2" />
  <rect x="430" y="70" width="360" height="22" rx="6" fill="#FFFFFF" stroke="${theme.accent}" stroke-width="1.4" />
  <text x="610" y="85" text-anchor="middle" font-family="Segoe UI, system-ui, sans-serif" font-size="12.5" font-weight="800" fill="${theme.accent}">MediSync Live Chamber Smart Prescription Hub</text>

  <!-- Actors -->
  ${stickActor(125, 210, 'Patient', 'Public / Registered')}
  ${stickActor(1095, 220, 'Doctor', 'Chamber Owner')}
  ${stickActor(1095, 530, 'Assistant', 'Limited Scope')}

  <!-- Associations -->
  <line x1="150" y1="240" x2="355" y2="130" stroke="${theme.arrow}" stroke-width="1.5" />
  <line x1="150" y1="245" x2="355" y2="215" stroke="${theme.arrow}" stroke-width="1.5" />
  <line x1="150" y1="255" x2="355" y2="300" stroke="${theme.arrow}" stroke-width="1.5" />

  <line x1="1070" y1="245" x2="910" y2="165" stroke="${theme.arrow}" stroke-width="1.5" />
  <line x1="1070" y1="255" x2="650" y2="405" stroke="${theme.arrow}" stroke-width="1.5" />
  <line x1="1070" y1="265" x2="655" y2="495" stroke="${theme.arrow}" stroke-width="1.5" />
  <line x1="1070" y1="275" x2="650" y2="585" stroke="${theme.arrow}" stroke-width="1.5" />

  <line x1="1070" y1="555" x2="900" y2="645" stroke="${theme.arrow}" stroke-width="1.5" />
  <line x1="1070" y1="540" x2="910" y2="175" stroke="${theme.arrow}" stroke-width="1.2" stroke-dasharray="4 3" />

  <!-- Include Dashed Dependencies -->
  <line x1="605" y1="215" x2="670" y2="175" stroke="${theme.accent}" stroke-width="1.4" stroke-dasharray="5 3" marker-end="url(#arr-accent)" />
  <rect x="606" y="176" width="76" height="15" rx="3" fill="#FFFFFF" />
  <text x="644" y="187" text-anchor="middle" font-family="Consolas, monospace" font-size="9" font-weight="700" fill="${theme.accent}">&lt;&lt;include&gt;&gt;</text>

  <line x1="605" y1="300" x2="730" y2="192" stroke="${theme.accent}" stroke-width="1.4" stroke-dasharray="5 3" marker-end="url(#arr-accent)" />
  <rect x="644" y="236" width="76" height="15" rx="3" fill="#FFFFFF" />
  <text x="682" y="247" text-anchor="middle" font-family="Consolas, monospace" font-size="9" font-weight="700" fill="${theme.accent}">&lt;&lt;include&gt;&gt;</text>

  <line x1="655" y1="495" x2="692" y2="495" stroke="${theme.accent}" stroke-width="1.4" stroke-dasharray="5 3" marker-end="url(#arr-accent)" />
  <rect x="640" y="468" width="66" height="14" rx="3" fill="#FFFFFF" />
  <text x="673" y="479" text-anchor="middle" font-family="Consolas, monospace" font-size="8.5" font-weight="700" fill="${theme.accent}">&lt;&lt;include&gt;&gt;</text>

  <!-- Use Case Ovals -->
  ${useCases
    .map(
      (u) => `
    <g>
      <ellipse cx="${u.cx}" cy="${u.cy}" rx="${u.rx}" ry="${u.ry}" fill="${theme.accentSoft}" stroke="${theme.accent}" stroke-width="1.7" />
      <text x="${u.cx}" y="${u.cy + 4}" text-anchor="middle" font-family="Segoe UI, system-ui, sans-serif" font-size="11.5" font-weight="700" fill="${theme.ink}">${esc(u.text)}</text>
    </g>
  `
    )
    .join('')}
</svg>`;
  }

  // 4. UML Class Diagram
  function buildClassDiagramSvg(opts = {}) {
    const theme = getTheme(opts.theme);
    const includeGrid = opts.includeGrid !== false;
    const W = 1320;
    const H = 800;

    function classBox(x, y, w, name, stereo, attrs, meths) {
      const headH = stereo ? 40 : 28;
      const attrH = attrs.length * 16 + 10;
      const methH = meths.length * 16 + 10;
      const totalH = headH + attrH + methH;
      return `
        <g>
          <rect x="${x + 3}" y="${y + 3}" width="${w}" height="${totalH}" rx="4" fill="${theme.shadow}" />
          <rect x="${x}" y="${y}" width="${w}" height="${totalH}" rx="4" fill="#FFFFFF" stroke="${theme.ink}" stroke-width="1.6" />
          <rect x="${x}" y="${y}" width="${w}" height="${headH}" rx="4" fill="${theme.accentSoft}" stroke="${theme.ink}" stroke-width="1.2" />
          ${stereo ? `<text x="${x + w / 2}" y="${y + 14}" text-anchor="middle" font-family="Consolas, monospace" font-size="9.5" fill="${theme.accent}">&lt;&lt;${stereo}&gt;&gt;</text>` : ''}
          <text x="${x + w / 2}" y="${y + (stereo ? 31 : 19)}" text-anchor="middle" font-family="Segoe UI, system-ui, sans-serif" font-size="13" font-weight="800" fill="${theme.ink}">${esc(name)}</text>
          ${attrs.map((a, i) => `<text x="${x + 10}" y="${y + headH + 15 + i * 16}" font-family="Consolas, monospace" font-size="10.2" fill="${theme.ink}">${esc(a)}</text>`).join('')}
          <line x1="${x}" y1="${y + headH + attrH}" x2="${x + w}" y2="${y + headH + attrH}" stroke="${theme.ink}" stroke-width="1.2" />
          ${meths.map((m, i) => `<text x="${x + 10}" y="${y + headH + attrH + 15 + i * 16}" font-family="Consolas, monospace" font-size="10.2" fill="${theme.accent}">${esc(m)}</text>`).join('')}
        </g>
      `;
    }

    return `${svgHeader(W, H, theme, includeGrid)}
  <text x="44" y="34" font-family="Segoe UI, system-ui, sans-serif" font-size="17" font-weight="700" fill="${theme.ink}">MediSync — UML Class Diagram</text>
  <text x="44" y="52" font-family="Segoe UI, system-ui, sans-serif" font-size="11.5" fill="${theme.muted}">Domain Entities, Inheritance (User → Patient / Doctor / Assistant) &amp; Multiplicities</text>
  <line x1="44" y1="62" x2="${W - 44}" y2="62" stroke="${theme.grid}" stroke-width="1" />

  <!-- Connectors -->
  <line x1="660" y1="226" x2="660" y2="274" stroke="${theme.ink}" stroke-width="1.6" />
  <line x1="205" y1="274" x2="1115" y2="274" stroke="${theme.ink}" stroke-width="1.6" />
  <line x1="205" y1="274" x2="205" y2="310" stroke="${theme.ink}" stroke-width="1.6" />
  <line x1="660" y1="274" x2="660" y2="310" stroke="${theme.ink}" stroke-width="1.6" />
  <line x1="1115" y1="274" x2="1115" y2="310" stroke="${theme.ink}" stroke-width="1.6" />
  <!-- Inheritance hollow triangle -->
  <polygon points="660,226 651,242 669,242" fill="#FFFFFF" stroke="${theme.ink}" stroke-width="1.6" />

  <!-- Associations -->
  <line x1="205" y1="454" x2="205" y2="535" stroke="${theme.arrow}" stroke-width="1.6" />
  <line x1="340" y1="600" x2="520" y2="600" stroke="${theme.arrow}" stroke-width="1.6" />
  <line x1="660" y1="472" x2="660" y2="535" stroke="${theme.arrow}" stroke-width="1.6" />
  <line x1="795" y1="600" x2="960" y2="600" stroke="${theme.arrow}" stroke-width="1.6" />
  <line x1="815" y1="390" x2="985" y2="390" stroke="${theme.arrow}" stroke-width="1.6" />

  <text x="215" y="518" font-family="Consolas, monospace" font-size="10" fill="${theme.muted}">1 .. *</text>
  <text x="415" y="590" font-family="Consolas, monospace" font-size="10" fill="${theme.muted}">1 → 0..*</text>
  <text x="670" y="518" font-family="Consolas, monospace" font-size="10" fill="${theme.muted}">1 issues 0..*</text>
  <text x="865" y="590" font-family="Consolas, monospace" font-size="10" fill="${theme.muted}">1 contains 1..*</text>
  <text x="900" y="380" text-anchor="middle" font-family="Consolas, monospace" font-size="10" fill="${theme.muted}">1 delegates 0..*</text>

  ${classBox(520, 82, 280, 'User', 'abstract', ['- userId: int', '- fullName: string', '- emailOrPhone: string', '- passwordHash: string', '- role: enum(patient|doctor|assistant)'], ['+ login(creds): Session', '+ verifyOwnership(): bool'])}

  ${classBox(70, 310, 270, 'Patient', 'entity', ['- patientId: int', '- medicalHistoryNote: text'], ['+ searchDoctors(specialty)', '+ bookAppointment(slot)', '+ viewPrivateRx(): List<Rx>'])}

  ${classBox(505, 310, 310, 'Doctor', 'entity', ['- doctorId: int', '- specialty: string', '- subdomainSlug: string (unique)', '- chamberSchedule: json'], ['+ configureSubdomain(slug)', '+ generatePrescription(appt)', '+ createAssistant(rules)'])}

  ${classBox(985, 310, 260, 'Assistant', 'entity', ['- assistantId: int', '- doctorId: int (FK)', '- canViewRx: bool = false'], ['+ viewDailyQueue()', '+ updateBookingStatus()'])}

  ${classBox(70, 535, 270, 'Appointment', 'entity', ['- appointmentId: int', '- visitDate: date', '- serialNo: int', '- status: enum'], ['+ preventDoubleBooking()', '+ assignSerial(): int'])}

  ${classBox(520, 535, 275, 'Prescription', 'entity', ['- rxId: int', '- appointmentId: int (FK)', '- syncedTimestamp: datetime', '- encryptedPayload: blob'], ['+ autoSyncDateTime()', '+ renderPrintPDF(): PDF'])}

  ${classBox(960, 535, 285, 'PrescriptionItem', 'value', ['- itemId: int', '- type: enum(medicine|test)', '- name: string', '- dosageSchedule: string'], ['+ validateDosage(): bool', '+ formatPrintLine(): string'])}
</svg>`;
  }

  // 5. UML Sequence Diagram (UML S)
  function buildSequenceSvg(opts = {}) {
    const theme = getTheme(opts.theme);
    const includeGrid = opts.includeGrid !== false;
    const W = 1280;
    const H = 740;

    const lifelines = [
      { x: 110, label: 'Patient' },
      { x: 300, label: 'Portal UI' },
      { x: 490, label: 'SubdomainRouter' },
      { x: 690, label: 'AppointmentMgr' },
      { x: 900, label: 'Doctor / RxEngine' },
      { x: 1120, label: 'MySQL DB' },
    ];

    const msgs = [
      { y: 155, from: 0, to: 1, text: '1: searchDoctors(specialty, location)', type: 'sync' },
      { y: 195, from: 1, to: 5, text: '2: SELECT doctors WHERE specialty=? (<2s)', type: 'sync' },
      { y: 235, from: 5, to: 1, text: '3: matchingDoctorList + subdomainSlugs', type: 'ret' },
      { y: 275, from: 0, to: 2, text: '4: GET drname.medisync.com', type: 'sync' },
      { y: 315, from: 2, to: 5, text: '5: resolveSlug(drname) → doctorId', type: 'sync' },
      { y: 360, from: 0, to: 3, text: '6: requestBooking(doctorId, slot)', type: 'sync' },
      { y: 400, from: 3, to: 5, text: '7: lockSlot & INSERT appointment (D3)', type: 'sync' },
      { y: 440, from: 5, to: 0, text: '8: confirmBooking(serialNo = #07)', type: 'ret' },
      { y: 495, from: 4, to: 4, text: '9: composeRx(meds, tests) + autoSyncDateTime()', type: 'self' },
      { y: 545, from: 4, to: 5, text: '10: saveEncryptedRx(D4)', type: 'sync' },
      { y: 590, from: 4, to: 0, text: '11: generatePrintPDF(<5s) & unlock private portal', type: 'ret' },
    ];

    return `${svgHeader(W, H, theme, includeGrid)}
  <text x="44" y="34" font-family="Segoe UI, system-ui, sans-serif" font-size="17" font-weight="700" fill="${theme.ink}">MediSync — UML Sequence Diagram (End-to-End Discovery, Booking &amp; Smart Rx)</text>
  <text x="44" y="52" font-family="Segoe UI, system-ui, sans-serif" font-size="11.5" fill="${theme.muted}">Lifelines &amp; Chronological Message Passing across PHP 8 Controllers and MySQL 8.x</text>
  <line x1="44" y1="62" x2="${W - 44}" y2="62" stroke="${theme.grid}" stroke-width="1" />

  ${lifelines
    .map(
      (l) => `
    <rect x="${l.x - 74}" y="82" width="148" height="36" rx="6" fill="${theme.entityBg}" stroke="${theme.accent}" stroke-width="1.8" />
    <text x="${l.x}" y="104" text-anchor="middle" font-family="Segoe UI, system-ui, sans-serif" font-size="12" font-weight="700" fill="${theme.ink}">${esc(l.label)}</text>
    <line x1="${l.x}" y1="118" x2="${l.x}" y2="690" stroke="#94A3B8" stroke-width="1.5" stroke-dasharray="6 4" />
  `
    )
    .join('')}

  <!-- Activation Bars -->
  <rect x="294" y="150" width="12" height="100" fill="${theme.accentSoft}" stroke="${theme.accent}" stroke-width="1.2" />
  <rect x="684" y="355" width="12" height="95" fill="${theme.accentSoft}" stroke="${theme.accent}" stroke-width="1.2" />
  <rect x="894" y="485" width="12" height="120" fill="${theme.accentSoft}" stroke="${theme.accent}" stroke-width="1.2" />

  ${msgs
    .map((m) => {
      const x1 = lifelines[m.from].x;
      const x2 = lifelines[m.to].x;
      if (m.type === 'self') {
        return `
          <path d="M ${x1 + 6} ${m.y} H ${x1 + 68} V ${m.y + 24} H ${x1 + 6}" fill="none" stroke="${theme.accent}" stroke-width="1.7" marker-end="url(#arr-accent)" />
          <rect x="${x1 + 74}" y="${m.y - 2}" width="250" height="22" rx="4" fill="#FFFFFF" />
          <text x="${x1 + 80}" y="${m.y + 13}" font-family="Consolas, monospace" font-size="10.5" font-weight="700" fill="${theme.accent}">${esc(m.text)}</text>
        `;
      }
      const mid = (x1 + x2) / 2;
      const dash = m.type === 'ret' ? 'stroke-dasharray="5 3"' : '';
      return `
        <line x1="${x1}" y1="${m.y}" x2="${x2}" y2="${m.y}" stroke="${m.type === 'ret' ? theme.muted : theme.ink}" stroke-width="1.6" ${dash} marker-end="url(#${m.type === 'ret' ? 'arr-open' : 'arr-dark'})" />
        <rect x="${mid - 140}" y="${m.y - 19}" width="280" height="16" rx="3" fill="#FFFFFF" fill-opacity="0.95" />
        <text x="${mid}" y="${m.y - 7}" text-anchor="middle" font-family="Consolas, monospace" font-size="10.5" font-weight="600" fill="${theme.ink}">${esc(m.text)}</text>
      `;
    })
    .join('')}
</svg>`;
  }

  // 6. UML Collaboration / Communication Diagram (UML C)
  function buildCollaborationSvg(opts = {}) {
    const theme = getTheme(opts.theme);
    const includeGrid = opts.includeGrid !== false;
    const W = 1220;
    const H = 680;

    const objs = [
      { id: 'P', x: 70, y: 260, w: 160, h: 64, name: ':Patient', sub: 'Browser Client' },
      { id: 'SR', x: 350, y: 110, w: 185, h: 64, name: ':SubdomainRouter', sub: 'Wildcard DNS' },
      { id: 'AM', x: 350, y: 260, w: 185, h: 64, name: ':AppointmentMgr', sub: 'Queue & Lock' },
      { id: 'AP', x: 350, y: 470, w: 185, h: 64, name: ':AssistantPanel', sub: 'can_view_rx=FALSE' },
      { id: 'RX', x: 710, y: 260, w: 185, h: 64, name: ':PrescriptionEngine', sub: 'Auto Date/Time + PDF' },
      { id: 'DR', x: 990, y: 260, w: 165, h: 64, name: ':Doctor', sub: 'Admin & Prescriber' },
      { id: 'DB', x: 710, y: 470, w: 185, h: 64, name: ':MySQLGateway', sub: 'D1 – D5 Stores' },
    ];

    const links = [
      { x1: 230, y1: 275, x2: 350, y2: 145, lx: 255, ly: 190, label: '1: resolve(drname)' },
      { x1: 230, y1: 292, x2: 350, y2: 292, lx: 290, ly: 276, label: '2: bookSlot(date)' },
      { x1: 442, y1: 324, x2: 710, y2: 495, lx: 560, ly: 392, label: '3: lockSlot(D3) → Serial' },
      { x1: 442, y1: 470, x2: 442, y2: 324, lx: 382, ly: 405, label: '4: updateQueue()' },
      { x1: 990, y1: 292, x2: 895, y2: 292, lx: 942, ly: 270, label: '5: writeRx()' },
      { x1: 802, y1: 324, x2: 802, y2: 470, lx: 802, ly: 400, label: '6: encryptSave(D4)' },
      { x1: 710, y1: 292, x2: 535, y2: 292, lx: 622, ly: 274, label: '7: visitInfo()' },
    ];

    return `${svgHeader(W, H, theme, includeGrid)}
  <text x="44" y="34" font-family="Segoe UI, system-ui, sans-serif" font-size="17" font-weight="700" fill="${theme.ink}">MediSync — UML Collaboration (Communication) Diagram</text>
  <text x="44" y="52" font-family="Segoe UI, system-ui, sans-serif" font-size="11.5" fill="${theme.muted}">Structural Object Links &amp; Numbered Collaboration Sequence</text>
  <line x1="44" y1="62" x2="${W - 44}" y2="62" stroke="${theme.grid}" stroke-width="1" />

  ${links
    .map(
      (lk) => `
    <line x1="${lk.x1}" y1="${lk.y1}" x2="${lk.x2}" y2="${lk.y2}" stroke="${theme.arrow}" stroke-width="1.8" />
    <rect x="${lk.lx - 72}" y="${lk.ly - 12}" width="144" height="20" rx="4" fill="#FFFFFF" stroke="${theme.grid}" stroke-width="0.9" />
    <text x="${lk.lx}" y="${lk.ly + 2}" text-anchor="middle" font-family="Consolas, monospace" font-size="10" font-weight="700" fill="${theme.accent}">${esc(lk.label)}</text>
  `
    )
    .join('')}

  ${objs
    .map(
      (o) => `
    <rect x="${o.x + 3}" y="${o.y + 3}" width="${o.w}" height="${o.h}" rx="7" fill="${theme.shadow}" />
    <rect x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}" rx="7" fill="${o.id === 'DB' ? theme.storeBg : '#FFFFFF'}" stroke="${o.id === 'DB' ? theme.storeBorder : theme.accent}" stroke-width="2" />
    <text x="${o.x + o.w / 2}" y="${o.y + 28}" text-anchor="middle" font-family="Consolas, monospace" font-size="13" font-weight="700" fill="${theme.ink}" text-decoration="underline">${esc(o.name)}</text>
    <text x="${o.x + o.w / 2}" y="${o.y + 47}" text-anchor="middle" font-family="Segoe UI, system-ui, sans-serif" font-size="10" fill="${theme.muted}">${esc(o.sub)}</text>
  `
    )
    .join('')}
</svg>`;
  }

  // 7. Exportable High-Res CRC Card Sheet SVG
  function buildCrcSheetSvg(opts = {}) {
    const theme = getTheme(opts.theme);
    const includeGrid = opts.includeGrid !== false;
    const cols = 2;
    const cardW = 580;
    const cardH = 195;
    const gapX = 24;
    const gapY = 20;
    const pad = 44;
    const rows = Math.ceil(CRC_CARDS.length / cols);
    const W = pad * 2 + cols * cardW + (cols - 1) * gapX;
    const H = 96 + rows * cardH + (rows - 1) * gapY + 36;

    const cardsXml = CRC_CARDS.map((c, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const x = pad + col * (cardW + gapX);
      const y = 84 + row * (cardH + gapY);
      const splitX = x + 350;
      return `
        <rect x="${x + 4}" y="${y + 4}" width="${cardW}" height="${cardH}" rx="6" fill="${theme.shadow}" />
        <rect x="${x}" y="${y}" width="${cardW}" height="${cardH}" rx="6" fill="#FFFDF7" stroke="${theme.ink}" stroke-width="1.8" />
        <rect x="${x}" y="${y}" width="${cardW}" height="32" rx="6" fill="${theme.headerBg}" />
        <rect x="${x}" y="${y + 24}" width="${cardW}" height="8" fill="${theme.headerBg}" />
        <text x="${x + 14}" y="${y + 21}" font-family="Consolas, monospace" font-size="13" font-weight="700" fill="#FFFFFF">Class: ${esc(c.className)}</text>
        <text x="${x + cardW - 14}" y="${y + 21}" text-anchor="end" font-family="Segoe UI, system-ui, sans-serif" font-size="10.5" font-weight="600" fill="${theme.headerSub}">${esc(c.layer)}</text>
        <line x1="${splitX}" y1="${y + 32}" x2="${splitX}" y2="${y + cardH}" stroke="${theme.grid}" stroke-width="1.4" />
        <text x="${x + 14}" y="${y + 52}" font-family="Segoe UI, system-ui, sans-serif" font-size="10" font-weight="700" fill="${theme.accent}">RESPONSIBILITIES</text>
        ${c.responsibilities
          .map((r, ri) => {
            const lines = wrapText('• ' + r, 50);
            return lines
              .slice(0, 2)
              .map(
                (ln, li) =>
                  `<text x="${x + 14}" y="${y + 70 + ri * 34 + li * 13}" font-family="Segoe UI, system-ui, sans-serif" font-size="10" fill="${theme.ink}">${esc(ln)}</text>`
              )
              .join('');
          })
          .join('')}
        <text x="${splitX + 14}" y="${y + 52}" font-family="Segoe UI, system-ui, sans-serif" font-size="10" font-weight="700" fill="${theme.accent}">COLLABORATORS</text>
        ${c.collaborators
          .map(
            (colName, ci) =>
              `<rect x="${splitX + 14}" y="${y + 62 + ci * 28}" width="195" height="22" rx="4" fill="${theme.accentSoft}" /><text x="${splitX + 24}" y="${y + 77 + ci * 28}" font-family="Consolas, monospace" font-size="10.5" font-weight="700" fill="${theme.ink}">${esc(colName)}</text>`
          )
          .join('')}
      `;
    }).join('');

    return `${svgHeader(W, H, theme, includeGrid)}
  <text x="44" y="34" font-family="Segoe UI, system-ui, sans-serif" font-size="18" font-weight="700" fill="${theme.ink}">MediSync — Class-Responsibility-Collaborator (CRC) Cards Sheet</text>
  <text x="44" y="54" font-family="Segoe UI, system-ui, sans-serif" font-size="11.5" fill="${theme.muted}">10 Object-Oriented Domain, Controller &amp; Persistence Classes · Green University of Bangladesh · CSE-308</text>
  <line x1="44" y1="64" x2="${W - 44}" y2="64" stroke="${theme.grid}" stroke-width="1" />
  ${cardsXml}
</svg>`;
  }

  // 8. Exportable UI/UX Prototype Wireframes Sheet SVG
  function buildPrototypeSheetSvg(opts = {}) {
    const theme = getTheme(opts.theme);
    const includeGrid = opts.includeGrid !== false;
    const W = 1380;
    const H = 680;
    const winW = 410;
    const winH = 540;
    const startY = 96;

    return `${svgHeader(W, H, theme, includeGrid)}
  <text x="44" y="34" font-family="Segoe UI, system-ui, sans-serif" font-size="18" font-weight="700" fill="${theme.ink}">MediSync — UI/UX Prototype Wireframes (3 Role Portals)</text>
  <text x="44" y="54" font-family="Segoe UI, system-ui, sans-serif" font-size="11.5" fill="${theme.muted}">Patient Discovery &amp; Booking · Doctor Wildcard Sub-domain &amp; Smart Rx · Assistant Scoped Queue</text>
  <line x1="44" y1="64" x2="${W - 44}" y2="64" stroke="${theme.grid}" stroke-width="1" />

  ${[
    {
      x: 44,
      url: 'medisync.com/doctors',
      title: '1. Patient Discovery & Booking',
      accent: theme.headerBg,
      lines: [
        'Search Specialty: [ Cardiology ▾ ] [ Dhaka ▾ ]',
        'Dr. A. Rahman, MBBS, FCPS',
        'Subdomain: drrahman.medisync.com',
        'Available Slots: 5:00 PM · 5:30 PM · 6:00 PM',
        'Double-Booking Guard: ACTIVE',
        'Assigned Chamber Serial: #07 (Confirmed)',
      ],
    },
    {
      x: 485,
      url: 'drrahman.medisync.com/rx-studio',
      title: '2. Doctor Admin & Smart Rx Panel',
      accent: theme.accent,
      lines: [
        'Auto-Synced Date/Time: 14 Dec 2026 · 08:15 AM',
        'Patient: Nafisa Islam · Age 29 · Serial #07',
        'Diagnosis: Essential Hypertension',
        'Rx 1: Tab. Amlodipine 5mg (0+0+1) · 30 days',
        'Rx 2: Tab. Atorvastatin 10mg (0+0+1) · 30 days',
        'Tests: ECG (12-Lead), Fasting Lipid Profile',
      ],
    },
    {
      x: 926,
      url: 'assistant.medisync.com/queue',
      title: '3. Assistant Scoped Queue Panel',
      accent: theme.entityHead,
      lines: [
        'Role Scope: APPOINTMENT_ONLY (can_view_rx=FALSE)',
        'Serial #05 · Karim Uddin · Completed ✓',
        'Serial #06 · Salma Begum · In Chamber ●',
        'Serial #07 · Nafisa Islam · Checked-In',
        'Serial #08 · Tariq Hasan · Pending',
        'Prescription Vault: [ LOCKED / ACCESS DENIED ]',
      ],
    },
  ]
    .map(
      (win) => `
    <rect x="${win.x + 4}" y="${startY + 4}" width="${winW}" height="${winH}" rx="10" fill="${theme.shadow}" />
    <rect x="${win.x}" y="${startY}" width="${winW}" height="${winH}" rx="10" fill="#FFFFFF" stroke="${theme.ink}" stroke-width="1.6" />
    <rect x="${win.x}" y="${startY}" width="${winW}" height="42" rx="10" fill="${win.accent}" />
    <rect x="${win.x}" y="${startY + 32}" width="${winW}" height="10" fill="${win.accent}" />
    <text x="${win.x + 16}" y="${startY + 26}" font-family="Segoe UI, system-ui, sans-serif" font-size="13.5" font-weight="700" fill="#FFFFFF">${esc(win.title)}</text>
    <rect x="${win.x + 16}" y="${startY + 56}" width="${winW - 32}" height="30" rx="5" fill="#F1F5F9" stroke="${theme.grid}" stroke-width="1" />
    <text x="${win.x + 28}" y="${startY + 75}" font-family="Consolas, monospace" font-size="11" font-weight="700" fill="${theme.accent}">https://${esc(win.url)}</text>
    ${win.lines
      .map(
        (ln, i) => `
      <rect x="${win.x + 16}" y="${startY + 104 + i * 64}" width="${winW - 32}" height="48" rx="6" fill="${i === 0 ? theme.accentSoft : '#F8FAFC'}" stroke="${theme.grid}" stroke-width="1" />
      <text x="${win.x + 28}" y="${startY + 133 + i * 64}" font-family="Segoe UI, system-ui, sans-serif" font-size="11.5" font-weight="${i === 0 ? 700 : 500}" fill="${theme.ink}">${esc(ln)}</text>
    `
      )
      .join('')}
  `
    )
    .join('')}
</svg>`;
  }

  return {
    buildSdlcWorkflowSvg,
    buildArchitectureSvg,
    buildUseCaseSvg,
    buildClassDiagramSvg,
    buildSequenceSvg,
    buildCollaborationSvg,
    buildCrcSheetSvg,
    buildPrototypeSheetSvg,
  };
})();
