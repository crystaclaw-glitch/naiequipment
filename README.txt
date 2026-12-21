VERSI WORKERS (untuk project Cloudflare yang memakai "npx wrangler deploy")

STRUKTUR REPO (harus persis begini, hapus semua file lama di repo dulu):
  wrangler.jsonc
  src/worker.js
  public/index.html
  public/admin.html
  public/style.css
  public/script.js
  public/admin.js
  public/assets/ (dots.jpg, cord.jpg, dream.png, angel.png, stamp.png)

TIDAK ADA folder "functions". Pengaturan build di Cloudflare tidak perlu diubah
(deploy command tetap: npx wrangler deploy).

SETELAH DEPLOY BERHASIL:
1. KV dibuat otomatis oleh wrangler (binding RNK_KV), tidak perlu dibuat manual.
2. Password admin: Cloudflare > Workers & Pages > project > Settings >
   Variables and Secrets > Add > Type: Secret, Name: ADMIN_PASSWORD, Value: password kamu (min 6 karakter) > Deploy.
3. Halaman admin: domainkamu/admin
