const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');

function buildPdf(outputPath) {
  const doc = new PDFDocument({
    margin: 40,
    size: 'A4',
    bufferPages: true
  });

  const stream = fs.createWriteStream(outputPath);
  doc.pipe(stream);

  // Styling palette
  const TEAL = '#0F766E';
  const DARK_TEAL = '#115E59';
  const SLATE_DARK = '#0F172A';
  const SLATE_BODY = '#334155';
  const SLATE_LIGHT = '#F1F5F9';
  const BORDER_COLOR = '#CBD5E1';

  // --- COVER PAGE ---
  doc.rect(40, 40, doc.page.width - 80, 160).fill(TEAL);
  
  doc.fillColor('#FFFFFF')
     .fontSize(22)
     .font('Helvetica-Bold')
     .text('CHILD DEVELOPMENT CENTRE (CDC)', 50, 65, { align: 'center' });

  doc.fontSize(14)
     .font('Helvetica')
     .text('Complete Clinical EMR, Workflows, DFDs, SQL Queries & ER Diagrams', 50, 95, { align: 'center' });

  doc.fontSize(10)
     .fillColor('#CCFBF1')
     .text('DietCare Meliora EMR System — CDC Module Technical Dossier', 50, 125, { align: 'center' });

  // Metadata Card
  let curY = 220;
  doc.rect(40, curY, doc.page.width - 80, 110).fillAndStroke(SLATE_LIGHT, BORDER_COLOR);

  doc.fillColor(DARK_TEAL)
     .fontSize(11)
     .font('Helvetica-Bold')
     .text('SYSTEM SPECIFICATIONS & ARTIFACT METADATA', 55, curY + 12);

  doc.fillColor(SLATE_BODY).fontSize(9).font('Helvetica');
  const meta = [
    ['Clinical Domain:', 'Pediatric Developmental Neurology & Early Child Intervention'],
    ['Database Engine:', 'MySQL 8.0 / MariaDB (meliora database - 34 Relational Tables)'],
    ['Backend Server:', 'Node.js, Express REST API & Socket.IO Real-Time Dispatch Engine'],
    ['Frontend Client:', 'React 18, Joy UI, TanStack React Query, Native Canvas & Web Speech']
  ];

  let metaY = curY + 32;
  meta.forEach(([k, v]) => {
    doc.font('Helvetica-Bold').fillColor(DARK_TEAL).text(k, 55, metaY, { width: 130 });
    doc.font('Helvetica').fillColor(SLATE_BODY).text(v, 185, metaY, { width: doc.page.width - 240 });
    metaY += 16;
  });

  // Table of Contents Overview Card
  curY = 350;
  doc.rect(40, curY, doc.page.width - 80, 150).fillAndStroke('#FFFFFF', BORDER_COLOR);
  doc.fillColor(DARK_TEAL).fontSize(11).font('Helvetica-Bold').text('TABLE OF CONTENTS', 55, curY + 12);
  
  const toc = [
    '1. Executive Summary & Detailed Module Descriptions (Modules 1 to 11)',
    '2. End-to-End Clinical & Operational Workflow (Sequence & Step Breakdown)',
    '3. Data Flow Diagrams (DFD Level 0 Context, Level 1 Subsystem, Level 2 Scales)',
    '4. Entity-Relationship (ER) Architecture Diagrams & Database Schemas',
    '5. Comprehensive SQL Query List (All CRUD Operations Across Services)',
    '6. Complete Schema Data Dictionary (All 34 Relational Database Tables)'
  ];

  let tocY = curY + 32;
  doc.font('Helvetica').fontSize(9).fillColor(SLATE_BODY);
  toc.forEach(item => {
    doc.text(item, 55, tocY);
    tocY += 18;
  });

  // Add Page for Contents
  doc.addPage();

  // Helper Functions
  function printSectionHeading(title) {
    if (doc.y > doc.page.height - 100) doc.addPage();
    doc.moveDown(0.8);
    doc.rect(40, doc.y, doc.page.width - 80, 26).fill(TEAL);
    doc.fillColor('#FFFFFF').fontSize(12).font('Helvetica-Bold').text(title, 50, doc.y - 20);
    doc.moveDown(0.6);
  }

  function printSubHeading(title) {
    if (doc.y > doc.page.height - 70) doc.addPage();
    doc.moveDown(0.4);
    doc.fillColor(DARK_TEAL).fontSize(10).font('Helvetica-Bold').text(title, 40, doc.y);
    doc.moveDown(0.2);
  }

  function printParagraph(text) {
    if (doc.y > doc.page.height - 50) doc.addPage();
    doc.fillColor(SLATE_BODY).fontSize(8.5).font('Helvetica').text(text, 40, doc.y, {
      width: doc.page.width - 80,
      lineGap: 2.5
    });
    doc.moveDown(0.3);
  }

  function printCodeBlock(code) {
    const lines = code.split('\n');
    const boxHeight = lines.length * 11 + 10;
    if (doc.y + boxHeight > doc.page.height - 40) doc.addPage();
    
    const startY = doc.y;
    doc.rect(40, startY, doc.page.width - 80, boxHeight).fillAndStroke('#F8FAFC', BORDER_COLOR);
    doc.fillColor('#0F172A').fontSize(7.5).font('Courier');
    
    let lineY = startY + 6;
    lines.forEach(l => {
      doc.text(l, 48, lineY, { width: doc.page.width - 96 });
      lineY += 11;
    });
    doc.y = startY + boxHeight + 6;
  }

  // --- SECTION 1: MODULE DESCRIPTIONS ---
  printSectionHeading('1. EXECUTIVE SUMMARY & DETAILED MODULE DESCRIPTIONS');
  
  printParagraph('The Child Development Centre (CDC) System is an enterprise clinical platform designed for developmental neurology, pediatrics, and multidisciplinary therapy dispatch. It integrates clinical intake, 6 validated developmental scales, real-time token calling with vocal synthesizer, therapist session timers, longitudinal follow-ups, and WHO/IAP anthropometric growth charts.');

  const modules = [
    ['Module 1: Patient Intake & Visit Sync', 'Captures patient MRD (pt_no), child name, DOB, age (yrs/mos/days), sex, parent contact from HIS (Oracle/Ellider). Assigns daily appointment tokens (vsn_token) and status.'],
    ['Module 2: Doctor Consultation & Clinical Assessment', 'Provides comprehensive pediatric clinical intake (Initial Clinical Assessment) covering antenatal, natal, and postnatal history, physical development, AT angles, clinical impressions, and developmental assessment with red flag flags.'],
    ['Module 3: Standardized Developmental Scales Engine', 'Automates 6 standardized assessment instruments: TDSC (27 items), LEST (33+ items), Denver II (125 items), M-CHAT-R (20 items), VSMS (117 items), and TABC (15 items) with automatic age resolution and scoring.'],
    ['Module 4: Therapy Requisition & Dispatch', 'Enables doctors to order Speech Therapy, Physiotherapy, Occupational Therapy, Sensory Integration, or Psychology. Dispatches requests to therapy rooms and assignments.'],
    ['Module 5: Room Queue & Call Token Management', 'Centralized dispatch tracking live status across 5 rooms (Vacant, Now Calling, In Session, Completed). Handles conflict validation and restarts.'],
    ['Module 6: Token TV Display & WebSockets', 'Full-screen waiting room TV display with live room cards, audio Web Speech synthesis announcements, and real-time Socket.IO synchronization.'],
    ['Module 7: Therapist Worklist & Session Execution', 'Therapist worklist with smart room occupancy locking, live timer, and session completion modal saving therapist observations and next appointment dates.'],
    ['Module 8: Child Growth Charts & Anthropometrics', 'WHO 2006 & IAP 2015 percentile curves for Length/Height, Weight, Head Circumference, and BMI with Mid-Parental Target Height (MPH) calculator and pastel themes.'],
    ['Module 9: Longitudinal Developmental Follow-Up', 'Visit-by-visit tracking recording corrected age, weight, length, head circumference, motor grades, AT angles, and DDST domain progress.'],
    ['Module 10: Overall Assessment Summary Engine', 'One-click clinical dossier compiler that pulls findings across all assessments, scales, and growth records into an editable, print-ready document.'],
    ['Module 11: Masters Management & Security', 'Administration of Therapy Types, Therapist Masters, Therapy Rooms, Question Banks, User Rights, and Doctor Mapping.']
  ];

  modules.forEach(([title, desc]) => {
    printSubHeading(title);
    printParagraph(desc);
  });

  // --- SECTION 2: WORKFLOW ---
  printSectionHeading('2. END-TO-END CLINICAL & OPERATIONAL WORKFLOW');
  printParagraph('The operational lifecycle follows 10 coordinated phases across hospital departments:');
  
  const workflowSteps = [
    'Phase 1: Patient Arrival & Reception — Patient arrives at CDC reception. Demographic sync creates therapy_patient record and issues appointment token in therapy_visits.',
    'Phase 2: Doctor Consultation & Intake — Pediatrician reviews child. Enters Initial Clinical Assessment and Developmental Assessment Form with red-flag toggles.',
    'Phase 3: Therapy Order Dispatch — Doctor prescribes multidisciplinary therapy sessions (Speech, Physio, OT, SI, Psychology). System updates therapy_visit_details (status = Pending).',
    'Phase 4: Call Token Dispatch & Queue — Dispatch console assigns token to a vacant therapy room. Double-booking validations ensure room and therapist are free.',
    'Phase 5: TV Display & Audio Announcement — Socket.IO triggers "call-token" event. Waiting room TV highlights room card and browser speech synthesis announces patient vocally.',
    'Phase 6: Therapist Session Execution — Attending therapist starts session (therapy_sessions). Room status switches to "In Session". Duration timer tracks elapsed time.',
    'Phase 7: Standardized Scales Scoring — Therapist administers scales (TDSC, LEST, Denver II, etc.) directly in UI. Per-item scores and headers are saved atomically.',
    'Phase 8: Session Completion & Documentation — Therapist completes session with clinical observations and patient engagement notes (therapy_session_summaries). Room resets to Vacant.',
    'Phase 9: Growth & Longitudinal Follow-Up — Physical measurements are plotted against WHO/IAP curves. Longitudinal motor and AT angle trends are recorded in follow-up tables.',
    'Phase 10: Dossier Compilation & Sign-Off — System compiles comprehensive overall summary report for parental counseling, clinical archive, and print export.'
  ];

  workflowSteps.forEach(s => printParagraph(s));

  // --- SECTION 3: DFD DIAGRAMS ---
  printSectionHeading('3. DATA FLOW DIAGRAMS (DFD)');
  printSubHeading('3.1 DFD Level 0 — Context Diagram');
  printParagraph('The Level 0 context diagram describes boundary interactions between external entities (Parent, Reception, Doctor, Therapist, Admin) and the CDC Core Engine:');
  
  const dfd0Ascii = `
  +------------------+         Demographics / Token Intake         +-------------------+
  |  PATIENT / PARENT| -------------------------------------------> |                   |
  |                  | <------------------------------------------- |                   |
  +------------------+           Reports & Growth Analytics         |                   |
                                                                    |     CDC EMR &     |
  +------------------+          Patient Check-In & Queue Sync       |   STANDARDIZED    |
  |   RECEPTIONIST   | -------------------------------------------> |   SCALES SYSTEM   |
  |     / ADMIN      | <------------------------------------------- |      (CORE)       |
  +------------------+           Master Configuration & Rooms       |                   |
                                                                    |                   |
  +------------------+          Clinical Intake & Assignments       |                   |
  |  PEDIATRICIAN /  | -------------------------------------------> |                   |
  |     DOCTOR       | <------------------------------------------- |                   |
  +------------------+         Standardized Scores & Sign-Off       |                   |
                                                                    |                   |
  +------------------+          Session Logs & Scale Assessments    |                   |
  |    THERAPIST /   | -------------------------------------------> |                   |
  |    CLINICIAN     | <------------------------------------------- |                   |
  +------------------+          Live Room Queue & Trajectory        +-------------------+`;
  printCodeBlock(dfd0Ascii);

  printSubHeading('3.2 DFD Level 1 — Subsystem Process Decomposition');
  printParagraph('Decomposes the core system into 6 discrete processes connected to persistent database storage:');
  
  const dfd1Ascii = `
  [Parent] --------> (1.0 Patient Intake & Queue Dispatch) -------> [therapy_patient / visits]
                                                                               |
  [Doctor] --------> (2.0 Clinical Assessment & Orders)    <-------------------+
                               |              |
                               v              v
      [therapy_initial/dev_assessment]   [therapy_visit_details / assignments]
                                              |                    |
                                              v                    v
  [Therapist] -----> (3.0 Standardized Scales Engine)      (4.0 Call Token & TV Queue) <--- [Socket.IO]
                               |                                   |
                               v                                   v
                  [therapy_*_scale & details]             [therapy_room_live_status]
                                                                   |
  [Therapist] -----> (5.0 Session Execution & Logs) <--------------+
                               |
                               v
                  [therapy_sessions / summaries]`;
  printCodeBlock(dfd1Ascii);

  // --- SECTION 4: ER DIAGRAMS ---
  printSectionHeading('4. DATABASE ARCHITECTURE & RELATIONAL ER SCHEMAS');
  printParagraph('The CDC relational database contains 34 core tables spanning clinical encounters, multidisciplinary therapy dispatch, standardized developmental scales, and longitudinal tracking:');
  
  const erdAscii = `
  +--------------------+         1:N         +--------------------+         1:N         +---------------------+
  |  therapy_patient   | ------------------> |   therapy_visits   | ------------------> | therapy_assignments |
  |  (pt_no PK)        |                     |   (visit_slno PK)  |                     | (assignment_id PK)  |
  +--------------------+                     +--------------------+                     +---------------------+
            |                                                                                      |
            | 1:N                                                                                  | 1:N
            v                                                                                      v
  +--------------------+                                                                +---------------------+
  | growth_records     |                                                                |  therapy_sessions   |
  | (growth_id PK)     |                                                                |  (session_id PK)    |
  +--------------------+                                                                +---------------------+
            |                                                                                      | 1:1
            v                                                                                      v
  +--------------------+                                                                +---------------------+
  | dev_followup_main  | ===> (visits, AT angles, DDST domains)                         | session_summaries   |
  +--------------------+                                                                +---------------------+

                      STANDARDIZED SCALES SUBSYSTEM (1:N PER PATIENT / ENCOUNTER)
  - therapy_tdsc_scale (Header)   ---> therapy_tdsc_details (27 Milestone Items)
  - therapy_lest_scale (Header)   ---> therapy_lest_details (33+ Milestone Items)
  - therapy_denver_scale (Header) ---> therapy_denver_details (125 Sector Items) + denver_behavior_eval
  - therapy_mchat_scale (Header)  ---> therapy_mchat_details (20 Autism Screening Items)
  - therapy_vsms_scale (Header)   ---> therapy_vsms_details (117 Social Items)
  - therapy_tabc_scale (Header)   ---> therapy_tabc_details (15 Autism Behavior Items)`;
  printCodeBlock(erdAscii);

  // --- SECTION 5: SQL QUERIES ---
  printSectionHeading('5. COMPREHENSIVE SQL QUERY REPOSITORY (BY SERVICE)');
  
  const sampleQueries = [
    ['Therapy Requisition & Detail Insertion', 'INSERT INTO therapy_visit_details (vsc_slno, pt_no, vsn_token, vsd_date, visit_status, therapy_type_id, em_id, room_id, therapy_status, remarks, created_by) VALUES ?;'],
    ['Start Therapy Session Record', 'INSERT INTO therapy_sessions (assignment_id, pt_no, vsc_slno, do_code, em_id, room_id, therapy_date, therapy_start_time, session_duration_minutes, session_status, vsn_token, created_by) VALUES (?, ?, ?, ?, ?, ?, CURRENT_DATE(), CURRENT_TIME(), 0, \'Ongoing\', ?, ?);'],
    ['Upsert Real-Time Room Live Status', 'INSERT INTO therapy_room_live_status (assignment_id, room_id, therapy_type_id, vsn_token, ptc_ptname, pt_no, em_id, room_status, created_by, edited_by) VALUES (?, ?, ?, ?, ?, ?, ?, \'In Session\', ?, ?) ON DUPLICATE KEY UPDATE assignment_id = VALUES(assignment_id), room_status = \'In Session\', edited_date = CURRENT_TIMESTAMP;'],
    ['Fetch 5-Room Live Occupancy Grid', 'SELECT ls.status_id, ls.assignment_id, ls.room_id, ls.vsn_token, ls.ptc_ptname, ls.pt_no, ls.room_status, tr.room_name, tr.room_number, tt.therapy_name, tm.therapist_name FROM therapy_room_live_status ls LEFT JOIN therapy_rooms tr ON ls.room_id = tr.room_id LEFT JOIN therapy_types tt ON ls.therapy_type_id = tt.therapy_type_id LEFT JOIN therapist_master tm ON ls.em_id = tm.em_id GROUP BY ls.room_id ORDER BY tr.room_number ASC;'],
    ['Complete Therapy Session Summary', 'INSERT INTO therapy_session_summaries (session_id, assignment_id, therapist_observation, patient_response, next_visit_date, remarks, created_by, created_date) VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP);'],
    ['Insert LEST Scale & Per-Item Scores', 'INSERT INTO therapy_lest_scale (assignment_id, pt_no, chronological_age_months, language_age_months, quest_submodslno, scores, language_delay_flag, interpretation, remarks, assessed_by, examiner_signature, assessment_date, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);\nINSERT INTO therapy_lest_details (lest_id, pt_no, quest_slno, quest_submodslno, scores, created_by) VALUES ?;'],
    ['Insert Child Growth Record', 'INSERT INTO therapy_growth_records (assignment_id, pt_no, age_in_months, weight_kg, height_cm, head_circumference_cm, bmi, weight_percentile, height_percentile, head_percentile, recorded_date, recorded_by, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);'],
    ['Consolidate Overall Assessment Summary', 'INSERT INTO therapy_overall_summary (pt_no, assessment_date, overall_summary, create_date, created_by) VALUES (?, ?, ?, CURRENT_TIMESTAMP(), ?)\nON DUPLICATE KEY UPDATE overall_summary = VALUES(overall_summary), last_edited_date = CURRENT_TIMESTAMP();']
  ];

  sampleQueries.forEach(([qTitle, qSql]) => {
    printSubHeading(qTitle);
    printCodeBlock(qSql);
  });

  // --- SECTION 6: DATA DICTIONARY ---
  printSectionHeading('6. DATABASE SCHEMA DATA DICTIONARY (TABLE INDEX)');
  printParagraph('Overview of primary key and foreign key structures across all 34 CDC schema tables:');

  const dictRows = [
    'therapy_patient (patient_id PK, pt_no UK): Patient demographics from HIS',
    'therapy_visits (visit_slno PK, pt_no FK): Daily appointment visit tokens',
    'therapy_visit_details (detail_slno PK, pt_no FK, therapy_type_id FK): Requisition items',
    'therapy_assignments (assignment_id PK, pt_no FK): Core therapy dispatch orders',
    'therapy_room_live_status (status_id PK, room_id FK): Real-time room occupancy',
    'therapy_sessions (session_id PK, assignment_id FK): Session duration & timer logs',
    'therapy_session_summaries (summary_id PK, session_id FK): Therapist observations & notes',
    'therapy_initial_assessment_main (assessment_id PK): Clinical examination header',
    'therapy_dev_assessment_main (dev_id PK): Developmental assessment header',
    'therapy_lest_scale (lest_id PK) & details (lest_dlt_slno PK): Language evaluation items',
    'therapy_tdsc_scale (tdsc_id PK) & details (tdsc_dlt_slno PK): 27-item developmental screening',
    'therapy_denver_scale (denver_id PK), details & behavior_eval: 125 sector items & compliance',
    'therapy_mchat_scale (mchat_id PK) & details: 20-item autism screening checklist',
    'therapy_vsms_scale (vsms_id PK) & details: 117-item social maturity scale (SA/SQ)',
    'therapy_tabc_scale (tabc_id PK) & details: 15-item autism behavior checklist',
    'therapy_growth_records (growth_id PK): Physical metrics & WHO/IAP percentiles',
    'therapy_dev_followup_main, visits, at_angles, ddst_domains: Longitudinal tracking',
    'therapy_overall_summary (summary_slno PK): Consolidated patient developmental report',
    'therapy_types, therapist_master, therapy_rooms: CDC Master records',
    'therapy_user_rights, doctor_mapping, user_mapping: Access control & clinician linkage'
  ];

  dictRows.forEach(r => printParagraph('• ' + r));

  // Footer on all pages
  const totalPages = doc.bufferedPageRange().count;
  for (let i = 0; i < totalPages; i++) {
    doc.switchToPage(i);
    doc.fillColor('#94A3B8')
       .fontSize(7.5)
       .font('Helvetica')
       .text(
         `DietCare EMR — Child Development Centre (CDC) System Documentation  |  Page ${i + 1} of ${totalPages}`,
         40,
         doc.page.height - 25,
         { align: 'center', width: doc.page.width - 80 }
       );
  }

  doc.end();

  return new Promise((resolve, reject) => {
    stream.on('finish', () => {
      console.log('PDF successfully written to: ' + outputPath);
      resolve(outputPath);
    });
    stream.on('error', reject);
  });
}

// Execute PDF build
const targetPdf1 = path.resolve('f:/CDC_PROJECT/CDC_Full_Documentation.pdf');
const targetPdf2 = path.resolve('f:/CDC_PROJECT/cdc_project/CDC_Full_Documentation.pdf');

console.log('Building CDC Documentation PDF...');
buildPdf(targetPdf1).then(() => {
  fs.copyFileSync(targetPdf1, targetPdf2);
  console.log('Synchronized to cdc_project/CDC_Full_Documentation.pdf');
}).catch(err => {
  console.error('Error generating PDF:', err);
});
