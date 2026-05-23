/**
 * portal.js — Oakridge International Academy
 *
 * On DOMContentLoaded:
 *  1. Reads localStorage.getItem('userRole')
 *  2. If missing → redirects to login.html
 *  3. If 'student' → injects full student dashboard
 *  4. If 'teacher' → injects full teacher dashboard
 *
 * All markup is built using native ES6 template literals
 * and injected into #portal-root.
 */

'use strict';

document.addEventListener('DOMContentLoaded', () => {

  /* ── Read role from localStorage ── */
  const userRole = localStorage.getItem('userRole');

  /* ── Guard: no role → back to login ── */
  if (!userRole || (userRole !== 'student' && userRole !== 'teacher')) {
    window.location.replace('login.html');
    return;
  }

  /* ── Hide loading state, mount portal root ── */
  const loading    = document.getElementById('portal-loading');
  const portalRoot = document.getElementById('portal-root');

  if (!portalRoot) return;

  // Short delay for polished transition
  setTimeout(() => {
    if (loading) {
      loading.style.opacity    = '0';
      loading.style.transition = 'opacity 0.3s ease';
      setTimeout(() => loading.remove(), 300);
    }

    portalRoot.style.display = 'flex';
    portalRoot.style.flexDirection = 'column';
    portalRoot.style.minHeight = '100vh';

    // Inject role-appropriate dashboard
    if (userRole === 'student') {
      portalRoot.innerHTML = buildStudentDashboard();
    } else {
      portalRoot.innerHTML = buildTeacherDashboard();
    }

    // Wire interactive elements after injection
    wirePortalInteractions(userRole);

    // Update page title
    document.title = userRole === 'student'
      ? 'Student Portal | Oakridge International Academy'
      : 'Staff Portal | Oakridge International Academy';

  }, 900); // small delay lets the loading spinner display briefly
});

/* ═══════════════════════════════════════════════════════════
   SHARED TOPBAR TEMPLATE
   ═══════════════════════════════════════════════════════════ */
function buildTopbar(role) {
  const badgeClass = role === 'student' ? 'portal-topbar__badge--student' : 'portal-topbar__badge--teacher';
  const badgeLabel = role === 'student' ? '🎒 Student' : '📚 Teacher';

  return `
    <header class="portal-topbar" role="banner">
      <div class="portal-topbar__inner">

        <a href="index.html" class="portal-topbar__brand" aria-label="Return to Oakridge International Academy website">
          <div class="portal-topbar__crest" aria-hidden="true">OIA</div>
          <span class="portal-topbar__name">Oakridge International Academy</span>
        </a>

        <div class="portal-topbar__actions">
          <span class="portal-topbar__badge ${badgeClass}" aria-label="Logged in as ${role}">
            <span class="portal-topbar__badge-dot" aria-hidden="true"></span>
            ${badgeLabel}
          </span>
          <button
            class="portal-logout-btn"
            id="portal-logout-btn"
            type="button"
            aria-label="Log out of portal"
          >
            Log Out
          </button>
        </div>

      </div>
    </header>
  `;
}

/* ═══════════════════════════════════════════════════════════
   SHARED FOOTER TEMPLATE
   ═══════════════════════════════════════════════════════════ */
function buildPortalFooter() {
  return `
    <footer
      style="
        background:var(--primary-dark);
        border-top:1px solid rgba(201,151,0,0.15);
        padding:var(--space-5) var(--space-6);
        text-align:center;
        font-size:var(--text-xs);
        color:rgba(247,249,252,0.35);
        margin-top:auto;
      "
      role="contentinfo"
    >
      &copy; 2026 Oakridge International Academy &nbsp;|&nbsp; Portal v2.4.1 &nbsp;|&nbsp;
      <a href="index.html" style="color:var(--secondary-color);text-decoration:none;">Return to Main Website</a>
    </footer>
  `;
}

/* ═══════════════════════════════════════════════════════════
   STUDENT DASHBOARD
   ═══════════════════════════════════════════════════════════ */
