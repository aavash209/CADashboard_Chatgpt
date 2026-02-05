const STORAGE_KEY = "caDashboardData";

const state = loadState();

const memberForm = document.getElementById("memberForm");
const attendanceForm = document.getElementById("attendanceForm");
const activityForm = document.getElementById("activityForm");
const auditForm = document.getElementById("auditForm");
const articleForm = document.getElementById("articleForm");
const evidenceForm = document.getElementById("evidenceForm");
const leaveForm = document.getElementById("leaveForm");

const memberTable = document.getElementById("memberTable");
const attendanceTable = document.getElementById("attendanceTable");
const activityTable = document.getElementById("activityTable");
const auditTable = document.getElementById("auditTable");
const articleList = document.getElementById("articleList");
const evidenceTable = document.getElementById("evidenceTable");
const leaveTable = document.getElementById("leaveTable");

const attendanceMember = document.getElementById("attendanceMember");
const activityMember = document.getElementById("activityMember");
const auditMember = document.getElementById("auditMember");
const evidenceMember = document.getElementById("evidenceMember");
const leaveMember = document.getElementById("leaveMember");

document.getElementById("todayDate").textContent = new Date().toLocaleDateString(undefined, {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

document.getElementById("clearDataBtn").addEventListener("click", () => {
  if (window.confirm("Clear all saved data?")) {
    localStorage.removeItem(STORAGE_KEY);
    window.location.reload();
  }
});

memberForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = new FormData(memberForm);

  state.members.unshift({
    id: crypto.randomUUID(),
    name: form.get("name").toString().trim(),
    designation: form.get("designation").toString().trim(),
    location: form.get("location").toString().trim(),
  });

  persistAndRender();
  memberForm.reset();
});

attendanceForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = new FormData(attendanceForm);

  state.attendance.unshift({
    id: crypto.randomUUID(),
    memberId: form.get("memberId"),
    date: form.get("date"),
    status: form.get("status"),
  });

  persistAndRender();
  attendanceForm.reset();
});

activityForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = new FormData(activityForm);

  state.activities.unshift({
    id: crypto.randomUUID(),
    memberId: form.get("memberId"),
    date: form.get("date"),
    task: form.get("task").toString().trim(),
    assignment: form.get("assignment").toString().trim(),
    location: form.get("location").toString().trim(),
  });

  persistAndRender();
  activityForm.reset();
});

auditForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = new FormData(auditForm);

  state.audits.unshift({
    id: crypto.randomUUID(),
    engagement: form.get("engagement").toString().trim(),
    memberId: form.get("memberId"),
    role: form.get("role").toString().trim(),
    startDate: form.get("startDate"),
  });

  persistAndRender();
  auditForm.reset();
});

articleForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = new FormData(articleForm);

  state.articles.unshift({
    id: crypto.randomUUID(),
    title: form.get("title").toString().trim(),
    author: form.get("author").toString().trim(),
    summary: form.get("summary").toString().trim(),
    createdAt: new Date().toISOString(),
  });

  persistAndRender();
  articleForm.reset();
});

evidenceForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = new FormData(evidenceForm);
  const file = form.get("file");
  if (!file || !(file instanceof File) || !file.name) {
    return;
  }

  state.evidence.unshift({
    id: crypto.randomUUID(),
    engagement: form.get("engagement").toString().trim(),
    memberId: form.get("memberId"),
    notes: form.get("notes").toString().trim(),
    fileName: file.name,
    fileSize: formatFileSize(file.size),
  });

  persistAndRender();
  evidenceForm.reset();
});

leaveForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = new FormData(leaveForm);

  state.leaves.unshift({
    id: crypto.randomUUID(),
    memberId: form.get("memberId"),
    type: form.get("type"),
    fromDate: form.get("fromDate"),
    toDate: form.get("toDate"),
    reason: form.get("reason").toString().trim(),
  });

  persistAndRender();
  leaveForm.reset();
});

function persistAndRender() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  render();
}

