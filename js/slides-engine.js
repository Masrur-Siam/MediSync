window.SLIDES_ENGINE = (() => {
  const DATA = window.MEDISYNC_DATA;
  const SVG = window.SVG_ENGINE;
  const POSTER = window.POSTER_ENGINE;
  const UML = window.UML_ENGINE;

  const STORAGE_KEY = 'medisync_slides_deck_v1';

  const SLIDE_THEMES = {
    teal: { name: 'Clinical Teal', bg: '#FFFFFF', text: '#0F172A', muted: '#475569', accent: '#0F766E', soft: '#F0FDFA', darkHero: false },
    navy: { name: 'Royal Navy', bg: '#0F172A', text: '#F8FAFC', muted: '#CBD5E1', accent: '#38BDF8', soft: '#1E293B', darkHero: true },
    emerald: { name: 'Medical Emerald', bg: '#F8FAFC', text: '#064E3B', muted: '#374151', accent: '#047857', soft: '#ECFDF5', darkHero: false },
    midnight: { name: 'Executive Dark', bg: '#111827', text: '#F9FAFB', muted: '#9CA3AF', accent: '#2DD4BF', soft: '#1F2937', darkHero: true },
    classic: { name: 'Academic White', bg: '#FFFFFF', text: '#111827', muted: '#4B5563', accent: '#1D4ED8', soft: '#EFF6FF', darkHero: false },
  };

  const DIAGRAM_OPTIONS = [
    { id: '', label: 'None (Text / Custom Picture Only)' },
    { id: 'arch', label: 'System Architecture (SRS Fig. 1)' },
    { id: 'dfd0', label: 'DFD Level 0 (Context Diagram)' },
    { id: 'dfd1_report', label: 'DFD Level 1 (Lab Report 4-Process)' },
    { id: 'dfd1', label: 'DFD Level 1 (Full 6-Process + D1–D5)' },
    { id: 'dfd2_appt', label: 'DFD Level 2 (3.0 Booking & Queue)' },
    { id: 'dfd2_rx', label: 'DFD Level 2 (4.0 Smart Rx)' },
    { id: 'sdlc', label: 'SDLC Agile Workflow Diagram' },
    { id: 'usecase', label: 'UML Use Case Diagram' },
    { id: 'class', label: 'UML Class Diagram' },
    { id: 'sequence', label: 'UML Sequence Diagram (UML S)' },
    { id: 'collab', label: 'UML Collaboration Diagram (UML C)' },
    { id: 'crc', label: 'CRC Cards Sheet (10 Classes)' },
    { id: 'proto', label: 'UI/UX Prototype Wireframes' },
    { id: 'poster', label: 'Academic Poster (36×48 Overview)' },
  ];

  function getDiagramSvg(diagramId, themeKey = 'clinical') {
    if (!diagramId) return '';
    switch (diagramId) {
      case 'arch': return UML.buildArchitectureSvg({ theme: themeKey, includeGrid: true });
      case 'dfd0': return SVG.buildDfdSvg(DATA.DFD_SPECS.level0, { theme: themeKey, includeGrid: true });
      case 'dfd1_report': return SVG.buildDfdSvg(DATA.DFD_SPECS.level1_report, { theme: themeKey, includeGrid: true });
      case 'dfd1': return SVG.buildDfdSvg(DATA.DFD_SPECS.level1, { theme: themeKey, includeGrid: true });
      case 'dfd2_appt': return SVG.buildDfdSvg(DATA.DFD_SPECS.level2_appt, { theme: themeKey, includeGrid: true });
      case 'dfd2_rx': return SVG.buildDfdSvg(DATA.DFD_SPECS.level2_rx, { theme: themeKey, includeGrid: true });
      case 'sdlc': return UML.buildSdlcWorkflowSvg({ theme: themeKey, includeGrid: true });
      case 'usecase': return UML.buildUseCaseSvg({ theme: themeKey, includeGrid: true });
      case 'class': return UML.buildClassDiagramSvg({ theme: themeKey, includeGrid: true });
      case 'sequence': return UML.buildSequenceSvg({ theme: themeKey, includeGrid: true });
      case 'collab': return UML.buildCollaborationSvg({ theme: themeKey, includeGrid: true });
      case 'crc': return UML.buildCrcSheetSvg({ theme: themeKey, includeGrid: true });
      case 'proto': return UML.buildPrototypeSheetSvg({ theme: themeKey, includeGrid: true });
      case 'poster': return POSTER.buildPosterSvg(POSTER.createDefaultState(), { theme: themeKey, includeGrid: false });
      default: return '';
    }
  }

  function createDefaultDeck() {
    const info = DATA.PROJECT_INFO;
    const p = DATA.PROPOSAL_SRS;
    return [
      {
        id: 'sl-1',
        layout: 'hero',
        theme: 'navy',
        transition: 'zoom',
        kicker: `${info.institution} · ${info.department}`,
        title: info.title,
        subtitle: info.tagline,
        bullets: [
          `Group 6 · Course: ${info.courseCode} · Section: ${info.section} · ${info.semester}`,
          `Masrur Hossain Seaim (242002123) — Backend PHP, MySQL & Wildcard DNS`,
          `Shahrima Khatun (242002017) — UI/UX, Doctor Dashboard & Rx Template`,
          `Nafisa Anjum Dina (242002137) — Patient Portal, Booking & QA · Supervisor: ${info.teacher}`,
        ],
        diagramId: '',
        imageDataUrl: '',
        imageCaption: '',
        notes: 'Introduce MediSync, Group 6 members, and the unified chamber & digital prescription problem space.',
      },
      {
        id: 'sl-2',
        layout: 'split',
        theme: 'teal',
        transition: 'slide',
        kicker: '01 · INTRODUCTION & PROBLEM DOMAIN',
        title: 'Bridging Patients, Doctors & Chamber Staff',
        subtitle: 'Why existing disconnected workflows create friction in local healthcare chambers',
        bullets: [
          'Patients struggle to find specialists, verify live chamber schedules, and book without physical visits.',
          'Doctors lack unified tools for patient history, queue control, and physical-standard digital prescriptions.',
          'Paper prescriptions are easily lost and lack automated date/time synchronization.',
          'MediSync solves both discovery and chamber management inside a single privacy-first SaaS hub.',
        ],
        diagramId: '',
        imageDataUrl: '',
        imageCaption: '',
        notes: 'Highlight the gap between public doctor discovery and private domain-mapped practice management.',
      },
      {
        id: 'sl-3',
        layout: 'bullets',
        theme: 'classic',
        transition: 'rise',
        kicker: '02 · MOTIVATION & CORE OBJECTIVES',
        title: 'Six Core Objectives of MediSync',
        subtitle: 'Digitizing clinical chambers with wildcard sub-domains and strict privacy',
        bullets: p.objectives,
        diagramId: '',
        imageDataUrl: '',
        imageCaption: '',
        notes: 'Walk through each of the 6 proposal objectives clearly.',
      },
      {
        id: 'sl-4',
        layout: 'split',
        theme: 'emerald',
        transition: 'fade',
        kicker: '03 · LITERATURE REVIEW & FEASIBILITY',
        title: 'Competitive Edge & Feasibility Study',
        subtitle: 'Open-source LAMP / XAMPP SaaS vs. hospital-locked or static directories',
        bullets: [
          'Hospital Portals: Single-hospital lock-in; no personal doctor sub-domains.',
          'Simple Directories: Static listings only; no appointment lock or digital Rx.',
          'MediSync SaaS: Category directory + wildcard DNS (drname.medisync.com) + auto-synced TCPDF Rx.',
          'Feasibility: Zero licensing cost (PHP 8, MySQL 8, Apache), minimal VPS cost, <2s search, <5s Rx print.',
        ],
        diagramId: '',
        imageDataUrl: '',
        imageCaption: '',
        notes: 'Mention Technical, Operational, and Financial feasibility from Proposal Section 4.',
      },
      {
        id: 'sl-5',
        layout: 'visual',
        theme: 'teal',
        transition: 'slide',
        kicker: '04 · SYSTEM ARCHITECTURE (SRS)',
        title: 'Three-Role Architecture & Wildcard DNS',
        subtitle: 'Patient, Doctor, and Assistant connected to PHP 8 MVC Hub & MySQL 8.x',
        bullets: [
          'Doctor Directory & Search (< 2s response)',
          'Appointment Booking with double-booking prevention',
          'Smart Digital Prescription Engine (< 5s print PDF)',
          'Wildcard Sub-domain Isolation (drname.medisync.com)',
        ],
        diagramId: 'arch',
        imageDataUrl: '',
        imageCaption: 'Figure: SRS System Architecture Diagram',
        notes: 'Explain how requests route through the central hub to the 4 core modules and MySQL database.',
      },
      {
        id: 'sl-6',
        layout: 'visual',
        theme: 'classic',
        transition: 'flip',
        kicker: '05 · DATA FLOW ANALYSIS',
        title: 'Data Flow Diagrams (Level 0 & Level 1)',
        subtitle: 'Balanced decomposition across 6 processes and 5 MySQL data stores (D1–D5)',
        bullets: [
          'Level 0 Context: Patient, Doctor, and Assistant interacting with Process 0.',
          'Level 1 Decomposition: Auth (1.0), Directory (2.0), Booking (3.0), Smart Rx (4.0), Privacy (5.0), Assistant (6.0).',
          'Level 2 Drill-down: Atomic slot lock (3.2) & auto-synced Rx encryption (4.3).',
          '100% conserved input/output balancing across all external entities.',
        ],
        diagramId: 'dfd1',
        imageDataUrl: '',
        imageCaption: 'Figure: MediSync Level 1 Data Flow Diagram',
        notes: 'Switchable to Lab Report 4-Process model or Level 0/2 in the editor if needed.',
      },
      {
        id: 'sl-7',
        layout: 'visual',
        theme: 'teal',
        transition: 'slide',
        kicker: '06 · AGILE SDLC & WORKFLOW',
        title: 'Iterative Agile Development Lifecycle',
        subtitle: 'Six structured sprints with automated QA verification gate & feedback loop',
        bullets: [
          'Sprint 1: Requirement Analysis & SRS Sign-off',
          'Sprint 2: MySQL Schema Normalization, DFD & UML Design',
          'Sprint 3–5: PHP 8 MVC Modules, Wildcard DNS & TCPDF Integration',
          'Sprint 6–7: QA Gate (loops back on defect) → Production VPS Handover',
        ],
        diagramId: 'sdlc',
        imageDataUrl: '',
        imageCaption: 'Figure: Agile System Development Workflow',
        notes: 'Highlight the Testing & QA decision diamond loop back to Development.',
      },
      {
        id: 'sl-8',
        layout: 'visual',
        theme: 'classic',
        transition: 'zoom',
        kicker: '07 · OBJECT-ORIENTED MODELING',
        title: 'UML Use Case & Class Structure',
        subtitle: 'Role inheritance (User → Patient / Doctor / Assistant) & <<include>> boundaries',
        bullets: [
          '9 core Use Cases spanning Discovery, Booking, Rx Generation, and Queue Sync',
          'User superclass generalized into Patient, Doctor, and Assistant',
          'Appointment enforces unique slot lock; Prescription owns 1..* PrescriptionItems',
          'AssistantPermission enforces can_view_rx = FALSE at database level',
        ],
        diagramId: 'class',
        imageDataUrl: '',
        imageCaption: 'Figure: UML Class Diagram',
        notes: 'Point out multiplicities and role-based security constraints.',
      },
      {
        id: 'sl-9',
        layout: 'visual',
        theme: 'emerald',
        transition: 'rise',
        kicker: '08 · BEHAVIORAL INTERACTION',
        title: 'UML Sequence & CRC Collaboration',
        subtitle: 'Chronological message passing from specialty search to printable Rx PDF',
        bullets: [
          '1: Patient searches specialty → Portal queries MySQL D2 (<2s)',
          '2: SubdomainRouter resolves drname.medisync.com to chamber profile',
          '3: AppointmentManager locks slot in D3 and returns Serial #07',
          '4: PrescriptionEngine auto-syncs server date/time, encrypts in D4 & renders PDF',
        ],
        diagramId: 'sequence',
        imageDataUrl: '',
        imageCaption: 'Figure: End-to-End UML Sequence Diagram',
        notes: 'Show how 10 CRC classes collaborate across presentation, service, and persistence layers.',
      },
      {
        id: 'sl-10',
        layout: 'visual',
        theme: 'teal',
        transition: 'slide',
        kicker: '09 · UI/UX PROTOTYPE',
        title: 'Three Role-Scoped Portal Interfaces',
        subtitle: 'Patient Discovery · Doctor Sub-domain & Smart Rx · Assistant Queue',
        bullets: [
          'Patient Portal: Category filter, instant slot selection & private Rx vault',
          'Doctor Admin: Custom sub-domain studio + live auto-synced prescription builder',
          'Assistant Panel: Simplified serial check-in queue with Rx history locked',
          'Non-functional SLA: 99.9% uptime, hashed passwords, cross-browser responsive UI',
        ],
        diagramId: 'proto',
        imageDataUrl: '',
        imageCaption: 'Figure: UI/UX Prototype Wireframes',
        notes: 'You can also upload your own screenshot or live mockup photo onto this slide!',
      },
      {
        id: 'sl-11',
        layout: 'split',
        theme: 'navy',
        transition: 'fade',
        kicker: '10 · SOCIAL IMPACT, CONCLUSION & REFERENCES',
        title: 'Paperless Healthcare for Bangladesh',
        subtitle: 'Scalable, private, and affordable digital chamber transformation',
        bullets: [
          `Social Impact: ${p.socialImpact}`,
          `Conclusion: ${p.conclusion}`,
          'References (IEEE): [1] Sommerville (2015) · [2] PHP Manual · [3] MySQL 8.0 Docs · [4] WHO Digital Healthcare Guidelines.',
        ],
        diagramId: '',
        imageDataUrl: '',
        imageCaption: '',
        notes: 'Thank the audience and open the floor for Q&A.',
      },
    ];
  }

  function loadDeck() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultDeck();
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) && parsed.length ? parsed : createDefaultDeck();
    } catch {
      return createDefaultDeck();
    }
  }

  function saveDeck(deck) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(deck));
    } catch {
      // ignore quota errors
    }
  }

  function svgToPngDataUrl(svgString, scale = 2) {
    return new Promise((resolve, reject) => {
      const m = svgString.match(/viewBox="0 0 (\d+) (\d+)"/);
      const w = m ? Number(m[1]) : 1200;
      const h = m ? Number(m[2]) : 720;
      const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(w * scale);
        canvas.height = Math.round(h * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(url);
          reject(new Error('Canvas 2D unavailable'));
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.scale(scale, scale);
        ctx.drawImage(img, 0, 0, w, h);
        URL.revokeObjectURL(url);
        resolve({ dataUrl: canvas.toDataURL('image/png'), w, h });
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('SVG rasterize failed'));
      };
      img.src = url;
    });
  }

  async function exportPptx(deck, filename = 'MediSync-Presentation.pptx') {
    if (!window.PptxGenJS) {
      throw new Error('PptxGenJS library not loaded');
    }
    const pptx = new window.PptxGenJS();
    pptx.layout = 'LAYOUT_16x9'; // 10 x 5.625 inches
    pptx.author = 'Group 6 — Masrur Hossain Seaim, Shahrima Khatun, Nafisa Anjum Dina';
    pptx.company = 'Green University of Bangladesh';
    pptx.title = DATA.PROJECT_INFO.title;

    for (let i = 0; i < deck.length; i++) {
      const sl = deck[i];
      const th = SLIDE_THEMES[sl.theme] || SLIDE_THEMES.teal;
      const slide = pptx.addSlide();
      const bgHex = th.bg.replace('#', '');
      const txtHex = th.text.replace('#', '');
      const mutedHex = th.muted.replace('#', '');
      const accHex = th.accent.replace('#', '');
      const softHex = th.soft.replace('#', '');

      slide.background = { color: bgHex };

      // Top accent bar
      slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 10, h: 0.1, fill: { color: accHex } });

      // Kicker
      if (sl.kicker) {
        slide.addText(sl.kicker, {
          x: 0.55,
          y: 0.28,
          w: 8.9,
          h: 0.28,
          fontFace: 'Segoe UI',
          fontSize: 10,
          bold: true,
          color: accHex,
        });
      }

      if (sl.layout === 'hero') {
        slide.addText(sl.title || '', {
          x: 0.55,
          y: 0.72,
          w: 8.9,
          h: 1.05,
          fontFace: 'Segoe UI',
          fontSize: 30,
          bold: true,
          color: txtHex,
        });
        if (sl.subtitle) {
          slide.addText(sl.subtitle, {
            x: 0.55,
            y: 1.8,
            w: 8.9,
            h: 0.55,
            fontFace: 'Segoe UI',
            fontSize: 14,
            color: mutedHex,
          });
        }
        slide.addShape(pptx.ShapeType.roundRect, {
          x: 0.55,
          y: 2.55,
          w: 8.9,
          h: 2.4,
          fill: { color: softHex },
          line: { color: accHex, pt: 1.2 },
        });
        const bulletRuns = (sl.bullets || []).map((b) => ({
          text: b,
          options: { bullet: true, breakLine: true, fontSize: 13, color: txtHex, paraSpaceAfter: 8 },
        }));
        slide.addText(bulletRuns, { x: 0.8, y: 2.75, w: 8.4, h: 2.0, fontFace: 'Segoe UI', valign: 'top' });
      } else {
        // Standard header
        slide.addText(sl.title || '', {
          x: 0.55,
          y: 0.55,
          w: 8.9,
          h: 0.55,
          fontFace: 'Segoe UI',
          fontSize: 22,
          bold: true,
          color: txtHex,
        });
        if (sl.subtitle) {
          slide.addText(sl.subtitle, {
            x: 0.55,
            y: 1.1,
            w: 8.9,
            h: 0.35,
            fontFace: 'Segoe UI',
            fontSize: 12,
            color: mutedHex,
          });
        }

        // Determine visual image (uploaded photo OR MediSync SVG diagram)
        let imgData = sl.imageDataUrl || '';
        if (!imgData && sl.diagramId) {
          const svg = getDiagramSvg(sl.diagramId, 'clinical');
          if (svg) {
            const rast = await svgToPngDataUrl(svg, 2);
            imgData = rast.dataUrl;
          }
        }

        const hasVisual = Boolean(imgData);
        const textW = hasVisual ? 4.1 : 8.9;
        const bulletRuns = (sl.bullets || []).map((b) => ({
          text: b,
          options: { bullet: true, breakLine: true, fontSize: hasVisual ? 12 : 14, color: txtHex, paraSpaceAfter: 8 },
        }));
        slide.addText(bulletRuns, {
          x: 0.55,
          y: 1.62,
          w: textW,
          h: 3.4,
          fontFace: 'Segoe UI',
          valign: 'top',
        });

        if (hasVisual) {
          slide.addImage({
            data: imgData,
            x: 4.85,
            y: 1.55,
            w: 4.65,
            h: 3.35,
            sizing: { type: 'contain', w: 4.65, h: 3.35 },
          });
          if (sl.imageCaption) {
            slide.addText(sl.imageCaption, {
              x: 4.85,
              y: 4.95,
              w: 4.65,
              h: 0.25,
              align: 'center',
              fontFace: 'Segoe UI',
              fontSize: 9.5,
              italic: true,
              color: mutedHex,
            });
          }
        }
      }

      if (sl.notes) {
        slide.addNotes(sl.notes);
      }

      // Footer
      slide.addText(`MediSync · Group 6 · CSE-308`, {
        x: 0.55,
        y: 5.25,
        w: 5.0,
        h: 0.25,
        fontFace: 'Segoe UI',
        fontSize: 9,
        color: mutedHex,
      });
      slide.addText(`${i + 1} / ${deck.length}`, {
        x: 8.6,
        y: 5.25,
        w: 0.85,
        h: 0.25,
        align: 'right',
        fontFace: 'Consolas',
        fontSize: 9.5,
        bold: true,
        color: accHex,
      });
    }

    await pptx.writeFile({ fileName: filename });
  }

  return {
    SLIDE_THEMES,
    DIAGRAM_OPTIONS,
    getDiagramSvg,
    createDefaultDeck,
    loadDeck,
    saveDeck,
    exportPptx,
  };
})();
