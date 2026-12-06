document.getElementById('translate-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const text = document.getElementById('text').value;
  const locale = document.getElementById('locale').value;

  const response = await fetch('/api/translate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, locale })
  });

  const data = await response.json();
  const resultDiv = document.getElementById('result');

  if (data.error) {
    resultDiv.innerHTML = `<div class="error">${data.error}</div>`;
  } else if (data.translation === 'Everything looks good to me!') {
    resultDiv.innerHTML = `<p>${data.translation}</p>`;
  } else {
    resultDiv.innerHTML = `<p>${data.translation}</p>`;
  }
});
