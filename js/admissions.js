/**
 * admissions.js — Oakridge International Academy
 *
 * Controls the Admissions page SPA-style two-state transition:
 *
 *  STATE 1 (default) — Informational view (rendered in HTML)
 *  STATE 2           — Multi-step application form
 *                      Injected via DOM manipulation when the
 *                      "Proceed to Online Application" button is clicked.
 *
 * Form steps:
 *  0 → Student Information
 *  1 → Parent / Guardian Details
 *  2 → Medical Information
 *  3 → Review & Payment
 */

'use strict';

/* ═══════════════════════════════════════════════════════════
   FORM DATA STORE
   Collects values across steps so the Review step can display
   a full confirmation summary.
   ═══════════════════════════════════════════════════════════ */
const formData = {
  // Step 0 — Student Information
  studentFullName: '',
  studentDOB:      '',
  studentGender:   '',
  entryLevel:      '',

  // Step 1 — Parent / Guardian
  parentName:    '',
  parentPhone:   '',
  parentEmail:   '',
  parentAddress: '',

  // Step 2 — Medical
  bloodGroup:        '',
  allergies:         '',
  emergencyContact:  '',
};

/* Step metadata — titles and subtitles rendered per step */
const STEPS = [
  {
    label:    'Student Info',
    title:    'Student Information',
    subtitle: 'Please provide accurate details about the prospective student.',
  },
  {
    label:    'Parent/Guardian',
    title:    'Parent / Guardian Details',
    subtitle: 'These contact details will be used for all official communications.',
  },
  {
    label:    'Medical',
    title:    'Medical Information',
    subtitle: 'This information is kept strictly confidential and used for student welfare only.',
  },
  {
    label:    'Review & Pay',
    title:    'Review & Payment',
    subtitle: 'Please review your application details before proceeding to payment.',
  },
];

let currentStep = 0; // Active step index (0-based)

/* ═══════════════════════════════════════════════════════════
   INIT — wire up the "Proceed" button in STATE 1
   ═══════════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  const proceedBtn = document.getElementById('btn-proceed-application');
  if (proceedBtn) {
    proceedBtn.addEventListener('click', transitionToApplicationForm);
  }
});

/* ═══════════════════════════════════════════════════════════
   STATE TRANSITION — replace container content with form view
   ═══════════════════════════════════════════════════════════ */
function transitionToApplicationForm() {
  const container = document.getElementById('admissions-container');
  if (!container) return;

  currentStep = 0; // reset to first step

  // Completely clear existing content and inject form markup
  container.innerHTML = buildApplicationView();

  // Scroll container top into view smoothly
  container.scrollIntoView({ behavior: 'smooth', block: 'start' });

  // Wire up navigation buttons
  wireFormNavigation();

  // Render the first step
  renderStep(currentStep);
}

/* ═══════════════════════════════════════════════════════════
   BUILD APPLICATION VIEW — returns full HTML string for STATE 2
   Includes the sticky warning banner + form scaffolding
   ═══════════════════════════════════════════════════════════ */
function buildApplicationView() {
  return `
    <!-- ── Absolute warning banner ── -->
    <div class="application-warning-banner" role="alert" aria-live="assertive">
      <span class="application-warning-banner__icon" aria-hidden="true">⚠️</span>
      <p class="application-warning-banner__text">
        <strong>Important Notice:</strong> You will pay a mandatory registration processing fee of
        <strong>₦25,000</strong> to complete this online application.
      </p>
    </div>

    <!-- ── Form wrapper ── -->
    <div class="application-form-wrap">
      <div class="application-form-inner">

        <!-- Step progress indicator -->
        <nav class="form-progress" aria-label="Application form progress">
          ${STEPS.map((step, i) => `
            <div
              class="form-progress__step${i === 0 ? ' active' : ''}"
              id="progress-step-${i}"
              aria-label="Step ${i + 1}: ${step.label}"
              role="listitem"
            >
              <div class="form-progress__dot" aria-hidden="true">${i + 1}</div>
              <span class="form-progress__label">${step.label}</span>
            </div>
          `).join('')}
        </nav>

        <!-- Form card — step content injected here -->
        <div class="form-card" id="form-card">
          <!-- renderStep() populates this -->
        </div>

        <!-- Navigation buttons -->
        <div class="form-navigation" role="group" aria-label="Form navigation">
          <button
            type="button"
            id="btn-prev"
            class="btn-form-nav"
            aria-label="Go to previous step"
            disabled
          >
            ← Previous
          </button>
          <button
            type="button"
            id="btn-next"
            class="btn-form-nav"
            aria-label="Go to next step"
          >
            Next Step →
          </button>
        </div>

      </div><!-- /.application-form-inner -->
    </div><!-- /.application-form-wrap -->
  `;
}

