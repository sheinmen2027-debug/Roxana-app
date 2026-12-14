// Uses Puter (puter.com): you sign in once, no API key or server needed.
const MODEL = 'google/gemini-3.1-flash-image';
async function shrink(file) {
  const img = await createImageBitmap(file);
  const scale = Math.min(1, 1536 / Math.max(img.width, img.height));
  const c = document.createElement('canvas');
  c.width = Math.round(img.width * scale);
  c.height = Math.round(img.height * scale);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return new Promise(ok => c.toBlob(ok, 'image/jpeg', 0.92));
}

const asDataUrl = blob => new Promise(ok => {
  const r = new FileReader();
  r.onload = () => ok(r.result);
  r.readAsDataURL(blob);
});

$('generate').addEventListener('click', async () => {
  const say = (text, busy) => {
    $('status').textContent = text;
    $('status').className = busy ? 'loading' : '';
  };
  if (!photos.face || !photos.dress) return say('Add both photos first.');
  if (!window.puter) return say('Puter did not load. Check your internet and refresh.');
  $('generate').disabled = true;
  try {
    // Sign-in must start straight from the tap, or the popup gets blocked.
    if (!puter.auth.isSignedIn()) await puter.auth.signIn();
    say('Creating your look…', true);
    const input_images = [
      await asDataUrl(await shrink(photos.face)),
      await asDataUrl(await shrink(photos.dress))
    ];
    const img = await puter.ai.txt2img(ROXANA_PROMPT, { model: MODEL, input_images });
    const blob = await (await fetch(img.src)).blob();
    show('final', blob);
    save('final', blob);
    say('Your look is ready.');
    $('finalImg').scrollIntoView({ behavior: 'smooth' });
  } catch (err) {
    say('Could not create the image: ' + (err?.error?.message || err?.message || err?.msg || 'please try again.'));
  }
  $('generate').disabled = false;
});
