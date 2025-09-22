
class Student {
  constructor({ id, firstName, lastName, age, course, gpa, email }) {
    this.id = id;
    this.firstName = firstName;
    this.lastName = lastName;
    this.age = age;
    this.course = course;
    this.gpa = gpa;
    this.email = email;
  }

  fullName() {
    return `${this.firstName} ${this.lastName}`;
  }

  summary() {
    const gpaStr = (typeof this.gpa === 'number') ? this.gpa.toFixed(2) : 'N/A';
    return `${this.course} • Age ${this.age} • GPA ${gpaStr}`;
  }
}

class StudentDirectory {
  constructor(jsonPath = 'data/students.json') {
    this.jsonPath = jsonPath;
    this.students = [];
  }

  loadUsingThen() {
    return fetch(this.jsonPath)
      .then(response => {
        if (!response.ok) throw new Error(`Network error: ${response.status} ${response.statusText}`);
        return response.json();
      })
      .then(jsonData => {
        if (!Array.isArray(jsonData)) throw new Error('Invalid data format: expected an array');
        this.students = jsonData.map(item => new Student(item));
        return this.students;
      });
  }

  async loadUsingAsync() {
    const response = await fetch(this.jsonPath);
    if (!response.ok) throw new Error(`Network error: ${response.status} ${response.statusText}`);
    const jsonData = await response.json();
    if (!Array.isArray(jsonData)) throw new Error('Invalid data format: expected an array');
    this.students = jsonData.map(item => new Student(item));
    return this.students;
  }

  clear() {
    this.students = [];
  }

  renderTo(container) {
    container.innerHTML = '';
    if (!this.students.length) {
      container.innerHTML = `<p>No students loaded yet.</p>`;
      return;
    }

    const frag = document.createDocumentFragment();
    this.students.forEach(s => {
      const card = document.createElement('article');
      card.className = 'card';

      const avatar = document.createElement('div');
      avatar.className = 'avatar';
      avatar.textContent = (s.firstName?.charAt(0) || '') + (s.lastName?.charAt(0) || '');

      const info = document.createElement('div');
      info.className = 'info';

      const title = document.createElement('h3');
      title.textContent = s.fullName();

      const pCourse = document.createElement('p');
      pCourse.textContent = s.summary();

      const meta = document.createElement('div');
      meta.className = 'meta';
      meta.innerHTML = `<span>${s.email}</span> • <strong>ID:</strong> ${s.id}`;

      info.appendChild(title);
      info.appendChild(pCourse);
      info.appendChild(meta);

      card.appendChild(avatar);
      card.appendChild(info);

      frag.appendChild(card);
    });

    container.appendChild(frag);
  }
}

const directory = new StudentDirectory('data/students.json');
const studentsEl = document.getElementById('students');
const summaryEl = document.getElementById('summary');
const btnThen = document.getElementById('load-then');
const btnAsync = document.getElementById('load-async');
const btnClear = document.getElementById('clear');

function setSummary(text, isError = false, showLoading = false) {
  summaryEl.classList.toggle('error', isError);
  summaryEl.innerHTML = text + (showLoading ? '<span class="loading-dot" aria-hidden="true"></span>' : '');
}

btnThen.addEventListener('click', () => {
  setSummary('Loading with fetch() + .then() ...', false, true);
  directory.loadUsingThen()
    .then(students => {
      setSummary(`Loaded ${students.length} students using .then().`);
      directory.renderTo(studentsEl);
    })
    .catch(err => {
      setSummary(`Error: ${err.message}`, true);
      studentsEl.innerHTML = '';
      console.error(err);
    });
});


btnAsync.addEventListener('click', async () => {
  try {
    setSummary('Loading with async/await ...', false, true);
    const students = await directory.loadUsingAsync();
    setSummary(`Loaded ${students.length} students using async/await.`);
    directory.renderTo(studentsEl);
  } catch (err) {
    setSummary(`Error: ${err.message}`, true);
    studentsEl.innerHTML = '';
    console.error(err);
  }
});

btnClear.addEventListener('click', () => {
  directory.clear();
  studentsEl.innerHTML = '';
  setSummary('Cleared students.');
});
