// Supabase созламалари. Supabase -> Project Settings -> API (ёки Data API) саҳифасидан олинади.
// "anon public" калити очиқ калит, уни сайтга қўйиш мумкин. "service_role" калитини ҲЕЧ ҚАЧОН бу ерга қўйманг.
window.DAFTAR_CONFIG = {
  url: 'https://qetusnycgqsgnbjjvrdg.supabase.co',
  anonKey: 'sb_publishable_4sAfJM-bD67dHBp6-xrlQg_xjDrLK2V',
  // Телефон рақами логин сифатида шу доменли ички манзилга айлантирилади (хат юборилмайди).
  emailDomain: 'users.bozordaftari.app',
  // false: савдогарлар ўзи рўйхатдан ўта олмайди, ҳисобни дастур эгаси очади.
  allowSignup: false,
  // Кириш саҳифасида кўринадиган алоқа, масалан: 'Тел: +998 90 123 45 67'
  contact: 'Тел: +998 94 820 99 66',
  // Тўлов учун қўнғироқ қилинадиган рақам (фақат рақамлар, + билан).
  phone: '+998948209966',
  // Тарифлар: обуна ойнасида ва созламаларда шу кўринади. Нархни шу ердан ўзгартирасиз.
  plans: [
    { name: '2 ойлик', price: '$50', note: 'ойига $25' },
    { name: '6 ойлик', price: '$110', note: 'ойига ~$18 · $40 тежайсиз' },
    { name: '1 йиллик', price: '$180', note: 'ойига $15 · $120 тежайсиз', best: true }
  ],
  // Тайёр иловалар рўйхати (админ панелида мижозга уланади). Янги илова ясалганда шу ерга қўшилади.
  // Prime: hisobotlar (kunlik/haftalik/oylik, grafiklar). Admin panelda har mijozga alohida yoqiladi.
  primePlans: [{ name: 'Prime 2 ойлик', price: '$100' }, { name: 'Prime 6 ойлик', price: '$250' }, { name: 'Prime 1 йиллик', price: '$420', best: true }],
  apps: [
    { id: 'qarz', name: 'Qarz daftari (kalpachok)' },
    { id: 'xalat', name: 'Xalat doʻkoni (tovarlar va razmerlar)' },
    { id: 'oylik', name: 'Oylik daftari (tikuv sexi)' }
  ],
  // Мослаб ясаш (бир марталик). Бўш қолдирсангиз кўринмайди.
  setup: 'Дастурни ишингизга мослаб ясаш: $60 (бир марта). 1 йиллик тарифда — бепул.'
};