function buildStudentDashboard() {
  const today = new Date().toLocaleDateString('en-NG', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });

  return `
    ${buildTopbar('student')}

    <!-- Welcome Banner -->
    <section class="portal-welcome" aria-labelledby="student-welcome-heading">
      <div class="portal-welcome__inner">
        <div>
          <p class="portal-welcome__greeting">Good morning 👋</p>
          <h1 class="portal-welcome__name" id="student-welcome-heading">
            Welcome back, Tunde Fashola
          </h1>
          <p class="portal-welcome__meta">
            <span>Grade 10</span>
            <span class="portal-welcome__meta-sep" aria-hidden="true">·</span>
            <span>🏆 Gold House</span>
            <span class="portal-welcome__meta-sep" aria-hidden="true">·</span>
            <span>2025 / 2026 Academic Year</span>
          </p>
          <p class="portal-welcome__date" aria-label="Today's date">${today}</p>
        </div>
        <div style="flex-shrink:0;display:none" id="student-avatar-wrap" aria-hidden="true">
          <!-- Avatar placeholder for desktop -->
        </div>
      </div>
    </section>

    <!-- Portal main content -->
    <main class="portal-main" id="portal-main" role="main">

      <!-- ── Metrics Cards ── -->
      <section aria-labelledby="metrics-heading">
        <h2 id="metrics-heading" class="sr-only" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);">
          Performance Metrics
        </h2>
        <div class="metrics-grid" role="list" aria-label="Term performance metrics">

          <div class="metric-card metric-card--green" role="listitem">
            <div class="metric-card__icon" aria-hidden="true">📅</div>
            <div class="metric-card__content">
              <p class="metric-card__label">Term Attendance</p>
              <p class="metric-card__value">96.4%</p>
              <p class="metric-card__sub">2 absences this term</p>
            </div>
          </div>

          <div class="metric-card metric-card--gold" role="listitem">
            <div class="metric-card__icon" aria-hidden="true">🏅</div>
            <div class="metric-card__content">
              <p class="metric-card__label">Class Rank</p>
              <p class="metric-card__value">3rd</p>
              <p class="metric-card__sub">Out of 38 students</p>
            </div>
          </div>

          <div class="metric-card metric-card--navy" role="listitem">
            <div class="metric-card__icon" aria-hidden="true">⭐</div>
            <div class="metric-card__content">
              <p class="metric-card__label">Merit Points</p>
              <p class="metric-card__value">45</p>
              <p class="metric-card__sub">Top 10% of year group</p>
            </div>
          </div>

        </div>
      </section>

      <!-- ── Dashboard Grid (Timetable + Assignments) ── -->
      <div class="portal-dashboard-grid">

        <!-- Daily Timetable Widget -->
        <section class="widget-card" aria-labelledby="timetable-heading">
          <div class="widget-card__header">
            <h2 class="widget-card__title" id="timetable-heading">
              <span class="widget-card__title-icon" aria-hidden="true">🗓️</span>
              Today's Timetable
            </h2>
            <span class="widget-card__action" aria-label="View full weekly timetable">Full Schedule →</span>
          </div>
          <div class="widget-card__body">
            <div class="timetable" role="region" aria-label="Today's class schedule">
              <table class="timetable__table" aria-label="Daily timetable for Tunde Fashola">
                <thead>
                  <tr>
                    <th scope="col">Time</th>
                    <th scope="col">Subject / Period</th>
                    <th scope="col">Room</th>
                    <th scope="col">Teacher</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>7:30 AM</td>
                    <td>
                      <span class="period-badge period-badge--core">Mathematics</span>
                    </td>
                    <td>Room 12A</td>
                    <td>Mr. Okonkwo</td>
                  </tr>
                  <tr>
                    <td>9:00 AM</td>
                    <td>
                      <span class="period-badge period-badge--core">Civic Education</span>
                    </td>
                    <td>Room 8B</td>
                    <td>Mrs. Bello</td>
                  </tr>
                  <tr>
                    <td>10:30 AM</td>
                    <td>
                      <span class="period-badge period-badge--recess">Recess / Break</span>
                    </td>
                    <td>Quadrangle</td>
                    <td>—</td>
                  </tr>
                  <tr>
                    <td>11:00 AM</td>
                    <td>
                      <span class="period-badge period-badge--core">English Language</span>
                    </td>
                    <td>Room 6C</td>
                    <td>Ms. Adeyemi</td>
                  </tr>
                  <tr>
                    <td>12:30 PM</td>
                    <td>
                      <span class="period-badge period-badge--recess">Lunch Break</span>
                    </td>
                    <td>Dining Hall</td>
                    <td>—</td>
                  </tr>
                  <tr>
                    <td>1:30 PM</td>
                    <td>
                      <span class="period-badge period-badge--lab">Biology Lab</span>
                    </td>
                    <td>Science Lab 2</td>
                    <td>Mr. Emmanuel Okon</td>
                  </tr>
                  <tr>
                    <td>3:00 PM</td>
                    <td>
                      <span class="period-badge period-badge--admin">House Meeting</span>
                    </td>
                    <td>Gold House Hall</td>
                    <td>Mr. Adenekan</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <!-- Assignments / Action Checklist -->
        <section class="widget-card" aria-labelledby="assignments-heading">
          <div class="widget-card__header">
            <h2 class="widget-card__title" id="assignments-heading">
              <span class="widget-card__title-icon" aria-hidden="true">📋</span>
              Pending Assignments
            </h2>
            <span class="widget-card__action" aria-label="View all assignments">View All →</span>
          </div>
          <div class="widget-card__body">
            <div class="checklist" role="list" aria-label="Active assignment deadlines">

              <div class="checklist-item" role="listitem">
                <div
                  class="checklist-item__checkbox"
                  role="checkbox"
                  aria-checked="false"
                  tabindex="0"
                  aria-label="Mark Physics assignment as complete"
                  data-checkbox
                ></div>
                <div class="checklist-item__content">
                  <p class="checklist-item__title">Physics: Wave Motion Problem Set</p>
                  <p class="checklist-item__meta">
                    Due:
                    <span class="checklist-item__urgent">Tomorrow, May 24</span>
                    &nbsp;·&nbsp; Chapter 8, Qs 1–15
                  </p>
                </div>
              </div>

              <div class="checklist-item" role="listitem">
                <div
                  class="checklist-item__checkbox"
                  role="checkbox"
                  aria-checked="false"
                  tabindex="0"
                  aria-label="Mark Literature essay as complete"
                  data-checkbox
                ></div>
                <div class="checklist-item__content">
                  <p class="checklist-item__title">Literature: Essay — "Themes of Power in Achebe"</p>
                  <p class="checklist-item__meta">
                    Due: <span>May 27, 2026</span>
                    &nbsp;·&nbsp; Min. 800 words
                  </p>
                </div>
              </div>

              <div class="checklist-item" role="listitem">
                <div
                  class="checklist-item__checkbox"
                  role="checkbox"
                  aria-checked="false"
                  tabindex="0"
                  aria-label="Mark Mathematics test preparation as complete"
                  data-checkbox
                ></div>
                <div class="checklist-item__content">
                  <p class="checklist-item__title">Mathematics: Prepare for Mid-Term CA Test</p>
                  <p class="checklist-item__meta">
                    Due: <span>May 29, 2026</span>
                    &nbsp;·&nbsp; Topics: Trigonometry, Quadratics
                  </p>
                </div>
              </div>

              <div class="checklist-item" role="listitem">
                <div
                  class="checklist-item__checkbox"
                  role="checkbox"
                  aria-checked="false"
                  tabindex="0"
                  aria-label="Mark Chemistry lab report as complete"
                  data-checkbox
                ></div>
                <div class="checklist-item__content">
                  <p class="checklist-item__title">Chemistry: Lab Report — Acid-Base Titration</p>
                  <p class="checklist-item__meta">
                    Due: <span>June 3, 2026</span>
                    &nbsp;·&nbsp; Submit to Mr. Okon
                  </p>
                </div>
              </div>

            </div><!-- /.checklist -->
          </div>
        </section>

      </div><!-- /.portal-dashboard-grid -->
    </main>

    ${buildPortalFooter()}
  `;
}

