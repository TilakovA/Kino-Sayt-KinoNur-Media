# KinoNur Media

Treyler, yangi kino va tarjima kinolar sayti + admin panel.
Sof HTML, CSS va JavaScript. GitHub Pages'da ishlaydi.

- Sayt: https://tilakova.github.io/Kino-Sayt-KinoNur-Media/
- Admin panel: https://tilakova.github.io/Kino-Sayt-KinoNur-Media/admin.html

## Admin panelning ikki rejimi

| Rejim | Qachon | Kinolar qayerda | Kim ko'radi |
|---|---|---|---|
| Sinov | `config.js` bo'sh | Shu brauzer xotirasida | Faqat siz, shu qurilmada |
| Supabase | `config.js` to'ldirilgan | Serverdagi bazada | Hamma (qoralamadan tashqari) |

Sinov rejimida login yo'q: har kim admin.html'ni ochishi mumkin, lekin uning
o'zgarishlari faqat o'z brauzerida qoladi, saytingizga ta'sir qilmaydi.

## Supabase'ni ulash (tekin)

**1. Loyiha oching.** [supabase.com](https://supabase.com) → New project.

**2. Jadvallarni yarating.** SQL Editor → `supabase.sql` faylining hammasini
qo'ying → Run.

**3. O'zingizga akkaunt oching.**

- Authentication → Sign In / Providers → **Allow new users to sign up** ni o'chiring.
- Authentication → Users → Add user → Create new user. Email va kuchli parol
  yozing, **Auto Confirm User** belgilangan bo'lsin.

**4. Akkauntni admin qiling.** SQL Editor'da (emailni o'zingiznikiga almashtiring):

```sql
insert into public.admins (user_id)
select id from auth.users where email = 'sizning@email.uz'
on conflict do nothing;
```

**5. Saytni ulang.** Loyihaning **Connect** oynasidan Project URL va
**publishable** kalitni (`sb_publishable_...`) nusxalab, `config.js` ga yozing:

```js
window.KINONUR_CONFIG = {
  supabaseUrl: "https://loyihangiz.supabase.co",
  supabaseKey: "sb_publishable_...",
};
```

> **Diqqat:** `secret` yoki `service_role` kalitni hech qachon bu faylga yozmang.
> U barcha himoyani chetlab o'tadi, repo esa ochiq.

Keyin admin.html'ni oching va email, parol bilan kiring.

Sinov rejimida qo'shgan kinolaringiz o'zi ko'chmaydi. Ulashdan oldin
**Zaxira nusxa → Yuklab olish**, ulagandan keyin **Fayldan tiklash** qiling.
Poster va video fayllarni qaytadan yuklaysiz.

## Tekin tarif chegaralari

- Bitta fayl 50 MB gacha, hamma fayllar jami 1 GB.
- To'liq kino odatda bunga sig'maydi. Video xizmatidan to'g'ridan-to'g'ri
  `.mp4` havola olib, "yoki havola" maydoniga yozing.
- Loyiha bir hafta ishlatilmasa, pauza qilinadi. Supabase panelidan qayta yoqiladi.
- Oylik trafik ham cheklangan, joriy shartlarni supabase.com/pricing'dan tekshiring.

Faqat tarqatish huquqiga ega bo'lgan videolarni joylang.

## Fayllar

| Fayl | Vazifasi |
|---|---|
| `index.html`, `film.html`, `tomosha.html`, `qidiruv.html`, `profil.html` | Sayt sahifalari |
| `style.css`, `script.js`, `player.js` | Sayt ko'rinishi va ishlashi |
| `admin.html`, `admin.css`, `admin.js` | Admin panel |
| `store.js` | Ma'lumot qatlami (sinov va Supabase) |
| `config.js` | Supabase manzili va ochiq kaliti |
| `supabase.sql` | Jadvallar va xavfsizlik qoidalari |
| `data.js` | Namuna kinolar, aloqa, yangiliklar |

Sinov videosi: Sintel © Blender Foundation (CC BY 3.0).
