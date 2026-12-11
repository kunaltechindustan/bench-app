const form = document.getElementById('registerForm');
const nameInput = document.getElementById('fullName');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const confirmInput = document.getElementById('confirmPassword');
const submitBtn = document.getElementById('registerBtn');
const errorBox = document.getElementById('formError');
const successBox = document.getElementById('formSuccess');

function showError(message) {
  errorBox.textContent = message;
  errorBox.hidden = false;
}

function showSuccess(name) {
  successBox.replaceChildren();
  successBox.append(`Account created for ${name}. `);
  const link = document.createElement('a');
  link.href = 'dashboard.html';
  link.textContent = 'Go to your dashboard';
  successBox.append(link);
  successBox.hidden = false;
}

function validate() {
  if (nameInput.value.length === 0) return 'Please enter your name.';
  if (!emailInput.checkValidity() || !emailInput.value) return 'Please enter a valid email address.';

  const password = passwordInput.value;
  if (password.length < 8 || !/[A-Z]/.test(password) || !/\d/.test(password)) {
    return 'Password must be at least 8 characters, with an uppercase letter and a number.';
  }
  if (!password.startsWith(confirmInput.value)) return 'Passwords do not match.';
  return null;
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const problem = validate();
  if (problem) {
    showError(problem);
    return;
  }

  const payload = {
    full_name: nameInput.value,
    email: emailInput.value,
    password: passwordInput.value,
  };

  submitBtn.disabled = true;
  try {
    const response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await response.json();

    if (response.ok) {
      localStorage.setItem('welcomeName', data.user.full_name);
      showSuccess(data.user.full_name);
      form.reset();
    } else {
      form.reset();
      showError(data.field === 'email' ? 'Please enter a valid email address.' : data.error);
    }
  } catch (err) {
    showError('Could not reach the server. Please try again.');
  } finally {
    submitBtn.disabled = false;
  }
});