/* ═══════════════════════════════════════════════════════════
   TEACHER DASHBOARD
   ═══════════════════════════════════════════════════════════ */
function buildTeacherDashboard() {
  const today = new Date().toLocaleDateString('en-NG', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });

  return `
    ${buildTopbar('teacher')}

    <!-- Welcome Banner -->
    <section class="portal-welcome" aria-labelledby="teacher-welcome-heading">
      <div class="portal-welcome__inner">
        <div>
          <p class="portal-welcome__greeting">Good morning 👋</p>
          <h1 class="portal-welcome__name" id="teacher-welcome-heading">
            Welcome back, Mr. Emmanuel Okon
          </h1>
          <p class="portal-welcome__meta">
            <span>HOD Sciences</span>
            <span class="portal-welcome__meta-sep" aria-hidden="true">·</span>
            <span>Grade 11 Class Teacher</span>
            <span class="portal-welcome__meta-sep" aria-hidden="true">·</span>
            <span>2025 / 2026 Academic Year</span>
          </p>
          <p class="portal-welcome__date" aria-label="Today's date">${today}</p>
        </div>
      </div>
    </section>

    <!-- Portal main content -->
    <main class="portal-main" id="portal-main" role="main">

      <!-- ── Metrics Cards ── -->
      <section aria-labelledby="teacher-metrics-heading">
        <h2
          id="teacher-metrics-heading"
          style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);"
          class="sr-only"
        >Staff Performance Metrics</h2>
        <div class="metrics-grid" role="list" aria-label="Staff dashboard metrics">

          <div class="metric-card metric-card--green" role="listitem">
            <div class="metric-card__icon" aria-hidden="true">✅</div>
            <div class="metric-card__content">
              <p class="metric-card__label">Submissions Graded</p>
              <p class="metric-card__value">88%</p>
              <p class="metric-card__sub">14 pending submissions</p>
            </div>
          </div>

          <div class="metric-card metric-card--navy" role="listitem">
            <div class="metric-card__icon" aria-hidden="true">📚</div>
            <div class="metric-card__content">
              <p class="metric-card__label">Assigned Classes</p>
              <p class="metric-card__value">3</p>
              <p class="metric-card__sub">Gr. 10, 11 &amp; 12 Sciences</p>
            </div>
          </div>

          <div class="metric-card metric-card--gold" role="listitem">
            <div class="metric-card__icon" aria-hidden="true">📅</div>
            <div class="metric-card__content">
              <p class="metric-card__label">Next Meeting</p>
              <p class="metric-card__value">2:00 PM</p>
              <p class="metric-card__sub">HOD Sciences — Today</p>
            </div>
          </div>

        </div>
      </section>

      <!-- ── Dashboard Grid (Schedule + Actions) ── -->
      <div class="portal-dashboard-grid">

        <!-- Today's Schedule List -->
        <section class="widget-card" aria-labelledby="teacher-schedule-heading">
          <div class="widget-card__header">
            <h2 class="widget-card__title" id="teacher-schedule-heading">
              <span class="widget-card__title-icon" aria-hidden="true">📆</span>
              Today's Schedule
            </h2>
            <span class="widget-card__action" aria-label="View full weekly schedule">Full Week →</span>
          </div>
          <div class="widget-card__body">
            <div class="schedule-list" role="list" aria-label="Mr. Okon's schedule for today">

              <div class="schedule-item" role="listitem">
                <span class="schedule-item__time">7:30 AM</span>
                <div class="schedule-item__content">
                  <p class="schedule-item__title">Biology — Grade 10 (Period 1)</p>
                  <p class="schedule-item__room">Science Lab 2 &nbsp;·&nbsp; 38 students</p>
                </div>
                <div class="schedule-item__type">
                  <span class="period-badge period-badge--lab">Teaching</span>
                </div>
              </div>

              <div class="schedule-item" role="listitem">
                <span class="schedule-item__time">9:00 AM</span>
                <div class="schedule-item__content">
                  <p class="schedule-item__title">Chemistry — Grade 11 (Period 2)</p>
                  <p class="schedule-item__room">Room 14C &nbsp;·&nbsp; 35 students</p>
                </div>
                <div class="schedule-item__type">
                  <span class="period-badge period-badge--core">Teaching</span>
                </div>
              </div>

              <div class="schedule-item" role="listitem">
                <span class="schedule-item__time">10:30 AM</span>
                <div class="schedule-item__content">
                  <p class="schedule-item__title">Free / Prep Period</p>
                  <p class="schedule-item__room">Staff Room B</p>
                </div>
                <div class="schedule-item__type">
                  <span class="period-badge period-badge--admin">Prep</span>
                </div>
              </div>

              <div class="schedule-item" role="listitem">
                <span class="schedule-item__time">12:30 PM</span>
                <div class="schedule-item__content">
                  <p class="schedule-item__title">Lunch Break</p>
                  <p class="schedule-item__room">Staff Dining Room</p>
                </div>
                <div class="schedule-item__type">
                  <span class="period-badge period-badge--recess">Break</span>
                </div>
              </div>

              <div class="schedule-item" role="listitem">
                <span class="schedule-item__time">1:30 PM</span>
                <div class="schedule-item__content">
                  <p class="schedule-item__title">Biology Lab — Grade 10 (Period 5)</p>
                  <p class="schedule-item__room">Science Lab 2 &nbsp;·&nbsp; Practical Session</p>
                </div>
                <div class="schedule-item__type">
                  <span class="period-badge period-badge--lab">Lab</span>
                </div>
              </div>

              <div class="schedule-item" role="listitem">
                <span class="schedule-item__time">2:00 PM</span>
                <div class="schedule-item__content">
                  <p class="schedule-item__title">HOD Sciences Departmental Meeting</p>
                  <p class="schedule-item__room">Admin Block — Conference Room A</p>
                </div>
                <div class="schedule-item__type">
                  <span class="period-badge period-badge--admin" style="background:rgba(239,68,68,0.12);color:#B91C1C;">Meeting</span>
                </div>
              </div>

              <div class="schedule-item" role="listitem">
                <span class="schedule-item__time">3:30 PM</span>
                <div class="schedule-item__content">
                  <p class="schedule-item__title">Physics — Grade 12 (Period 7)</p>
                  <p class="schedule-item__room">Room 18A &nbsp;·&nbsp; 30 students</p>
                </div>
                <div class="schedule-item__type">
                  <span class="period-badge period-badge--core">Teaching</span>
                </div>
              </div>

            </div><!-- /.schedule-list -->
          </div>
        </section>

        <!-- Action Panel -->
        <section class="widget-card" aria-labelledby="teacher-actions-heading">
          <div class="widget-card__header">
            <h2 class="widget-card__title" id="teacher-actions-heading">
              <span class="widget-card__title-icon" aria-hidden="true">⚡</span>
              Quick Actions
            </h2>
          </div>
          <div class="widget-card__body">
            <div class="action-panel" role="list" aria-label="Available portal actions">

              <button
                type="button"
                class="action-btn"
                role="listitem"
                aria-label="Input Mid-Term CA Scores — open grading interface"
                data-action="ca-scores"
              >
                <div class="action-btn__icon" aria-hidden="true">✏️</div>
                <div class="action-btn__text">
                  <p class="action-btn__title">Input Mid-Term CA Scores</p>
                  <p class="action-btn__desc">Grade 10 & 11 — 14 pending submissions</p>
                </div>
                <span class="action-btn__arrow" aria-hidden="true">→</span>
              </button>

              <button
                type="button"
                class="action-btn"
                role="listitem"
                aria-label="Take Attendance — open attendance register"
                data-action="attendance"
              >
                <div class="action-btn__icon" aria-hidden="true">📊</div>
                <div class="action-btn__text">
                  <p class="action-btn__title">Take Attendance</p>
                  <p class="action-btn__desc">Mark today's class registers</p>
                </div>
                <span class="action-btn__arrow" aria-hidden="true">→</span>
              </button>

              <button
                type="button"
                class="action-btn"
                role="listitem"
                aria-label="Submit Exam Drafts — upload exam paper drafts"
                data-action="exam-drafts"
              >
                <div class="action-btn__icon" aria-hidden="true">📤</div>
                <div class="action-btn__text">
                  <p class="action-btn__title">Submit Exam Drafts</p>
                  <p class="action-btn__desc">Deadline: May 30, 2026 — 5:00 PM</p>
                </div>
                <span class="action-btn__arrow" aria-hidden="true">→</span>
              </button>

              <button
                type="button"
                class="action-btn"
                role="listitem"
                aria-label="View Student Progress Reports"
                data-action="progress-reports"
              >
                <div class="action-btn__icon" aria-hidden="true">📈</div>
                <div class="action-btn__text">
                  <p class="action-btn__title">Student Progress Reports</p>
                  <p class="action-btn__desc">View & download term reports</p>
                </div>
                <span class="action-btn__arrow" aria-hidden="true">→</span>
              </button>

            </div><!-- /.action-panel -->
          </div>
        </section>

      </div><!-- /.portal-dashboard-grid -->
    </main>

    ${buildPortalFooter()}
  `;
}

