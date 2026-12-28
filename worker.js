const enc = new TextEncoder();
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,'');
const unb64 = s => Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')), c => c.charCodeAt(0));
const empty = { words:[], days:{}, done:[], points:0, sub:null };
const read = async env => (await env.DB.get('state','json')) || empty;

async function push(env, sub) {
  const pub = unb64(env.VAPID_PUBLIC);
  const key = await crypto.subtle.importKey('jwk', {kty:'EC', crv:'P-256', d:env.VAPID_PRIVATE, x:b64(pub.slice(1,33)), y:b64(pub.slice(33))},
    {name:'ECDSA', namedCurve:'P-256'}, false, ['sign']);
  const part = o => b64(enc.encode(JSON.stringify(o)));
  const data = part({typ:'JWT',alg:'ES256'}) + '.' + part({aud:new URL(sub.endpoint).origin, exp:Math.floor(Date.now()/1000)+3600, sub:env.VAPID_SUBJECT});
  const sig = await crypto.subtle.sign({name:'ECDSA', hash:'SHA-256'}, key, enc.encode(data));
  const r = await fetch(sub.endpoint, {method:'POST', headers:{TTL:'14400', Urgency:'high', Authorization:`vapid t=${data}.${b64(sig)}, k=${env.VAPID_PUBLIC}`}});
  return r.status;
}

export default {
  async fetch(req, env) {
    const h = {'Access-Control-Allow-Origin':'*', 'Access-Control-Allow-Headers':'Authorization', 'Access-Control-Allow-Methods':'GET,PUT,POST'};
    if (req.method === 'OPTIONS') return new Response(null, {headers:h});
    const reply = (o, status=200) => new Response(JSON.stringify(o), {status, headers:h});
    if (!env.APP_PASSWORD || req.headers.get('Authorization') !== 'Bearer ' + env.APP_PASSWORD) return reply({}, 401);
    const path = new URL(req.url).pathname;
    if (path === '/data' && req.method === 'PUT') { await env.DB.put('state', await req.text()); return reply({ok:true}) }
    const state = await read(env);
    if (path === '/test') { const status = state.sub ? await push(env, state.sub) : 0; return reply({sent: status === 201 || status === 200, status}) }
    return reply({state, vapid: env.VAPID_PUBLIC});
  },
  async scheduled(event, env) {
    const s = await read(env);
    const today = new Date().toLocaleDateString('en-CA', {timeZone:'Asia/Kolkata'});
    if (s.sub && !s.done.includes(today)) await push(env, s.sub);
  }
};
