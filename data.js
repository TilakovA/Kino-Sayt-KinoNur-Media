/* ==========================================================
   NAMUNA KINOLAR. Kinolarni admin panelda (admin.html) qo'shing.
   Panelga Supabase ulanib, birinchi kino joylangach, sayt shu namunalar
   o'rniga panelingizdagi kinolarni ko'rsatadi. Aloqa va yangiliklar
   shu faylning pastida o'zgartiriladi.

   Namunalarni qo'lda o'zgartirmoqchi bo'lsangiz:

   1. Rasmlarni images/ papkasiga qo'ying:
        kino-nomi.webp       (poster, 2:3)
        kino-nomi-tall.webp  (telefon uchun katta rasm, 2:3)
        kino-nomi-wide.webp  (kompyuter uchun keng rasm, 16:9)
   2. Pastdagi FILMS ro'yxatiga bitta { ... } qo'shing.
      id rasm nomi bilan bir xil bo'lishi shart.
   3. youtube: treyler havolasidagi "v=" dan keyingi qism.
   4. video: kinoning o'zi (faqat tarqatish huquqi bor kinolar).
        video: { 1080: "havola.mp4", 720: "havola.mp4", 480: "havola.mp4" }
      Bitta sifat bo'lsa ham ishlaydi. video bo'lmasa "Ko'rish" tugmasi chiqmaydi.
      Katta fayllarni GitHub'ga yuklamang (chegara 100 MB), video xizmatidan
      olingan to'g'ridan-to'g'ri .mp4 havolasini yozing.
   ========================================================== */

// Namuna video: Sintel © Blender Foundation (CC BY 3.0)
const DEMO_VIDEO = "eRsGyueVLvQ";

// Namuna kino: pleyerni sinash uchun 1 daqiqalik video
const DEMO_FILM = {
  1080: "videos/namuna-1080.mp4",
  720: "videos/namuna-720.mp4",
  480: "videos/namuna-480.mp4",
};

const FILMS = [
  {
    id: "tungi-poyezd", nom: "Tungi poyezd", janr: "Triller", yil: 2026,
    til: "O'zbek tilida", yangi: true, tarjima: true, hero: true, video: DEMO_FILM, youtube: DEMO_VIDEO,
    tavsif: "Tunda yo'lga chiqqan poyezddan bir yo'lovchi g'oyib bo'ladi. Konduktor tong otguncha bu sirni ochishi kerak.",
  },
  {
    id: "ikkinchi-quyosh", nom: "Ikkinchi quyosh", janr: "Fantastika", yil: 2026,
    til: "O'zbek tilida", yangi: true, tarjima: true, hero: true, video: DEMO_FILM, youtube: DEMO_VIDEO,
    tavsif: "Osmonda ikkinchi quyosh paydo bo'lgan kuni yosh tadqiqotchi uning qayerdan kelganini izlab yo'lga chiqadi.",
  },
  {
    id: "oltin-vodiy", nom: "Oltin vodiy", janr: "Sarguzasht", yil: 2026,
    til: "O'zbek tilida", yangi: true, tarjima: true, hero: true, video: DEMO_FILM, youtube: DEMO_VIDEO,
    tavsif: "Eski xaritani topgan sayyoh bobosi aytib bergan afsonaviy vodiyni qidirib ketadi.",
  },
  {
    id: "oxirgi-signal", nom: "Oxirgi signal", janr: "Fantastika", yil: 2026,
    til: "", yangi: true, hero: true, youtube: DEMO_VIDEO,
    tavsif: "Tashlandiq radiostansiyadan har kecha bir xil signal keladi. Uni faqat bitta odam eshitadi.",
  },
  {
    id: "qorli-dovon", nom: "Qorli dovon", janr: "Drama", yil: 2026,
    til: "O'zbek tilida", yangi: true, tarjima: true, video: DEMO_FILM, youtube: DEMO_VIDEO,
    tavsif: "Ikki aka-uka yillar o'tib uchrashadi va qor bosgan dovondan birga o'tishga majbur bo'ladi.",
  },
  {
    id: "sahro-sadosi", nom: "Sahro sadosi", janr: "Drama", yil: 2025,
    til: "O'zbek tilida", tarjima: true, video: DEMO_FILM, youtube: "",
    tavsif: "Karvon bilan yo'lga chiqqan yigit sahroda o'zi qidirmagan javoblarni topadi.",
  },
  {
    id: "shahar-siri", nom: "Shahar siri", janr: "Detektiv", yil: 2025,
    til: "O'zbek tilida", tarjima: true, video: DEMO_FILM, youtube: DEMO_VIDEO,
    tavsif: "Yomg'irli tunda izsiz yo'qolgan rassomni qidirayotgan tergovchi shaharning yashirin yuzini ko'radi.",
  },
  {
    id: "dengiz-ortida", nom: "Dengiz ortida", janr: "Sarguzasht", yil: 2025,
    til: "", youtube: DEMO_VIDEO,
    tavsif: "Kichik yelkanli qayiqda yolg'iz safarga chiqqan qiz otasi va'da qilgan orolni izlaydi.",
  },
  {
    id: "shimol-yulduzi", nom: "Shimol yulduzi", janr: "Sarguzasht", yil: 2027,
    til: "O'zbek tilida", kelish: "15-yanvar", youtube: "",
    tavsif: "O'rmonda adashib qolgan bolalar yulduzga qarab uyga qaytish yo'lini topishadi.",
  },
  {
    id: "qadimgi-kalit", nom: "Qadimgi kalit", janr: "Detektiv", yil: 2027,
    til: "O'zbek tilida", kelish: "2-fevral", youtube: "",
    tavsif: "Muzeydan o'g'irlangan kalit qaysi eshikni ochishini hech kim bilmaydi.",
  },
];

// Bosh sahifa pastidagi aloqa tugmalari. Bo'sh qolgani ko'rinmaydi.
const ALOQA = {
  telegram: "KinoNur_Support",
  email: "space.nebulix@gmail.com",
};

// "Hafta tanlovi" qatori: tartibni o'zingiz belgilaysiz
const HAFTA = ["ikkinchi-quyosh", "tungi-poyezd", "shahar-siri", "oxirgi-signal", "oltin-vodiy"];

const YANGILIKLAR = [
  { sana: "23-dekabr", sarlavha: "KinoNur yangi ko'rinishda", matn: "Sayt yangi dizaynga o'tdi va telefonga moslashdi." },
  { sana: "23-dekabr", sarlavha: "Saqlanganlar ishlayapti", matn: "Yoqqan kinoni \"Saqlash\" tugmasi bilan ro'yxatingizga qo'shing." },
];