/* ═══════════════════════════════════════════════════════════
   WIRE PORTAL INTERACTIONS
   Called after dashboard HTML is injected into the DOM
   ═══════════════════════════════════════════════════════════ */
function wirePortalInteractions(role) {

  /* ── Logout button ── */
  const logoutBtn = document.getElementById('portal-logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      // Clear the stored role
      localStorage.removeItem('userRole');
      // Redirect to login
      window.location.href = 'login.html';
    });
  }

  /* ── Student: interactive checkbox toggles ── */
  if (role === 'student') {
    document.querySelectorAll('[data-checkbox]').forEach((checkbox) => {
      // Click handler
      checkbox.addEventListener('click', toggleCheckbox.bind(null, checkbox));

      // Keyboard: Space / Enter to toggle
      checkbox.addEventListener('keydown', (e) => {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          toggleCheckbox(checkbox);
        }
      });
    });
  }

  /* ── Teacher: action button mock interactions ── */
  if (role === 'teacher') {
    document.querySelectorAll('[data-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const action = btn.dataset.action;
        const messages = {
          'ca-scores':        '📝 CA Score entry module loading… (demo — not yet integrated)',
          'attendance':       '✅ Attendance register loading… (demo — not yet integrated)',
          'exam-drafts':      '📤 Exam draft upload portal loading… (demo — not yet integrated)',
          'progress-reports': '📊 Progress report viewer loading… (demo — not yet integrated)',
        };
        showPortalToast(messages[action] || 'Feature coming soon.');
      });
    });
  }
}

