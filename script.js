// ---- Config ----
const API_BASE = '/api/students';

// ---- Element refs ----
const form = document.getElementById('student-form');
const idField = document.getElementById('student-id');
const nameField = document.getElementById('name');
const ageField = document.getElementById('age');
const branchField = document.getElementById('branch');
const marksField = document.getElementById('marks');
const submitBtn = document.getElementById('submit-btn');
const cancelEditBtn = document.getElementById('cancel-edit');
const formTitle = document.getElementById('form-title');

const tableBody = document.getElementById('table-body');
const table = document.getElementById('student-table');
const emptyState = document.getElementById('empty-state');

const searchInput = document.getElementById('search-input');
const searchBtn = document.getElementById('search-btn');
const clearSearchBtn = document.getElementById('clear-search-btn');

const toast = document.getElementById('toast');

// ---- Toast helper ----
let toastTimer;
function showToast(message, isError = false) {
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.toggle('error', isError);
  toast.classList.remove('hidden');
  toastTimer = setTimeout(() => toast.classList.add('hidden'), 2800);
}

// ---- Render table ----
function renderStudents(students) {
  tableBody.innerHTML = '';

  if (!students || students.length === 0) {
    table.classList.add('hidden');
    emptyState.classList.remove('hidden');
    return;
  }

  table.classList.remove('hidden');
  emptyState.classList.add('hidden');

  students.forEach((s, index) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${index + 1}</td>
      <td>${escapeHtml(s.name)}</td>
      <td>${s.age}</td>
      <td>${escapeHtml(s.branch)}</td>
      <td>${s.marks != null ? s.marks.toFixed(2) : '-'}</td>
      <td>
        <div class="row-actions">
          <button class="icon-btn edit" data-id="${s.id}">Edit</button>
          <button class="icon-btn delete" data-id="${s.id}">Delete</button>
        </div>
      </td>
    `;
    tableBody.appendChild(tr);
  });

  // Wire up edit/delete buttons
  document.querySelectorAll('.icon-btn.edit').forEach(btn => {
    btn.addEventListener('click', () => startEdit(btn.dataset.id, students));
  });
  document.querySelectorAll('.icon-btn.delete').forEach(btn => {
    btn.addEventListener('click', () => deleteStudent(btn.dataset.id));
  });
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// ---- Fetch all students ----
async function loadStudents() {
  try {
    const res = await fetch(API_BASE);
    if (!res.ok) throw new Error('Failed to load students');
    const students = await res.json();
    renderStudents(students);
  } catch (err) {
    showToast('Could not load students. Is the server running?', true);
    console.error(err);
  }
}

// ---- Add / Update (form submit) ----
form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const payload = {
    name: nameField.value.trim(),
    age: parseInt(ageField.value, 10),
    branch: branchField.value.trim(),
    marks: marksField.value ? parseFloat(marksField.value) : 0
  };

  const editingId = idField.value;

  try {
    let res;
    if (editingId) {
      res = await fetch(`${API_BASE}/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    } else {
      res = await fetch(API_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    }

    if (!res.ok) throw new Error('Request failed');

    showToast(editingId ? 'Student updated.' : 'Student added to register.');
    resetForm();
    loadStudents();
  } catch (err) {
    showToast('Something went wrong. Check the required fields.', true);
    console.error(err);
  }
});

// ---- Edit flow ----
function startEdit(id, students) {
  const student = students.find(s => String(s.id) === String(id));
  if (!student) return;

  idField.value = student.id;
  nameField.value = student.name;
  ageField.value = student.age;
  branchField.value = student.branch;
  marksField.value = student.marks;

  formTitle.textContent = `Editing: ${student.name}`;
  submitBtn.textContent = 'Save Changes';
  cancelEditBtn.classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

cancelEditBtn.addEventListener('click', resetForm);

function resetForm() {
  form.reset();
  idField.value = '';
  formTitle.textContent = 'New Entry';
  submitBtn.textContent = 'Add to Register';
  cancelEditBtn.classList.add('hidden');
}

// ---- Delete ----
async function deleteStudent(id) {
  if (!confirm('Remove this student from the register?')) return;

  try {
    const res = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Delete failed');
    showToast('Student removed.');
    loadStudents();
  } catch (err) {
    showToast('Could not delete student.', true);
    console.error(err);
  }
}

// ---- Search ----
searchBtn.addEventListener('click', async () => {
  const query = searchInput.value.trim();
  if (!query) {
    loadStudents();
    return;
  }
  try {
    const res = await fetch(`${API_BASE}/search?name=${encodeURIComponent(query)}`);
    const students = await res.json();
    renderStudents(students);
    clearSearchBtn.classList.remove('hidden');
  } catch (err) {
    showToast('Search failed.', true);
  }
});

searchInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    searchBtn.click();
  }
});

clearSearchBtn.addEventListener('click', () => {
  searchInput.value = '';
  clearSearchBtn.classList.add('hidden');
  loadStudents();
});

// ---- Init ----
loadStudents();
