// Cloudflare Worker. Needs: Workers AI binding "AI", secret ACCESS_CODE,
// variable ALLOWED_ORIGIN = https://sheinmen2027-debug.github.io
export default {
  async fetch(request, env) {
    const headers = {
      'Access-Control-Allow-Origin': env.ALLOWED_ORIGIN,
      'Access-Control-Allow-Headers': 'Content-Type, X-Access-Code',
      'Access-Control-Allow-Methods': 'POST, OPTIONS'
    };
    const reply = (body, status = 200) => Response.json(body, { status, headers });
    if (request.method === 'OPTIONS') return new Response(null, { headers });
    if (request.method !== 'POST') return reply({ error: 'Use POST' }, 405);
    if (!env.ACCESS_CODE || request.headers.get('X-Access-Code') !== env.ACCESS_CODE)
      return reply({ error: 'Wrong access code' }, 401);
    try {
      const b = await request.json();
      const blob = async url => (await fetch(url)).blob();
      if (![b.face, b.garment].every(u => String(u).startsWith('data:image/')))
        return reply({ error: 'Two photos are required' }, 400);
      const form = new FormData();
      form.append('prompt', String(b.prompt));
      form.append('width', String(b.width));
      form.append('height', String(b.height));
      form.append('input_image_0', await blob(b.face));
      form.append('input_image_1', await blob(b.garment));
      const packed = new Response(form);
      const model = '@cf/black-forest-labs/flux-2-klein-' + (b.model === '9b' ? '9b' : '4b');
      const out = await env.AI.run(model, {
        multipart: { body: packed.body, contentType: packed.headers.get('content-type') }
      });
      return reply({ image: out.image });
    } catch (e) {
      return reply({ error: e.message }, 502);
    }
  }
};
