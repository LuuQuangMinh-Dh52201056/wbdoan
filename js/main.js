const registerForm = document.getElementById('registerForm');
const labForm = document.getElementById('labForm');

const studentTable = document.getElementById('studentTable');
const labList = document.getElementById('labList');

const registerMessage = document.getElementById('registerMessage');
const labMessage = document.getElementById('labMessage');

const defaultLabs = [
  {
    title: 'Lab 01 - HTML cơ bản',
    subject: 'Bài tập Lab trên lớp',
    description: 'Bài Lab 01 dùng để luyện tập cấu trúc HTML, tạo trang web đơn giản và trình bày nội dung cơ bản.',
    fileName: 'lab01.pdf',
    fileUrl: 'labs/lab01.pdf',
    link: ''
  },
  {
    title: 'Lab 02 - CSS giao diện',
    subject: 'Bài tập Lab trên lớp',
    description: 'Bài Lab 02 dùng để luyện tập CSS, thiết kế màu sắc, bố cục, nút bấm, form và responsive.',
    fileName: 'lab02.pdf',
    fileUrl: 'labs/lab02.pdf',
    link: ''
  },
  {
    title: 'Lab 03 - JavaScript cơ bản',
    subject: 'Bài tập Lab trên lớp',
    description: 'Bài Lab 03 dùng để luyện tập JavaScript, xử lý sự kiện, form, mảng và localStorage.',
    fileName: 'lab03.pdf',
    fileUrl: 'labs/lab03.pdf',
    link: ''
  },
  {
    title: 'Lab 04 - Đồ án mini',
    subject: 'Bài tập Lab trên lớp',
    description: 'Bài Lab 04 dùng để tổng hợp HTML, CSS, JavaScript vào một website mini hoàn chỉnh.',
    fileName: 'lab04.pdf',
    fileUrl: 'labs/lab04.pdf',
    link: ''
  }
];

let students = JSON.parse(localStorage.getItem('students')) || [];
let customLabs = JSON.parse(localStorage.getItem('customLabs')) || [];

function saveStudents() {
  localStorage.setItem('students', JSON.stringify(students));
}

function saveCustomLabs() {
  localStorage.setItem('customLabs', JSON.stringify(customLabs));
}

function readFileAsDataURL(file) {
  return new Promise(function(resolve, reject) {
    const reader = new FileReader();

    reader.onload = function() {
      resolve(reader.result);
    };

    reader.onerror = function() {
      reject('Không thể đọc file.');
    };

    reader.readAsDataURL(file);
  });
}

function renderStudents() {
  studentTable.innerHTML = '';

  if (students.length === 0) {
    studentTable.innerHTML = '<tr><td colspan="6">Chưa có học viên đăng ký.</td></tr>';
    return;
  }

  students.forEach(function(student, index) {
    const row = document.createElement('tr');

    row.innerHTML = `
      <td>${student.fullName}</td>
      <td>${student.phone}</td>
      <td>${student.email}</td>
      <td>${student.licenseType}</td>
      <td>${student.schedule}</td>
      <td>
        <button class="delete-btn" onclick="deleteStudent(${index})">Xóa</button>
      </td>
    `;

    studentTable.appendChild(row);
  });
}

function deleteStudent(index) {
  const confirmDelete = confirm('Bạn có chắc muốn xóa học viên này không?');

  if (confirmDelete) {
    students.splice(index, 1);
    saveStudents();
    renderStudents();
  }
}

function renderLabs() {
  labList.innerHTML = '';

  const allLabs = defaultLabs.concat(customLabs);

  if (allLabs.length === 0) {
    labList.innerHTML = '<p>Chưa có bài tập Lab nào.</p>';
    return;
  }

  allLabs.forEach(function(lab, index) {
    const labCard = document.createElement('div');
    labCard.className = 'lab-card';

    const isCustomLab = index >= defaultLabs.length;
    const customIndex = index - defaultLabs.length;

    let fileButton = '';

    if (lab.fileData) {
      fileButton = `
        <a class="download-link" href="${lab.fileData}" download="${lab.fileName}">
          Tải file
        </a>
      `;
    } else if (lab.fileUrl) {
      fileButton = `
        <a class="download-link" href="${lab.fileUrl}" download>
          Tải file
        </a>
      `;
    }

    let linkButton = '';

    if (lab.link) {
      linkButton = `
        <a class="open-link" href="${lab.link}" target="_blank">
          Mở link
        </a>
      `;
    }

    let deleteButton = '';

    if (isCustomLab) {
      deleteButton = `
        <button class="delete-btn" onclick="deleteCustomLab(${customIndex})">
          Xóa Lab
        </button>
      `;
    }

    labCard.innerHTML = `
      <h3>${lab.title}</h3>
      <p class="lab-subject">${lab.subject}</p>
      <p>${lab.description}</p>

      <div class="lab-actions">
        ${fileButton}
        ${linkButton}
        ${deleteButton}
      </div>
    `;

    labList.appendChild(labCard);
  });
}

function deleteCustomLab(index) {
  const confirmDelete = confirm('Bạn có chắc muốn xóa Lab này không?');

  if (confirmDelete) {
    customLabs.splice(index, 1);
    saveCustomLabs();
    renderLabs();
  }
}

registerForm.addEventListener('submit', function(event) {
  event.preventDefault();

  const fullName = document.getElementById('fullName').value.trim();
  const phone = document.getElementById('phone').value.trim();
  const email = document.getElementById('email').value.trim();
  const licenseType = document.getElementById('licenseType').value;
  const schedule = document.getElementById('schedule').value;
  const note = document.getElementById('note').value.trim();

  if (fullName.length < 2) {
    alert('Họ tên phải có ít nhất 2 ký tự.');
    return;
  }

  if (phone.length < 9 || phone.length > 11) {
    alert('Số điện thoại không hợp lệ.');
    return;
  }

  const newStudent = {
    fullName: fullName,
    phone: phone,
    email: email,
    licenseType: licenseType,
    schedule: schedule,
    note: note
  };

  students.push(newStudent);
  saveStudents();
  renderStudents();

  registerForm.reset();

  registerMessage.textContent = 'Đăng ký học lái xe thành công!';

  setTimeout(function() {
    registerMessage.textContent = '';
  }, 3000);
});

labForm.addEventListener('submit', async function(event) {
  event.preventDefault();

  const title = document.getElementById('labTitle').value.trim();
  const subject = document.getElementById('labSubject').value.trim();
  const description = document.getElementById('labDescription').value.trim();
  const link = document.getElementById('labLink').value.trim();
  const file = document.getElementById('labFile').files[0];

  let fileName = '';
  let fileData = '';

  if (title.length < 3) {
    alert('Tên Lab phải có ít nhất 3 ký tự.');
    return;
  }

  if (description.length < 5) {
    alert('Nội dung Lab phải có ít nhất 5 ký tự.');
    return;
  }

  if (file) {
    const maxFileSize = 2 * 1024 * 1024;

    if (file.size > maxFileSize) {
      alert('File quá lớn. Bản demo chỉ nên chọn file dưới 2MB.');
      return;
    }

    fileName = file.name;
    fileData = await readFileAsDataURL(file);
  }

  const newLab = {
    title: title,
    subject: subject,
    description: description,
    link: link,
    fileName: fileName,
    fileData: fileData
  };

  customLabs.push(newLab);
  saveCustomLabs();
  renderLabs();

  labForm.reset();

  labMessage.textContent = 'Đăng bài tập Lab thành công!';

  setTimeout(function() {
    labMessage.textContent = '';
  }, 3000);
});

renderLabs();
renderStudents();