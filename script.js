var nameError = document.getElementById('name-error');
var phoneError = document.getElementById('phone-error');
var emailError = document.getElementById('email-error');
var messageError = document.getElementById('message-error');
var submitError = document.getElementById('submit-error');

// Initialize captcha
var captchaAnswer;
function generateCaptcha() {
    var num1 = Math.floor(Math.random() * 10) + 1;
    var num2 = Math.floor(Math.random() * 10) + 1;
    captchaAnswer = num1 + num2;
    document.getElementById('captcha-question').textContent = `${num1} + ${num2} = ?`;
}
document.addEventListener('DOMContentLoaded', generateCaptcha);

var currentUser = null;
var jsonDatabaseUrl = 'http://localhost:8001/api/db';
var jsonStudentsApi = 'http://localhost:8001/api/students';
var jsonUsersApi = 'http://localhost:8001/api/users';
var serverApiAvailable = false;

async function fetchJson(url, options) {
    try {
        var response = await fetch(url, options);
        if (!response.ok) throw new Error('Fetch failed');
        return await response.json();
    } catch (e) {
        return null;
    }
}

async function loadInitialDatabase() {
    var db = await fetchJson(jsonDatabaseUrl);
    if (db) {
        serverApiAvailable = true;
    }

    if (localStorage.getItem('users') || localStorage.getItem('students')) {
        return;
    }

    if (!db) {
        db = await fetchJson('/db.json');
    }

    if (db) {
        if (db.users) {
            localStorage.setItem('users', JSON.stringify(db.users));
        }
        if (db.students) {
            localStorage.setItem('students', JSON.stringify(db.students));
        }
    } else {
        localStorage.setItem('users', JSON.stringify([{ name: 'Admin', email: 'admin@example.com', password: 'admin123', role: 'admin' }]));
        localStorage.setItem('students', JSON.stringify([]));
    }
}

async function saveEntityToJsonApi(apiUrl, entity) {
    if (!serverApiAvailable) {
        return;
    }
    await fetchJson(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entity)
    });
}

// Theme toggle
document.getElementById('theme-icon').addEventListener('click', function() {
    document.body.classList.toggle('dark');
    this.classList.toggle('fa-moon');
    this.classList.toggle('fa-sun');
});

// Tab switching
function showTab(tabName) {
    const forms = document.querySelectorAll('.form');
    const buttons = document.querySelectorAll('.tab-button');
    forms.forEach(form => form.classList.remove('active'));
    buttons.forEach(button => button.classList.remove('active'));
    document.getElementById(tabName + '-form').classList.add('active');
    event.target.classList.add('active');
    // Show admin tab only for admin
    if (currentUser && currentUser.email === 'admin@example.com') {
        document.getElementById('admin-tab').style.display = 'inline-block';
    } else {
        document.getElementById('admin-tab').style.display = 'none';
    }
}

// Contact form validation
function validateName() {
    var name = document.getElementById('contact-name').value;
    var input = document.getElementById('contact-name');
    if (name.length == 0) {
        nameError.innerHTML = 'Name is required';
        input.classList.add('invalid');
        input.classList.remove('valid');
        return false;
    }
    if (!name.match(/^[A-Za-z]*\s{1}[A-Za-z]*$/)) {
        nameError.innerHTML = 'Write Full name';
        input.classList.add('invalid');
        input.classList.remove('valid');
        return false;
    }
    nameError.innerHTML = '<i class="fa-solid fa-circle-check"></i>';
    input.classList.add('valid');
    input.classList.remove('invalid');
    return true;
}

function validatePhone() {
    var phone = document.getElementById('contact-phone').value;
    if (phone.length == 0) {
        phoneError.innerHTML = 'Phone No is required';
        return false;
    }
    if (phone.length !== 10) {
        phoneError.innerHTML = 'Phone No should be 10 digits';
        return false;
    }
    if (!phone.match(/^[0-9]{10}$/)) {
        phoneError.innerHTML = 'Only digits please.';
        return false;
    }
    phoneError.innerHTML = '<i class="fa-solid fa-circle-check"></i>';
    return true;
}

