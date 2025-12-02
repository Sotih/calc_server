const display = document.getElementById('display');
const resultDiv = document.getElementById('result');
const historyList = document.getElementById('historyList');

// Allowed characters mirror server validation
const VALID_INPUT = /^[0-9+\-*/().\s]+$/;

function pushToHistory(expr, result) {
  const li = document.createElement('li');
  li.textContent = `${expr} = ${result}`;
  historyList.prepend(li);
}

async function computeExpression(expr) {
  resultDiv.textContent = 'Calcul en cours...';
  try {
    const res = await fetch('/compute', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ expr })
    });
    const data = await res.json();
    if (!res.ok) {
      resultDiv.textContent = 'Erreur: ' + (data.error || JSON.stringify(data));
      return null;
    }
    resultDiv.textContent = `Résultat: ${data.result}`;
    pushToHistory(expr, data.result);
    return data.result;
  } catch (err) {
    resultDiv.textContent = 'Erreur réseau: ' + String(err);
    return null;
  }
}

// Button handling
document.querySelectorAll('.buttons button').forEach(btn => {
  btn.addEventListener('click', (ev) => {
    const v = btn.dataset.value;
    const action = btn.dataset.action;
    if (action === 'clear') {
      display.value = '';
      resultDiv.textContent = '';
      return;
    }
    if (action === 'back') {
      display.value = display.value.slice(0, -1);
      return;
    }
    if (action === 'equals') {
      const expr = display.value.trim();
      if (!expr) return;
      if (!VALID_INPUT.test(expr)) {
        resultDiv.textContent = 'Expression invalide (caractères interdits).';
        return;
      }
      computeExpression(expr);
      return;
    }
    // normal value button
    display.value += v;
  });
});

// Keyboard support
window.addEventListener('keydown', (ev) => {
  // allow digits, operators, Enter, Backspace, Escape
  if (ev.key === 'Enter') {
    ev.preventDefault();
    const expr = display.value.trim();
    if (!expr) return;
    if (!VALID_INPUT.test(expr)) {
      resultDiv.textContent = 'Expression invalide (caractères interdits).';
      return;
    }
    computeExpression(expr);
    return;
  }
  if (ev.key === 'Escape') { display.value = ''; resultDiv.textContent = ''; return; }
  if (ev.key === 'Backspace') { return; } // let default remove char
  // allow digits and operator keys to type into the input normally
  // other keys: ignore
});

// Prevent invalid characters from being typed into display
display.addEventListener('input', (ev) => {
  // remove any characters not allowed
  const v = display.value;
  const filtered = v.replace(/[^0-9+\-*/().\s]/g, '');
  if (filtered !== v) display.value = filtered;
});

// Initialize focus
display.focus();
