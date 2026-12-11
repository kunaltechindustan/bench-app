function formatTimestamp(value) {
  const date = new Date(value.replace(' ', 'T') + 'Z');
  return date.toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
}

function link(href, text) {
  const a = document.createElement('a');
  a.href = href;
  a.textContent = text;
  return a;
}

async function signOut() {
  try {
    await fetch('/api/auth/logout', { method: 'POST' });
  } finally {
    window.location.href = 'login.html';
  }
}

async function loadAccount() {
  const area = document.getElementById('accountArea');
  if (!area) return;

  try {
    const response = await fetch('/api/auth/me');
    if (response.ok) {
      const { user } = await response.json();
      const name = document.createElement('span');
      name.textContent = `Signed in as ${user.full_name}`;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'link-button';
      button.textContent = 'Sign out';
      button.addEventListener('click', signOut);
      area.replaceChildren(name, ' · ', button);

      const lastLogin = document.getElementById('lastLogin');
      if (lastLogin && user.last_login_at) {
        lastLogin.textContent = `Last signed in: ${formatTimestamp(user.last_login_at)}`;
        lastLogin.hidden = false;
      }
    } else {
      area.replaceChildren(link('login.html', 'Sign in'), ' · ', link('register.html', 'Create account'));
    }
  } catch (err) {
    area.textContent = '';
  }

  const banner = document.getElementById('welcomeBanner');
  const welcomeName = localStorage.getItem('welcomeName');
  if (banner && welcomeName) {
    banner.innerHTML = `Welcome to Bench App, ${welcomeName}! Your account is ready.`;
    banner.hidden = false;
  }
}

loadAccount();
