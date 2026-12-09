# إعداد فيرسل وقاعدة البيانات (Vercel + Supabase)

لا ترسل أي قيمة سرية في المحادثة. ضعها بنفسك في Vercel: Project > Settings > Environment Variables (Production), ثم Redeploy.

## متغيرات إلزامية (بدونها يظهر خطأ السيرفر عند التسجيل)

| المتغير | ما هو |
|---|---|
| DATABASE_URL | رابط قاعدة Supabase (Connect > Transaction pooler، المنفذ 6543). أضف في آخره: `?pgbouncer=true&connection_limit=1` |
| SESSION_SECRET | نص عشوائي 32 حرف أو أكثر |
| TOKEN_ENCRYPTION_KEY | مفتاح 32 بايت بصيغة base64 |
| NEXT_PUBLIC_SITE_URL | عنوان الموقع النهائي بدون / في الآخر، مثل `https://presence-lemon-kappa.vercel.app` الآن، ثم الدومين النهائي |

توليد القيم على جهازك (Node):

    node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"   # SESSION_SECRET
    node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"      # TOKEN_ENCRYPTION_KEY

## اختيارية

| المتغير | ملاحظة |
|---|---|
| RESEND_API_KEY, EMAIL_FROM, EMAIL_REPLY_TO | إرسال التذكرة بالإيميل. بدونها يعمل التسجيل وتظهر التذكرة على الشاشة فقط |
| SUPPORT_EMAIL, SUPPORT_PHONE | بيانات تواصل حقيقية تظهر في صفحة الخصوصية، وتختفي لو فارغة |
| NEXT_PUBLIC_TURNSTILE_SITE_KEY, TURNSTILE_SECRET_KEY | حماية Cloudflare Turnstile |

## تجهيز قاعدة البيانات (مرة واحدة، من جهازك)

1. في Supabase خذ الرابط المباشر Direct connection (المنفذ 5432).
2. في مجلد المشروع شغل (PowerShell):

       $env:DATABASE_URL="الرابط-المباشر"
       npx prisma migrate deploy

   يجب أن يطبع تطبيق الهجرتين 202611230001_init و 202611230002_hardening. (ملف الهجرة الأولى كان فيه رمز BOM يكسر التنفيذ، وتم إصلاحه في هذه النسخة.)
3. أنشئ حساب الأدمن:

       $env:ADMIN_EMAIL="بريدك"
       npx tsx scripts/bootstrap-admin.ts

   يطبع كلمة مرور قوية مرة واحدة. غيّرها بعد أول دخول.

## الفحص بعد النشر

1. افتح /ar/register وسجّل تسجيلاً تجريبياً، يجب أن تظهر التذكرة وQR.
2. حمّل PDF وPNG.
3. ادخل /admin/login، وصدّر Excel، ثم احذف التسجيل التجريبي (`scripts/delete-test-registrations.ts` أو من لوحة الأدمن).