/* ═══════════════════════════════════════════════════════════
   RENDER STEP — injects the correct step content into #form-card
   ═══════════════════════════════════════════════════════════ */
function renderStep(stepIndex) {
  const formCard = document.getElementById('form-card');
  if (!formCard) return;

  const step = STEPS[stepIndex];

  // Build step content based on stepIndex
  let stepHTML = '';
  switch (stepIndex) {
    case 0: stepHTML = buildStep0(); break;
    case 1: stepHTML = buildStep1(); break;
    case 2: stepHTML = buildStep2(); break;
    case 3: stepHTML = buildStep3(); break;
  }

  // Inject step header + content into card
  formCard.innerHTML = `
    <h2 class="form-card__title">${step.title}</h2>
    <p class="form-card__subtitle">Step ${stepIndex + 1} of ${STEPS.length} — ${step.subtitle}</p>
    ${stepHTML}
  `;

  // Update progress indicator
  updateProgressIndicator(stepIndex);

  // Update Prev / Next button states
  updateNavButtons(stepIndex);

  // Smooth scroll form into view
  formCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/* ═══════════════════════════════════════════════════════════
   STEP 0 — Student Information
   ═══════════════════════════════════════════════════════════ */
function buildStep0() {
  return `
    <div class="form-row">
      <div class="form-group">
        <label for="student-full-name" class="form-label">Full Name <span aria-hidden="true" style="color:var(--error-color)">*</span></label>
        <input
          type="text"
          id="student-full-name"
          name="studentFullName"
          class="form-input"
          placeholder="e.g. Adaeze Nwosu"
          value="${escapeHTML(formData.studentFullName)}"
          autocomplete="name"
          required
          aria-required="true"
        />
      </div>

      <div class="form-group">
        <label for="student-dob" class="form-label">Date of Birth <span aria-hidden="true" style="color:var(--error-color)">*</span></label>
        <input
          type="date"
          id="student-dob"
          name="studentDOB"
          class="form-input"
          value="${escapeHTML(formData.studentDOB)}"
          required
          aria-required="true"
        />
      </div>
    </div>

    <div class="form-row">
      <div class="form-group">
        <label for="student-gender" class="form-label">Gender <span aria-hidden="true" style="color:var(--error-color)">*</span></label>
        <select id="student-gender" name="studentGender" class="form-select" required aria-required="true">
          <option value="" disabled ${!formData.studentGender ? 'selected' : ''}>Select gender</option>
          <option value="Female"             ${formData.studentGender === 'Female'             ? 'selected' : ''}>Female</option>
          <option value="Male"               ${formData.studentGender === 'Male'               ? 'selected' : ''}>Male</option>
          <option value="Prefer not to say"  ${formData.studentGender === 'Prefer not to say'  ? 'selected' : ''}>Prefer not to say</option>
        </select>
      </div>

      <div class="form-group">
        <label for="entry-level" class="form-label">Entry Level / Class <span aria-hidden="true" style="color:var(--error-color)">*</span></label>
        <select id="entry-level" name="entryLevel" class="form-select" required aria-required="true">
          <option value="" disabled ${!formData.entryLevel ? 'selected' : ''}>Select entry level</option>
          <optgroup label="Pre-School">
            <option value="Pre-Nursery (Age 2–3)"  ${formData.entryLevel === 'Pre-Nursery (Age 2–3)'  ? 'selected' : ''}>Pre-Nursery (Age 2–3)</option>
            <option value="Nursery 1 (Age 3–4)"    ${formData.entryLevel === 'Nursery 1 (Age 3–4)'    ? 'selected' : ''}>Nursery 1 (Age 3–4)</option>
            <option value="Nursery 2 (Age 4–5)"    ${formData.entryLevel === 'Nursery 2 (Age 4–5)'    ? 'selected' : ''}>Nursery 2 (Age 4–5)</option>
          </optgroup>
          <optgroup label="Primary School">
            <option value="Primary 1"  ${formData.entryLevel === 'Primary 1'  ? 'selected' : ''}>Primary 1</option>
            <option value="Primary 2"  ${formData.entryLevel === 'Primary 2'  ? 'selected' : ''}>Primary 2</option>
            <option value="Primary 3"  ${formData.entryLevel === 'Primary 3'  ? 'selected' : ''}>Primary 3</option>
            <option value="Primary 4"  ${formData.entryLevel === 'Primary 4'  ? 'selected' : ''}>Primary 4</option>
            <option value="Primary 5"  ${formData.entryLevel === 'Primary 5'  ? 'selected' : ''}>Primary 5</option>
            <option value="Primary 6"  ${formData.entryLevel === 'Primary 6'  ? 'selected' : ''}>Primary 6</option>
          </optgroup>
          <optgroup label="Secondary — JSS">
            <option value="JSS 1" ${formData.entryLevel === 'JSS 1' ? 'selected' : ''}>JSS 1</option>
            <option value="JSS 2" ${formData.entryLevel === 'JSS 2' ? 'selected' : ''}>JSS 2</option>
            <option value="JSS 3" ${formData.entryLevel === 'JSS 3' ? 'selected' : ''}>JSS 3</option>
          </optgroup>
          <optgroup label="Secondary — SSS">
            <option value="SSS 1" ${formData.entryLevel === 'SSS 1' ? 'selected' : ''}>SSS 1</option>
            <option value="SSS 2" ${formData.entryLevel === 'SSS 2' ? 'selected' : ''}>SSS 2</option>
            <option value="SSS 3" ${formData.entryLevel === 'SSS 3' ? 'selected' : ''}>SSS 3</option>
          </optgroup>
        </select>
      </div>
    </div>
  `;
}

/* ═══════════════════════════════════════════════════════════
   STEP 1 — Parent / Guardian Details
   ═══════════════════════════════════════════════════════════ */
function buildStep1() {
  return `
    <div class="form-row">
      <div class="form-group">
        <label for="parent-name" class="form-label">Parent / Guardian Full Name <span aria-hidden="true" style="color:var(--error-color)">*</span></label>
        <input
          type="text"
          id="parent-name"
          name="parentName"
          class="form-input"
          placeholder="e.g. Mr. Chukwuemeka Nwosu"
          value="${escapeHTML(formData.parentName)}"
          autocomplete="name"
          required
          aria-required="true"
        />
      </div>

      <div class="form-group">
        <label for="parent-phone" class="form-label">Phone Number <span aria-hidden="true" style="color:var(--error-color)">*</span></label>
        <input
          type="tel"
          id="parent-phone"
          name="parentPhone"
          class="form-input"
          placeholder="e.g. +234 080 0000 0000"
          value="${escapeHTML(formData.parentPhone)}"
          autocomplete="tel"
          required
          aria-required="true"
        />
      </div>
    </div>

    <div class="form-group">
      <label for="parent-email" class="form-label">Email Address <span aria-hidden="true" style="color:var(--error-color)">*</span></label>
      <input
        type="email"
        id="parent-email"
        name="parentEmail"
        class="form-input"
        placeholder="e.g. parent@email.com"
        value="${escapeHTML(formData.parentEmail)}"
        autocomplete="email"
        required
        aria-required="true"
      />
    </div>

    <div class="form-group">
      <label for="parent-address" class="form-label">Home / Residential Address <span aria-hidden="true" style="color:var(--error-color)">*</span></label>
      <textarea
        id="parent-address"
        name="parentAddress"
        class="form-textarea"
        placeholder="e.g. 42 Awolowo Road, Ikoyi, Lagos"
        rows="3"
        required
        aria-required="true"
      >${escapeHTML(formData.parentAddress)}</textarea>
    </div>
  `;
}

/* ═══════════════════════════════════════════════════════════
   STEP 2 — Medical Information
   ═══════════════════════════════════════════════════════════ */
function buildStep2() {
  return `
    <div class="form-row">
      <div class="form-group">
        <label for="blood-group" class="form-label">Blood Group <span aria-hidden="true" style="color:var(--error-color)">*</span></label>
        <select id="blood-group" name="bloodGroup" class="form-select" required aria-required="true">
          <option value="" disabled ${!formData.bloodGroup ? 'selected' : ''}>Select blood group</option>
          ${['A+','A−','B+','B−','AB+','AB−','O+','O−','Unknown'].map(bg =>
            `<option value="${bg}" ${formData.bloodGroup === bg ? 'selected' : ''}>${bg}</option>`
          ).join('')}
        </select>
      </div>

      <div class="form-group">
        <label for="emergency-contact" class="form-label">Emergency Contact Number <span aria-hidden="true" style="color:var(--error-color)">*</span></label>
        <input
          type="tel"
          id="emergency-contact"
          name="emergencyContact"
          class="form-input"
          placeholder="e.g. +234 090 0000 0000"
          value="${escapeHTML(formData.emergencyContact)}"
          required
          aria-required="true"
        />
      </div>
    </div>

    <div class="form-group">
      <label for="allergies" class="form-label">Known Allergies or Medical Conditions</label>
      <textarea
        id="allergies"
        name="allergies"
        class="form-textarea"
        placeholder="List any known allergies, chronic conditions, or medications. Write 'None' if not applicable."
        rows="4"
      >${escapeHTML(formData.allergies)}</textarea>
      <small style="font-size:var(--text-xs);color:var(--text-light);margin-top:var(--space-1);display:block;">
        This information is strictly confidential and used only for the student's welfare.
      </small>
    </div>

    <div
      style="background:rgba(201,151,0,0.08);border:1px solid rgba(201,151,0,0.25);border-radius:var(--radius-md);padding:var(--space-4);font-size:var(--text-sm);color:var(--text-medium);"
      role="note"
    >
      <strong style="color:var(--primary-color);">📋 Documentation Required:</strong>
      At the time of assessment, please bring a copy of the student's immunisation record and any relevant medical reports.
    </div>
  `;
}

/* ═══════════════════════════════════════════════════════════
   STEP 3 — Review & Payment
   ═══════════════════════════════════════════════════════════ */
function buildStep3() {
  // Build a human-readable summary from stored formData
  const sections = [
    {
      title: 'Student Information',
      items: [
        { label: 'Full Name',    value: formData.studentFullName || '—' },
        { label: 'Date of Birth', value: formData.studentDOB ? formatDate(formData.studentDOB) : '—' },
        { label: 'Gender',       value: formData.studentGender || '—' },
        { label: 'Entry Level',  value: formData.entryLevel    || '—' },
      ],
    },
    {
      title: 'Parent / Guardian',
      items: [
        { label: 'Name',    value: formData.parentName    || '—' },
        { label: 'Phone',   value: formData.parentPhone   || '—' },
        { label: 'Email',   value: formData.parentEmail   || '—' },
        { label: 'Address', value: formData.parentAddress || '—' },
      ],
    },
    {
      title: 'Medical Information',
      items: [
        { label: 'Blood Group',       value: formData.bloodGroup       || '—' },
        { label: 'Allergies',         value: formData.allergies        || 'None stated' },
        { label: 'Emergency Contact', value: formData.emergencyContact || '—' },
      ],
    },
  ];

  const reviewSectionsHTML = sections.map(section => `
    <div class="review-section">
      <p class="review-section__title">${section.title}</p>
      ${section.items.map(item => `
        <div class="review-item">
          <span class="review-item__label">${item.label}</span>
          <span class="review-item__value">${escapeHTML(item.value)}</span>
        </div>
      `).join('')}
    </div>
  `).join('');

  return `
    ${reviewSectionsHTML}

    <!-- Payment box -->
    <div class="payment-box" role="region" aria-label="Payment details">
      <p style="font-size:var(--text-xs);font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:var(--secondary-color);margin-bottom:var(--space-2);">
        Registration Processing Fee
      </p>
      <p class="payment-box__amount">₦25,000</p>
      <p class="payment-box__desc">
        A one-time, non-refundable fee to process your application.<br />
        This fee does not form part of tuition or other school levies.
      </p>
      <!-- Non-functional payment button as per spec -->
      <button
        type="button"
        class="btn-pay"
        disabled
        aria-disabled="true"
        title="Payment gateway integration pending"
        aria-label="Pay ₦25,000 Registration Fee — payment gateway coming soon"
      >
        🔒 Pay ₦25,000 Registration Fee
      </button>
      <p style="font-size:var(--text-xs);color:rgba(247,249,252,0.50);margin-top:var(--space-3);">
        Secure payment powered by Paystack &amp; Flutterwave (integration pending)
      </p>
    </div>
  `;
}

/* ═══════════════════════════════════════════════════════════
   PROGRESS INDICATOR UPDATE
   ═══════════════════════════════════════════════════════════ */
function updateProgressIndicator(activeIndex) {
  STEPS.forEach((_, i) => {
    const stepEl = document.getElementById(`progress-step-${i}`);
    if (!stepEl) return;

    // Reset classes
    stepEl.classList.remove('active', 'completed');

    if (i < activeIndex) {
      stepEl.classList.add('completed');
      // Show checkmark in completed dot
      const dot = stepEl.querySelector('.form-progress__dot');
      if (dot) dot.textContent = '✓';
    } else if (i === activeIndex) {
      stepEl.classList.add('active');
      const dot = stepEl.querySelector('.form-progress__dot');
      if (dot) dot.textContent = i + 1;
    } else {
      const dot = stepEl.querySelector('.form-progress__dot');
      if (dot) dot.textContent = i + 1;
    }
  });
}

/* ═══════════════════════════════════════════════════════════
   NAV BUTTON STATE MANAGEMENT
   ═══════════════════════════════════════════════════════════ */
function updateNavButtons(stepIndex) {
  const prevBtn = document.getElementById('btn-prev');
  const nextBtn = document.getElementById('btn-next');
  if (!prevBtn || !nextBtn) return;

  // Previous — disabled on first step
  prevBtn.disabled = stepIndex === 0;

  // Last step: hide Next, show nothing (payment button is inside card)
  if (stepIndex === STEPS.length - 1) {
    nextBtn.style.display = 'none';
  } else {
    nextBtn.style.display = '';
    nextBtn.textContent = stepIndex === STEPS.length - 2
      ? 'Review Application →'
      : 'Next Step →';
  }
}

/* ═══════════════════════════════════════════════════════════
   FORM NAVIGATION WIRING
   ═══════════════════════════════════════════════════════════ */
function wireFormNavigation() {
  // Use event delegation on the container since buttons are re-created
  const container = document.getElementById('admissions-container');
  if (!container) return;

  container.addEventListener('click', (e) => {
    if (e.target.id === 'btn-next' || e.target.closest('#btn-next')) {
      handleNext();
    } else if (e.target.id === 'btn-prev' || e.target.closest('#btn-prev')) {
      handlePrev();
    }
  });
}

/** Save current step fields → advance to next step */
function handleNext() {
  if (!collectCurrentStepData()) return; // validation failed
  if (currentStep < STEPS.length - 1) {
    currentStep++;
    renderStep(currentStep);
  }
}

/** Go back one step */
function handlePrev() {
  collectCurrentStepData(); // save silently (no validation on back)
  if (currentStep > 0) {
    currentStep--;
    renderStep(currentStep);
  }
}

/* ═══════════════════════════════════════════════════════════
   DATA COLLECTION — reads current step fields into formData
   Returns true if valid, false if required fields missing
   ═══════════════════════════════════════════════════════════ */
function collectCurrentStepData() {
  switch (currentStep) {
    case 0: {
      const name   = document.getElementById('student-full-name');
      const dob    = document.getElementById('student-dob');
      const gender = document.getElementById('student-gender');
      const level  = document.getElementById('entry-level');

      // Basic required validation
      if (!validateRequired([name, dob, gender, level])) return false;

      formData.studentFullName = name.value.trim();
      formData.studentDOB      = dob.value;
      formData.studentGender   = gender.value;
      formData.entryLevel      = level.value;
      return true;
    }

    case 1: {
      const pName    = document.getElementById('parent-name');
      const pPhone   = document.getElementById('parent-phone');
      const pEmail   = document.getElementById('parent-email');
      const pAddress = document.getElementById('parent-address');

      if (!validateRequired([pName, pPhone, pEmail, pAddress])) return false;

      formData.parentName    = pName.value.trim();
      formData.parentPhone   = pPhone.value.trim();
      formData.parentEmail   = pEmail.value.trim();
      formData.parentAddress = pAddress.value.trim();
      return true;
    }

    case 2: {
      const bg        = document.getElementById('blood-group');
      const emergency = document.getElementById('emergency-contact');
      const allergies = document.getElementById('allergies');

      if (!validateRequired([bg, emergency])) return false;

      formData.bloodGroup       = bg.value;
      formData.emergencyContact = emergency.value.trim();
      formData.allergies        = allergies ? allergies.value.trim() : '';
      return true;
    }

    case 3:
      // Review step — no collection needed
      return true;
  }

  return true;
}

/* ═══════════════════════════════════════════════════════════
   VALIDATION HELPER — marks empty required fields red
   ═══════════════════════════════════════════════════════════ */
function validateRequired(fields) {
  let isValid = true;

  fields.forEach((field) => {
    if (!field) return;
    const isEmpty = !field.value || field.value.trim() === '';
    field.style.borderColor = isEmpty ? 'var(--error-color)' : '';
    field.style.boxShadow   = isEmpty
      ? '0 0 0 3px rgba(239,68,68,0.12)'
      : '';

    if (isEmpty) {
      isValid = false;
      // Brief shake animation
      field.animate(
        [
          { transform: 'translateX(0)' },
          { transform: 'translateX(-6px)' },
          { transform: 'translateX(6px)' },
          { transform: 'translateX(-4px)' },
          { transform: 'translateX(4px)' },
          { transform: 'translateX(0)' },
        ],
        { duration: 360, easing: 'ease-in-out' }
      );
    }
  });

  if (!isValid) {
    // Scroll first invalid field into view
    const firstInvalid = fields.find(
      (f) => f && (!f.value || f.value.trim() === '')
    );
    if (firstInvalid) {
      firstInvalid.focus();
      firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  return isValid;
}

/* ═══════════════════════════════════════════════════════════
   UTILITY HELPERS
   ═══════════════════════════════════════════════════════════ */

/** Safely escape HTML special characters to prevent XSS */
function escapeHTML(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/** Format ISO date string (YYYY-MM-DD) to readable format */
function formatDate(isoString) {
  if (!isoString) return '—';
  try {
    const date = new Date(isoString + 'T00:00:00'); // force local time
    return date.toLocaleDateString('en-NG', {
      day:   'numeric',
      month: 'long',
      year:  'numeric',
    });
  } catch {
    return isoString;
  }
}
