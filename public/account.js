async function loadAccount() {
  const area = document.getElementById('accountArea');
  if (!area) return;

  try {
    const response = await fetch('/api/auth/me');
    if (response.ok) {
      const { user } = await response.json();
      area.textContent = `Signed in as ${user.full_name}`;
    } else {
      const link = document.createElement('a');
      link.href = 'register.html';
      link.textContent = 'Create account';
      area.replaceChildren(link);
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
