const $ = id => document.getElementById(id);
let previewUrl;
let timer;

$('file').addEventListener('change', e => {
  const file = e.target.files[0];
  if (!file) return;
  clearTimeout(timer);
  $('result').hidden = true;
  $('status').className = '';
  if (!file.type.startsWith('image/')) {
    $('status').textContent = 'That file is not a photo. Choose an image.';
    $('preview').hidden = true;
    $('generate').disabled = true;
    return;
  }
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = URL.createObjectURL(file);
  $('preview').src = previewUrl;
  $('preview').hidden = false;
  $('generate').disabled = false;
  $('status').textContent = '';
});

$('generate').addEventListener('click', () => {
  $('generate').disabled = true;
  $('status').textContent = 'Preparing your look…';
  $('status').className = 'loading';
  // Mock step. A real image API call will go here later.
  timer = setTimeout(() => {
    $('status').className = '';
    $('status').textContent = 'Your prompt is ready.';
    $('prompt').value = ROXANA_PROMPT;
    $('result').hidden = false;
    $('generate').disabled = false;
    $('result').scrollIntoView({ behavior: 'smooth' });
  }, 1200);
});

$('copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText($('prompt').value);
    $('copy').textContent = 'Prompt copied';
  } catch {
    $('prompt').select();
    $('copy').textContent = 'Press and hold the text to copy';
  }
  setTimeout(() => $('copy').textContent = 'Copy prompt', 2500);
});

if ('serviceWorker' in navigator) navigator.serviceWorker.register('service-worker.js');
