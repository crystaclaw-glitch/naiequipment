// Worker: API Rate n Kritsar (KV) + halaman statis dari folder public/
const H = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
const out = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: H });
const isAdmin = (req, env) => {
  const p = env.ADMIN_PASSWORD || '';
  return p.length >= 6 && (req.headers.get('x-admin-key') || '') === p;
};

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    const m = request.method;

    if (pathname === '/api/admin' && m === 'POST') {
      if ((env.ADMIN_PASSWORD || '').length < 6) return out({ error: 'ADMIN_PASSWORD belum diatur' }, 503);
      const ok = isAdmin(request, env);
      return out({ ok }, ok ? 200 : 401);
    }

    if (pathname === '/api/rnk') {
      if (!env.RNK_KV) return out({ error: 'KV belum terhubung' }, 503);

      if (m === 'GET') {
        return new Response((await env.RNK_KV.get('list')) || '[]', { headers: H });
      }

      if (m === 'POST') {
        let b; try { b = await request.json(); } catch (e) { return out({ error: 'bad json' }, 400); }
        const nama = String(b.nama || '').trim().slice(0, 40);
        const rnk = String(b.rnk || '').trim().slice(0, 300);
        const rating = Math.round(Number(b.rating));
        if (!nama || !rnk || !(rating >= 1 && rating <= 5)) return out({ error: 'data tidak valid' }, 400);
        const list = JSON.parse((await env.RNK_KV.get('list')) || '[]');
        let at = Date.now(); while (list.some(x => x.at === at)) at++;
        const item = { nama, rnk, rating, at };
        list.unshift(item);
        await env.RNK_KV.put('list', JSON.stringify(list.slice(0, 5000)));
        return out({ ok: true, item }, 201);
      }

      if (m === 'DELETE') {
        if (!isAdmin(request, env)) return out({ error: 'tidak diizinkan' }, 401);
        let b; try { b = await request.json(); } catch (e) { return out({ error: 'bad json' }, 400); }
        if (b.all === true) { await env.RNK_KV.put('list', '[]'); return out({ ok: true }); }
        const list = JSON.parse((await env.RNK_KV.get('list')) || '[]');
        const next = list.filter(x => x.at !== b.at);
        if (next.length === list.length) return out({ error: 'tidak ditemukan' }, 404);
        await env.RNK_KV.put('list', JSON.stringify(next));
        return out({ ok: true });
      }

      return out({ error: 'method tidak didukung' }, 405);
    }

    return env.ASSETS.fetch(request);
  },
};