function validateEmail() {
    var email = document.getElementById('contact-email').value;
    if (email.length == 0) {
        emailError.innerHTML = 'Email is required';
        return false;
    }
    if (!email.match(/^[A-Za-z\._\-[0-9]*[@][A-Za-z]*[\.][a-z]{2,4}$/)) {
        emailError.innerHTML = 'Email Invalid';
        return false;
    }
    emailError.innerHTML = '<i class="fa-solid fa-circle-check"></i>';
    return true;
}

function validateMessage() {
    var message = document.getElementById('contact-message').value;
    var required = 30;
    var left = required - message.length;
    if (left > 0) {
        messageError.innerHTML = left + ' more characters required';
        return false;
    }
    messageError.innerHTML = '<i class="fa-solid fa-circle-check"></i>';
    return true;
}

function resetForm(formType) {
    if (formType === 'contact') {
        document.getElementById('contact-name').value = '';
        document.getElementById('contact-phone').value = '';
        document.getElementById('contact-email').value = '';
        document.getElementById('contact-message').value = '';
        document.getElementById('captcha-answer').value = '';
        nameError.innerHTML = '';
        phoneError.innerHTML = '';
        emailError.innerHTML = '';
        messageError.innerHTML = '';
        document.getElementById('captcha-error').innerHTML = '';
        generateCaptcha();
    } else if (formType === 'login') {
        document.getElementById('login-email').value = '';
        document.getElementById('login-password').value = '';
        loginEmailError.innerHTML = '';
        loginPasswordError.innerHTML = '';
    } else if (formType === 'signup') {
        document.getElementById('signup-name').value = '';
        document.getElementById('signup-email').value = '';
        document.getElementById('signup-password').value = '';
        document.getElementById('signup-confirm-password').value = '';
        document.getElementById('signup-age').value = '';
        signupNameError.innerHTML = '';
        signupEmailError.innerHTML = '';
        signupPasswordError.innerHTML = '';
        signupConfirmPasswordError.innerHTML = '';
        document.getElementById('signup-age-error').innerHTML = '';
        document.getElementById('strength-bar').style.width = '0%';
    } else if (formType === 'register') {
        document.getElementById('student-name').value = '';
        document.getElementById('student-email').value = '';
        document.getElementById('student-phone').value = '';
        document.getElementById('student-age').value = '';
        document.getElementById('student-course').value = '';
        document.getElementById('student-password').value = '';
        document.getElementById('student-confirm-password').value = '';
        document.getElementById('student-id').value = '';
        studentNameError.innerHTML = '';
        studentEmailError.innerHTML = '';
        studentPhoneError.innerHTML = '';
        studentAgeError.innerHTML = '';
        studentCourseError.innerHTML = '';
        document.getElementById('student-password-error').innerHTML = '';
        document.getElementById('student-confirm-password-error').innerHTML = '';
        studentIdError.innerHTML = '';
        document.getElementById('strength-bar').style.width = '0%';
    }
}

function validateform() {
    if (!validateName() || !validatePhone() || !validateEmail() || !validateMessage() || !validateCaptcha()) {
        submitError.style.display = 'block';
        submitError.innerHTML = 'Please fix errors to submit';
        setTimeout(function() { submitError.style.display = 'none'; }, 3000);
        return false;
    }
    // Show loading
    document.getElementById('loading-spinner').style.display = 'block';
    setTimeout(function() {
        // Store submission
        var submission = {
            name: document.getElementById('contact-name').value,
            phone: document.getElementById('contact-phone').value,
            email: document.getElementById('contact-email').value,
            message: document.getElementById('contact-message').value,
            timestamp: new Date().toISOString()
        };
        var submissions = JSON.parse(localStorage.getItem('submissions')) || [];
        submissions.push(submission);
        localStorage.setItem('submissions', JSON.stringify(submissions));
        alert('Form submitted successfully!');
        // Clear form
        document.getElementById('contact-name').value = '';
        document.getElementById('contact-phone').value = '';
        document.getElementById('contact-email').value = '';
        document.getElementById('contact-message').value = '';
        document.getElementById('captcha-answer').value = '';
        nameError.innerHTML = '';
        phoneError.innerHTML = '';
        emailError.innerHTML = '';
        messageError.innerHTML = '';
        document.getElementById('captcha-error').innerHTML = '';
        generateCaptcha(); // Regenerate captcha
        // Hide loading
        document.getElementById('loading-spinner').style.display = 'none';
    }, 2000); // Simulate delay
}

// Login validation
var loginEmailError = document.getElementById('login-email-error');
var loginPasswordError = document.getElementById('login-password-error');
var loginSubmitError = document.getElementById('login-submit-error');

function validateLoginEmail() {
    var email = document.getElementById('login-email').value;
    if (email.length == 0) {
        loginEmailError.innerHTML = 'Email is required';
        return false;
    }
    if (!email.match(/^[A-Za-z\._\-[0-9]*[@][A-Za-z]*[\.][a-z]{2,4}$/)) {
        loginEmailError.innerHTML = 'Email Invalid';
        return false;
    }
    loginEmailError.innerHTML = '<i class="fa-solid fa-circle-check"></i>';
    return true;
}

function validateLoginPassword() {
    var password = document.getElementById('login-password').value;
    if (password.length == 0) {
        loginPasswordError.innerHTML = 'Password is required';
        return false;
    }
    if (password.length < 6) {
        loginPasswordError.innerHTML = 'Password must be at least 6 characters';
        return false;
    }
    loginPasswordError.innerHTML = '<i class="fa-solid fa-circle-check"></i>';
    return true;
}

function loginUser() {
    if (!validateLoginEmail() || !validateLoginPassword()) {
        loginSubmitError.style.display = 'block';
        loginSubmitError.innerHTML = 'Please fix errors to login';
        setTimeout(function() { loginSubmitError.style.display = 'none'; }, 3000);
        return false;
    }
    var email = document.getElementById('login-email').value;
    var password = document.getElementById('login-password').value;
    var users = JSON.parse(localStorage.getItem('users')) || [];
    var students = JSON.parse(localStorage.getItem('students')) || [];
    var user = users.find(u => u.email === email && u.password === password) ||
               students.find(s => s.email === email && s.password === password);
    if (user) {
        currentUser = user;
        alert('Login successful!');
        showTab('contact'); // Default to contact after login
        // Clear login form
        document.getElementById('login-email').value = '';
        document.getElementById('login-password').value = '';
        loginEmailError.innerHTML = '';
        loginPasswordError.innerHTML = '';
    } else {
        loginSubmitError.style.display = 'block';
        loginSubmitError.innerHTML = 'Invalid email or password';
        setTimeout(function() { loginSubmitError.style.display = 'none'; }, 3000);
        return false;
    }
}

// Signup validation
var signupNameError = document.getElementById('signup-name-error');
var signupEmailError = document.getElementById('signup-email-error');
var signupPasswordError = document.getElementById('signup-password-error');
var signupConfirmPasswordError = document.getElementById('signup-confirm-password-error');
var signupSubmitError = document.getElementById('signup-submit-error');

function validateSignupName() {
    var name = document.getElementById('signup-name').value;
    if (name.length == 0) {
        signupNameError.innerHTML = 'Name is required';
        return false;
    }
    if (!name.match(/^[A-Za-z]*\s{1}[A-Za-z]*$/)) {
        signupNameError.innerHTML = 'Write Full name';
        return false;
    }
    signupNameError.innerHTML = '<i class="fa-solid fa-circle-check"></i>';
    return true;
}

function validateSignupEmail() {
    var email = document.getElementById('signup-email').value;
    if (email.length == 0) {
        signupEmailError.innerHTML = 'Email is required';
        return false;
    }
    if (!email.match(/^[A-Za-z\._\-[0-9]*[@][A-Za-z]*[\.][a-z]{2,4}$/)) {
        signupEmailError.innerHTML = 'Email Invalid';
        return false;
    }
    signupEmailError.innerHTML = '<i class="fa-solid fa-circle-check"></i>';
    return true;
}

function validateSignupPassword() {
    var password = document.getElementById('signup-password').value;
    var strengthBar = document.getElementById('strength-bar');
    var strength = 0;
    if (password.length >= 6) strength++;
    if (password.match(/[a-z]/) && password.match(/[A-Z]/)) strength++;
    if (password.match(/\d/)) strength++;
    if (password.match(/[^a-zA-Z\d]/)) strength++;
    
    var colors = ['#e74c3c', '#f39c12', '#f1c40f', '#27ae60'];
    strengthBar.style.width = (strength / 4) * 100 + '%';
    strengthBar.style.background = colors[strength - 1] || '#e74c3c';
    
    if (password.length == 0) {
        signupPasswordError.innerHTML = 'Password is required';
        return false;
    }
    if (password.length < 6) {
        signupPasswordError.innerHTML = 'Password must be at least 6 characters';
        return false;
    }
    signupPasswordError.innerHTML = '<i class="fa-solid fa-circle-check"></i>';
    return true;
}

function validateSignupConfirmPassword() {
    var password = document.getElementById('signup-password').value;
    var confirmPassword = document.getElementById('signup-confirm-password').value;
    var input = document.getElementById('signup-confirm-password');
    if (confirmPassword.length == 0) {
        signupConfirmPasswordError.innerHTML = 'Confirm password is required';
        input.classList.add('invalid');
        input.classList.remove('valid');
        return false;
    }
    if (password !== confirmPassword) {
        signupConfirmPasswordError.innerHTML = 'Passwords do not match';
        input.classList.add('invalid');
        input.classList.remove('valid');
        return false;
    }
    signupConfirmPasswordError.innerHTML = '<i class="fa-solid fa-circle-check"></i>';
    input.classList.add('valid');
    input.classList.remove('invalid');
    return true;
}

function validateSignupAge() {
    var age = document.getElementById('signup-age').value;
    var input = document.getElementById('signup-age');
    if (age === '' || age < 18) {
        document.getElementById('signup-age-error').innerHTML = 'Must be 18 or older';
        input.classList.add('invalid');
        input.classList.remove('valid');
        return false;
    }
    document.getElementById('signup-age-error').innerHTML = '<i class="fa-solid fa-circle-check"></i>';
    input.classList.add('valid');
    input.classList.remove('invalid');
    return true;
}

function signupUser() {
    if (!validateSignupName() || !validateSignupEmail() || !validateSignupPassword() || !validateSignupConfirmPassword() || !validateSignupAge()) {
        signupSubmitError.style.display = 'block';
        signupSubmitError.innerHTML = 'Please fix errors to sign up';
        setTimeout(function() { signupSubmitError.style.display = 'none'; }, 3000);
        return false;
    }
    var name = document.getElementById('signup-name').value;
    var email = document.getElementById('signup-email').value;
    var password = document.getElementById('signup-password').value;
    var age = document.getElementById('signup-age').value;
    var users = JSON.parse(localStorage.getItem('users')) || [];
    if (users.find(u => u.email === email)) {
        signupSubmitError.style.display = 'block';
        signupSubmitError.innerHTML = 'Email already exists';
        setTimeout(function() { signupSubmitError.style.display = 'none'; }, 3000);
        return false;
    }
    var user = { name, email, password, age, role: 'member' };
    users.push(user);
    localStorage.setItem('users', JSON.stringify(users));
    if (serverApiAvailable) {
        saveEntityToJsonApi(jsonUsersApi, user);
    }
    alert('Sign up successful! You can now login.');
    showTab('login');
}

// Admin functions
function loadAdminData() {
    // Load submissions
    var submissions = JSON.parse(localStorage.getItem('submissions')) || [];
    var tbody = document.querySelector('#submissions-table tbody');
    tbody.innerHTML = '';
    submissions.forEach(sub => {
        var row = `<tr>
            <td>${sub.name}</td>
            <td>${sub.phone}</td>
            <td>${sub.email}</td>
            <td>${sub.message}</td>
            <td>${new Date(sub.timestamp).toLocaleString()}</td>
        </tr>`;
        tbody.innerHTML += row;
    });

    // Load users
    var users = JSON.parse(localStorage.getItem('users')) || [];
    var utbody = document.querySelector('#users-table tbody');
    utbody.innerHTML = '';
    users.forEach(user => {
        var row = `<tr>
            <td>${user.name}</td>
            <td>${user.email}</td>
        </tr>`;
        utbody.innerHTML += row;
    });

    // Load students
    var students = JSON.parse(localStorage.getItem('students')) || [];
    var stbody = document.querySelector('#students-table tbody');
    stbody.innerHTML = '';
    students.forEach(student => {
        var row = `<tr>
            <td>${student.name}</td>
            <td>${student.email}</td>
            <td>${student.phone}</td>
            <td>${student.age}</td>
            <td>${student.course}</td>
            <td>${student.id}</td>
            <td>${new Date(student.timestamp).toLocaleString()}</td>
        </tr>`;
        stbody.innerHTML += row;
    });
}

function filterTable(tableId, query) {
    var table = document.getElementById(tableId);
    var rows = table.getElementsByTagName('tbody')[0].getElementsByTagName('tr');
    for (var i = 0; i < rows.length; i++) {
        var cells = rows[i].getElementsByTagName('td');
        var match = false;
        for (var j = 0; j < cells.length; j++) {
            if (cells[j].textContent.toLowerCase().includes(query.toLowerCase())) {
                match = true;
                break;
            }
        }
        rows[i].style.display = match ? '' : 'none';
    }
}

function exportToCSV(type) {
    var data = [];
    var headers = [];
    if (type === 'submissions') {
        data = JSON.parse(localStorage.getItem('submissions')) || [];
        headers = ['Name', 'Phone', 'Email', 'Message', 'Timestamp'];
    } else if (type === 'users') {
        data = JSON.parse(localStorage.getItem('users')) || [];
        headers = ['Name', 'Email'];
    } else if (type === 'students') {
        data = JSON.parse(localStorage.getItem('students')) || [];
        headers = ['Name', 'Email', 'Phone', 'Age', 'Course', 'Student ID', 'Timestamp'];
    }
    
    var csv = headers.join(',') + '\n';
    data.forEach(item => {
        var row = headers.map(header => {
            var key = header.toLowerCase().replace(' ', '');
            if (key === 'studentid') key = 'id';
            return item[key] || '';
        });
        csv += row.join(',') + '\n';
    });
    
    var blob = new Blob([csv], { type: 'text/csv' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = type + '.csv';
    a.click();
    URL.revokeObjectURL(url);
}

function logout() {
    currentUser = null;
    showTab('contact');
    document.getElementById('admin-tab').style.display = 'none';
}

// Student registration validation
var studentNameError = document.getElementById('student-name-error');
var studentEmailError = document.getElementById('student-email-error');
var studentPhoneError = document.getElementById('student-phone-error');
var studentAgeError = document.getElementById('student-age-error');
var studentCourseError = document.getElementById('student-course-error');
var studentIdError = document.getElementById('student-id-error');
var studentSubmitError = document.getElementById('student-submit-error');

function validateStudentName() {
    var name = document.getElementById('student-name').value;
    var input = document.getElementById('student-name');
    if (name.length == 0) {
        studentNameError.innerHTML = 'Name is required';
        input.classList.add('invalid');
        input.classList.remove('valid');
        return false;
    }
    if (!name.match(/^[A-Za-z\s]+$/)) {
        studentNameError.innerHTML = 'Name should contain only letters and spaces';
        input.classList.add('invalid');
        input.classList.remove('valid');
        return false;
    }
    if (name.length < 2) {
        studentNameError.innerHTML = 'Name must be at least 2 characters';
        input.classList.add('invalid');
        input.classList.remove('valid');
        return false;
    }
    studentNameError.innerHTML = '<i class="fa-solid fa-circle-check"></i>';
    input.classList.add('valid');
    input.classList.remove('invalid');
    return true;
}

function validateStudentEmail() {
    var email = document.getElementById('student-email').value;
    var input = document.getElementById('student-email');
    if (email.length == 0) {
        studentEmailError.innerHTML = 'Email is required';
        input.classList.add('invalid');
        input.classList.remove('valid');
        return false;
    }
    if (!email.match(/^[A-Za-z\._\-[0-9]*[@][A-Za-z]*[\.][a-z]{2,4}$/)) {
        studentEmailError.innerHTML = 'Email Invalid';
        input.classList.add('invalid');
        input.classList.remove('valid');
        return false;
    }
    studentEmailError.innerHTML = '<i class="fa-solid fa-circle-check"></i>';
    input.classList.add('valid');
    input.classList.remove('invalid');
    return true;
}

function validateStudentPhone() {
    var phone = document.getElementById('student-phone').value;
    var input = document.getElementById('student-phone');
    if (phone.length == 0) {
        studentPhoneError.innerHTML = 'Phone No is required';
        input.classList.add('invalid');
        input.classList.remove('valid');
        return false;
    }
    if (phone.length !== 10) {
        studentPhoneError.innerHTML = 'Phone No should be 10 digits';
        input.classList.add('invalid');
        input.classList.remove('valid');
        return false;
    }
    if (!phone.match(/^[0-9]{10}$/)) {
        studentPhoneError.innerHTML = 'Only digits please.';
        input.classList.add('invalid');
        input.classList.remove('valid');
        return false;
    }
    studentPhoneError.innerHTML = '<i class="fa-solid fa-circle-check"></i>';
    input.classList.add('valid');
    input.classList.remove('invalid');
    return true;
}

function validateStudentAge() {
    var age = document.getElementById('student-age').value;
    var input = document.getElementById('student-age');
    if (age === '' || age < 16 || age > 100) {
        studentAgeError.innerHTML = 'Age must be between 16 and 100';
        input.classList.add('invalid');
        input.classList.remove('valid');
        return false;
    }
    studentAgeError.innerHTML = '<i class="fa-solid fa-circle-check"></i>';
    input.classList.add('valid');
    input.classList.remove('invalid');
    return true;
}

function validateStudentCourse() {
    var course = document.getElementById('student-course').value;
    var input = document.getElementById('student-course');
    if (course === '') {
        studentCourseError.innerHTML = 'Please select a course';
        input.classList.add('invalid');
        input.classList.remove('valid');
        return false;
    }
    studentCourseError.innerHTML = '<i class="fa-solid fa-circle-check"></i>';
    input.classList.add('valid');
    input.classList.remove('invalid');
    return true;
}

function validateStudentId() {
    var id = document.getElementById('student-id').value;
    var input = document.getElementById('student-id');
    if (id.length == 0) {
        studentIdError.innerHTML = 'Student ID is required';
        input.classList.add('invalid');
        input.classList.remove('valid');
        return false;
    }
    if (!id.match(/^[A-Z0-9]{6,10}$/)) {
        studentIdError.innerHTML = 'Student ID should be 6-10 alphanumeric characters';
        input.classList.add('invalid');
        input.classList.remove('valid');
        return false;
    }
    studentIdError.innerHTML = '<i class="fa-solid fa-circle-check"></i>';
    input.classList.add('valid');
    input.classList.remove('invalid');
    return true;
}

function validateStudentPassword() {
    var password = document.getElementById('student-password').value;
    var strengthBar = document.getElementById('strength-bar');
    var strength = 0;
    if (password.length >= 6) strength++;
    if (password.match(/[a-z]/) && password.match(/[A-Z]/)) strength++;
    if (password.match(/\d/)) strength++;
    if (password.match(/[^a-zA-Z\d]/)) strength++;
    
    var colors = ['#e74c3c', '#f39c12', '#f1c40f', '#27ae60'];
    strengthBar.style.width = (strength / 4) * 100 + '%';
    strengthBar.style.background = colors[strength - 1] || '#e74c3c';
    
    if (password.length == 0) {
        document.getElementById('student-password-error').innerHTML = 'Password is required';
        return false;
    }
    if (password.length < 6) {
        document.getElementById('student-password-error').innerHTML = 'Password must be at least 6 characters';
        return false;
    }
    document.getElementById('student-password-error').innerHTML = '<i class="fa-solid fa-circle-check"></i>';
    return true;
}

function validateStudentConfirmPassword() {
    var password = document.getElementById('student-password').value;
    var confirmPassword = document.getElementById('student-confirm-password').value;
    var input = document.getElementById('student-confirm-password');
    if (confirmPassword.length == 0) {
        document.getElementById('student-confirm-password-error').innerHTML = 'Confirm password is required';
        input.classList.add('invalid');
        input.classList.remove('valid');
        return false;
    }
    if (password !== confirmPassword) {
        document.getElementById('student-confirm-password-error').innerHTML = 'Passwords do not match';
        input.classList.add('invalid');
        input.classList.remove('valid');
        return false;
    }
    document.getElementById('student-confirm-password-error').innerHTML = '<i class="fa-solid fa-circle-check"></i>';
    input.classList.add('valid');
    input.classList.remove('invalid');
    return true;
}

function registerStudent() {
    if (!validateStudentName() || !validateStudentEmail() || !validateStudentPhone() || !validateStudentAge() || !validateStudentCourse() || !validateStudentId() || !validateStudentPassword() || !validateStudentConfirmPassword()) {
        studentSubmitError.style.display = 'block';
        studentSubmitError.innerHTML = 'Please fix errors to register';
        setTimeout(function() { studentSubmitError.style.display = 'none'; }, 3000);
        return false;
    }
    var name = document.getElementById('student-name').value;
    var email = document.getElementById('student-email').value;
    var phone = document.getElementById('student-phone').value;
    var age = document.getElementById('student-age').value;
    var course = document.getElementById('student-course').value;
    var password = document.getElementById('student-password').value;
    var id = document.getElementById('student-id').value;
    
    var students = JSON.parse(localStorage.getItem('students')) || [];
    if (students.find(s => s.email === email)) {
        studentSubmitError.style.display = 'block';
        studentSubmitError.innerHTML = 'Email already registered';
        setTimeout(function() { studentSubmitError.style.display = 'none'; }, 3000);
        return false;
    }
    if (students.find(s => s.id === id)) {
        studentSubmitError.style.display = 'block';
        studentSubmitError.innerHTML = 'Student ID already exists';
        setTimeout(function() { studentSubmitError.style.display = 'none'; }, 3000);
        return false;
    }
    
    students.push({ name, email, phone, age: parseInt(age), course, password, id, timestamp: new Date().toISOString() });
    localStorage.setItem('students', JSON.stringify(students));

    var users = JSON.parse(localStorage.getItem('users')) || [];
    users.push({ name, email, password, role: 'student' });
    localStorage.setItem('users', JSON.stringify(users));

    if (serverApiAvailable) {
        saveEntityToJsonApi(jsonStudentsApi, { name, email, phone, age: parseInt(age), course, password, id, timestamp: new Date().toISOString() });
        saveEntityToJsonApi(jsonUsersApi, { name, email, password, role: 'student' });
    }

    alert('Student registered successfully!');
    
    // Clear form
    document.getElementById('student-name').value = '';
    document.getElementById('student-email').value = '';
    document.getElementById('student-phone').value = '';
    document.getElementById('student-age').value = '';
    document.getElementById('student-course').value = '';
    document.getElementById('student-password').value = '';
    document.getElementById('student-confirm-password').value = '';
    document.getElementById('student-id').value = '';
    
    // Clear errors
    studentNameError.innerHTML = '';
    studentEmailError.innerHTML = '';
    studentPhoneError.innerHTML = '';
    studentAgeError.innerHTML = '';
    studentCourseError.innerHTML = '';
    document.getElementById('student-password-error').innerHTML = '';
    document.getElementById('student-confirm-password-error').innerHTML = '';
    studentIdError.innerHTML = '';
    
    // Reset input classes
    document.querySelectorAll('#register-form input, #register-form select').forEach(input => {
        input.classList.remove('valid', 'invalid');
    });
    
    // Reset strength bar
    document.getElementById('strength-bar').style.width = '0%';
}

// Password toggle functions
function togglePassword(inputId) {
    var input = document.getElementById(inputId);
    var icon = input.nextElementSibling;
    if (input.type === 'password') {
        input.type = 'text';
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
    } else {
        input.type = 'password';
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
    }
}

// When admin tab is shown, load data
document.addEventListener('DOMContentLoaded', async function() {
    await loadInitialDatabase();
    if (currentUser && currentUser.email === 'admin@example.com') {
        document.getElementById('admin-tab').style.display = 'inline-block';
    }
});

// Override showTab for admin
var originalShowTab = showTab;
showTab = function(tabName) {
    originalShowTab(tabName);
    if (tabName === 'admin') {
        loadAdminData();
    }
};