/* Qahramonning biznes savollari: MarketBook (qarz, mijoz, zakaz, do'kon). Boshqa ilovalarning savollari alohida faylda yoziladi.
   Lotinda yoziladi, kerak bo'lsa kirillga o'giriladi. window.NYQ = { all: [...], here: { ekran: [...] }, cyr(s), lat(s) } */
(() => {
  const L = s => s.split('|').map(x => x.trim()).filter(Boolean), up = s => s[0].toUpperCase() + s.slice(1), all = [];
  const mix = (words, forms) => { for (const w of L(words)) for (const f of L(forms)) all.push(up(f.replace('*', w))); };

  // Savdo va hisob
  mix("bugun|kecha|shu hafta|o'tgan hafta|shu oy|o'tgan oy|bugun ertalab|kecha kechqurun|oxirgi uch kunda|oxirgi o'n kunda|bayram oldidan|dam olish kunlari",
    "* savdo qanday bo'ldi?|* nechta mijoz keldi?|* eng ko'p nima sotildi?|* kim qarzini to'ladi?|* kimga qarzga mol berdingiz?|* nechta zakaz tushdi?|* qancha tushum bo'ldi?|* qaysi mahsulot tugab qoldi?|* yangi mijoz qo'shildimi?|* qaysi rang ko'p so'raldi?|* savdo kutganingizdek bo'ldimi?|* qancha qarz berildi?|* qancha qarz qaytdi?|* yangi mol olib keldingizmi?|* nimaga ko'p pul ketdi?|* qaysi mijoz eng ko'p oldi?|* nima yozilmay qolib ketdi?");
  mix("dushanba|seshanba|chorshanba|payshanba|juma|shanba|yakshanba",
    "* kuni savdo ko'proq bo'ladimi?|* kuni kimga qarzini eslatish kerak?|* kuniga qaysi zakaz tayyor bo'lishi kerak?|* kuni nima olib kelish kerak?|* kuni do'konni soat nechada ochasiz?|* kuni qaysi mijozlar keladi?");
  // Mahsulot
  mix("shapka|kalpachok|kepka|do'ppi|sharf|qo'lqop|ro'mol|xalat|ko'ylak|kurtka|futbolka|paypoq|sumka|kamar|gulli shapka|tugmali shapka|ipli shapka|bolalar shapkasi",
    "Do'konda * yetarlimi?|Bugun nechta * sotildi?|* narxini oxirgi marta qachon o'zgartirdingiz?|* qaysi faslda ko'p sotiladi?|* olganlar qaysi rangni ko'p so'raydi?|*ni ko'rinadigan joyga qo'ydingizmi?|* uchun zakaz bormi?|Bitta *dan qancha foyda qolyapti?|*ni ko'plab olganlarga arzonroq berasizmi?|* tugab qolsa, qayerdan olib kelasiz?|* sonini daftarda yangiladingizmi?");
  mix("oq|qora|ko'k|kulrang|bordo|shaftoli|qizil|yashil|sariq|pushti|jigarrang|havorang|to'q ko'k|binafsha|kumush|bej",
    "* rangdan nechta qoldi?|* rangni ko'proq olib kelish kerakmi?|* rang mijozlarga yoqyaptimi?|Bugun * rang so'raganlar bo'ldimi?|* rang qaysi mahsulotda tez sotiladi?|* rangga zakaz tushdimi?");
  // Kerakli narsalar
  mix("ip|tugma|mato|igna|paket|qadoq|yorliq|skotch|quti|qaychi|astar|zamok|rezinka|lenta|bo'r|daftar|ruchka|ilgich|narx qog'ozi|chek qog'ozi|naqshli mato|oq mato|qora mato|qalin ip",
    "Do'konda * yetarlimi, tugab qolmadimi?|* olish ro'yxatda bormi?|*ni qayerdan arzonroq olsa bo'ladi?|Shu hafta * olish kerakmi?|Bir oyda qancha * ketadi?");
  // Mijozlar
  mix("doimiy mijoz|yangi mijoz|ulgurji oladigan mijoz|qarzi bor mijoz|zakaz bergan mijoz|uzoqdan keladigan mijoz|anchadan beri kelmagan mijoz|ko'p oladigan mijoz|shoshib turgan mijoz|narx so'ragan mijoz|telefon qilgan mijoz|qarzini vaqtida to'laydigan mijoz",
    "*ga birinchi bo'lib nima deysiz?|*ga chegirma berasizmi?|*ga yangi molni ko'rsatdingizmi?|* ko'proq nimani so'raydi?|*ni daftarga yozib qo'ydingizmi?|*ga rahmat aytdingizmi?|* bilan qanday gaplashasiz?|*ning telefon raqami yozilganmi?");
  // Ishni yaxshilash
  mix("vitrina|qadoq|yetkazib berish|chegirma|reklama|do'kon tozaligi|do'kon yorug'ligi|mijozlar ro'yxati|qarz daftari|mahsulot rasmi|Telegram kanal|Instagram sahifa|ish vaqti|narx ro'yxati|mol olib kelish|zakaz qabul qilish|mijozga xizmat|do'kon nomi|mahsulot sifati|javonlar tartibi|kunlik hisob|oylik hisobot|sovg'a berish|zaxira mol",
    "*ni yaxshilash uchun birinchi nima qilasiz?|* savdoga yordam beryaptimi?|*ga shu hafta vaqt ajratdingizmi?|* haqida mijozlar nima deydi?|* bo'yicha yangi fikringiz bormi?");
  // Qarz muddati
  mix("3|5|7|10|14|20|30|45|60|90", "* kundan beri to'lamagan mijoz bormi?|* kunga qarz bersa bo'ladimi?|* kun ichida qancha qarz qaytishi kerak?|* kundan beri kelmagan mijozni esladingizmi?|* kunga yetadigan mol bormi?");
  // Tez hisob (javobini o'zi aytadi)
  for (const p of [2000, 3500, 5500, 8000, 12000, 15000]) for (const q of [4, 6, 10, 20, 30, 50]) all.push(`${String(p).replace(/\B(?=(\d{3})+$)/g, ' ')} so'mdan ${q} ta sotilsa, qancha bo'ladi?`);
  all.push(...L(`Kunni tugatish tugmasini bosdingizmi?|Bugungi yozuvlarni bir tekshirib chiqamizmi?|Kimning qarzi eng ko'p?|Kimning qarzi eng eski?|Bugun kimga qarzini eslatamiz?|Qarzni muloyim eslatish uchun nima deysiz?|Qarz berishdan oldin nimani so'raysiz?|Bitta mijozga ko'pi bilan qancha qarz berasiz?|Qarzni qachon qaytarishini yozib qo'ydingizmi?|Qarzini to'lagan mijozga rahmat aytdingizmi?|Qarzni qisman to'lagan mijoz bormi?|Qarzga berilgan pul savdoga yetyaptimi?|Qarzni kamaytirish uchun nima qilamiz?|Eng ishonchli mijozingiz kim?|
Eng foydali mahsulotingiz qaysi?|Eng tez sotiladigan mahsulot qaysi?|Eng sekin sotiladigan mahsulot qaysi?|Sekin sotilayotgan molni qanday tez sotamiz?|Qaysi mahsulotni endi olib kelmaslik kerak?|Yangi qanaqa mahsulot qo'shsak bo'ladi?|Do'kondagi mol jami qancha turadi, ko'rdingizmi?|Narxi yozilmagan mahsulot qolmadimi?|Mahsulotlarni oxirgi marta qachon sanadingiz?|Daftardagi son bilan do'kondagi son to'g'ri kelyaptimi?|Yaroqsiz chiqqan mahsulot bormi?|Mahsulotni birga sotsa bo'ladigan juftligi bormi?|Narxni qanday belgilaysiz?|Raqobatchilar narxini bilasizmi?|Ko'plab olganga qancha chegirma berasiz?|
Eng shoshilinch zakaz qaysi?|Bugun topshiriladigan zakaz bormi?|Zakaz egasiga tayyorligini aytdingizmi?|Zakaz uchun oldindan pul olasizmi?|Kechikkan zakaz bormi?|Zakazni kim tayyorlayapti?|Zakaz uchun mol yetarlimi?|Eng katta zakazingiz qancha bo'lgan?|
Mijozlar sizni qayerdan topadi?|Mijoz nega aynan sizdan oladi?|Mijoz nega qaytib keladi?|Mijoz ketib qolsa, sababini so'raysizmi?|Mijozlarning eng ko'p savoli nima?|Eng xushmuomala mijozingiz kim?|Qaysi mijozga sovg'a bersak bo'ladi?|Mijozga yangi mol kelganini aytdingizmi?|Yangi mijoz topish uchun bugun nima qilamiz?|Mijozlar fikrini so'rab turasizmi?|
Shu oyda maqsadingiz nima?|Kunlik savdo rejangiz qancha?|Rejaga yetish uchun yana nima kerak?|Foydaning qancha qismini molga qaytarasiz?|Zaxira uchun pul ajratasizmi?|Eng katta xarajatingiz nima?|Qaysi xarajatni kamaytirsa bo'ladi?|Do'kon puli bilan uy puli alohidami?|Hisobni har kuni qilasizmi?|Hisobotda nimaga birinchi qaraysiz?|Bir yildan keyin do'koningiz qanaqa bo'ladi?|Ikkinchi do'kon ochish rejangiz bormi?|Yordamchi kerakmi?|Yordamchiga birinchi nimani o'rgatasiz?|Kunning qaysi vaqtida savdo zo'r bo'ladi?|Savdo kam kunda nima qilasiz?|Bugun savdoni ko'paytirish uchun bitta ish nima?|Eng yaxshi savdo kuningiz qaysi bo'lgan?|Birinchi mijozingizni eslaysizmi?|Bu ishni nega tanlagansiz?|Savdoda sizga eng qiyini nima?|Savdoda sizga eng yoqqani nima?|Boshqa savdogarga qanday maslahat berardingiz?|
Bayramga mol tayyorladingizmi?|Yangi yil oldidan nima ko'p sotilyapti?|Qishda qaysi mol ko'proq kerak?|Yangi yilda biznesingizga nima tilaysiz?|Yangi yilda nimani boshqacha qilasiz?|Yil yakunida hisobni ko'rib chiqdingizmi?|
MarketBook'da yana nima bo'lsa yaxshi bo'lardi?|Ma'lumotlaringizdan nusxa oldingizmi?|Parolingizni hech kimga aytmadingizmi?|Tugayotgan mahsulotni ro'yxatga yozdingizmi?|Sotuvchi javob bermasa, boshqa joyi bormi?|Molni kimdan olish eng qulay?|Mol olib keladigan odam bilan narxni gaplashdingizmi?|Mol kelganda sanab olasizmi?`));

  const here = {
    'v-clients': L("Bugun qaysi mijoz keldi?|Bugun kimga qo'ng'iroq qilish kerak?|Yangi mijoz qo'shamizmi?|Mijozlar bugun nima so'radi?|Qarzini va'da qilganlar bormi?|Bugungi yozuvlarni tekshirdingizmi?|Kimning qarzi eng ko'p, ko'rdingizmi?|Telefon raqami yozilmagan mijoz bormi?|Bugun kim qarzini olib keladi?|Anchadan beri kelmagan mijoz kim?"),
    'v-orders': L("Tayyor bo'lgan zakaz bormi?|Eng shoshilinch zakaz qaysi?|Bugun nechta zakaz topshiramiz?|Zakaz egasiga xabar berdingizmi?|Bugun yangi zakaz tushdimi?|Zakazga mol yetadimi?|Qaysi zakaz birinchi tayyor bo'ladi?|Topshirilgan zakazni belgiladingizmi?"),
    'v-shop': L("Qaysi rang tez sotilyapti?|Tugab qolayotgan mahsulot bormi?|Narxlarni tekshirdingizmi?|Mahsulotlarni sanab chiqamizmi?|Yangi rang olib kelamizmi?|Sonlar to'g'rimi, tekshiramizmi?|Narxi yozilmagan mahsulot bormi?|Eng ko'p qolgan mol qaysi?|Bugun sotilganini ayirib qo'ydingizmi?|Yangi kelgan molni qo'shdingizmi?"),
    'v-need': L("Bugun nima olish kerak?|Ro'yxatda hech narsa qolib ketmadimi?|Ip va tugma yetarlimi?|Hammasini bitta joydan olsa bo'ladimi?|Eng zarurini birinchi yozdingizmi?|Yana nima qo'shamiz?|Olinganlarini belgiladingizmi?|Bunga qancha pul kerak bo'ladi?"),
    c: L("Bu mijoz qachondan beri keladi?|Bu mijoz ko'proq nima oladi?|Oxirgi marta qachon kelgan edi?|Telefon raqami to'g'rimi?|Unga yangi mahsulotni ko'rsatdingizmi?|Yozuvlar to'g'rimi, tekshiramizmi?|Qarzini qachon qaytarmoqchi?|Bu mijozga chegirma berasizmi?"),
    tong: L("Xayrli tong! Bugungi birinchi ish nima?|Bugun savdo rejangiz qanday?|Do'kon ochishga tayyormi?"),
    kech: L("Bugungi savdo qanday o'tdi?|Kunni tugatish vaqti kelmadimi?|Bugungi hisobni ko'rib chiqamizmi?"),
    tun: L("Bugungi yozuvlar hammasi joyidami?|Ertangi rejani yozdingizmi?|Ertaga kimga qo'ng'iroq qilamiz?")
  };

  // Lotin → kirill
  const M = { a: 'а', b: 'б', d: 'д', f: 'ф', g: 'г', h: 'ҳ', i: 'и', j: 'ж', k: 'к', l: 'л', m: 'м', n: 'н', o: 'о', p: 'п', q: 'қ', r: 'р', s: 'с', t: 'т', u: 'у', v: 'в', x: 'х', y: 'й', z: 'з', "o'": 'ў', "g'": 'ғ', sh: 'ш', ch: 'ч', ya: 'я', yo: 'ё', yu: 'ю', ye: 'е', "'": 'ъ' };
  const cyr = s => s.replace(/tsiya/g, 'ция').replace(/yo'|o'|g'|sh|ch|y[aoue]|e|[a-z']/gi, (m, i) => {
    const l = m.toLowerCase(), prev = s[i - 1] || ' ', r = l === "yo'" ? 'йў' : l === 'e' ? (/[a-z']/i.test(prev) && !/[aiou]/i.test(prev) ? 'е' : 'э') : M[l] || m;
    return m[0] !== l[0] ? r[0].toUpperCase() + r.slice(1) : r;
  });
  const lat = s => s.replace(/([og])'/gi, '$1ʻ').replace(/'/g, 'ʼ');
  window.NYQ = { all: [...new Set(all)], here, cyr, lat };
})();
