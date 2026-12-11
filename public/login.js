const form = document.getElementById('loginForm');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const rememberMe = document.getElementById('rememberMe');
const loginBtn = document.getElementById('loginBtn');
const errorBox = document.getElementById('formError');

function showError(message) {
  errorBox.textContent = message;
  errorBox.hidden = false;
}

function nextPage() {
  return new URLSearchParams(window.location.search).get('next') || 'dashboard.html';
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  errorBox.hidden = true;

  if (!emailInput.value || !passwordInput.value) {
    showError('Please enter your email and password.');
    return;
  }

  loginBtn.disabled = true;
  try {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: emailInput.value,
        password: passwordInput.value,
        remember: rememberMe.value,
      }),
    });
    const data = await response.json();

    if (response.ok) {
      window.location.href = nextPage();
      return;
    }

    passwordInput.value = '';
    showError(response.status === 401 ? data.error : 'Incorrect email or password.');
  } catch (err) {
    showError('Could not reach the server. Please try again.');
  } finally {
    loginBtn.disabled = false;
  }
});