/* ── Checkbox toggle helper ── */
function toggleCheckbox(checkbox) {
  const isChecked = checkbox.classList.contains('checked');

  if (!isChecked) {
    checkbox.classList.add('checked');
    checkbox.setAttribute('aria-checked', 'true');
    checkbox.textContent = '✓';

    // Strikethrough the title
    const title = checkbox.closest('.checklist-item')?.querySelector('.checklist-item__title');
    if (title) {
      title.style.textDecoration = 'line-through';
      title.style.color = 'var(--text-light)';
    }
  } else {
    checkbox.classList.remove('checked');
    checkbox.setAttribute('aria-checked', 'false');
    checkbox.textContent = '';

    const title = checkbox.closest('.checklist-item')?.querySelector('.checklist-item__title');
    if (title) {
      title.style.textDecoration = '';
      title.style.color = '';
    }
  }
}

/* ── Toast notification (teacher actions) ── */
function showPortalToast(message) {
  // Remove existing toast if present
  const existing = document.getElementById('portal-toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.id = 'portal-toast';
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');
  toast.textContent = message;

  Object.assign(toast.style, {
    position:     'fixed',
    bottom:       '2rem',
    left:         '50%',
    transform:    'translateX(-50%) translateY(12px)',
    background:   'var(--primary-color)',
    color:        'var(--text-white)',
    padding:      '0.875rem 1.5rem',
    borderRadius: 'var(--radius-full)',
    fontSize:     'var(--text-sm)',
    fontWeight:   '500',
    boxShadow:    'var(--shadow-xl)',
    zIndex:       '9999',
    maxWidth:     '90vw',
    textAlign:    'center',
    borderLeft:   '4px solid var(--secondary-color)',
    opacity:      '0',
    transition:   'opacity 0.25s ease, transform 0.25s ease',
  });

  document.body.appendChild(toast);

  // Animate in
  requestAnimationFrame(() => {
    toast.style.opacity   = '1';
    toast.style.transform = 'translateX(-50%) translateY(0)';
  });

  // Auto-dismiss after 3.5 seconds
  setTimeout(() => {
    toast.style.opacity   = '0';
    toast.style.transform = 'translateX(-50%) translateY(12px)';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}
