const $ = id => document.getElementById(id);
const photos = {};   // face, dress, final
const urls = {};

// Photos are stored only in this browser, never uploaded to GitHub.
const db = new Promise((ok, fail) => {
  const r = indexedDB.open('dressme', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('photos');
  r.onsuccess = () => ok(r.result);
  r.onerror = () => fail(r.error);
});
async function save(key, file) {
  try { (await db).transaction('photos', 'readwrite').objectStore('photos').put(file, key); }
  catch { $('status').textContent = 'Could not save the photo on this phone.'; }
}

function show(key, file) {
  photos[key] = file;
  if (urls[key]) URL.revokeObjectURL(urls[key]);
  urls[key] = URL.createObjectURL(file);
  $(key + 'Img').src = urls[key];
  $(key + 'Img').hidden = false;
  $('send').disabled = !(photos.face && photos.dress);
}

['face', 'dress', 'final'].forEach(key => {
  $(key).addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      $('status').textContent = 'That file is not a photo. Choose an image.';
      return;
    }
    show(key, file);
    save(key, file);
    $('status').textContent = '';
  });
  db.then(d => {
    const r = d.transaction('photos').objectStore('photos').get(key);
    r.onsuccess = () => { if (r.result && !photos[key]) show(key, r.result); };
  }).catch(() => {});
});

async function copyPrompt() {
  try {
    await navigator.clipboard.writeText(ROXANA_PROMPT);
    return true;
  } catch { return false; }
}

$('copy').addEventListener('click', async () => {
  $('status').textContent = await copyPrompt() ? 'Prompt copied.' : 'Press and hold the prompt to copy it.';
});

$('send').addEventListener('click', async () => {
  const copied = copyPrompt();
  const files = [['face', 'roxana'], ['dress', 'dress']].map(([key, name]) => {
    const type = photos[key].type;
    return new File([photos[key]], `${name}.${type.split('/')[1]}`, { type });
  });
  const manual = 'Sharing didn’t work. Open Gemini, attach Roxana first and the dress second, then paste the prompt.';
  if (!navigator.canShare || !navigator.canShare({ files })) {
    $('status').textContent = manual;
    return;
  }
  try {
    await navigator.share({ files, text: ROXANA_PROMPT });
    $('status').textContent = await copied ? 'Choose Gemini. If the text is missing, paste it.' : 'Choose Gemini.';
  } catch (err) {
    if (err.name !== 'AbortError') $('status').textContent = manual;
  }
});

$('prompt').value = ROXANA_PROMPT;
if ('serviceWorker' in navigator) navigator.serviceWorker.register('service-worker.js');
