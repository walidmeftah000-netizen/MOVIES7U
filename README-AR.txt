MOVIES7U - مشروع واجهة أفلام ومسلسلات
====================================

هذا مشروع React + Vite جديد ومستقل، ولا يحتاج إلى Next.js.
تم اختيار Vite لتفادي مشكلة Turbopack التي ظهرت على Termux.

التثبيت والتشغيل على Android / Termux:

1) فك ضغط MOVIES7U-Android-Project.zip.
2) انسخ مجلد MOVIES7U إلى مجلد Termux الرئيسي.
   مثال إذا كان داخل Download:
   termux-setup-storage
   cp -r ~/storage/downloads/MOVIES7U ~/movies7u

3) ادخل إلى المجلد:
   cd ~/movies7u

4) ثبت الحزم:
   npm install

5) شغل الموقع:
   npm run dev -- --host 0.0.0.0

6) افتح Chrome:
   http://localhost:5173

ملاحظات:
- يجب إبقاء Termux مفتوحاً أثناء استخدام الموقع.
- إذا كان المجلد موجوداً مسبقاً، لا تنسخ فوقه قبل أخذ نسخة احتياطية.
- الصور/الملصقات الحالية أشكال تجريبية وليست صوراً رسمية.
- لا توجد قاعدة بيانات أو حسابات أو بث فيديو في هذه المرحلة.
- أضف فقط محتوى تملك حقوق عرضه أو ترخيصاً لبثه.

الملفات:
src/App.jsx       الواجهة والتفاعلات الأولية
src/style.css     التصميم
src/main.jsx      نقطة تشغيل React
index.html        صفحة HTML الأساسية
vite.config.js    إعداد Vite
package.json      الحزم وأوامر التشغيل
