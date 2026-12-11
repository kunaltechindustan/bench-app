function formatMoney(cents, currency) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(cents / 100);
}

function formatDate(iso) {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function textCell(text, className) {
  const td = document.createElement('td');
  td.textContent = text;
  if (className) td.className = className;
  return td;
}

function render(data) {
  const money = (cents) => formatMoney(cents, data.currency);
  const left = data.budget_cents - data.spent_cents;
  const usedPercent = data.budget_cents > 0 ? Math.round((data.spent_cents / data.budget_cents) * 100) : 0;

  document.getElementById('monthLabel').textContent = data.month;
  document.getElementById('spent').textContent = money(data.spent_cents);
  document.getElementById('budgetLeft').textContent = money(left);
  document.getElementById('budgetNote').textContent = `${usedPercent}% of ${money(data.budget_cents)} used`;
  document.getElementById('budgetBar').style.width = `${Math.min(usedPercent, 100)}%`;
  document.getElementById('txCount').textContent = String(data.transaction_count);

  const top = [...data.by_category].sort((a, b) => b.amount_cents - a.amount_cents)[0];
  document.getElementById('topCategory').textContent = top ? top.category : 'None yet';

  const max = top ? top.amount_cents : 0;
  const list = document.getElementById('categoryList');
  list.replaceChildren();
  for (const item of data.by_category) {
    const li = document.createElement('li');
    const label = document.createElement('div');
    label.className = 'bar-label';
    label.append(item.category, ' ');
    const amount = document.createElement('span');
    amount.textContent = money(item.amount_cents);
    label.append(amount);

    const track = document.createElement('div');
    track.className = 'bar-track';
    const fill = document.createElement('div');
    fill.className = 'bar-fill';
    fill.style.width = max > 0 ? `${(item.amount_cents / max) * 100}%` : '0%';
    track.append(fill);

    li.append(label, track);
    list.append(li);
  }

  const body = document.getElementById('recentBody');
  body.replaceChildren();
  for (const tx of data.recent) {
    const tr = document.createElement('tr');
    tr.append(
      textCell(formatDate(tx.spent_on)),
      textCell(tx.description),
      textCell(tx.category),
      textCell(money(tx.amount_cents), 'num')
    );
    body.append(tr);
  }
}

async function loadDashboard() {
  const errorBox = document.getElementById('loadError');
  try {
    const response = await fetch('/api/dashboard');
    if (!response.ok) throw new Error(`Request failed with status ${response.status}`);
    render(await response.json());
    errorBox.hidden = true;
  } catch (err) {
    errorBox.textContent = 'Could not load the dashboard. Please refresh the page.';
    errorBox.hidden = false;
  }
}

loadDashboard();