function render() {
  const membersById = Object.fromEntries(state.members.map((member) => [member.id, member]));

  memberTable.innerHTML = renderRows(
    state.members,
    (member) => `
      <tr>
        <td>${escapeHtml(member.name)}</td>
        <td>${escapeHtml(member.designation)}</td>
        <td>${escapeHtml(member.location)}</td>
      </tr>
    `,
    3,
  );

  attendanceTable.innerHTML = renderRows(
    state.attendance,
    (entry) => `
      <tr>
        <td>${escapeHtml(memberName(entry.memberId, membersById))}</td>
        <td>${escapeHtml(entry.date)}</td>
        <td>${escapeHtml(entry.status)}</td>
      </tr>
    `,
    3,
  );

  activityTable.innerHTML = renderRows(
    state.activities,
    (entry) => `
      <tr>
        <td>${escapeHtml(memberName(entry.memberId, membersById))}</td>
        <td>${escapeHtml(entry.date)}</td>
        <td>${escapeHtml(entry.task)}</td>
        <td>${escapeHtml(entry.assignment)}</td>
        <td>${escapeHtml(entry.location)}</td>
      </tr>
    `,
    5,
  );

  auditTable.innerHTML = renderRows(
    state.audits,
    (entry) => `
      <tr>
        <td>${escapeHtml(entry.engagement)}</td>
        <td>${escapeHtml(memberName(entry.memberId, membersById))}</td>
        <td>${escapeHtml(entry.role)}</td>
        <td>${escapeHtml(entry.startDate)}</td>
      </tr>
    `,
    4,
  );

  articleList.innerHTML =
    state.articles.length > 0
      ? state.articles
          .map(
            (entry) => `
            <li>
              <strong>${escapeHtml(entry.title)}</strong>
              <div>${escapeHtml(entry.author)} • ${new Date(entry.createdAt).toLocaleString()}</div>
              <p>${escapeHtml(entry.summary)}</p>
            </li>
          `,
          )
          .join("")
      : `<li class="empty">No notes published yet.</li>`;

  evidenceTable.innerHTML = renderRows(
    state.evidence,
    (entry) => `
      <tr>
        <td>${escapeHtml(entry.engagement)}</td>
        <td>${escapeHtml(memberName(entry.memberId, membersById))}</td>
        <td>${escapeHtml(entry.fileName)}</td>
        <td>${escapeHtml(entry.fileSize)}</td>
        <td>${escapeHtml(entry.notes)}</td>
      </tr>
    `,
    5,
  );

  leaveTable.innerHTML = renderRows(
    state.leaves,
    (entry) => `
      <tr>
        <td>${escapeHtml(memberName(entry.memberId, membersById))}</td>
        <td>${escapeHtml(entry.type)}</td>
        <td>${escapeHtml(entry.fromDate)} → ${escapeHtml(entry.toDate)}</td>
        <td>${escapeHtml(entry.reason)}</td>
      </tr>
    `,
    4,
  );

  updateMemberSelects();
}

function updateMemberSelects() {
  const options = state.members.length
    ? state.members
        .map((member) => `<option value="${member.id}">${escapeHtml(member.name)} (${escapeHtml(member.designation)})</option>`)
        .join("")
    : `<option value="" disabled selected>Add a team member first</option>`;

  [attendanceMember, activityMember, auditMember, evidenceMember, leaveMember].forEach((select) => {
    select.innerHTML = options;
    select.disabled = state.members.length === 0;
  });
}

function renderRows(items, renderItem, colSpan) {
  return items.length
    ? items.map((item) => renderItem(item)).join("")
    : `<tr><td colspan="${colSpan}" class="empty">No records yet.</td></tr>`;
}

function memberName(memberId, membersById) {
  return membersById[memberId]?.name ?? "Unknown Member";
}

function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return {
      members: [],
      attendance: [],
      activities: [],
      audits: [],
      articles: [],
      evidence: [],
      leaves: [],
    };
  }

  try {
    return JSON.parse(raw);
  } catch {
    return {
      members: [],
      attendance: [],
      activities: [],
      audits: [],
      articles: [],
      evidence: [],
      leaves: [],
    };
  }
}

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

render();
