// Moon Moon v2 — لعبة مطعم بأسلوب أنمي تشيبي (رسم أصلي بالكامل)
// كل الرسم بالـ canvas: شخصيات أنمي، مطبخ، صالة، طبخ بالدفعات، مخزون
const GAME = (() => {
'use strict';
const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const rnd = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(rnd(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const AR = '٠١٢٣٤٥٦٧٨٩';
const an = n => String(n).replace(/[0-9]/g, d => AR[+d]);
const money = n => an(n);
const mmss = s => { s = Math.max(0, Math.ceil(s)); return an(Math.floor(s / 60)) + ':' + an(String(s % 60).padStart(2, '0')); };

// ---------- الأطباق: ٢٤ طبق (مصري / كوري / صيني) ----------
// art: شكل الرسمة (kind + ألوان)
const CUISINES = { eg: 'مصري', kr: 'كوري', cn: 'صيني' };
const DISHES = [
  // مصري
  { id: 'koshari', name: 'كشري', cu: 'eg', price: 35, cook: 6, hearts: 1, batch: 4, unlock: 0, art: { k: 'plate', main: '#c98d4b', sub: '#e8c98a', top: '#8a4b2a' } },
  { id: 'ful', name: 'فول بالزيت', cu: 'eg', price: 25, cook: 5, hearts: 1, batch: 4, unlock: 0, art: { k: 'bowl', main: '#7a4b26', sub: '#a06a38', top: '#5f8f3e' } },
  { id: 'taamiya', name: 'طعمية', cu: 'eg', price: 30, cook: 6, hearts: 1, batch: 4, unlock: 120, art: { k: 'plate', main: '#5f8f3e', sub: '#d9b878', top: '#3f6a2a' } },
  { id: 'molokhia', name: 'ملوخية', cu: 'eg', price: 45, cook: 8, hearts: 1, batch: 4, unlock: 260, art: { k: 'bowl', main: '#3f6a2a', sub: '#5f8f3e', top: '#e8c98a' } },
  { id: 'mahshi', name: 'محشي', cu: 'eg', price: 55, cook: 9, hearts: 2, batch: 4, unlock: 420, art: { k: 'plate', main: '#4f7a34', sub: '#7ba050', top: '#2f5620' } },
  { id: 'fatta', name: 'فتة', cu: 'eg', price: 70, cook: 10, hearts: 2, batch: 4, unlock: 650, art: { k: 'bowl', main: '#e8dcc0', sub: '#c98d4b', top: '#8a4b2a' } },
  { id: 'hamam', name: 'حمام محشي', cu: 'eg', price: 95, cook: 12, hearts: 2, batch: 4, unlock: 950, art: { k: 'plate', main: '#a06a38', sub: '#c98d4b', top: '#5f3a1e' } },
  { id: 'omali', name: 'أم علي', cu: 'eg', price: 60, cook: 8, hearts: 1, batch: 4, unlock: 800, art: { k: 'bowl', main: '#f0e2c8', sub: '#e8c98a', top: '#c98d4b' } },
  // كوري
  { id: 'bibimbap', name: 'بيبيمباب', cu: 'kr', price: 80, cook: 9, hearts: 2, batch: 4, unlock: 500, art: { k: 'bowl', main: '#e8c98a', sub: '#c94f4f', top: '#5f8f3e' } },
  { id: 'bulgogi', name: 'بولجوجي', cu: 'kr', price: 110, cook: 11, hearts: 2, batch: 4, unlock: 900, art: { k: 'plate', main: '#8a4b2a', sub: '#b06a3a', top: '#5f8f3e' } },
  { id: 'kimchijjigae', name: 'شوربة كيمتشي', cu: 'kr', price: 75, cook: 9, hearts: 2, batch: 4, unlock: 700, art: { k: 'bowl', main: '#c94f4f', sub: '#e07840', top: '#f0e2c8' } },
  { id: 'tteokbokki', name: 'توكبوكي', cu: 'kr', price: 65, cook: 8, hearts: 1, batch: 4, unlock: 550, art: { k: 'plate', main: '#e05838', sub: '#f07848', top: '#f0e2c8' } },
  { id: 'kimbap', name: 'كيمباب', cu: 'kr', price: 55, cook: 7, hearts: 1, batch: 4, unlock: 480, art: { k: 'rolls', main: '#2f3a2a', sub: '#f0e2c8', top: '#e07840' } },
  { id: 'kchicken', name: 'دجاج كوري مقلي', cu: 'kr', price: 100, cook: 11, hearts: 2, batch: 4, unlock: 1100, art: { k: 'plate', main: '#c96a2a', sub: '#e08a3a', top: '#c94f4f' } },
  { id: 'jajangmyeon', name: 'جاجانجميون', cu: 'kr', price: 90, cook: 10, hearts: 2, batch: 4, unlock: 1000, art: { k: 'noodle', main: '#3a2a20', sub: '#e8c98a', top: '#5f8f3e' } },
  { id: 'ramyeon', name: 'راميون', cu: 'kr', price: 70, cook: 8, hearts: 1, batch: 4, unlock: 600, art: { k: 'noodle', main: '#e07840', sub: '#e8c98a', top: '#c94f4f' } },
  // صيني
  { id: 'friedrice', name: 'أرز مقلي', cu: 'cn', price: 50, cook: 7, hearts: 1, batch: 4, unlock: 300, art: { k: 'plate', main: '#e8c98a', sub: '#d9a860', top: '#5f8f3e' } },
  { id: 'gyoza', name: 'جيوزا', cu: 'cn', price: 60, cook: 8, hearts: 1, batch: 4, unlock: 450, art: { k: 'rolls', main: '#e8d8b0', sub: '#d9b878', top: '#8a5f3a' } },
  { id: 'kungpao', name: 'دجاج كونج باو', cu: 'cn', price: 105, cook: 11, hearts: 2, batch: 4, unlock: 1150, art: { k: 'plate', main: '#c9502a', sub: '#e07840', top: '#5f8f3e' } },
  { id: 'mapotofu', name: 'مابو توفو', cu: 'cn', price: 85, cook: 10, hearts: 2, batch: 4, unlock: 850, art: { k: 'bowl', main: '#e05838', sub: '#f0e2c8', top: '#5f8f3e' } },
  { id: 'chaomian', name: 'تشاو مين', cu: 'cn', price: 75, cook: 9, hearts: 1, batch: 4, unlock: 650, art: { k: 'noodle', main: '#d9a860', sub: '#e8c98a', top: '#c94f4f' } },
  { id: 'wonton', name: 'شوربة ونتن', cu: 'cn', price: 65, cook: 8, hearts: 1, batch: 4, unlock: 520, art: { k: 'bowl', main: '#e8d8b0', sub: '#f0e2c8', top: '#5f8f3e' } },
  { id: 'springroll', name: 'سبرينج رول', cu: 'cn', price: 45, cook: 6, hearts: 1, batch: 4, unlock: 350, art: { k: 'rolls', main: '#d9a860', sub: '#c98d4b', top: '#8a4b2a' } },
  { id: 'baozi', name: 'باوزي', cu: 'cn', price: 55, cook: 7, hearts: 1, batch: 4, unlock: 500, art: { k: 'rolls', main: '#f0e2c8', sub: '#e8d8b0', top: '#d9b878' } },
  { id: 'shorba', name: 'شوربة عدس', cu: 'eg', price: 35, cook: 5, hearts: 1, batch: 4, unlock: 180, lvl: 0, art: { k: 'bowl', main: '#e0a040', sub: '#e8c060', top: '#5f8f3e' } },
  { id: 'bessara', name: 'بصارة', cu: 'eg', price: 35, cook: 5, hearts: 1, batch: 4, unlock: 200, lvl: 0, art: { k: 'bowl', main: '#7a9a3a', sub: '#9ab84a', top: '#e8c98a' } },
  { id: 'shakshuka', name: 'شكشوكة', cu: 'eg', price: 45, cook: 6, hearts: 1, batch: 4, unlock: 260, lvl: 1, art: { k: 'bowl', main: '#d94f3d', sub: '#e8823a', top: '#f0e2c8' } },
  { id: 'kebda', name: 'كبدة إسكندراني', cu: 'eg', price: 65, cook: 8, hearts: 1, batch: 4, unlock: 400, lvl: 1, art: { k: 'plate', main: '#7a3a22', sub: '#a0522a', top: '#c94f4f' } },
  { id: 'sogo', name: 'سجق', cu: 'eg', price: 60, cook: 8, hearts: 1, batch: 4, unlock: 380, lvl: 1, art: { k: 'plate', main: '#a0402a', sub: '#c05a38', top: '#5f8f3e' } },
  { id: 'macarona', name: 'مكرونة بشاميل', cu: 'eg', price: 75, cook: 10, hearts: 2, batch: 4, unlock: 600, lvl: 2, art: { k: 'plate', main: '#e8c060', sub: '#f0d890', top: '#8a4b2a' } },
  { id: 'koftaeg', name: 'كفتة مشوية', cu: 'eg', price: 85, cook: 10, hearts: 2, batch: 4, unlock: 700, lvl: 2, art: { k: 'plate', main: '#8a4b2a', sub: '#a8683a', top: '#5f8f3e' } },
  { id: 'frakh', name: 'فراخ مشوية', cu: 'eg', price: 95, cook: 11, hearts: 2, batch: 4, unlock: 900, lvl: 3, art: { k: 'plate', main: '#c9803a', sub: '#e0a050', top: '#5f8f3e' } },
  { id: 'kawareh', name: 'كوارع', cu: 'eg', price: 90, cook: 12, hearts: 2, batch: 4, unlock: 950, lvl: 3, art: { k: 'bowl', main: '#c9a070', sub: '#e0c090', top: '#5f8f3e' } },
  { id: 'samak', name: 'سمك مشوي', cu: 'eg', price: 110, cook: 12, hearts: 2, batch: 4, unlock: 1200, lvl: 4, art: { k: 'plate', main: '#c0a070', sub: '#e0c890', top: '#e8c040' } },
  { id: 'sayadeya', name: 'صيادية', cu: 'eg', price: 100, cook: 12, hearts: 2, batch: 4, unlock: 1300, lvl: 4, art: { k: 'plate', main: '#c98d4b', sub: '#e0a860', top: '#8a4b2a' } },
  { id: 'gambari', name: 'جمبري مشوي', cu: 'eg', price: 130, cook: 13, hearts: 2, batch: 4, unlock: 1500, lvl: 5, art: { k: 'plate', main: '#e87a50', sub: '#f09870', top: '#f0e2c8' } },
  { id: 'hummus', name: 'حمص', cu: 'lb', price: 35, cook: 5, hearts: 1, batch: 4, unlock: 250, lvl: 0, art: { k: 'bowl', main: '#e8d098', sub: '#f0e0b0', top: '#7a3a1a' } },
  { id: 'baba', name: 'بابا غنوج', cu: 'lb', price: 35, cook: 5, hearts: 1, batch: 4, unlock: 280, lvl: 1, art: { k: 'bowl', main: '#b09070', sub: '#c8a888', top: '#5f8f3e' } },
  { id: 'tabbouleh', name: 'تبولة', cu: 'lb', price: 40, cook: 5, hearts: 1, batch: 4, unlock: 300, lvl: 1, art: { k: 'bowl', main: '#5f8f3e', sub: '#7ab648', top: '#d94f3d' } },
  { id: 'fattoush', name: 'فتوش', cu: 'lb', price: 45, cook: 6, hearts: 1, batch: 4, unlock: 350, lvl: 1, art: { k: 'bowl', main: '#7ab648', sub: '#9ac860', top: '#d94f3d' } },
  { id: 'manakish', name: 'مناقيش', cu: 'lb', price: 50, cook: 6, hearts: 1, batch: 4, unlock: 450, lvl: 1, art: { k: 'plate', main: '#d9a860', sub: '#e8c080', top: '#5f8f3e' } },
  { id: 'shawerma', name: 'شاورما', cu: 'lb', price: 70, cook: 8, hearts: 1, batch: 4, unlock: 500, lvl: 2, art: { k: 'rolls', main: '#c98d4b', sub: '#e8c98a', top: '#5f8f3e' } },
  { id: 'kebbeh', name: 'كبة', cu: 'lb', price: 75, cook: 9, hearts: 2, batch: 4, unlock: 800, lvl: 2, art: { k: 'plate', main: '#8a4b2a', sub: '#a8683a', top: '#e8c98a' } },
  { id: 'shishtawook', name: 'شيش طاووق', cu: 'lb', price: 95, cook: 10, hearts: 2, batch: 4, unlock: 1000, lvl: 3, art: { k: 'plate', main: '#d98a3a', sub: '#f0a850', top: '#5f8f3e' } },
  { id: 'kabsa', name: 'كبسة', cu: 'lb', price: 120, cook: 13, hearts: 2, batch: 4, unlock: 1400, lvl: 4, art: { k: 'plate', main: '#c98d4b', sub: '#e0a860', top: '#8a4b2a' } },
  { id: 'mashawi', name: 'مشاوي مشكلة', cu: 'lb', price: 150, cook: 14, hearts: 3, batch: 4, unlock: 2000, lvl: 6, art: { k: 'plate', main: '#8a4b2a', sub: '#a8683a', top: '#c94f4f' } },
  { id: 'bruschetta', name: 'بروسكيتا', cu: 'it', price: 45, cook: 5, hearts: 1, batch: 4, unlock: 350, lvl: 1, art: { k: 'rolls', main: '#d9a860', sub: '#e8c080', top: '#d94f3d' } },
  { id: 'caprese', name: 'سلطة كابريزي', cu: 'it', price: 50, cook: 5, hearts: 1, batch: 4, unlock: 400, lvl: 1, art: { k: 'bowl', main: '#f0e8d8', sub: '#e8dcc0', top: '#d94f3d' } },
  { id: 'pizza', name: 'بيتزا مارجريتا', cu: 'it', price: 80, cook: 9, hearts: 1, batch: 4, unlock: 600, lvl: 2, art: { k: 'pizza', main: '#e8c060', sub: '#d94f3d', top: '#5f8f3e' } },
  { id: 'spaghetti', name: 'سباغيتي بولونيز', cu: 'it', price: 85, cook: 9, hearts: 1, batch: 4, unlock: 650, lvl: 2, art: { k: 'noodle', main: '#c9402a', sub: '#e8c060', top: '#8a4b2a' } },
  { id: 'pasta', name: 'باستا ألفريدو', cu: 'it', price: 90, cook: 10, hearts: 2, batch: 4, unlock: 750, lvl: 2, art: { k: 'plate', main: '#f0e2b0', sub: '#e8d090', top: '#5f8f3e' } },
  { id: 'ravioli', name: 'رافيولي', cu: 'it', price: 95, cook: 10, hearts: 2, batch: 4, unlock: 900, lvl: 3, art: { k: 'plate', main: '#e8d098', sub: '#f0e0b0', top: '#d94f3d' } },
  { id: 'calzone', name: 'كالزوني', cu: 'it', price: 90, cook: 10, hearts: 2, batch: 4, unlock: 950, lvl: 3, art: { k: 'rolls', main: '#d9a860', sub: '#c98d4b', top: '#d94f3d' } },
  { id: 'risotto', name: 'ريزوتو', cu: 'it', price: 100, cook: 11, hearts: 2, batch: 4, unlock: 1000, lvl: 3, art: { k: 'plate', main: '#f0e2b0', sub: '#e8c870', top: '#5f8f3e' } },
  { id: 'pizzapep', name: 'بيتزا بيبروني', cu: 'it', price: 100, cook: 10, hearts: 2, batch: 4, unlock: 1100, lvl: 4, art: { k: 'pizza', main: '#e8c060', sub: '#c9402a', top: '#8a2a1a' } },
  { id: 'lasagna', name: 'لازانيا', cu: 'it', price: 110, cook: 12, hearts: 2, batch: 4, unlock: 1100, lvl: 4, art: { k: 'plate', main: '#c9402a', sub: '#e8c060', top: '#8a4b2a' } },
  { id: 'rizlaban', name: 'رز بلبن', cu: 'sw', price: 35, cook: 5, hearts: 1, batch: 4, unlock: 250, lvl: 0, art: { k: 'bowl', main: '#f0e8d8', sub: '#f0e2c8', top: '#c98d4b' } },
  { id: 'basbousa', name: 'بسبوسة', cu: 'sw', price: 40, cook: 6, hearts: 1, batch: 4, unlock: 300, lvl: 1, art: { k: 'plate', main: '#e8b050', sub: '#f0c870', top: '#f0e2c8' } },
  { id: 'icecream', name: 'آيس كريم', cu: 'sw', price: 40, cook: 4, hearts: 1, batch: 4, unlock: 350, lvl: 1, art: { k: 'bowl', main: '#f0c8d0', sub: '#f8e0e0', top: '#8a4b2a' } },
  { id: 'qatayef', name: 'قطايف', cu: 'sw', price: 50, cook: 7, hearts: 1, batch: 4, unlock: 400, lvl: 1, art: { k: 'rolls', main: '#d9a860', sub: '#c98d4b', top: '#f0e2c8' } },
  { id: 'zalabia', name: 'لقمة القاضي', cu: 'sw', price: 45, cook: 6, hearts: 1, batch: 4, unlock: 400, lvl: 1, art: { k: 'plate', main: '#d9a040', sub: '#e8b860', top: '#c98d4b' } },
  { id: 'kunafa', name: 'كنافة', cu: 'sw', price: 60, cook: 8, hearts: 1, batch: 4, unlock: 450, lvl: 2, art: { k: 'plate', main: '#e8a840', sub: '#f0c060', top: '#5f8f3e' } },
  { id: 'creme', name: 'كريم كراميل', cu: 'sw', price: 55, cook: 6, hearts: 1, batch: 4, unlock: 500, lvl: 2, art: { k: 'bowl', main: '#d9a040', sub: '#f0c870', top: '#8a4b2a' } },
  { id: 'crepe', name: 'كريب', cu: 'sw', price: 60, cook: 7, hearts: 1, batch: 4, unlock: 500, lvl: 2, art: { k: 'rolls', main: '#e8c080', sub: '#f0d8a0', top: '#8a4b2a' } },
  { id: 'baklava', name: 'بقلاوة', cu: 'sw', price: 65, cook: 8, hearts: 1, batch: 4, unlock: 550, lvl: 2, art: { k: 'rolls', main: '#d9a040', sub: '#e8b860', top: '#5f8f3e' } },
  { id: 'mangocream', name: 'مانجو كريم', cu: 'sw', price: 70, cook: 7, hearts: 1, batch: 4, unlock: 650, lvl: 3, art: { k: 'bowl', main: '#f0a830', sub: '#f8c860', top: '#f0e2c8' } },
  { id: 'cheesecake', name: 'تشيز كيك', cu: 'sw', price: 85, cook: 8, hearts: 2, batch: 4, unlock: 800, lvl: 3, art: { k: 'plate', main: '#f0e2c8', sub: '#e8d0a0', top: '#c94f4f' } },
  { id: 'chocolava', name: 'شوكولاتة لافا', cu: 'sw', price: 95, cook: 9, hearts: 2, batch: 4, unlock: 1000, lvl: 4, art: { k: 'plate', main: '#4a2a1a', sub: '#6a3a22', top: '#f0e2c8' } },
  // حلويات إضافية
  { id: 'umali', name: 'أم علي', cu: 'sw', price: 55, cook: 5, hearts: 1, batch: 4, unlock: 520, lvl: 1, art: { k: 'bowl', main: '#f0e0b8', sub: '#f8ecd0', top: '#c98a4a' } },
  { id: 'mahalabia', name: 'مهلبية', cu: 'sw', price: 40, cook: 4, hearts: 1, batch: 4, unlock: 540, lvl: 1, art: { k: 'bowl', main: '#f6efe0', sub: '#fffaf0', top: '#8a4b4b' } },
  { id: 'konafacream', name: 'كنافة بالقشطة', cu: 'sw', price: 70, cook: 6, hearts: 1, batch: 4, unlock: 700, lvl: 2, art: { k: 'plate', main: '#e0a040', sub: '#f0c060', top: '#f8f0e0' } },
  { id: 'kunafanabls', name: 'كنافة نابلسي', cu: 'sw', price: 75, cook: 6, hearts: 1, batch: 4, unlock: 720, lvl: 2, art: { k: 'plate', main: '#e8b04a', sub: '#f6cc70', top: '#fff0c0' } },
  { id: 'gelaash', name: 'جلاش بالمكسرات', cu: 'sw', price: 60, cook: 5, hearts: 1, batch: 4, unlock: 600, lvl: 2, art: { k: 'rolls', main: '#e0b870', sub: '#f0d090', top: '#8a5a2a' } },
  { id: 'eishsaraya', name: 'عيش السرايا', cu: 'sw', price: 60, cook: 5, hearts: 1, batch: 4, unlock: 640, lvl: 2, art: { k: 'plate', main: '#e8c890', sub: '#f6e0b0', top: '#f8f0e0' } },
  { id: 'brownies', name: 'براوني', cu: 'sw', price: 65, cook: 5, hearts: 1, batch: 4, unlock: 760, lvl: 3, art: { k: 'cake', main: '#4a2a1c', sub: '#6a3e2a', top: '#f0e0c8' } },
  { id: 'tiramisu', name: 'تيراميسو', cu: 'sw', price: 80, cook: 5, hearts: 1, batch: 4, unlock: 840, lvl: 3, art: { k: 'cake', main: '#c8a070', sub: '#e8d0a8', top: '#4a2a1c' } },
  { id: 'redvelvet', name: 'ريد فيلفيت', cu: 'sw', price: 90, cook: 6, hearts: 1, batch: 4, unlock: 900, lvl: 4, art: { k: 'cake', main: '#b02840', sub: '#d04860', top: '#f8f0e8' } },
  { id: 'carrotcake', name: 'كيكة الجزر', cu: 'sw', price: 75, cook: 6, hearts: 1, batch: 4, unlock: 880, lvl: 3, art: { k: 'cake', main: '#d08030', sub: '#e8a050', top: '#f8f0e0' } },
  { id: 'chocake', name: 'كيكة شوكولاتة', cu: 'sw', price: 85, cook: 6, hearts: 1, batch: 4, unlock: 920, lvl: 4, art: { k: 'cake', main: '#4a2a1c', sub: '#6a3e2a', top: '#d8a070' } },
  { id: 'strawcake', name: 'جاتوه فراولة', cu: 'sw', price: 95, cook: 6, hearts: 1, batch: 4, unlock: 980, lvl: 4, art: { k: 'cake', main: '#f8e8e0', sub: '#fcf4f0', top: '#e03850' } },
  { id: 'donuts', name: 'دونتس', cu: 'sw', price: 45, cook: 4, hearts: 1, batch: 4, unlock: 660, lvl: 2, art: { k: 'rolls', main: '#e0b070', sub: '#f0c890', top: '#e8708a' } },
  { id: 'waffle', name: 'وافل بالعسل', cu: 'sw', price: 65, cook: 5, hearts: 1, batch: 4, unlock: 780, lvl: 3, art: { k: 'plate', main: '#e0b060', sub: '#f0cc80', top: '#c98a2a' } },
  { id: 'pancake', name: 'بان كيك', cu: 'sw', price: 60, cook: 5, hearts: 1, batch: 4, unlock: 760, lvl: 3, art: { k: 'plate', main: '#e8c070', sub: '#f6dc98', top: '#8a4b2a' } },
  { id: 'nutellacrepe', name: 'كريب نوتيلا', cu: 'sw', price: 70, cook: 5, hearts: 1, batch: 4, unlock: 800, lvl: 3, art: { k: 'rolls', main: '#e8c890', sub: '#f4dcb0', top: '#4a2a1c' } },
  { id: 'applepie', name: 'فطيرة التفاح', cu: 'sw', price: 70, cook: 6, hearts: 1, batch: 4, unlock: 860, lvl: 3, art: { k: 'plate', main: '#d89a50', sub: '#ecb878', top: '#e8d0a0' } },
  { id: 'cinnabon', name: 'سينابون', cu: 'sw', price: 65, cook: 6, hearts: 1, batch: 4, unlock: 840, lvl: 3, art: { k: 'rolls', main: '#d8a060', sub: '#ecc080', top: '#f8f0e0' } },
  { id: 'ghorayeba', name: 'غريبة', cu: 'sw', price: 40, cook: 4, hearts: 1, batch: 4, unlock: 600, lvl: 2, art: { k: 'rolls', main: '#f4e8d0', sub: '#fcf4e4', top: '#c9a04a' } },
  { id: 'maamoul', name: 'معمول', cu: 'sw', price: 45, cook: 4, hearts: 1, batch: 4, unlock: 620, lvl: 2, art: { k: 'rolls', main: '#d8a860', sub: '#ecc488', top: '#f4e8d0' } },
  { id: 'kahk', name: 'كحك', cu: 'sw', price: 40, cook: 4, hearts: 1, batch: 4, unlock: 580, lvl: 2, art: { k: 'rolls', main: '#e8d0a0', sub: '#f6e4c0', top: '#fcf8f0' } },
  { id: 'basbousacream', name: 'بسبوسة بالقشطة', cu: 'sw', price: 55, cook: 5, hearts: 1, batch: 4, unlock: 680, lvl: 2, art: { k: 'plate', main: '#e0a850', sub: '#f0c470', top: '#fcf4e0' } },
  { id: 'pudding', name: 'بودينج شوكولاتة', cu: 'sw', price: 50, cook: 4, hearts: 1, batch: 4, unlock: 700, lvl: 2, art: { k: 'bowl', main: '#4a2a1c', sub: '#6a3e2a', top: '#f8f0e0' } },
  { id: 'lyali', name: 'ليالي لبنان', cu: 'sw', price: 60, cook: 5, hearts: 1, batch: 4, unlock: 740, lvl: 3, art: { k: 'bowl', main: '#f6efe0', sub: '#fffaf0', top: '#c9a04a' } },
  { id: 'molten', name: 'مولتن كيك', cu: 'sw', price: 100, cook: 6, hearts: 1, batch: 4, unlock: 1100, lvl: 5, art: { k: 'cake', main: '#4a2a1c', sub: '#6a3e2a', top: '#f0a050' } },
  // مشروبات
  { id: 'water', name: 'مياه معدنية', cu: 'dr', price: 8, cook: 2, hearts: 1, batch: 4, unlock: 0, lvl: 0, art: { k: 'cup', main: '#cfe9f5', sub: '#e8f6fc', top: '#ffffff', hot: false } },
  { id: 'tea', name: 'شاي', cu: 'dr', price: 12, cook: 3, hearts: 1, batch: 4, unlock: 40, lvl: 0, art: { k: 'cup', main: '#a8501e', sub: '#c8742e', top: '#f0e2c8', hot: true } },
  { id: 'turkcoffee', name: 'قهوة تركي', cu: 'dr', price: 18, cook: 4, hearts: 1, batch: 4, unlock: 80, lvl: 0, art: { k: 'cup', main: '#4a2a18', sub: '#6a4026', top: '#d8c0a0', hot: true } },
  { id: 'lemon', name: 'عصير ليمون', cu: 'dr', price: 20, cook: 3, hearts: 1, batch: 4, unlock: 120, lvl: 0, art: { k: 'cup', main: '#e8e060', sub: '#f4f08a', top: '#7ab648', hot: false } },
  { id: 'orange', name: 'عصير برتقال', cu: 'dr', price: 25, cook: 3, hearts: 1, batch: 4, unlock: 160, lvl: 0, art: { k: 'cup', main: '#f09a2a', sub: '#f8b84a', top: '#f4e0a0', hot: false } },
  { id: 'karkade', name: 'كركديه', cu: 'dr', price: 22, cook: 3, hearts: 1, batch: 4, unlock: 200, lvl: 0, art: { k: 'cup', main: '#a02848', sub: '#c04868', top: '#e8b0c0', hot: false } },
  { id: 'tamarind', name: 'تمر هندي', cu: 'dr', price: 24, cook: 3, hearts: 1, batch: 4, unlock: 240, lvl: 1, art: { k: 'cup', main: '#6a3a22', sub: '#8a5434', top: '#d0a070', hot: false } },
  { id: 'sahlab', name: 'سحلب', cu: 'dr', price: 28, cook: 4, hearts: 1, batch: 4, unlock: 280, lvl: 1, art: { k: 'cup', main: '#f0e4d0', sub: '#f8f0e0', top: '#c98a4a', hot: true } },
  { id: 'licorice', name: 'عرقسوس', cu: 'dr', price: 22, cook: 3, hearts: 1, batch: 4, unlock: 320, lvl: 1, art: { k: 'cup', main: '#3a2418', sub: '#573726', top: '#a88060', hot: false } },
  { id: 'sugarcane', name: 'عصير قصب', cu: 'dr', price: 30, cook: 3, hearts: 1, batch: 4, unlock: 380, lvl: 2, art: { k: 'cup', main: '#a8d048', sub: '#c0e068', top: '#e8f4b0', hot: false } },
  { id: 'guava', name: 'عصير جوافة', cu: 'dr', price: 30, cook: 3, hearts: 1, batch: 4, unlock: 420, lvl: 2, art: { k: 'cup', main: '#e8788a', sub: '#f4a0ac', top: '#f8d0d6', hot: false } },
  { id: 'mango', name: 'عصير مانجو', cu: 'dr', price: 35, cook: 3, hearts: 1, batch: 4, unlock: 480, lvl: 2, art: { k: 'cup', main: '#f0b020', sub: '#f8cc48', top: '#fce8a0', hot: false } },
  { id: 'strawberry', name: 'عصير فراولة', cu: 'dr', price: 35, cook: 3, hearts: 1, batch: 4, unlock: 520, lvl: 3, art: { k: 'cup', main: '#e0405a', sub: '#f06a80', top: '#f8b0bc', hot: false } },
  { id: 'qamar', name: 'قمر الدين', cu: 'dr', price: 26, cook: 3, hearts: 1, batch: 4, unlock: 560, lvl: 3, art: { k: 'cup', main: '#e08a28', sub: '#f0a850', top: '#f6d098', hot: false } },
  { id: 'cola', name: 'كولا', cu: 'dr', price: 20, cook: 2, hearts: 1, batch: 4, unlock: 600, lvl: 3, art: { k: 'cup', main: '#3a1e14', sub: '#5a3022', top: '#f0e0d0', hot: false } },
  { id: 'latte', name: 'لاتيه', cu: 'dr', price: 40, cook: 4, hearts: 1, batch: 4, unlock: 650, lvl: 4, art: { k: 'cup', main: '#b88a62', sub: '#d4aa80', top: '#f4e8d8', hot: true } },
  { id: 'mojito', name: 'موهيتو', cu: 'dr', price: 45, cook: 4, hearts: 1, batch: 4, unlock: 720, lvl: 4, art: { k: 'cup', main: '#a8e090', sub: '#c4f0b0', top: '#4f9a3a', hot: false } },
  { id: 'smoothie', name: 'سموذي فواكه', cu: 'dr', price: 50, cook: 4, hearts: 1, batch: 4, unlock: 800, lvl: 5, art: { k: 'cup', main: '#e86aa0', sub: '#f490bc', top: '#fcd0e0', hot: false } },
  { id: 'chocshake', name: 'ميلك شيك شوكولاتة', cu: 'dr', price: 55, cook: 5, hearts: 1, batch: 4, unlock: 900, lvl: 5, art: { k: 'cup', main: '#6a3a28', sub: '#8a5640', top: '#f4ece0', hot: false } },
  { id: 'vanshake', name: 'ميلك شيك فانيليا', cu: 'dr', price: 55, cook: 5, hearts: 1, batch: 4, unlock: 950, lvl: 6, art: { k: 'cup', main: '#f4e8c8', sub: '#fcf4e0', top: '#e8b0b8', hot: false } },
  // مأكولات بحرية (من البحيرة)
  { id: 'samakfry', name: 'سمك مقلي', cu: 'eg', price: 95, cook: 10, hearts: 2, batch: 4, unlock: 900, lvl: 3, art: { k: 'plate', main: '#d8a850', sub: '#e8c878', top: '#f0e2a8' } },
  { id: 'kalamari', name: 'كاليماري مقلي', cu: 'it', price: 140, cook: 12, hearts: 2, batch: 4, unlock: 1700, lvl: 5, art: { k: 'plate', main: '#e8c070', sub: '#f4dc98', top: '#9ab84a' } },
  { id: 'sushi', name: 'سوشي سلمون', cu: 'kr', price: 170, cook: 13, hearts: 2, batch: 4, unlock: 2200, lvl: 6, art: { k: 'plate', main: '#f08a6a', sub: '#fdfaf0', top: '#3a5a3a' } },
  { id: 'crabbutter', name: 'كابوريا بالزبدة', cu: 'eg', price: 190, cook: 14, hearts: 2, batch: 4, unlock: 2600, lvl: 6, art: { k: 'plate', main: '#d9503a', sub: '#f0a070', top: '#f4e098' } },
  { id: 'seafoodrice', name: 'رز بالجمبري والكالمارى', cu: 'eg', price: 150, cook: 13, hearts: 2, batch: 4, unlock: 2000, lvl: 5, art: { k: 'plate', main: '#e8c870', sub: '#f4e2a8', top: '#e87a50' } },
  { id: 'lobster', name: 'لوبستر مشوي', cu: 'it', price: 260, cook: 16, hearts: 3, batch: 4, unlock: 4000, lvl: 8, art: { k: 'plate', main: '#d9402a', sub: '#f08a60', top: '#f4e8c8' } },
];
const dishById = id => DISHES.find(d => d.id === id);

const WASH_TIME = 1.2; // ثواني لغسل طبق واحد لكل غسّال
const FOOD_PAGE = 12;
const FOOD_CATS = [['all', 'الكل'], ['eg', 'مصري'], ['lb', 'شامي'], ['it', 'إيطالي'], ['sw', 'حلويات'], ['kr', 'كوري'], ['cn', 'صيني'], ['dr', 'مشروبات 🥤']];
function foodList(st, rt) {
  let l = DISHES.filter(d => rt.foodCat === 'all' || d.cu === rt.foodCat);
  l = l.slice().sort((a, b) => ((st.unlocked[b.id] ? 1 : 0) - (st.unlocked[a.id] ? 1 : 0)) || (a.unlock - b.unlock));
  const pages = Math.max(1, Math.ceil(l.length / FOOD_PAGE));
  rt.foodPage = clamp(rt.foodPage || 0, 0, pages - 1);
  return { rows: l.slice(rt.foodPage * FOOD_PAGE, rt.foodPage * FOOD_PAGE + FOOD_PAGE), pages, total: l.length };
}
function foodNavRects(p, pages) {
  if (pages <= 1) return null;
  const y = p.y + 84 + FOOD_PAGE * 52 + 6;
  return { prev: { x: p.x + 16, y, w: 150, h: 40 }, next: { x: p.x + p.w - 166, y, w: 150, h: 40 }, y };
}
const dishPrice = (st, d) => (st.prices && st.prices[d.id]) || d.price;
const pricePatience = (st, id) => { const d = dishById(id); const r = dishPrice(st, d) / d.price; return clamp(1.3 - (r - 1) * 0.8, 0.65, 1.35); };
// ---------- المخزن والمكونات ----------
const WH_GROUPS = { veg: { name: 'خضار وفاكهة', icon: '🥬', price: 15 }, fish: { name: 'سمك ومأكولات بحرية', icon: '🐟', price: 40 }, farm: { name: 'منتجات المزرعة (بيض/لبن/عسل)', icon: '🥚', price: 30 } };
const FISH_DISHES = ['samak', 'sayadeya', 'gambari', 'samakfry', 'kalamari', 'sushi', 'crabbutter', 'seafoodrice', 'lobster'];
const MEAT_DISHES = ['hamam', 'bulgogi', 'kchicken', 'kungpao', 'kebda', 'sogo', 'koftaeg', 'frakh', 'kawareh', 'shawerma', 'kebbeh', 'shishtawook', 'kabsa', 'mashawi', 'spaghetti', 'lasagna', 'ravioli', 'pizzapep', 'gyoza', 'baozi', 'wonton', 'kimchijjigae', 'macarona', 'shakshuka', 'fatta', 'calzone'];
const PLAIN_DRINKS = ['water', 'tea', 'turkcoffee', 'karkade', 'licorice', 'cola', 'tamarind'];
const MILK_DRINKS = ['sahlab', 'latte', 'chocshake', 'vanshake', 'smoothie'];
function ingNeed(d) {
  const n = d.hearts >= 2 ? 2 : 1, o = {};
  if (d.cu === 'dr') { if (PLAIN_DRINKS.includes(d.id)) return o; if (MILK_DRINKS.includes(d.id)) o.farm = 1; else o.veg = 1; return o; }
  if (d.cu === 'sw') { o.farm = n; return o; }
  o.veg = n;
  if (FISH_DISHES.includes(d.id)) o.fish = n; else if (MEAT_DISHES.includes(d.id)) o.farm = 1;
  return o;
}
const whGroup = k => k.startsWith('g:') ? k.slice(2) : k[0] === 'c' ? 'veg' : k[0] === 'f' ? 'fish' : 'farm';
const whTotal = st => Object.values(st.wh.items).reduce((a, b) => a + b, 0);
const whHave = (st, g) => Object.keys(st.wh.items).filter(k => whGroup(k) === g).reduce((a, k) => a + st.wh.items[k], 0);
function whAdd(st, key, n) { n = n || 1; if (whTotal(st) + n > st.wh.cap) return false; st.wh.items[key] = (st.wh.items[key] || 0) + n; return true; }
function whTake(st, g, n) { const ks = Object.keys(st.wh.items).filter(k => whGroup(k) === g && st.wh.items[k] > 0).sort((a, b) => (a[0] === 'g' ? 1 : 0) - (b[0] === 'g' ? 1 : 0)); for (const k of ks) { while (n > 0 && st.wh.items[k] > 0) { st.wh.items[k]--; n--; } if (!st.wh.items[k]) delete st.wh.items[k]; } }
const whUpCost = st => Math.round(600 * Math.pow(1.7, st.wh.lv || 0) / 50) * 50;
const WH_MAXLV = 8;
const whItemInfo = k => { const id = k.slice(2); if (k[0] === 'c') { const c = cropById(id); return { icon: c.icon, name: c.name, val: c.sell }; } if (k[0] === 'f') { const f = FISH.find(q => q.id === id); return { icon: f.icon, name: f.name, val: f.val }; } if (k[0] === 'a') { const a = animalById(id); return { icon: a.prod, name: a.pname, val: a.sell }; } const g = WH_GROUPS[id]; return { icon: g.icon, name: g.name, val: 0 }; };
const cookCost = d => clamp(Math.round(d.price / 2), 20, 50); // تكلفة دفعة ٤ أطباق

// ---------- الجنينة: محاصيل ----------
const CROPS = [
  { id: 'tomato', name: 'طماطم', icon: '🍅', seed: 30, grow: 45, sell: 85, main: '#d94f3d', leaf: '#5f8f3e', lvl: 0, price: 0 },
  { id: 'onion', name: 'بصل', icon: '🧅', seed: 25, grow: 40, sell: 70, main: '#c9a86a', leaf: '#7ab648', lvl: 0, price: 0 },
  { id: 'lettuce', name: 'خس', icon: '🥬', seed: 35, grow: 50, sell: 95, main: '#7ab648', leaf: '#4f7a34', lvl: 0, price: 0 },
  { id: 'potato', name: 'بطاطس', icon: '🥔', seed: 40, grow: 60, sell: 110, main: '#c9a86a', leaf: '#6a8a4a', lvl: 0, price: 0 },
  { id: 'carrot', name: 'جزر', icon: '🥕', seed: 45, grow: 65, sell: 130, main: '#e8823a', leaf: '#5f8f3e', lvl: 2, price: 400 },
  { id: 'straw', name: 'فراولة', icon: '🍓', seed: 60, grow: 80, sell: 170, main: '#e05858', leaf: '#5f8f3e', lvl: 2, price: 500 },
  { id: 'corn', name: 'ذرة', icon: '🌽', seed: 55, grow: 75, sell: 160, main: '#e8c048', leaf: '#6a8a4a', lvl: 3, price: 650 },
  { id: 'pepper', name: 'فلفل', icon: '🌶️', seed: 55, grow: 70, sell: 155, main: '#d93d3d', leaf: '#4f7a34', lvl: 3, price: 700 },
  { id: 'mango', name: 'مانجو', icon: '🥭', seed: 90, grow: 110, sell: 260, main: '#e8a040', leaf: '#4f7a34', lvl: 4, price: 900 },
  { id: 'grapes', name: 'عنب', icon: '🍇', seed: 80, grow: 100, sell: 240, main: '#8a5aa8', leaf: '#5f8f3e', lvl: 5, price: 1100 },
  { id: 'melon', name: 'بطيخ', icon: '🍉', seed: 100, grow: 120, sell: 300, main: '#e05858', leaf: '#3f6a2a', lvl: 6, price: 1400 },
  { id: 'orange', name: 'برتقال', icon: '🍊', seed: 85, grow: 95, sell: 250, main: '#f08c28', leaf: '#4f7a34', lvl: 7, price: 1600 },
];
const cropById = id => CROPS.find(c => c.id === id);
CROPS.push(
  { id: 'cucumber', name: 'خيار', icon: '🥒', seed: 35, grow: 50, sell: 105, main: '#6aa84f', leaf: '#4f7a34', lvl: 1, price: 300 },
  { id: 'eggplant', name: 'باذنجان', icon: '🍆', seed: 50, grow: 65, sell: 140, main: '#6a3a7a', leaf: '#4f7a34', lvl: 2, price: 450 },
  { id: 'garlic', name: 'توم', icon: '🧄', seed: 30, grow: 45, sell: 90, main: '#efe8d8', leaf: '#7ab648', lvl: 2, price: 350 },
  { id: 'mint', name: 'نعناع', icon: '🌿', seed: 20, grow: 30, sell: 60, main: '#4fa84f', leaf: '#3f8a3f', lvl: 3, price: 300 },
  { id: 'pumpkin', name: 'قرع', icon: '🎃', seed: 70, grow: 85, sell: 190, main: '#e8802a', leaf: '#4f7a34', lvl: 3, price: 750 },
  { id: 'broccoli', name: 'بروكلي', icon: '🥦', seed: 65, grow: 75, sell: 175, main: '#3f8a3f', leaf: '#4f7a34', lvl: 4, price: 800 },
  { id: 'lemon', name: 'ليمون', icon: '🍋', seed: 70, grow: 80, sell: 190, main: '#f0d83a', leaf: '#4f7a34', lvl: 4, price: 850 },
  { id: 'banana', name: 'موز', icon: '🍌', seed: 85, grow: 100, sell: 235, main: '#f0d040', leaf: '#6a9a3a', lvl: 5, price: 1000 },
  { id: 'apple', name: 'تفاح', icon: '🍎', seed: 90, grow: 105, sell: 250, main: '#d83a3a', leaf: '#4f7a34', lvl: 6, price: 1200 },
  { id: 'peach', name: 'خوخ', icon: '🍑', seed: 95, grow: 108, sell: 262, main: '#f0a080', leaf: '#5f8f3e', lvl: 6, price: 1300 },
  { id: 'cherry', name: 'كريز', icon: '🍒', seed: 100, grow: 112, sell: 275, main: '#b82a3a', leaf: '#4f7a34', lvl: 7, price: 1500 },
  { id: 'peanut', name: 'فول سوداني', icon: '🥜', seed: 60, grow: 70, sell: 165, main: '#c9a070', leaf: '#6a9a3a', lvl: 7, price: 1100 },
  { id: 'pineapple', name: 'أناناس', icon: '🍍', seed: 120, grow: 130, sell: 330, main: '#e8b830', leaf: '#4f7a34', lvl: 8, price: 1900 },
  { id: 'avocado', name: 'أفوكادو', icon: '🥑', seed: 130, grow: 135, sell: 350, main: '#6a8a3a', leaf: '#3f6a2a', lvl: 9, price: 2200 },
  { id: 'sunflower', name: 'دوار الشمس', icon: '🌻', seed: 80, grow: 90, sell: 220, main: '#f0c030', leaf: '#4f7a34', lvl: 9, price: 1800 },
  { id: 'coconut', name: 'جوز هند', icon: '🥥', seed: 150, grow: 150, sell: 400, main: '#8a6a4a', leaf: '#4f7a34', lvl: 10, price: 2600 }
);
// ---------- حيوانات المزرعة ----------
const ANIMALS = [
  { id: 'chicken', name: 'فراخ', icon: '🐔', prod: '🥚', pname: 'بيض', price: 150, lvl: 1, time: 25, sell: 45 },
  { id: 'bees', name: 'نحل', icon: '🐝', prod: '🍯', pname: 'عسل', price: 300, lvl: 2, time: 40, sell: 95 },
  { id: 'goat', name: 'ماعز', icon: '🐐', prod: '🥛', pname: 'لبن ماعز', price: 500, lvl: 3, time: 50, sell: 140 },
  { id: 'cow', name: 'بقرة', icon: '🐄', prod: '🥛', pname: 'لبن', price: 900, lvl: 4, time: 60, sell: 220 },
  { id: 'buffalo', name: 'جاموسة', icon: '🐃', prod: '🧈', pname: 'قشطة', price: 1400, lvl: 6, time: 75, sell: 350 },
  { id: 'camel', name: 'جمل', icon: '🐪', prod: '🥛', pname: 'لبن نوق', price: 2200, lvl: 8, time: 90, sell: 540 },
];
const animalById = id => ANIMALS.find(a => a.id === id);
const MAX_PENS = 12;
// ---------- البحيرة ----------
const FISH = [
  { id: 'bolti', name: 'بلطي', icon: '🐟', val: 40, lvl: 1, w: 30 },
  { id: 'sardine', name: 'سردين', icon: '🐟', val: 55, lvl: 1, w: 24 },
  { id: 'bouri', name: 'بوري', icon: '🐟', val: 75, lvl: 2, w: 20 },
  { id: 'garmout', name: 'قرموط', icon: '🐠', val: 95, lvl: 2, w: 16 },
  { id: 'shrimp', name: 'جمبري', icon: '🦐', val: 125, lvl: 3, w: 14 },
  { id: 'crab', name: 'كابوريا', icon: '🦀', val: 165, lvl: 4, w: 11 },
  { id: 'denis', name: 'دنيس', icon: '🐠', val: 210, lvl: 5, w: 9 },
  { id: 'squid', name: 'حبار', icon: '🦑', val: 250, lvl: 6, w: 7 },
  { id: 'octo', name: 'أخطبوط', icon: '🐙', val: 320, lvl: 7, w: 5 },
  { id: 'tuna', name: 'تونة', icon: '🐋', val: 620, lvl: 9, w: 2 },
  { id: 'makarel', name: 'ماكريل', icon: '🐟', val: 70, lvl: 2, w: 18 },
  { id: 'moosa', name: 'موسى', icon: '🐠', val: 115, lvl: 3, w: 13 },
  { id: 'puffer', name: 'بالون', icon: '🐡', val: 145, lvl: 4, w: 10 },
  { id: 'oyster', name: 'محار', icon: '🦪', val: 190, lvl: 5, w: 8 },
  { id: 'salmon', name: 'سلمون', icon: '🍣', val: 290, lvl: 6, w: 6 },
  { id: 'lobster', name: 'لوبستر', icon: '🦞', val: 450, lvl: 8, w: 3 },
];
const RODS = [
  { id: 0, name: 'سنارة بامبو', mul: 1, win: 1.4, wait: 1, price: 0, lvl: 1 },
  { id: 1, name: 'سنارة فايبر', mul: 1.4, win: 1.8, wait: 0.8, price: 500, lvl: 3 },
  { id: 2, name: 'سنارة محترفين', mul: 1.9, win: 2.3, wait: 0.6, price: 1500, lvl: 6 },
];
const BAIT = 10;
const FLOORS = {
  1: { name: '✨ الدور التاني VIP', mult: 2, wall: '#e8c2ca', wall2: '#d6acb6', floor: '#f8eef0', floor2: '#ead6da', cloth: '#e08a9c', up: 'vipHall' },
  2: { name: '✨ الدور التالت VIP', mult: 2.5, wall: '#c2d2ea', wall2: '#aabede', floor: '#eef2fa', floor2: '#dae0f0', cloth: '#8a9ed4', up: 'vip2' },
  3: { name: '👑 الدور الرابع VIP', mult: 3, wall: '#cfe4d4', wall2: '#b6d6bc', floor: '#f4f8ec', floor2: '#e0ead2', cloth: '#e6bd62', up: 'vip3' },
  5: { name: '🚪 دور الغرف الخاصة', mult: 3.5, wall: '#dcc9d4', wall2: '#c8b2bf', floor: '#f4ecdf', floor2: '#e4d8c5', cloth: '#d98a96', up: 'rooms', rooms: true },
  4: { name: '🎭 دور المسرح', mult: 2.5, wall: '#dda6ae', wall2: '#ca8e98', floor: '#f2e4d8', floor2: '#e2cfba', cloth: '#948ab2', up: 'theater', theater: true },
  7: { name: '🎬 دور السينما', mult: 3, wall: '#4a4460', wall2: '#3a3450', floor: '#585170', floor2: '#484258', cloth: '#c94f5f', up: 'cinema', cinema: true },
  6: { name: '🍳 الدور الأرضي • المطبخ', mult: 1, wall: '#e6d6b8', wall2: '#d4c19e', floor: '#f4ead2', floor2: '#e2d4b4', cloth: '#c98d5a' },
};
const floorOpen = (st, f) => f === 0 || (f === 1 ? !!st.vipHall : !!(st.up && st.up[FLOORS[f].up]));
const tablesOn = (st, f) => f === 0 ? st.tables : f === 1 ? (st.tables2 || []) : ((st.fl && st.fl[f]) || []);
const allTables = st => [...st.tables, ...(st.tables2 || []), ...[2, 3, 4, 5, 7].flatMap(f => (st.fl && st.fl[f]) || [])];
const openFloors = st => [KF, 0, 1, 2, 3, 4, 5, 7].filter(f => f === KF || floorOpen(st, f));
const EXTRAS = [
  { id: 'bread', icon: '🥖', name: 'عيش زيادة', price: 8 },
  { id: 'salad', icon: '🥗', name: 'سلطة جنبه', price: 14 },
  { id: 'hot', icon: '🌶', name: 'شطة زيادة', price: 6 },
  { id: 'cheese', icon: '🧀', name: 'جبنة زيادة', price: 16 },
  { id: 'drink', icon: '🥤', name: 'مشروب', price: 12 },
  { id: 'tahini', icon: '🫓', name: 'طحينة جنبه', price: 9 },
];
const STORE = [
  { id: 'plates', icon: '🍽', name: 'طقم أطباق ×٥', desc: '+٥ أطباق نضيفة (لحد ٢٠٠)' },
  { id: 'pot', icon: '🍲', name: 'حلة كبيرة', desc: 'الطبخ أسرع ٦٪ (لحد ٦ حلل)' },
  { id: 'feed', icon: '🌾', name: 'علف ×٥', desc: 'دوسي بيه على حيوان يخلّص أسرع' },
  { id: 'bait10', icon: '🪱', name: 'طُعم ×١٠', desc: 'للبحيرة، أرخص من الدوسة' },
  { id: 'bait30', icon: '🪱', name: 'طُعم ×٣٠', desc: 'عبوة كبيرة للبحيرة' },
];
const storePrice = (st, id) => id === 'plates' ? shopCost(st, 'plates') : id === 'pot' ? Math.round(350 * Math.pow(1.7, (st.up.pots || 0))) : id === 'feed' ? 60 : id === 'bait10' ? 70 : 180;
function buyAnimal(st, rt, id) {
  const a = animalById(id);
  if (shopLv(st) < a.lvl) { pushMsg(rt, a.name + ' بتتفتح في مستوى ' + an(a.lvl) + ' ⭐', W / 2, 200, '#e06060'); return; }
  if (st.farm.pens.length >= MAX_PENS) { pushMsg(rt, 'الحظيرة مليانة! (' + an(MAX_PENS) + ' حيوان)', W / 2, 200, '#e06060'); return; }
  if (st.coins < a.price) { pushMsg(rt, 'الفلوس مش كفاية — محتاجة ' + money(a.price), W / 2, 200, '#e06060'); return; }
  st.coins -= a.price; st.farm.pens.push({ type: a.id, t: 0, ready: false });
  pushMsg(rt, 'اشتريتي ' + a.name + ' ' + a.icon, W / 2, 200, '#5f8f3e'); save(st);
}
function buyStore(st, rt, id) {
  if (id.startsWith('a:')) return buyAnimal(st, rt, id.slice(2));
  const price = storePrice(st, id);
  if (id === 'plates' && st.platesMax >= 200) { pushMsg(rt, 'وصلتي لأقصى عدد أطباق (٢٠٠) ✓', W / 2, 200, '#5f8f3e'); return; }
  if (id === 'pot' && (st.up.pots || 0) >= 6) { pushMsg(rt, 'معاكي كل الحلل (٦) ✓', W / 2, 200, '#5f8f3e'); return; }
  if (st.coins < price) { pushMsg(rt, 'الفلوس مش كفاية — محتاجة ' + money(price), W / 2, 200, '#e06060'); return; }
  if (id === 'plates') { applyUpgrade(st, rt, 'plates'); return; }
  st.coins -= price;
  if (id === 'pot') { st.up.pots = (st.up.pots || 0) + 1; pushMsg(rt, 'اشتريتي حلة كبيرة 🍲 الطبخ أسرع', W / 2, 200, '#5f8f3e'); }
  if (id === 'feed') { st.feed = (st.feed || 0) + 5; pushMsg(rt, 'اشتريتي علف ×٥ 🌾', W / 2, 200, '#5f8f3e'); }
  if (id === 'bait10') { st.lake.bait = (st.lake.bait || 0) + 10; pushMsg(rt, 'اشتريتي طُعم ×١٠ 🪱', W / 2, 200, '#5f8f3e'); }
  if (id === 'bait30') { st.lake.bait = (st.lake.bait || 0) + 30; pushMsg(rt, 'اشتريتي طُعم ×٣٠ 🪱', W / 2, 200, '#5f8f3e'); }
  save(st);
}
// ---------- المراحل والمهمات ----------
const STAGES = [
  { name: 'كشك صغير', wall: null },
  { name: 'محل مرتب', wall: ['#d9c3a0', '#c4ab86', '#e0d2b6', '#cdbd9c'], dishes: ['shakshuka', 'hummus'], cust: 0 },
  { name: 'مطعم الحارة', wall: ['#a9c2a0', '#91ad88', '#d8cfb4', '#c6bb9a'], dishes: ['macarona', 'bruschetta'] },
  { name: 'مطعم العيلة', wall: ['#c8a4a0', '#b28d89', '#d8c9ae', '#c4b294'], dishes: ['koftaeg', 'shawerma'] },
  { name: 'مطعم راقي', wall: ['#9fb8c9', '#86a2b6', '#cfd4d8', '#b6bcc2'], dishes: ['pizza', 'qatayef'] },
  { name: 'مطعم الدهب', wall: ['#d8b878', '#c2a25f', '#b08a5e', '#9a764e'], dishes: ['samak', 'kunafa'] },
  { name: 'مطعم الأنوار', wall: ['#8aa89a', '#729385', '#c9d2c4', '#b4bfae'], dishes: ['spaghetti', 'kebbeh'] },
  { name: 'مطعم النجوم', wall: ['#c98f7a', '#b37965', '#d9c2a6', '#c4ab8c'], dishes: ['frakh', 'creme'] },
  { name: 'مطعم الباشوات', wall: ['#7e8fb0', '#677998', '#cfcfd8', '#b9b9c6'], dishes: ['gambari', 'kabsa'] },
  { name: 'قصر الأكل', wall: ['#b8a070', '#a28a5a', '#c9b48a', '#b39e72'], dishes: ['lasagna', 'cheesecake'] },
  { name: 'مطعم المشاهير', wall: ['#8a6a7a', '#745666', '#d0c0c8', '#bcabb4'], dishes: ['mashawi', 'baklava'] },
  { name: 'مطعم الملوك', wall: ['#3a4a5e', '#2e3c4e', '#d8d0b8', '#c4bc9e'], dishes: ['chocolava', 'sayadeya'] },
];
const CUST_TYPES = [
  { st: 2, ic: '🎒', name: 'طلبة', outfit: '#5a8ab8', tip: 5 },
  { st: 3, ic: '📷', name: 'سياح', outfit: '#e8a040', tip: 25 },
  { st: 4, ic: '💼', name: 'موظفين', outfit: '#4a5a6a', tip: 15 },
  { st: 5, ic: '💍', name: 'عرسان', outfit: '#f2ede2', tip: 40 },
  { st: 6, ic: '⚽', name: 'رياضيين', outfit: '#3a9a5a', tip: 15 },
  { st: 7, ic: '🎤', name: 'صحفيين', outfit: '#8a5a9a', tip: 30 },
  { st: 8, ic: '💰', name: 'تجار', outfit: '#6a4a2e', tip: 50 },
  { st: 9, ic: '🎨', name: 'فنانين', outfit: '#c94f7a', tip: 45 },
  { st: 10, ic: '🌟', name: 'مشاهير', outfit: '#2e2e38', tip: 80 },
  { st: 11, ic: '🏛️', name: 'وزراء', outfit: '#2a3a4a', tip: 100 },
  { st: 12, ic: '👑', name: 'ملوك', outfit: '#7a2a5a', tip: 150 },
];
const stageOf = st => clamp((st.q && st.q.stage) || 1, 1, STAGES.length);
function qStat(st, k) {
  if (k === 'served') return st.served || 0;
  if (k === 'unlock') return Object.keys(st.unlocked || {}).filter(x => st.unlocked[x]).length;
  return (st.q && st.q[k]) || 0;
}
const MKINDS = ['serve', 'cook', 'harvest', 'fish', 'animal', 'unlock'];
const MSTAT = { serve: 'served', cook: 'cooked', harvest: 'harvest', fish: 'fish', animal: 'animal', unlock: 'unlock' };
function missionsFor(stage) {
  return [0, 1, 2, 3, 4].map(i => {
    const kind = MKINDS[(stage + i) % 6];
    const n = kind === 'serve' ? 4 + 3 * stage : kind === 'cook' ? 4 + 2 * stage : kind === 'harvest' ? 3 + 2 * stage : kind === 'fish' ? 2 + stage * 2 : kind === 'animal' ? 2 + stage * 2 : (stage >= 6 ? 2 : 1);
    const name = kind === 'serve' ? 'قدّمي ' + an(n) + ' أوردر للزباين' : kind === 'cook' ? 'اطبخي ' + an(n) + ' دفعة أكل' : kind === 'harvest' ? 'احصدي ' + an(n) + ' محصول من الجنينة' : kind === 'fish' ? 'اصطادي ' + an(n) + ' سمكة من البحيرة' : kind === 'animal' ? 'لمّي ' + an(n) + ' منتج من الحيوانات' : 'افتحي ' + an(n) + ' طبق جديد';
    return { i, kind, n, name, reward: 80 + 50 * stage };
  });
}
function qSnap(st) { st.q.snap = {}; MKINDS.forEach(k => { st.q.snap[MSTAT[k]] = qStat(st, MSTAT[k]); }); }
function missionProg(st, m) { return clamp(qStat(st, MSTAT[m.kind]) - ((st.q.snap || {})[MSTAT[m.kind]] || 0), 0, m.n); }
// مهمات يومية بتتجدد مع كل يوم
function dailyFor(day) {
  let sd = (day * 2654435761 + 12345) >>> 0;
  const rng = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
  const pool = ['serve', 'cook', 'fish', 'harvest', 'animal'];
  const ks = [];
  while (ks.length < 3) { const k = pool[Math.floor(rng() * pool.length)]; if (!ks.includes(k)) ks.push(k); }
  return ks.map((kind, i) => {
    const n = kind === 'serve' ? 6 : kind === 'cook' ? 5 : kind === 'fish' ? 3 : kind === 'harvest' ? 4 : 3;
    const name = kind === 'serve' ? 'قدّمي ' + an(n) + ' أوردر النهاردة' : kind === 'cook' ? 'اطبخي ' + an(n) + ' دفعة النهاردة' : kind === 'fish' ? 'اصطادي ' + an(n) + ' سمكات النهاردة' : kind === 'harvest' ? 'احصدي ' + an(n) + ' محاصيل النهاردة' : 'لمّي ' + an(n) + ' منتجات النهاردة';
    return { i, kind, n, name, reward: 120 + 40 * i };
  });
}
function dailyEnsure(st) {
  if (!st.daily || st.daily.day !== st.day || !Array.isArray(st.daily.ms)) {
    st.daily = { day: st.day, ms: dailyFor(st.day), snap: {}, claimed: [] };
    st.daily.ms.forEach(m => { st.daily.snap[MSTAT[m.kind]] = qStat(st, MSTAT[m.kind]); });
  }
}
function dailyProg(st, m) { return clamp(qStat(st, MSTAT[m.kind]) - ((st.daily && st.daily.snap[MSTAT[m.kind]]) || 0), 0, m.n); }
function claimDaily(st, rt, i) {
  dailyEnsure(st);
  const m = st.daily.ms[i]; if (!m || st.daily.claimed.includes(i) || dailyProg(st, m) < m.n) return;
  st.daily.claimed.push(i); st.coins += m.reward; st.xp += 3; sfx(st, 'buy');
  pushMsg(rt, 'مهمة يومية خلصت! +' + money(m.reward), W / 2, 300, '#7ab648'); save(st);
}
// تقييمات الزباين
const REVIEW_GOOD = ['الأكل جميل والخدمة أحسن ❤', 'المكان نضيف والطعم يجنن', 'هجيب صحابي المرة الجاية', 'أحسن مطعم في المنطقة', 'الأكل بيتي بجد'];
const REVIEW_MID = ['الأكل كويس بس الخدمة بطيئة شوية', 'الطعم حلو بس استنيت كتير', 'المكان زحمة بس يستاهل'];
const REVIEW_BAD = ['استنيت كتير ومحدش رد عليا 😞', 'زهقت من الاستنبال', 'الأكل اتأخر أوي'];
function pushReview(st, s2, x2) { st.reviews = st.reviews || []; st.reviews.push({ s: s2, x: x2, d: st.day }); while (st.reviews.length > 20) st.reviews.shift(); }
function qClaimable(st) { if (!st.q) return false; return missionsFor(stageOf(st)).some(m => !st.q.claimed.includes(m.i) && missionProg(st, m) >= m.n); }
function claimMission(st, rt, i) {
  const m = missionsFor(stageOf(st))[i]; if (!m || st.q.claimed.includes(i)) return;
  if (missionProg(st, m) < m.n) { pushMsg(rt, 'لسه المهمة ما خلصتش (' + an(missionProg(st, m)) + '/' + an(m.n) + ')', W / 2, 300, '#e06060'); return; }
  st.q.claimed.push(i); st.coins += m.reward; st.xp += 4;
  pushMsg(rt, 'مهمة خلصت! +' + money(m.reward), W / 2, 300, '#7ab648');
  if (st.q.claimed.length >= 5) advanceStage(st, rt);
  save(st);
}
function advanceStage(st, rt) {
  if (stageOf(st) >= STAGES.length) { pushMsg(rt, 'خلصتي كل المراحل! 👑', W / 2, 260, '#ffe898'); save(st); return; }
  st.q.stage = stageOf(st) + 1; st.q.claimed = []; qSnap(st);
  const sg = STAGES[st.q.stage - 1], got = [];
  (sg.dishes || []).forEach(id => { if (dishById(id)) { st.unlocked[id] = true; got.push(dishById(id).name); } });
  const bonus = 300 * st.q.stage; st.coins += bonus; st.sweets = (st.sweets || 0) + 3;
  // صندوق الكنز: جايزة إضافية بعد ما تخلص كل مهمات المرحلة
  const chest = 500 * st.q.stage; st.coins += chest; st.sweets = (st.sweets || 0) + 5;
  const ct = CUST_TYPES.find(c => c.st === st.q.stage);
  rt.banner = { t: 0, stage: st.q.stage, name: sg.name, dishes: got, cust: ct, bonus, chest };
}
function claimAllMissions(st, rt) {
  const ms = missionsFor(stageOf(st)); let n = 0, sum = 0;
  ms.forEach(m => { if (!st.q.claimed.includes(m.i) && missionProg(st, m) >= m.n) { st.q.claimed.push(m.i); st.coins += m.reward; st.xp += 4; n++; sum += m.reward; } });
  if (!n) { pushMsg(rt, 'مفيش مهمات جاهزة للاستلام لسه', W / 2, 300, '#e06060'); return; }
  pushMsg(rt, 'اتسلمت ' + an(n) + ' مهمات! +' + money(sum), W / 2, 300, '#7ab648');
  if (st.q.claimed.length >= 5) advanceStage(st, rt);
  save(st);
}
function tagCustomers(st, rt, before) {
  const stg = stageOf(st); if (stg < 2) return;
  const types = CUST_TYPES.filter(c => c.st <= stg);
  for (let i = before; i < rt.customers.length; i++) {
    const cu = rt.customers[i];
    if (cu.vip || cu.child || Math.random() > 0.3 + stg * 0.03) continue;
    const ty = pick(types); cu.badge = ty.ic; cu.tipBonus = ty.tip; cu.look = { ...cu.look, outfit: ty.outfit };
  }
}

// ---------- الترقيات ----------
const UPGRADES = [
  { id: 'cook', name: 'طباخ جديد', desc: 'يطبخ دفعة في نفس الوقت', max: 3, base: 300, mul: 2.2 },
  { id: 'stove', name: 'بوتاجاز جديد', desc: 'مكان طبخ زيادة', max: 3, base: 260, mul: 2.1 },
  { id: 'table', name: 'طاولة زيادة', desc: 'زباين أكتر في الصالة', max: 3, base: 200, mul: 2.0 },
  { id: 'speed', name: 'طبخ أسرع', desc: 'وقت الطبخ يقل ١٥٪', max: 5, base: 180, mul: 1.8 },
  { id: 'hearts', name: 'طاقة أكبر', desc: 'القلوب القصوى +٥', max: 4, base: 220, mul: 1.9 },
  { id: 'stock', name: 'تخزين أوسع', desc: 'حد المخزون لكل طبق +٨', max: 4, base: 160, mul: 1.8 },
];
const upById = id => UPGRADES.find(u => u.id === id);
const upCost = (st, id) => { const u = upById(id); return Math.round(u.base * Math.pow(u.mul, st.up[id] || 0)); };

// ---------- الحالة ----------
const SAVE_KEY = 'restaurant-save.v1';
const DAY_LEN = 180;
function defaultState() {
  return {
    coins: 2000, day: 1, served: 0, lost: 0, xp: 0,
    hearts: 20, heartT: 0,
    up: { cook: 0, stove: 0, table: 0, speed: 0, hearts: 0, stock: 0 },
    unlocked: { koshari: true, ful: true, water: true },
    dishLv: {}, dishProg: {},
    stock: {}, // id -> عدد الأطباق الجاهزة
    prices: {}, // id -> سعر البيع اللي هي حددته
    sweets: 6, // مخزون الحلويات (هدايا للزباين المستنيين)
    cooking: [], // {dishId, t, dur, stove}
    started: false,
  };
}
function loadState() {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
    if (!s || typeof s !== 'object') return defaultState();
    const d = defaultState();
    const m = { ...d, ...s, up: { ...d.up, ...(s.up || {}) }, unlocked: { ...d.unlocked, ...(s.unlocked || {}), water: true }, stock: { ...(s.stock || {}) }, dishLv: { ...(s.dishLv || {}) }, dishProg: { ...(s.dishProg || {}) }, prices: { ...(s.prices || {}) }, cooking: [] };
    if (!m.bonus2) { m.coins = Math.max(m.coins, 2000); m.bonus2 = true; } // منحة الاقتصاد الجديد مرة واحدة
    // تحويل مخزون v1 القديم (sideDishes) لو موجود — تجاهل ببساطة
    return m;
  } catch (e) { return defaultState(); }
}
let onSaveCb = null;
function save(st) { try { const { cooking, tables, cooks, ...rest } = st; const ser = JSON.parse(JSON.stringify(rest)); localStorage.setItem(SAVE_KEY, JSON.stringify(ser)); if (onSaveCb) onSaveCb(ser); } catch (e) {} }
const maxHearts = st => 20 + (st.up.hearts || 0) * 5;
const maxStockPer = st => 8 + (st.up.stock || 0) * 8 + (st.fridge || 0) * 6;
const cookSpeedMul = st => Math.pow(0.85, st.up.speed || 0) * Math.pow(0.94, st.up.pots || 0);
const numCooks = st => 2 + (st.up.cook || 0);
const numStoves = st => 1 + (st.up.stove || 0);
const numTables = st => 3 + (st.up.table || 0);
const shopLv = st => clamp(1 + Math.floor(st.xp / 40), 1, 99);
const shopLvProg = st => (st.xp % 40) / 40;

// ---------- أدوات رسم ----------
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function ellipse(ctx, x, y, rx, ry) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); }
function shade(ctx, x, y, rx, ry, c1, c2) { const g = ctx.createRadialGradient(x - rx * .3, y - ry * .35, 1, x, y, Math.max(rx, ry) * 1.15); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ellipse(ctx, x, y, rx, ry); ctx.fill(); }
function txt(ctx, s, x, y, size, color, align, weight) { ctx.fillStyle = color; ctx.font = (weight || 'bold') + ' ' + Math.round(size * 1.12 * 10) / 10 + 'px "Segoe UI", Tahoma, Arial'; ctx.textAlign = align || 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); }

function shade2(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.round(((n >> 16) & 255) * f)), g = Math.min(255, Math.round(((n >> 8) & 255) * f)), b = Math.min(255, Math.round((n & 255) * f));
  return `rgb(${r},${g},${b})`;
}
// شخصيات أنمي بملامح طبيعية وألوان هادية مرسومة بأسلوب لوحات (زي الفيديو المرجعي، رسمة أصلية)
// opts: skin, hair, hairStyle (bob|long|twin|short|spiky|bun), eye, outfit, pants, apron, hat (chef|band|none),
//       blink, lashes, old, glasses, walk (اتجاه المشي للأنيميشن)
const INK = 'rgba(88,58,36,.55)';
function drawChibi(ctx, x, y, h, o) {
  h *= 1.16;
  ctx.save();
  ctx.lineJoin = 'round';
  const headR = h * 0.285, hy = y - h + headR * 1.12;
  const bodyTop = hy + headR * 0.72, bodyBot = y - h * 0.13;
  const bw = headR * 1.06;
  // ظل خفيف تحت الرجلين
  ctx.fillStyle = 'rgba(60,40,20,.15)'; ellipse(ctx, x, y - 1, bw * 1.05, h * 0.05); ctx.fill();
  // شوز + رجلين
  ctx.fillStyle = shade2(o.outfit, 0.62);
  rr(ctx, x - bw * 0.60, bodyBot, bw * 0.40, y - h * 0.085 - bodyBot + 2, 3); ctx.fill();
  rr(ctx, x + bw * 0.20, bodyBot, bw * 0.40, y - h * 0.085 - bodyBot + 2, 3); ctx.fill();
  ctx.fillStyle = '#4a3a2c';
  rr(ctx, x - bw * 0.66, y - h * 0.085, bw * 0.52, h * 0.075, 4); ctx.fill();
  rr(ctx, x + bw * 0.14, y - h * 0.085, bw * 0.52, h * 0.075, 4); ctx.fill();
  // جسم بكتف طبيعي
  const bodyPath = () => {
    ctx.beginPath();
    ctx.moveTo(x - bw * 0.92, bodyTop + headR * 0.25);
    ctx.quadraticCurveTo(x - bw * 1.0, bodyTop - headR * 0.35, x - bw * 0.5, bodyTop - headR * 0.42);
    ctx.lineTo(x + bw * 0.5, bodyTop - headR * 0.42);
    ctx.quadraticCurveTo(x + bw * 1.0, bodyTop - headR * 0.35, x + bw * 0.92, bodyTop + headR * 0.25);
    ctx.lineTo(x + bw * 0.74, bodyBot + 2);
    ctx.quadraticCurveTo(x, bodyBot + headR * 0.22, x - bw * 0.74, bodyBot + 2);
    ctx.closePath();
  };
  ctx.fillStyle = o.outfit; bodyPath(); ctx.fill();
  ctx.save(); bodyPath(); ctx.clip();
  ctx.fillStyle = 'rgba(70,45,30,.13)'; ctx.fillRect(x + bw * 0.2, bodyTop - headR, bw * 1.2, bodyBot - bodyTop + headR * 2);
  ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(x - bw, bodyTop - headR, bw * 0.7, bodyBot - bodyTop + headR * 2);
  ctx.restore();
  ctx.strokeStyle = INK; ctx.lineWidth = 1.3; bodyPath(); ctx.stroke();
  // إيدين على الجناب
  for (const s of [-1, 1]) {
    ctx.fillStyle = shade2(o.outfit, 0.9);
    rr(ctx, x + s * bw * 0.82 - bw * 0.14, bodyTop - headR * 0.15, bw * 0.3, (bodyBot - bodyTop) * 0.62, bw * 0.15); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.1; rr(ctx, x + s * bw * 0.82 - bw * 0.14, bodyTop - headR * 0.15, bw * 0.3, (bodyBot - bodyTop) * 0.62, bw * 0.15); ctx.stroke();
    ctx.fillStyle = o.skin; ellipse(ctx, x + s * bw * 0.82, bodyTop - headR * 0.15 + (bodyBot - bodyTop) * 0.66, bw * 0.14, bw * 0.13); ctx.fill();
  }
  // مريلة بربطة
  if (o.apron) {
    ctx.fillStyle = o.apron;
    rr(ctx, x - bw * 0.55, bodyTop - headR * 0.05, bw * 1.1, bodyBot - bodyTop + headR * 0.1, 5); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.1; rr(ctx, x - bw * 0.55, bodyTop - headR * 0.05, bw * 1.1, bodyBot - bodyTop + headR * 0.1, 5); ctx.stroke();
    ctx.strokeStyle = shade2(o.apron, 0.8); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - bw * 0.4, bodyTop - headR * 0.05); ctx.lineTo(x - bw * 0.3, bodyTop - headR * 0.42); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + bw * 0.4, bodyTop - headR * 0.05); ctx.lineTo(x + bw * 0.3, bodyTop - headR * 0.42); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.2)'; rr(ctx, x - bw * 0.55, bodyTop + headR * 0.05, bw * 1.1, headR * 0.22, 4); ctx.fill();
  }
  // رقبة
  ctx.fillStyle = shade2(o.skin, 0.88); rr(ctx, x - headR * 0.16, hy + headR * 0.55, headR * 0.32, headR * 0.3, 3); ctx.fill();
  // شعر خلفي قبل الوش
  ctx.fillStyle = o.hair;
  if (o.hairStyle === 'long') { rr(ctx, x - headR * 0.98, hy - headR * 0.4, headR * 1.96, headR * 2.1, headR * 0.45); ctx.fill(); }
  if (o.hairStyle === 'twin') { ellipse(ctx, x - headR * 1.0, hy + headR * 0.35, headR * 0.34, headR * 0.7); ctx.fill(); ellipse(ctx, x + headR * 1.0, hy + headR * 0.35, headR * 0.34, headR * 0.7); ctx.fill(); }
  // وش
  shade(ctx, x, hy, headR * 0.94, headR, '#fff2e2', o.skin);
  ctx.strokeStyle = INK; ctx.lineWidth = 1.3; ellipse(ctx, x, hy, headR * 0.94, headR); ctx.stroke();
  // ودان
  ctx.fillStyle = o.skin; ellipse(ctx, x - headR * 0.95, hy + headR * 0.08, headR * 0.14, headR * 0.2); ctx.fill(); ellipse(ctx, x + headR * 0.95, hy + headR * 0.08, headR * 0.14, headR * 0.2); ctx.fill();
  // شعر أمامي: قبة + غرة طبيعية
  ctx.fillStyle = o.hair;
  ctx.beginPath(); ctx.ellipse(x, hy - headR * 0.3, headR * 1.0, headR * 0.78, 0, Math.PI, TAU); ctx.fill();
  if (o.hairStyle === 'bun') { ellipse(ctx, x, hy - headR * 0.98, headR * 0.34, headR * 0.28); ctx.fill(); }
  if (o.hairStyle === 'spiky') { for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(x + i * headR * 0.36, hy - headR * 0.72); ctx.lineTo(x + i * headR * 0.44, hy - headR * 1.12); ctx.lineTo(x + i * 0.44 * headR + headR * 0.2, hy - headR * 0.68); ctx.fill(); } }
  if (o.hairStyle === 'bob') { rr(ctx, x - headR * 1.02, hy - headR * 0.35, headR * 0.3, headR * 1.15, headR * 0.14); ctx.fill(); rr(ctx, x + headR * 0.72, hy - headR * 0.35, headR * 0.3, headR * 1.15, headR * 0.14); ctx.fill(); }
  // خصل مدببة على الجنب (ستايل أنمي أكشن)
  if (o.hairStyle !== 'long' && o.hairStyle !== 'bob') {
    for (const sg of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(x + sg * headR * 0.78, hy - headR * 0.35); ctx.lineTo(x + sg * headR * 1.12, hy + headR * 0.42); ctx.lineTo(x + sg * headR * 0.58, hy + headR * 0.02); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x + sg * headR * 0.3, hy - headR * 0.3); ctx.lineTo(x + sg * headR * 0.42, hy + headR * 0.22); ctx.lineTo(x + sg * headR * 0.12, hy - headR * 0.2); ctx.closePath(); ctx.fill();
    }
    for (let i = -3; i <= 3; i++) { if (o.hairStyle === 'bun' && Math.abs(i) < 1) continue; ctx.beginPath(); ctx.moveTo(x + i * headR * 0.27 - headR * 0.16, hy - headR * 0.78); ctx.lineTo(x + i * headR * 0.36 + (i % 2 ? 4 : -4) * 0.1 * headR, hy - headR * (1.22 + (3 - Math.abs(i)) * 0.07)); ctx.lineTo(x + i * headR * 0.27 + headR * 0.16, hy - headR * 0.78); ctx.closePath(); ctx.fill(); }
  }
  // غرة متموجة ناعمة
  ctx.beginPath();
  for (let i = 0; i <= 8; i++) { const px = x - headR * 0.95 + (i / 8) * headR * 1.9; const py = hy - headR * 0.28 + Math.sin(i * 1.8) * headR * 0.09; i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py); }
  ctx.lineTo(x + headR * 0.98, hy - headR * 0.85); ctx.lineTo(x - headR * 0.98, hy - headR * 0.85); ctx.closePath(); ctx.fill();
  // تظليل شعر + لمعة ناعمة
  ctx.fillStyle = 'rgba(0,0,0,.14)';
  ctx.beginPath(); ctx.ellipse(x, hy - headR * 0.18, headR * 0.96, headR * 0.3, 0, 0, Math.PI); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = headR * 0.08; ctx.beginPath(); ctx.arc(x - headR * 0.28, hy - headR * 0.52, headR * 0.42, Math.PI * 1.15, Math.PI * 1.6); ctx.stroke();
  // عيون أنمي طبيعية (متوسطة، خط رموش علوي)
  const ey = hy + headR * 0.12, ex = headR * 0.43, er = headR * 0.23;
  for (const s of [-1, 1]) {
    if (o.blink || o.old) {
      ctx.strokeStyle = '#4a3428'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x + s * ex, ey, er * 1.05, 0.12 * Math.PI, 0.88 * Math.PI); ctx.stroke();
      if (o.old) { ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x + s * (ex + er * 1.2), ey - er * 0.4); ctx.lineTo(x + s * (ex + er * 1.7), ey - er * 0.8); ctx.stroke(); }
      continue;
    }
    ctx.fillStyle = '#fff'; ellipse(ctx, x + s * ex, ey, er, er * 1.15); ctx.fill();
    const g = ctx.createLinearGradient(0, ey - er, 0, ey + er); g.addColorStop(0, o.eye); g.addColorStop(1, shade2(o.eye, 0.4));
    ctx.fillStyle = g; ellipse(ctx, x + s * ex, ey + er * 0.1, er * 0.62, er * 0.88); ctx.fill();
    ctx.fillStyle = '#241a14'; ellipse(ctx, x + s * ex, ey + er * 0.15, er * 0.3, er * 0.44); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.9)'; ellipse(ctx, x + s * ex - er * 0.2, ey - er * 0.25, er * 0.18, er * 0.18); ctx.fill();
    // خط الرموش العلوي
    ctx.strokeStyle = '#3a2a20'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(x + s * ex, ey + er * 0.15, er * 1.05, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    if (o.lashes) { ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x + s * (ex + er * 0.95), ey - er * 0.35); ctx.lineTo(x + s * (ex + er * 1.45), ey - er * 0.7); ctx.stroke(); }
  }
  // حواجب رفيعة
  ctx.strokeStyle = o.old ? '#9a948a' : o.hair; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(x - ex - er * 0.7, ey - er * 1.9); ctx.quadraticCurveTo(x - ex, ey - er * 2.3, x - ex + er * 0.7, ey - er * 1.95); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + ex - er * 0.7, ey - er * 1.95); ctx.quadraticCurveTo(x + ex, ey - er * 2.3, x + ex + er * 0.7, ey - er * 1.9); ctx.stroke();
  // نظارة (للتيتة)
  if (o.glasses) {
    ctx.strokeStyle = 'rgba(60,50,44,.85)'; ctx.lineWidth = 1.6;
    ellipse(ctx, x - ex, ey + er * 0.1, er * 1.25, er * 1.15); ctx.stroke();
    ellipse(ctx, x + ex, ey + er * 0.1, er * 1.25, er * 1.15); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - ex + er * 1.25, ey); ctx.lineTo(x + ex - er * 1.25, ey); ctx.stroke();
  }
  // خدود خفيفة + بق صغير
  ctx.fillStyle = 'rgba(232,124,100,.34)'; ellipse(ctx, x - headR * 0.52, ey + er * 1.6, headR * 0.14, headR * 0.09); ctx.fill(); ellipse(ctx, x + headR * 0.52, ey + er * 1.6, headR * 0.14, headR * 0.09); ctx.fill();
  ctx.strokeStyle = '#8a5a44'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(x, ey + er * 2.0, headR * 0.12, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  if (o.old) { ctx.strokeStyle = 'rgba(120,85,60,.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x - headR * 0.34, ey + er * 1.3, headR * 0.16, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke(); ctx.beginPath(); ctx.arc(x + headR * 0.34, ey + er * 1.3, headR * 0.16, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke(); }
  // طاقية شيف عالية / باندانا بعقدة
  if (o.hat === 'chef') {
    ctx.fillStyle = '#f4efe4'; rr(ctx, x - headR * 0.66, hy - headR * 2.0, headR * 1.32, headR * 1.15, 6); ctx.fill();
    ctx.fillStyle = 'rgba(120,100,80,.18)'; rr(ctx, x + headR * 0.2, hy - headR * 2.0, headR * 0.46, headR * 1.15, 5); ctx.fill();
    ctx.fillStyle = '#efe8da'; ellipse(ctx, x, hy - headR * 1.95, headR * 0.72, headR * 0.3); ctx.fill();
    ctx.fillStyle = '#e6ddcc'; rr(ctx, x - headR * 0.72, hy - headR * 0.95, headR * 1.44, headR * 0.26, 4); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.2; rr(ctx, x - headR * 0.66, hy - headR * 2.0, headR * 1.32, headR * 1.15, 6); ctx.stroke();
  }
  if (o.hat === 'band') {
    ctx.fillStyle = o.bandColor || '#b95f50';
    ctx.beginPath(); ctx.ellipse(x, hy - headR * 0.62, headR * 1.02, headR * 0.3, 0, Math.PI, TAU); ctx.fill();
    ctx.fillRect(x - headR * 1.02, hy - headR * 0.62, headR * 2.04, headR * 0.16);
    ellipse(ctx, x + headR * 0.85, hy - headR * 0.5, headR * 0.12, headR * 0.12); ctx.fill();
    ctx.fillStyle = '#b8c0c8'; rr(ctx, x - headR * 0.4, hy - headR * 0.7, headR * 0.8, headR * 0.34, 3); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1; rr(ctx, x - headR * 0.4, hy - headR * 0.7, headR * 0.8, headR * 0.34, 3); ctx.stroke();
    ctx.strokeStyle = '#5a6068'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x, hy - headR * 0.53, headR * 0.1, 0, TAU); ctx.moveTo(x - headR * 0.2, hy - headR * 0.53); ctx.lineTo(x + headR * 0.2, hy - headR * 0.53); ctx.stroke(); ctx.fillStyle = o.bandColor || '#b95f50';
    ctx.strokeStyle = shade2(o.bandColor || '#b95f50', 0.7); ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(x + headR * 0.9, hy - headR * 0.44); ctx.lineTo(x + headR * 1.15, hy - headR * 0.1); ctx.stroke();
  }
  ctx.restore();
}
const COOKS = [
  { name: 'كريم', hair: '#4a3a2e', hairStyle: 'short', eye: '#6a5a8a', outfit: '#f2ede2', apron: '#7a8a99', skin: '#efc9a3', hat: 'chef' },
  { name: 'سلمى', hair: '#6e4a34', hairStyle: 'twin', eye: '#4a6a4e', outfit: '#f2ede2', apron: '#b98a7a', skin: '#f2cfae', hat: 'band', bandColor: '#b95f50', lashes: true },
  { name: 'يوسف', hair: '#2e2a28', hairStyle: 'spiky', eye: '#7a5a2e', outfit: '#f2ede2', apron: '#7d9471', skin: '#e8bd94', hat: 'band', bandColor: '#5a7a9a' },
  { name: 'مريم', hair: '#5e4230', hairStyle: 'bun', eye: '#42556a', outfit: '#f2ede2', apron: '#c9a86a', skin: '#f2cfae', hat: 'band', bandColor: '#c9a04a', lashes: true },
];
const CUSTOMER_LOOKS = [
  { hair: '#3a322c', hairStyle: 'short', eye: '#5a4632', outfit: '#7a8fa8', skin: '#efc9a3' },
  { hair: '#5e4230', hairStyle: 'long', eye: '#4a5e46', outfit: '#b98a92', skin: '#f2cfae', lashes: true },
  { hair: '#2e2a28', hairStyle: 'bob', eye: '#42556a', outfit: '#8aa48e', skin: '#eac096', lashes: true },
  { hair: '#8a8a84', hairStyle: 'bun', eye: '#5a4a3a', outfit: '#c2a06a', skin: '#ecc49c', old: true, glasses: true },
  { hair: '#9a9a94', hairStyle: 'short', eye: '#4a4038', outfit: '#8a8272', skin: '#e8bd94', old: true },
  { hair: '#3e3128', hairStyle: 'spiky', eye: '#3a3a3a', outfit: '#a86a5e', skin: '#efc9a3' },
  { hair: '#5e4230', hairStyle: 'twin', eye: '#7a5a2e', outfit: '#9a8ab0', skin: '#f2cfae', lashes: true },
];


// رسمة طبق صغيرة حسب النوع — شكلها يفتح النفس
let silverOn = false;
function drawDishArt(ctx, art, x, y, s) {
  ctx.save(); ctx.translate(x, y);
  // ظل خفيف تحت الطبق
  ctx.fillStyle = 'rgba(60,40,20,.18)'; ellipse(ctx, 0, s * 0.5, s * 0.95, s * 0.28); ctx.fill();
  // طبق أبيض بحرف ملون
  ctx.fillStyle = '#fdfaf4'; ellipse(ctx, 0, 2, s, s * 0.62); ctx.fill();
  ctx.strokeStyle = silverOn ? '#aeb8c2' : '#c9502a'; ctx.lineWidth = silverOn ? 3 : 2; ctx.beginPath(); ctx.ellipse(0, 2, s * 0.92, s * 0.55, 0, 0, TAU); ctx.stroke();
  ctx.fillStyle = '#f4ecdc'; ellipse(ctx, 0, 2, s * 0.78, s * 0.44); ctx.fill();
  const gloss = (gx, gy, gr) => { ctx.fillStyle = 'rgba(255,255,255,.55)'; ellipse(ctx, gx, gy, gr, gr * 0.6); ctx.fill(); };
  if (art.k === 'bowl' || art.k === 'noodle') {
    // طبق عميق لامع
    const bg = ctx.createLinearGradient(0, -s * 0.3, 0, s * 0.9); bg.addColorStop(0, '#5a7a9a'); bg.addColorStop(1, '#3a5266');
    ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(-s * 0.8, 0); ctx.quadraticCurveTo(0, s * 1.15, s * 0.8, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6a8aaa'; ellipse(ctx, 0, -s * 0.05, s * 0.8, s * 0.32); ctx.fill();
    // الأكل
    shade(ctx, 0, -s * 0.1, s * 0.64, s * 0.28, art.sub, art.main);
    if (art.k === 'noodle') {
      // شعيرية ملفوفة
      ctx.strokeStyle = '#f0d898'; ctx.lineWidth = 2.4;
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(-s * 0.25 + i * s * 0.17, -s * 0.12, s * 0.1, Math.PI * 0.2, Math.PI * 1.3); ctx.stroke(); }
      // عيدان
      ctx.strokeStyle = '#a8763a'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(s * 0.3, -s * 0.75); ctx.lineTo(s * 0.5, -s * 0.05); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(s * 0.42, -s * 0.78); ctx.lineTo(s * 0.58, -s * 0.02); ctx.stroke();
    }
    // حاجات طافية
    ctx.fillStyle = art.top; for (let i = 0; i < 4; i++) { ellipse(ctx, Math.cos(i * 2.4) * s * 0.3, -s * 0.12 + Math.sin(i * 3.1) * s * 0.08, s * 0.08, s * 0.05); ctx.fill(); }
    gloss(-s * 0.3, -s * 0.2, s * 0.12);
  } else if (art.k === 'rolls') {
    for (let i = -1; i <= 1; i++) {
      shade(ctx, i * s * 0.44, -s * 0.02, s * 0.26, s * 0.22, art.sub, art.main);
      ctx.strokeStyle = 'rgba(90,50,20,.35)'; ctx.lineWidth = 1.2; ellipse(ctx, i * s * 0.44, -s * 0.02, s * 0.26, s * 0.22); ctx.stroke();
      ctx.fillStyle = art.top; ellipse(ctx, i * s * 0.44, -s * 0.08, s * 0.11, s * 0.08); ctx.fill();
      gloss(i * s * 0.44 - s * 0.08, -s * 0.14, s * 0.07);
    }
    // صوص
    ctx.strokeStyle = '#a83a2a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-s * 0.6, s * 0.12); ctx.quadraticCurveTo(0, s * 0.3, s * 0.6, s * 0.1); ctx.stroke();
  } else if (art.k === 'cake') {
    ctx.fillStyle = 'rgba(60,40,20,.15)'; ellipse(ctx, 0, s * 0.18, s * 0.6, s * 0.14); ctx.fill();
    shade(ctx, 0, -s * 0.02, s * 0.5, s * 0.2, art.sub, art.main);
    ctx.fillStyle = art.top; rr(ctx, -s * 0.5, -s * 0.14, s * 1.0, s * 0.09, s * 0.04); ctx.fill();
    shade(ctx, 0, -s * 0.3, s * 0.5, s * 0.18, art.sub, art.main);
    ctx.fillStyle = art.top; ellipse(ctx, 0, -s * 0.44, s * 0.5, s * 0.1); ctx.fill();
    ctx.fillStyle = '#d83a4a'; ellipse(ctx, s * 0.08, -s * 0.56, s * 0.1, s * 0.1); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.6)'; ellipse(ctx, s * 0.05, -s * 0.6, s * 0.03, s * 0.025); ctx.fill();
  } else if (art.k === 'cup') {
    const hot = art.hot;
    if (hot) { // كوباية بإيد
      shade(ctx, 0, -s * 0.12, s * 0.36, s * 0.3, art.sub, art.main);
      ctx.strokeStyle = '#c9a888'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(s * 0.36, -s * 0.1, s * 0.13, -1.4, 1.4); ctx.stroke();
      ctx.fillStyle = art.top; ellipse(ctx, 0, -s * 0.26, s * 0.3, s * 0.1); ctx.fill();
    } else { // كباية طويلة بقشة وتلج
      ctx.fillStyle = 'rgba(235,245,250,.9)'; ctx.beginPath(); ctx.moveTo(-s * 0.3, -s * 0.62); ctx.lineTo(s * 0.3, -s * 0.62); ctx.lineTo(s * 0.22, s * 0.2); ctx.lineTo(-s * 0.22, s * 0.2); ctx.closePath(); ctx.fill();
      const lg = ctx.createLinearGradient(0, -s * 0.45, 0, s * 0.2); lg.addColorStop(0, art.sub); lg.addColorStop(1, art.main);
      ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(-s * 0.27, -s * 0.46); ctx.lineTo(s * 0.27, -s * 0.46); ctx.lineTo(s * 0.21, s * 0.17); ctx.lineTo(-s * 0.21, s * 0.17); ctx.closePath(); ctx.fill();
      ctx.fillStyle = art.top; ellipse(ctx, 0, -s * 0.46, s * 0.27, s * 0.07); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(-s * 0.18, -s * 0.4, s * 0.08, s * 0.5);
      ctx.strokeStyle = '#e8503c'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(s * 0.06, -s * 0.2); ctx.lineTo(s * 0.18, -s * 0.85); ctx.stroke();
    }
  } else {
    // طبق سادة: كومة أكل بلمعة
    shade(ctx, 0, -s * 0.06, s * 0.62, s * 0.36, art.sub, art.main);
    ctx.strokeStyle = 'rgba(90,50,20,.25)'; ctx.lineWidth = 1.2; ellipse(ctx, 0, -s * 0.06, s * 0.62, s * 0.36); ctx.stroke();
    ctx.fillStyle = art.top; for (let i = 0; i < 6; i++) { ellipse(ctx, Math.cos(i * 2.1) * s * 0.3, -s * 0.12 + Math.sin(i * 2.7) * s * 0.12, s * 0.075, s * 0.055); ctx.fill(); }
    // بقدونس/جرنيتش
    ctx.fillStyle = '#4f8a34'; for (let i = 0; i < 3; i++) { ellipse(ctx, Math.cos(i * 2.9 + 1) * s * 0.34, -s * 0.02 + Math.sin(i * 2.2) * s * 0.14, s * 0.05, s * 0.035); ctx.fill(); }
    gloss(-s * 0.24, -s * 0.22, s * 0.14); gloss(s * 0.15, -s * 0.05, s * 0.06);
  }
  // بخار
  ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-s * 0.2, -s * 0.5); ctx.quadraticCurveTo(-s * 0.36, -s * 0.75, -s * 0.14, -s * 0.95); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(s * 0.26, -s * 0.45); ctx.quadraticCurveTo(s * 0.42, -s * 0.7, s * 0.2, -s * 0.9); ctx.stroke();
  // لمعة نجمة
  ctx.fillStyle = 'rgba(255,255,255,.8)';
  ctx.beginPath(); ctx.moveTo(s * 0.55, -s * 0.55); ctx.lineTo(s * 0.6, -s * 0.42); ctx.lineTo(s * 0.72, -s * 0.38); ctx.lineTo(s * 0.6, -s * 0.32); ctx.lineTo(s * 0.55, -s * 0.2); ctx.lineTo(s * 0.5, -s * 0.32); ctx.lineTo(s * 0.38, -s * 0.38); ctx.lineTo(s * 0.5, -s * 0.42); ctx.closePath(); ctx.fill();
  ctx.restore();
}

// ---------- أبعاد الشاشة ----------
const W = 640, H = 1248;
const HALL = { x: 12, y: 66, w: 616, h: 634 };
const KITCHEN = { x: 12, y: 120, w: 616, h: 430 };
const SIDE = { x: 12, y: 620, w: 616, h: 340 };
const WASH = { x: 12, y: 1000, w: 616, h: 164 };
const KF = 6; // دور المطبخ
const ELEV = { x: 544, y: 246, w: 80, h: 128 };
const ELEV_PT = { x: ELEV.x + ELEV.w / 2, y: ELEV.y + ELEV.h + 34 };
const NAVY = 1164; // بداية شريط التنقل
const NAV = [
  { id: 'food', name: 'الأكل', icon: '🍽' },
  { id: 'kitchen', name: 'المطبخ', icon: '🍳' },
  { id: 'hall', name: 'الصالة', icon: '🪑' },
  { id: 'staff', name: 'الطاقم', icon: '🧑‍🍳' },
  { id: 'garden', name: 'المزرعة', icon: '🌿' },
  { id: 'store', name: 'المخزن', icon: '📦' },
  { id: 'quests', name: 'المهمات', icon: '🎯' },
];
// أنماط الديكور (تتشال/تتبدل من تاب الصالة)
const DECOS = {
  wall: [{ n: 'حيطة دافية', c: '#dcbd92', c2: '#c4a074', price: 0 }, { n: 'حيطة خضرا', c: '#9fae8a', c2: '#86977a', price: 350 }, { n: 'حيطة مودرن', c: '#b8bfc9', c2: '#9aa3b0', price: 800 }],
  floor: [{ n: 'أرضية كلاسيك', c: '#cfa87a', c2: '#b28e62', price: 0 }, { n: 'أرضية خشب', c: '#b3804f', c2: '#98683c', price: 400 }, { n: 'سيراميك مودرن', c: '#cfd4d8', c2: '#b6bcc2', price: 900 }],
  cloth: [{ n: 'مفارش حمرا', c: '#c94f4f', price: 0 }, { n: 'مفارش زرقا', c: '#4f6ac9', price: 300 }, { n: 'مفارش دهبي', c: '#d9a040', price: 700 }],
};

// ---------- رسم المشهد ----------
function drawHall(ctx, st, rt, t) {
  const wall = DECOS.wall[st.deco.wall], floor = DECOS.floor[st.deco.floor], cloth = DECOS.cloth[st.deco.cloth];
  const vip = rt.floor >= 1 && rt.floor !== KF; const FL = FLOORS[rt.floor] || FLOORS[1];
  const stg = stageOf(st), sty = STAGES[stg - 1].wall;
  const wallC = vip ? FL.wall : (sty && !st.deco.wall ? sty[0] : wall.c), wallC2 = vip ? FL.wall2 : (sty && !st.deco.wall ? sty[1] : wall.c2);
  const floorC = vip ? FL.floor : (sty && !st.deco.floor ? sty[2] : floor.c), floorC2 = vip ? FL.floor2 : (sty && !st.deco.floor ? sty[3] : floor.c2);
  const clothC = vip ? FL.cloth : cloth.c;
  const scroll = vip ? 0 : rt.hallScroll;
  // حيطة ثابتة فوق + ورق حيطة بخطوط خفيفة + كورنيش
  ctx.fillStyle = wallC; ctx.fillRect(HALL.x, HALL.y, HALL.w, 80);
  ctx.fillStyle = 'rgba(255,244,220,.07)';
  for (let wx = HALL.x + 10; wx < HALL.x + HALL.w; wx += 26) ctx.fillRect(wx, HALL.y, 4, 70);
  const wg0 = ctx.createLinearGradient(0, HALL.y + 58, 0, HALL.y + 80);
  wg0.addColorStop(0, 'rgba(122,82,42,0)'); wg0.addColorStop(1, 'rgba(122,82,42,.30)');
  ctx.fillStyle = wg0; ctx.fillRect(HALL.x, HALL.y + 58, HALL.w, 22);
  ctx.fillStyle = wallC2; ctx.fillRect(HALL.x, HALL.y + 72, HALL.w, 8);
  // ديكورات الحيطة: مروحة، تليفزيون، تليفون، قايمة معلقة
  ctx.save(); ctx.translate(88, HALL.y + 40);
  ctx.fillStyle = '#7a5a3a'; ellipse(ctx, 0, 0, 6, 6); ctx.fill();
  ctx.fillStyle = vip ? '#e8bc62' : '#d89a54';
  for (let b = 0; b < 3; b++) { const a = t * 3 + b * TAU / 3; ctx.save(); ctx.rotate(a); ellipse(ctx, 0, -14, 5, 14); ctx.fill(); ctx.restore(); }
  ctx.restore();
  ctx.fillStyle = vip ? '#3a2a3e' : '#6a4a2e'; rr(ctx, 180, HALL.y + 10, 64, 46, 4); ctx.fill();
  ctx.fillStyle = vip ? '#2a3a2e' : '#3a4a3a'; rr(ctx, 186, HALL.y + 16, 52, 34, 3); ctx.fill();
  ctx.fillStyle = vip ? 'rgba(240,210,120,.4)' : 'rgba(140,220,180,.35)'; rr(ctx, 190, HALL.y + 20, 20, 10, 2); ctx.fill();
  ctx.fillStyle = '#2a2a2e'; rr(ctx, 268, HALL.y + 22, 34, 26, 4); ctx.fill(); ctx.fillStyle = vip ? '#c9a04a' : '#c94f4f'; ellipse(ctx, 285, HALL.y + 28, 9, 6); ctx.fill();
  for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? '#e8d8a0' : '#f0e2b8'; rr(ctx, 330 + i * 44, HALL.y + 8, 34, 50, 2); ctx.fill(); ctx.fillStyle = vip ? '#6a4a7a' : '#8a5a2a'; ctx.fillRect(335 + i * 44, HALL.y + 18, 24, 3); ctx.fillRect(335 + i * 44, HALL.y + 26, 18, 3); ctx.fillRect(335 + i * 44, HALL.y + 34, 22, 3); }
  // ديكور المراحل
  if (!vip) {
    if (stg >= 2) { for (let i = 0; i < 24; i++) { const bx2 = HALL.x + 10 + i * 26, by2 = HALL.y + 4 + Math.abs(Math.sin(i * 0.5)) * 8; ctx.strokeStyle = 'rgba(60,40,20,.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(bx2, HALL.y); ctx.lineTo(bx2, by2); ctx.stroke(); const on = (Math.floor(t * 1.5) + i) % 3; ctx.fillStyle = ['#ffd24a', '#ff8a6a', '#8ad8ff'][(i + (on === 0 ? 1 : 0)) % 3]; ctx.globalAlpha = on === 0 ? 1 : 0.7; ellipse(ctx, bx2, by2 + 3, 4, 4); ctx.fill(); ctx.globalAlpha = 1; } }
    if (stg >= 3) [HALL.x + 26, HALL.x + HALL.w - 26].forEach(px => { ctx.fillStyle = '#a8663a'; rr(ctx, px - 12, HALL.y + 58, 24, 18, 3); ctx.fill(); ctx.fillStyle = '#4f8a3a'; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.ellipse(px + (k - 2) * 6, HALL.y + 50 - (k % 2) * 6, 5, 11, (k - 2) * 0.3, 0, TAU); ctx.fill(); } if (stg >= 6) { ctx.fillStyle = '#e85a7a'; ellipse(ctx, px, HALL.y + 40, 4, 4); ctx.fill(); } });
    if (stg >= 5) { ctx.fillStyle = '#d8b04a'; ctx.fillRect(HALL.x, HALL.y + 70, HALL.w, 3); }
    if (stg >= 4) { ctx.fillStyle = '#c94f4f'; ctx.fillRect(HALL.x + 120, HALL.y + 4, 3, 14); rr(ctx, HALL.x + 112, HALL.y + 18, 20, 26, 5); ctx.fill(); ctx.fillStyle = '#ffd24a'; ellipse(ctx, HALL.x + 122, HALL.y + 31, 4, 6); ctx.fill(); }
    if (stg >= 7) { ctx.strokeStyle = '#d8b04a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(310, HALL.y); ctx.lineTo(310, HALL.y + 22); ctx.stroke(); ctx.fillStyle = '#d8b04a'; ctx.beginPath(); ctx.moveTo(290, HALL.y + 22); ctx.lineTo(330, HALL.y + 22); ctx.lineTo(320, HALL.y + 40); ctx.lineTo(300, HALL.y + 40); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#fff3b0'; for (let k = 0; k < 3; k++) { ellipse(ctx, 300 + k * 10, HALL.y + 46, 3, 3); ctx.fill(); } }
    if (stg >= 9) { ctx.fillStyle = '#d8b04a'; for (let k = 0; k < 4; k++) { rr(ctx, HALL.x + 8 + k * 6, HALL.y + 74 - k, 3, 4 + k, 1); ctx.fill(); } txt(ctx, '⭐'.repeat(Math.min(5, stg - 7)), HALL.x + 70, HALL.y + 66, 11, '#ffd24a'); }
  }
  if (rt.floor === 4) {
    ctx.fillStyle = '#4a1220'; ctx.fillRect(HALL.x, HALL.y, HALL.w, 80);
    ctx.fillStyle = '#7a2a3a'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(HALL.x + i * 24, HALL.y); ctx.lineTo(HALL.x + i * 24 + 22, HALL.y); ctx.lineTo(HALL.x + i * 24 + 14, HALL.y + 78); ctx.lineTo(HALL.x + i * 24 + 4, HALL.y + 78); ctx.fill(); ctx.beginPath(); ctx.moveTo(HALL.x + HALL.w - i * 24, HALL.y); ctx.lineTo(HALL.x + HALL.w - i * 24 - 22, HALL.y); ctx.lineTo(HALL.x + HALL.w - i * 24 - 14, HALL.y + 78); ctx.lineTo(HALL.x + HALL.w - i * 24 - 4, HALL.y + 78); ctx.fill(); }
    ctx.fillStyle = '#c9a04a'; ctx.fillRect(HALL.x, HALL.y + 76, HALL.w, 4);
    for (let i = 0; i < 20; i++) { const on = (Math.floor(t * 2) + i) % 3 !== 0; ctx.fillStyle = on ? '#ffd24a' : '#a8782a'; ellipse(ctx, HALL.x + 16 + i * 31, HALL.y + 70, 4, 4); ctx.fill(); }
  }
  if (rt.floor === 7) {
    ctx.fillStyle = '#241f30'; ctx.fillRect(HALL.x, HALL.y, HALL.w, 80);
    ctx.fillStyle = '#151220'; ctx.fillRect(HALL.x, HALL.y + 16, HALL.w, 48);
    for (let i = 0; i < 10; i++) {
      const fx = HALL.x + 8 + i * 62;
      ctx.fillStyle = 'hsl(' + ((i * 40 + Math.floor(t * 2) * 30) % 360) + ',45%,40%)'; rr(ctx, fx, HALL.y + 24, 50, 32, 3); ctx.fill();
      ctx.fillStyle = '#e8e2d0';
      for (let k = 0; k < 3; k++) { ctx.fillRect(fx + 6 + k * 16, HALL.y + 19, 6, 4); ctx.fillRect(fx + 6 + k * 16, HALL.y + 57, 6, 4); }
    }
  }
  // لافتة الدور
  if (openFloors(st).length > 1) { ctx.fillStyle = vip ? '#c9a04a' : 'rgba(90,58,30,.55)'; rr(ctx, W / 2 - 90, HALL.y + 6, 180, 26, 13); ctx.fill(); txt(ctx, vip ? FL.name : '🍽 الدور الأول • الصالة', W / 2, HALL.y + 20, 14, vip ? '#3a2a1e' : '#f0e2c8'); }
  // الأرضية + الترابيزات (بتسكرول في الدور الأرضي)
  ctx.save();
  ctx.beginPath(); ctx.rect(HALL.x, HALL.y + 80, HALL.w, NAVY - HALL.y - 80); ctx.clip();
  ctx.translate(0, -scroll);
  const contentH = NAVY - HALL.y - 80 + 40;
  ctx.fillStyle = floorC; ctx.fillRect(HALL.x, HALL.y + 80, HALL.w, contentH);
  ctx.strokeStyle = floorC2; ctx.lineWidth = 1;
  for (let py = HALL.y + 80, row = 0; py < HALL.y + 80 + contentH; py += 26, row++) {
    ctx.beginPath(); ctx.moveTo(HALL.x, py); ctx.lineTo(HALL.x + HALL.w, py); ctx.stroke();
    for (let sx2 = HALL.x + (row % 2) * 62 + 30; sx2 < HALL.x + HALL.w; sx2 += 124) { ctx.beginPath(); ctx.moveTo(sx2, py); ctx.lineTo(sx2, py + 26); ctx.stroke(); }
  }
  // أماكن فاضية في وضع الحطّ/النقل
  if (rt.placeMode && !vip) {
    if (rt.placeMode.kind === 'movePick') {
      for (const tb of st.tables) { ctx.strokeStyle = 'rgba(240,200,80,.9)'; ctx.lineWidth = 3 + Math.sin(t * 6) * 1.2; rr(ctx, tb.x - 80, tb.y - 50, 160, 110, 10); ctx.stroke(); }
    } else {
      for (let s2 = 0; s2 < slotsCount(st); s2++) {
        if (st.tableSlots.includes(s2)) continue;
        const pos = tablePos(s2, Math.ceil(slotsCount(st) / 2));
        ctx.strokeStyle = 'rgba(122,182,72,' + (0.6 + Math.sin(t * 6) * 0.3) + ')'; ctx.lineWidth = 3; ctx.setLineDash([8, 6]);
        rr(ctx, pos.x - 80, pos.y - 50, 160, 110, 10); ctx.stroke(); ctx.setLineDash([]);
        txt(ctx, '➕', pos.x, pos.y + 8, 26, '#7ab648');
      }
    }
  }
  if (rt.floor === 5) drawRooms(ctx, t, tablesOn(st, 5).length);
  floorTables(st, rt).forEach(tb => drawTable(ctx, tb, clothC, t, st.shape));
  if (rt.floor === 0 && st.up.pet && rt.pet) drawPet(ctx, rt.pet, t);
  ctx.restore();
  if (rt.floor === 4) drawStage(ctx, st, rt, t);
  if (rt.floor === 7) drawCinema(ctx, st, rt, t);
  // باب المدخل ثابت + لافتة المطعم المعلقة فوقه (فوق الأرضية عشان متتغطيش)
  ctx.fillStyle = vip ? '#b08a5e' : '#8a5f3a'; rr(ctx, 16, 268, 54, 108, 4); ctx.fill(); ctx.fillStyle = vip ? '#c4a276' : '#a87548'; rr(ctx, 22, 274, 42, 96, 3); ctx.fill(); ctx.fillStyle = '#d8c9a0'; ellipse(ctx, 54, 324, 4, 4); ctx.fill();
  const nameW = Math.min(210, Math.max(140, String(st.name).length * 11 + 30));
  ctx.fillStyle = '#6a4a2e'; rr(ctx, 14, 226, nameW, 36, 8); ctx.fill();
  ctx.strokeStyle = '#4a3018'; ctx.lineWidth = 3; rr(ctx, 14, 226, nameW, 36, 8); ctx.stroke();
  ctx.fillStyle = '#4a3018'; ctx.fillRect(24, 218, 4, 8); ctx.fillRect(14 + nameW - 28, 218, 4, 8);
  txt(ctx, '🍽 ' + st.name, 14 + nameW / 2, 244, 15, '#ffe898');
  // لوحة التقييمات على حيطة الصالة
  if (st.up.reviews && rt.floor === 0) {
    const bx = 590, by = 186;
    ctx.fillStyle = '#a8763e'; rr(ctx, bx - 36, by - 30, 72, 62, 4); ctx.fill();
    ctx.fillStyle = '#d9b98a'; rr(ctx, bx - 31, by - 25, 62, 52, 2); ctx.fill();
    ctx.fillStyle = '#f6f0e0'; rr(ctx, bx - 24, by - 18, 20, 26, 2); ctx.fill();
    ctx.save(); ctx.translate(bx + 4, by - 14); ctx.rotate(0.12); ctx.fillStyle = '#fdf6e4'; rr(ctx, 0, 0, 20, 26, 2); ctx.fill(); ctx.fillStyle = '#e8a030'; ctx.fillRect(3, 5, 14, 3); ctx.fillRect(3, 11, 10, 2); ctx.fillRect(3, 16, 12, 2); ctx.restore();
    const avg = st.reviews && st.reviews.length ? st.reviews.reduce((a2, r) => a2 + r.s, 0) / st.reviews.length : 0;
    txt(ctx, '⭐ ' + (avg ? avg.toFixed(1) : '—'), bx, by + 46, 13, '#ffd24a');
    rt._revRect = { x: bx - 40, y: by - 34, w: 80, h: 96 };
  } else rt._revRect = null;
  // شريط ذكريات الزباين + زرار الكاميرا في كل الأدوار
  if (st.up.camera && rt.floor !== KF) {
    const phs = (st.photos || []).filter(ph => ph.f === rt.floor).slice(-7);
    rt._photoRects = [];
    txt(ctx, '📸 ذكريات الزباين', 20, 1124, 12, 'rgba(255,240,200,.85)', 'left');
    phs.forEach((ph, i) => {
      const fx = 128 + i * 62, fy = 1096;
      ctx.fillStyle = '#8a5a30'; rr(ctx, fx, fy, 52, 58, 3); ctx.fill();
      ctx.fillStyle = '#f6ead2'; rr(ctx, fx + 4, fy + 4, 44, 48, 2); ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.rect(fx + 4, fy + 4, 44, 48); ctx.clip(); drawChibi(ctx, fx + 26, fy + 52, 46, ph.look); ctx.restore();
      rt._photoRects.push({ x: fx, y: fy, w: 52, h: 58, ph });
    });
    const cb = { x: 560, y: 1092, w: 60, h: 60 };
    ctx.fillStyle = 'rgba(42,32,48,.9)'; ellipse(ctx, cb.x + 30, cb.y + 30, 29, 29); ctx.fill();
    ctx.fillStyle = '#6a5a78'; rr(ctx, cb.x + 10, cb.y + 18, 40, 26, 6); ctx.fill();
    ctx.fillStyle = '#8ad8ff'; ellipse(ctx, cb.x + 30, cb.y + 31, 8, 8); ctx.fill();
    ctx.fillStyle = '#fff'; ellipse(ctx, cb.x + 30, cb.y + 31, 3, 3); ctx.fill();
    ctx.fillStyle = '#ffd24a'; ellipse(ctx, cb.x + 44, cb.y + 20, 3, 3); ctx.fill();
    rt._camRect = cb;
  } else { rt._camRect = null; rt._photoRects = null; }
  // سكرول بار + سهم تحت
  const ms = hallMaxScroll(st);
  if (!vip && ms > 0) {
    const tr = { x: HALL.x + HALL.w - 10, y: HALL.y + 88, h: HALL.h - 96 };
    ctx.fillStyle = 'rgba(60,40,20,.25)'; rr(ctx, tr.x, tr.y, 6, tr.h, 3); ctx.fill();
    const th = Math.max(30, tr.h * (HALL.h - 80) / ((HALL.h - 80) + ms));
    ctx.fillStyle = 'rgba(90,58,30,.7)'; rr(ctx, tr.x, tr.y + (tr.h - th) * (scroll / ms), 6, th, 3); ctx.fill();
    if (scroll < ms - 4) txt(ctx, '⇩', W / 2, HALL.y + HALL.h - 12 + Math.sin(t * 4) * 3, 20, 'rgba(90,58,30,.65)');
  }
  // التنقل بين الأدوار بالسحب فوق/تحت — من غير أزرار
  rt._stairsUp = null; rt._stairsDown = null;
  { const fl = openFloors(st), ix = fl.indexOf(rt.floor);
    const nm2 = f2 => f2 === KF ? 'الأرضي 🍳' : f2 === 0 ? 'الأول' : f2 === 4 ? 'المسرح' : f2 === 5 ? 'الغرف' : f2 === 7 ? 'السينما' : 'VIP ' + an(f2);
    ctx.fillStyle = 'rgba(28,24,20,.5)'; rr(ctx, W / 2 - 120, HALL.y + 38, 240, 20, 10); ctx.fill();
    txt(ctx, (ix > 0 ? '⇩ ' + nm2(fl[ix - 1]) + '  •  ' : '') + 'اسحبي للتنقل' + (ix < fl.length - 1 ? '  •  ⇧ ' + nm2(fl[ix + 1]) : ''), W / 2, HALL.y + 49, 11, '#f0e2c8'); }
  // بانر وضع الحطّ
  if (rt.placeMode) {
    ctx.fillStyle = 'rgba(28,24,20,.85)'; rr(ctx, W / 2 - 280, 96, 560, 34, 12); ctx.fill();
    const msg = rt.placeMode.kind === 'new' ? 'دوسي على مكان فاضي عشان تحطي الترابيزة الجديدة' : rt.placeMode.kind === 'movePick' ? 'دوسي على الترابيزة اللي عايزة تحركيها' : 'دوسي على المكان الجديد';
    txt(ctx, msg, W / 2, 114, 15, '#ffe898');
    if (rt.placeMode.kind !== 'new') {
      ctx.fillStyle = '#c94f4f'; rr(ctx, W / 2 + 292, 96, 34, 34, 10); ctx.fill(); txt(ctx, '✕', W / 2 + 309, 115, 16, '#fff');
      rt._cancelRect = { x: W / 2 + 292, y: 96, w: 34, h: 34 };
    } else rt._cancelRect = null;
  } else rt._cancelRect = null;
}
function drawSideChair(ctx, cx, cy, clothC, dir) {
  ctx.fillStyle = '#74422e'; ctx.fillRect(cx - 10, cy + 8, 4, 12); ctx.fillRect(cx + 6, cy + 8, 4, 12);
  ctx.fillStyle = '#9a4c36'; rr(ctx, cx - 13, cy - 10, 26, 20, 3); ctx.fill();
  ctx.fillStyle = clothC; rr(ctx, cx - 10, cy - 7, 20, 14, 2); ctx.fill();
  ctx.fillStyle = '#9a4c36'; rr(ctx, cx + (dir === 1 ? -19 : 13), cy - 20, 6, 32, 2); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 1; rr(ctx, cx - 13, cy - 10, 26, 20, 3); ctx.stroke();
}
function drawVase(ctx, x, y) {
  ctx.strokeStyle = '#3a6a3a'; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
  for (const a of [-0.55, 0, 0.55]) { ctx.beginPath(); ctx.moveTo(x, y - 4); ctx.quadraticCurveTo(x + a * 9, y - 11, x + a * 13, y - 15); ctx.stroke(); }
  const cols = ['#e86a8a', '#f0d060', '#f0f0f4'];
  [-12, 0, 12].forEach((dx, i) => { ctx.fillStyle = cols[i]; ellipse(ctx, x + dx * 0.92, y - 16 - (i === 1 ? 3 : 0), 3.6, 3.6); ctx.fill(); ctx.strokeStyle = 'rgba(74,44,28,.4)'; ctx.lineWidth = 0.6; ellipse(ctx, x + dx * 0.92, y - 16 - (i === 1 ? 3 : 0), 3.6, 3.6); ctx.stroke(); });
  ctx.fillStyle = '#4a6a8a';
  ctx.beginPath(); ctx.moveTo(x - 5, y - 5); ctx.lineTo(x + 5, y - 5); ctx.lineTo(x + 3.5, y + 6); ctx.lineTo(x - 3.5, y + 6); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 0.9; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(x - 3, y - 3, 2, 7);
}
function drawRooms(ctx, t, n) {
    for (let i = 0; i < n; i++) {
      const R0 = ROOM_POS(i, n), rx = R0.rx, ry = R0.ry, rw = R0.rw, rh = R0.rh;
      ctx.fillStyle = '#d9cdb8'; ctx.fillRect(rx, ry, rw, rh); ctx.fillStyle = '#4a3a52'; ctx.fillRect(rx, ry, rw, 70); ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fillRect(rx, ry + 70, rw, 6);
      // الحيطان
      ctx.fillStyle = '#2e2a3a'; ctx.fillRect(rx - 6, ry - 6, rw + 12, 10); ctx.fillRect(rx - 6, ry - 6, 8, rh + 12); ctx.fillRect(rx + rw - 2, ry - 6, 8, rh + 12);
      const dw = 70, dx = rx + rw / 2 - dw / 2;
      ctx.fillRect(rx - 6, ry + rh - 2, dx - rx + 6, 8); ctx.fillRect(dx + dw, ry + rh - 2, rx + rw - dx - dw + 6, 8);
      // باب مقفول بإزاز صغير
      ctx.fillStyle = '#7a4a2a'; rr(ctx, dx + 4, ry + rh - 16, dw - 8, 20, 4); ctx.fill(); ctx.fillStyle = 'rgba(190,225,240,.55)'; rr(ctx, dx + 14, ry + rh - 12, dw - 28, 10, 2); ctx.fill();
      ctx.fillStyle = '#e8c048'; ellipse(ctx, dx + dw - 12, ry + rh - 4, 3, 3); ctx.fill();
      txt(ctx, '🔒 غرفة ' + an(i + 1), rx + rw / 2, ry + rh + 16, 12, 'rgba(255,240,200,.9)');
      // الشاشة على الحيطة اللي ورا
      const sw = 150, sh = 56, sx = rx + rw / 2 - sw / 2, sy = ry + 8;
      ctx.fillStyle = '#15151c'; rr(ctx, sx - 4, sy - 4, sw + 8, sh + 8, 6); ctx.fill();
      const hue = (i * 70 + t * 40) % 360;
      const gg = ctx.createLinearGradient(sx, sy, sx + sw, sy + sh); gg.addColorStop(0, 'hsl(' + hue + ',70%,45%)'); gg.addColorStop(1, 'hsl(' + ((hue + 80) % 360) + ',70%,35%)');
      ctx.fillStyle = gg; rr(ctx, sx, sy, sw, sh, 3); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.75)'; for (let k = 0; k < 5; k++) { const bh = 8 + (Math.sin(t * 3 + k * 1.7 + i) + 1) * 11; ctx.fillRect(sx + 14 + k * 20, sy + sh - 4 - bh, 12, bh); }
      ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + 40, sy); ctx.lineTo(sx + 12, sy + sh); ctx.lineTo(sx, sy + sh); ctx.fill();
      ctx.fillStyle = '#3a3a44'; ctx.fillRect(sx + sw / 2 - 12, sy + sh + 4, 24, 4);
    }
}
// فنانين المسرح — شخصيات أصلية بتشتغلها من تاب الطاقم
const PERFORMER_LOOKS = [
  { name: 'ليلى', role: 'مطربة', mic: true, hair: '#3a1e1e', hairStyle: 'long', eye: '#5a3a2a', outfit: '#d94f7a', skin: '#f2cfae', lashes: true },
  { name: 'زين', role: 'ممثل', hat: true, hair: '#1e1e24', hairStyle: 'spiky', eye: '#3a3a3a', outfit: '#2e4a7a', skin: '#c98a5a' },
  { name: 'نور', role: 'راقصة', hair: '#5e4230', hairStyle: 'twin', eye: '#42556a', outfit: '#e6bd62', skin: '#ecc49c', lashes: true },
];
function drawStage(ctx, st, rt, t) {
  const n = Math.min(3, (st.up && st.up.performer) || 0);
  const sx = 100, sw = 440, top = 150, deckY = 240;
  // خلفية مرسومة: سما بليل ونجوم وقمر وعمارات
  const bg = ctx.createLinearGradient(0, top, 0, deckY); bg.addColorStop(0, '#2c2a4a'); bg.addColorStop(1, '#5a4a72');
  ctx.fillStyle = bg; rr(ctx, 140, top, 360, deckY - top, 6); ctx.fill();
  ctx.fillStyle = '#ffe898'; ellipse(ctx, 420, top + 28, 13, 13); ctx.fill();
  ctx.fillStyle = '#f4e9c0'; ellipse(ctx, 414, top + 24, 10, 10); ctx.fill();
  for (let i = 0; i < 8; i++) { const tw = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.7); ctx.globalAlpha = 0.35 + tw * 0.6; ctx.fillStyle = '#fff2c8'; ellipse(ctx, 160 + (i * 47) % 300, top + 12 + (i * 23) % 52, 2, 2); ctx.fill(); }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#3a2a44';
  for (let i = 0; i < 5; i++) { const bx = 150 + i * 72; ctx.fillRect(bx, deckY - 24 - (i % 3) * 9, 42, 24 + (i % 3) * 9); }
  // سبوت لايت من فوق
  for (const sp2 of [[176, 1], [464, -1]]) {
    const lx = sp2[0], dir = sp2[1];
    ctx.save(); ctx.globalAlpha = 0.15 + 0.04 * Math.sin(t * 5);
    ctx.fillStyle = '#ffe9a0';
    ctx.beginPath(); ctx.moveTo(lx, 146); ctx.lineTo(lx + dir * 36 - 58, deckY); ctx.lineTo(lx + dir * 36 + 58, deckY); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#3a3442'; rr(ctx, lx - 10, 138, 20, 14, 3); ctx.fill();
  }
  // ستائر جانبية
  for (const cx of [96, 500]) {
    ctx.fillStyle = '#7a2a3a'; rr(ctx, cx, 146, 44, 128, 8); ctx.fill();
    ctx.fillStyle = '#5e1e2c';
    for (let i = 0; i < 4; i++) ctx.fillRect(cx + 5 + i * 11, 150, 5, 120);
    ctx.fillStyle = '#c9a04a'; ctx.fillRect(cx, 146, 44, 6);
    ctx.fillStyle = '#c9a04a'; ellipse(ctx, cx + 22, 268, 12, 6); ctx.fill();
  }
  // خشبة المسرح
  ctx.fillStyle = '#a8763e'; rr(ctx, sx, deckY, sw, 20, 4); ctx.fill();
  ctx.fillStyle = '#8a5e30'; ctx.fillRect(sx, deckY + 20, sw, 26);
  ctx.strokeStyle = 'rgba(60,40,20,.4)'; ctx.lineWidth = 1;
  for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(sx + 14 + i * 46, deckY + 2); ctx.lineTo(sx + 14 + i * 46, deckY + 18); ctx.stroke(); }
  // نور الخشبة
  for (let i = 0; i < 8; i++) { ctx.fillStyle = '#3a2a1e'; ellipse(ctx, sx + 36 + i * 52, deckY + 24, 6, 5); ctx.fill(); ctx.fillStyle = 'rgba(255,220,140,.95)'; ellipse(ctx, sx + 36 + i * 52, deckY + 23, 3, 3); ctx.fill(); }
  // العرض
  if (n === 0) {
    drawChibi(ctx, W / 2 + Math.sin(t * 2) * 30, deckY + 2, 74, { hair: '#3a1e1e', hairStyle: 'long', eye: '#5a3a2a', outfit: '#d94f7a', skin: '#f2cfae', lashes: true, blink: t % 4 < 0.1 });
    txt(ctx, ['♪', '♫', '♬'][Math.floor(t * 2) % 3], W / 2 + 58 + Math.sin(t * 3) * 10, deckY - 56 - (t * 20 % 16), 18, '#ffe898');
  }
  const px = n === 1 ? [W / 2] : n === 2 ? [W / 2 - 95, W / 2 + 95] : [W / 2 - 155, W / 2, W / 2 + 155];
  for (let i = 0; i < n; i++) {
    const p = PERFORMER_LOOKS[i], bob = Math.sin(t * 3 + i * 2) * 3;
    drawChibi(ctx, px[i], deckY + 2 + bob * 0.4, 74, { hair: p.hair, hairStyle: p.hairStyle, eye: p.eye, outfit: p.outfit, skin: p.skin, lashes: p.lashes, blink: (t + i) % 4 < 0.1 });
    if (p.mic) {
      ctx.strokeStyle = '#2a2a2e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px[i] + 16, deckY - 34); ctx.lineTo(px[i] + 24, deckY - 46); ctx.stroke();
      ctx.fillStyle = '#4a4a52'; ellipse(ctx, px[i] + 26, deckY - 49, 5, 5); ctx.fill();
      txt(ctx, ['♪', '♫', '♬'][Math.floor(t * 2 + i) % 3], px[i] + 42, deckY - 62 - (t * 16 % 14), 15, '#ffe898');
    }
    if (p.hat) { ctx.fillStyle = '#1e1e24'; rr(ctx, px[i] - 13, deckY - 84, 26, 12, 3); ctx.fill(); ctx.fillRect(px[i] - 17, deckY - 74, 34, 4); }
    ctx.fillStyle = 'rgba(28,24,20,.6)'; rr(ctx, px[i] - 36, deckY + 30, 72, 15, 7); ctx.fill();
    txt(ctx, p.name + ' • ' + p.role, px[i], deckY + 40, 10, '#ffe898');
  }
}
function drawCinema(ctx, st, rt, t) {
  // الشاشة الكبيرة
  const scx = 110, scy = 152, scw = 420, sch = 138;
  ctx.fillStyle = '#15151c'; rr(ctx, scx - 8, scy - 8, scw + 16, sch + 16, 8); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.rect(scx, scy, scw, sch); ctx.clip();
  const sk = ctx.createLinearGradient(0, scy, 0, scy + sch); sk.addColorStop(0, '#3a3a6e'); sk.addColorStop(0.7, '#8a5a8e'); sk.addColorStop(1, '#e89a6a');
  ctx.fillStyle = sk; ctx.fillRect(scx, scy, scw, sch);
  ctx.fillStyle = '#ffe898'; ellipse(ctx, scx + 330, scy + 30, 16, 16); ctx.fill();
  for (let i = 0; i < 10; i++) { const tw = 0.5 + 0.5 * Math.sin(t * 2.5 + i * 1.3); ctx.globalAlpha = 0.3 + tw * 0.7; ctx.fillStyle = '#fff'; ellipse(ctx, scx + 16 + (i * 41) % 380, scy + 10 + (i * 17) % 44, 1.6, 1.6); ctx.fill(); }
  ctx.globalAlpha = 1;
  // سحابة بتعدي
  const clx = scx + ((t * 18) % (scw + 120)) - 60;
  ctx.fillStyle = 'rgba(244,238,248,.5)';
  ellipse(ctx, clx, scy + 34, 26, 10); ctx.fill(); ellipse(ctx, clx + 20, scy + 30, 20, 9); ctx.fill(); ellipse(ctx, clx - 22, scy + 31, 18, 8); ctx.fill();
  // تلال
  ctx.fillStyle = '#4a3a5e'; ctx.beginPath(); ctx.moveTo(scx, scy + sch); ctx.quadraticCurveTo(scx + 110, scy + sch - 46, scx + 230, scy + sch); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3a2e4e'; ctx.beginPath(); ctx.moveTo(scx + 190, scy + sch); ctx.quadraticCurveTo(scx + 310, scy + sch - 56, scx + scw, scy + sch); ctx.closePath(); ctx.fill();
  // القط ميشو ماشي
  const cx2 = scx + 40 + ((t * 34) % (scw - 90)), cy2 = scy + sch - 18, step = Math.sin(t * 10) * 2;
  ctx.fillStyle = '#26203a';
  ellipse(ctx, cx2, cy2, 16, 10); ctx.fill();
  ellipse(ctx, cx2 + 14, cy2 - 8, 8, 8); ctx.fill();
  ctx.beginPath(); ctx.moveTo(cx2 + 9, cy2 - 14); ctx.lineTo(cx2 + 12, cy2 - 21); ctx.lineTo(cx2 + 15, cy2 - 13); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(cx2 + 16, cy2 - 14); ctx.lineTo(cx2 + 19, cy2 - 21); ctx.lineTo(cx2 + 22, cy2 - 13); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#26203a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx2 - 14, cy2 - 2); ctx.quadraticCurveTo(cx2 - 26, cy2 - 12 + step, cx2 - 22, cy2 - 20 + step); ctx.stroke();
  ctx.fillRect(cx2 - 8, cy2 + 6, 4, 8 + step); ctx.fillRect(cx2 + 6, cy2 + 6, 4, 8 - step);
  ctx.fillStyle = '#ffe898'; ellipse(ctx, cx2 + 17, cy2 - 9, 1.6, 1.6); ctx.fill();
  ctx.restore();
  txt(ctx, 'كرتون: ميشو تحت القمر', scx + scw / 2, scy + sch + 22, 12, 'rgba(255,240,200,.85)');
  // بروجيكتور وشعاعه
  const bx = W / 2, by = 1146;
  ctx.save(); ctx.globalAlpha = 0.08 + 0.02 * Math.sin(t * 7);
  ctx.fillStyle = '#fff4c8';
  ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(scx + 30, scy + sch); ctx.lineTo(scx + scw - 30, scy + sch); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#2a2a32'; rr(ctx, bx - 22, by - 8, 44, 22, 4); ctx.fill();
  ctx.fillStyle = '#ffe9a0'; ellipse(ctx, bx, by - 10, 5, 4); ctx.fill();
}
function drawTable(ctx, tb, clothC, t, shapeIn) {
  const { x, y } = tb;
  ctx.save(); ctx.translate(x, y); ctx.scale(1.12, 1.12); ctx.translate(-x, -y);
  const shp = shapeIn || 'rect';
  const hw0 = tb.big ? 86 : tb.square ? 52 : 66;
  const hw = shp === 'round' ? Math.round(hw0 * 0.74) : shp === 'square' ? Math.round(hw0 * 0.64) : hw0;
  ctx.fillStyle = 'rgba(60,40,20,.16)'; ellipse(ctx, x, y + 40, hw + 16, 15); ctx.fill();
  // كرسي شمال ويمين
  drawSideChair(ctx, x - hw - 10, y + 4, clothC, 1);
  drawSideChair(ctx, x + hw + 10, y + 4, clothC, -1);
  // رجلين الترابيزة الخشب
  ctx.fillStyle = '#644026';
  ctx.fillRect(x - hw + 12, y + 14, 7, 24); ctx.fillRect(x + hw - 19, y + 14, 7, 24);
  ctx.fillStyle = '#4a2e1a';
  ctx.fillRect(x - hw + 12, y + 34, 7, 4); ctx.fillRect(x + hw - 19, y + 34, 7, 4);
  // إطار خشبي + قماش (زوايا مربعة)
  if (shp === 'round') {
    ctx.fillStyle = '#7a4e2c'; ellipse(ctx, x, y + 2, hw, 24); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.3; ellipse(ctx, x, y + 2, hw, 24); ctx.stroke();
    ctx.fillStyle = clothC; ellipse(ctx, x, y - 2, hw - 6, 21); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.15)'; ellipse(ctx, x - 6, y - 8, hw - 22, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(74,44,28,.45)'; ctx.lineWidth = 1.2; ellipse(ctx, x, y - 2, hw - 6, 21); ctx.stroke();
  } else {
  ctx.fillStyle = '#7a4e2c'; rr(ctx, x - hw, y - 14, hw * 2, 34, 4); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 1.3; rr(ctx, x - hw, y - 14, hw * 2, 34, 4); ctx.stroke();
  ctx.fillStyle = clothC; rr(ctx, x - hw + 7, y - 17, hw * 2 - 14, 30, 3); ctx.fill();
  ctx.fillStyle = 'rgba(60,20,15,.16)'; rr(ctx, x - hw + 7, y + 3, hw * 2 - 14, 10, 3); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.15)'; rr(ctx, x - hw + 7, y - 17, hw * 2 - 14, 8, 3); ctx.fill();
  ctx.strokeStyle = 'rgba(74,44,28,.45)'; ctx.lineWidth = 1.2; rr(ctx, x - hw + 7, y - 17, hw * 2 - 14, 30, 3); ctx.stroke();
  // أطراف القماش
  ctx.fillStyle = shade2(clothC, 0.8);
  const fr = (hw * 2 - 14) / 6;
  for (let i = 0; i < 6; i++) { rr(ctx, x - hw + 7 + i * fr + 1, y + 12, fr - 2, 9, 2); ctx.fill(); }
  }
  // أطباق وسخة مستنية تتلمّ
  if (tb.finished > 0) {
    for (let pi = 0; pi < Math.min(tb.finished, 3); pi++) {
      ctx.fillStyle = '#e6dfd0'; ellipse(ctx, x, y - 4 - pi * 4, 17, 6.5); ctx.fill();
      ctx.strokeStyle = '#b0a48c'; ctx.lineWidth = 1; ellipse(ctx, x, y - 4 - pi * 4, 17, 6.5); ctx.stroke();
    }
    ctx.fillStyle = '#8a7a5e'; ellipse(ctx, x, y - 6 - Math.min(tb.finished, 3) * 4, 8, 3.5); ctx.fill();
  }
  // كرسي قدام في النص
  const fy = y + 46;
  ctx.fillStyle = '#74422e'; ctx.fillRect(x - 11, fy + 2, 4, 10); ctx.fillRect(x + 7, fy + 2, 4, 10);
  ctx.fillStyle = '#9a4c36'; rr(ctx, x - 14, fy - 8, 28, 12, 3); ctx.fill();
  ctx.fillStyle = clothC; rr(ctx, x - 11, fy - 10, 22, 10, 2); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 1; rr(ctx, x - 14, fy - 8, 28, 12, 3); ctx.stroke();
  // ڤازة ورد في نص الترابيزة
  drawVase(ctx, x + 2, y - 10);
  // فلوس بعد الأكل
  if (tb.coins) { ctx.fillStyle = '#e8c048'; ellipse(ctx, x - 2, y + 28, 11, 6); ctx.fill(); ctx.fillStyle = '#c9982a'; ellipse(ctx, x - 2, y + 25, 11, 6); ctx.fill(); ctx.fillStyle = '#ffe898'; ellipse(ctx, x - 4, y + 24, 4, 2.5); ctx.fill(); }
  ctx.restore();
}

function drawOrderTickets(ctx, st, rt, t) {
  const orders = rt.customers.filter(c => c.state === 'order');
  if (!orders.length) return;
  const rx = KITCHEN.x + 8, ry = KITCHEN.y + 6;
  ctx.strokeStyle = '#4a3524'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(rx, ry + 3); ctx.lineTo(rx + 360, ry + 3); ctx.stroke();
  orders.slice(0, 8).forEach((cu, i) => {
    const d = dishById(cu.dishId);
    const tx = rx + 12 + i * 44, sway = Math.sin(t * 2 + i) * 1.5;
    ctx.save(); ctx.translate(tx + 15, ry + 4); ctx.rotate(sway * 0.03); ctx.translate(-tx - 15, -ry - 4);
    ctx.fillStyle = cu.patience < 0.3 ? '#f0d0c0' : '#f6f2e4'; rr(ctx, tx, ry + 5, 32, 44, 2); ctx.fill();
    ctx.strokeStyle = 'rgba(90,58,30,.5)'; ctx.lineWidth = 1; rr(ctx, tx, ry + 5, 32, 44, 2); ctx.stroke();
    ctx.fillStyle = '#c94f4f'; ellipse(ctx, tx + 16, ry + 9, 3, 3); ctx.fill();
    if (d) drawDishArt(ctx, d.art, tx + 16, ry + 28, 13);
    ctx.fillStyle = '#8a2a20'; ctx.fillRect(tx + 6, ry + 41, 20, 2);
    ctx.restore();
  });
}
function drawSideboard(ctx, st, t) {
  // ترابيزة بوفيه كبيرة بعمق واضح: قوايم + سطح مائل + حرف أمامي
  const tbx = SIDE.x + 10, tbw = SIDE.w - 20;
  ctx.fillStyle = 'rgba(0,0,0,.18)'; ellipse(ctx, tbx + tbw / 2, SIDE.y + 296, tbw / 2 + 4, 16); ctx.fill();
  ctx.fillStyle = '#5e3c22';
  [tbx + 30, tbx + tbw - 44, tbx + tbw / 2 - 34, tbx + tbw / 2 + 20].forEach(lx => { rr(ctx, lx, SIDE.y + 225, 15, 64, 3); ctx.fill(); rr(ctx, lx - 3, SIDE.y + 283, 21, 8, 3); ctx.fill(); });
  // سطح الترابيزة (منظور: ضيق ورا، واسع قدام)
  ctx.fillStyle = '#8a5a34';
  ctx.beginPath(); ctx.moveTo(tbx, SIDE.y + 218); ctx.lineTo(tbx + 34, SIDE.y + 84); ctx.lineTo(tbx + tbw - 34, SIDE.y + 84); ctx.lineTo(tbx + tbw, SIDE.y + 218); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#efe0c0';
  ctx.beginPath(); ctx.moveTo(tbx + 8, SIDE.y + 210); ctx.lineTo(tbx + 38, SIDE.y + 91); ctx.lineTo(tbx + tbw - 38, SIDE.y + 91); ctx.lineTo(tbx + tbw - 8, SIDE.y + 210); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.28)';
  ctx.beginPath(); ctx.moveTo(tbx + 38, SIDE.y + 91); ctx.lineTo(tbx + tbw / 2, SIDE.y + 91); ctx.lineTo(tbx + tbw / 2 - 24, SIDE.y + 210); ctx.lineTo(tbx + 8, SIDE.y + 210); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,58,30,.35)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(tbx + 38, SIDE.y + 91); ctx.lineTo(tbx + tbw - 38, SIDE.y + 91); ctx.stroke();
  // الحرف الأمامي السميك + أهداب المفرش
  ctx.fillStyle = '#6e4426'; rr(ctx, tbx - 4, SIDE.y + 216, tbw + 8, 17, 4); ctx.fill();
  ctx.fillStyle = '#8a5a34'; rr(ctx, tbx - 4, SIDE.y + 216, tbw + 8, 7, 3); ctx.fill();
  ctx.fillStyle = '#e2cfa6';
  for (let fi = 0; fi < 14; fi++) { const fw = (tbw + 8) / 14; rr(ctx, tbx - 4 + fi * fw + 1, SIDE.y + 220, fw - 2, 13 + (fi % 2) * 3, 2); ctx.fill(); }
  txt(ctx, 'البوفيه — دوسي على طبق عشان تطبخيه تاني 🍳', SIDE.x + SIDE.w / 2, SIDE.y + 12, 14, '#4a3a28');
  const entries = Object.keys(st.stock).filter(id => st.stock[id] > 0);
  entries.slice(0, 24).forEach((id, i) => {
    const d = dishById(id);
    const px = SIDE.x + 56 + (i % 6) * 96, py = SIDE.y + 72 + Math.floor(i / 6) * 44;
    ctx.fillStyle = '#e8dcc0'; rr(ctx, px - 38, py - 18, 76, 40, 8); ctx.fill();
    drawDishArt(ctx, d.art, px, py + 2, 26);
    // عداد المخزون
    ctx.fillStyle = '#2a2622'; ellipse(ctx, px - 26, py + 16, 12, 12); ctx.fill();
    txt(ctx, an(st.stock[id]), px - 26, py + 17, 12, '#fff');
    // زرار اطبخي تاني
    ctx.fillStyle = '#7ab648'; ellipse(ctx, px + 30, py - 14, 11, 11); ctx.fill();
    txt(ctx, '🍳', px + 30, py - 13, 11, '#fff');
  });
  if (!entries.length) txt(ctx, 'لّسه مفيش أكل متجهز', SIDE.x + SIDE.w / 2, SIDE.y + 104, 15, 'rgba(90,58,30,.7)');
}
function drawKitchen(ctx, st, t) {
  ctx.fillStyle = '#9a8a72'; ctx.fillRect(KITCHEN.x, KITCHEN.y, KITCHEN.w, KITCHEN.h);
  ctx.strokeStyle = '#8a7a64'; ctx.lineWidth = 1;
  for (let i = 0; i < 17; i++) { ctx.beginPath(); ctx.moveTo(KITCHEN.x + i * 40, KITCHEN.y); ctx.lineTo(KITCHEN.x + i * 40, KITCHEN.y + KITCHEN.h); ctx.stroke(); }
  for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(KITCHEN.x, KITCHEN.y + i * 40); ctx.lineTo(KITCHEN.x + KITCHEN.w, KITCHEN.y + i * 40); ctx.stroke(); }
  // الكاونتر الفاصل
  ctx.fillStyle = '#7a5232'; rr(ctx, KITCHEN.x - 6, KITCHEN.y - 10, KITCHEN.w + 12, 26, 6); ctx.fill();
  ctx.fillStyle = '#a87548'; rr(ctx, KITCHEN.x - 6, KITCHEN.y - 14, KITCHEN.w + 12, 12, 5); ctx.fill();
  // رف ديكور بأواني وبرطمانات عشان المطبخ يبقى مليان
  ctx.fillStyle = '#7a5232'; rr(ctx, KITCHEN.x + 380, KITCHEN.y + 34, 200, 10, 3); ctx.fill();
  ctx.fillStyle = '#b8763a'; ellipse(ctx, KITCHEN.x + 412, KITCHEN.y + 24, 16, 12); ctx.fill();
  ctx.fillStyle = '#8a8a92'; ellipse(ctx, KITCHEN.x + 452, KITCHEN.y + 26, 13, 10); ctx.fill();
  ctx.fillStyle = '#c9a04a'; rr(ctx, KITCHEN.x + 478, KITCHEN.y + 12, 18, 24, 3); ctx.fill();
  ctx.fillStyle = '#9a4a3a'; rr(ctx, KITCHEN.x + 502, KITCHEN.y + 14, 16, 22, 3); ctx.fill();
  ctx.fillStyle = '#7a9a5a'; rr(ctx, KITCHEN.x + 524, KITCHEN.y + 16, 16, 20, 3); ctx.fill();
  // طاسة معلقة
  ctx.strokeStyle = '#5a5a62'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(KITCHEN.x + 600, KITCHEN.y + 2); ctx.lineTo(KITCHEN.x + 600, KITCHEN.y + 22); ctx.stroke();
  ctx.fillStyle = '#4a4a52'; ellipse(ctx, KITCHEN.x + 600, KITCHEN.y + 34, 15, 12); ctx.fill();
  // الشيفات ورا البوتاجازات (الرسمة قبل البوتاجاز عشان يبانوا وراه)
  st.cooks.forEach((c, i) => {
    const look = COOKS[i % COOKS.length];
    const job = st.cooking.find(jb => jb.cook === i);
    const px = stoveX(job ? job.stove : i, st.stoves), py = KITCHEN.y + 108;
    const busy = !!job;
    drawChibi(ctx, px, py + (busy ? Math.sin(t * 10 + i) * 1.5 : Math.sin(t * 2 + i) * 1), 88, { ...look, blink: (t + i * 1.7) % 4 < 0.12 });
    if (busy) { ctx.strokeStyle = '#f0e2c8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px + 14, py - 40); ctx.lineTo(px + 12 + Math.sin(t * 12) * 3, KITCHEN.y + 132); ctx.stroke(); }
  });
  // البوتاجازات
  for (let i = 0; i < st.stoves; i++) {
    const sx = stoveX(i, st.stoves), sy = KITCHEN.y + 148;
    const tier = st.stoveTier;
    ctx.fillStyle = ['#6a6a72', '#5a6a8a', '#4a5a7a'][tier]; rr(ctx, sx - 34, sy - 14, 68, 56, 6); ctx.fill();
    ctx.fillStyle = '#3a3a42'; ellipse(ctx, sx, sy + 2, 22, 12); ctx.fill();
    const job = st.cooking.find(c => c.stove === i);
    if (job) {
      const d = dishById(job.dishId);
      ctx.fillStyle = '#2a2a2e'; ellipse(ctx, sx, sy - 2, 20, 11); ctx.fill();
      drawDishArt(ctx, d.art, sx, sy - 4, 13);
      // بخار متحرك
      ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2;
      for (let sIdx = 0; sIdx < 2; sIdx++) { const ph = (t * 1.4 + sIdx * .5) % 1; ctx.globalAlpha = 1 - ph; ctx.beginPath(); ctx.moveTo(sx - 6 + sIdx * 12, sy - 12 - ph * 18); ctx.quadraticCurveTo(sx - 10 + sIdx * 12 + Math.sin(t * 6 + sIdx) * 3, sy - 20 - ph * 18, sx - 4 + sIdx * 12, sy - 26 - ph * 18); ctx.stroke(); }
      ctx.globalAlpha = 1;
      // دايرة التقدم
      ctx.strokeStyle = '#e8c048'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(sx, sy + 2, 27, -Math.PI / 2, -Math.PI / 2 + TAU * (job.t / job.dur)); ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(0,0,0,.25)'; ellipse(ctx, sx, sy + 2, 16, 8); ctx.fill();
    }
    if (st.selDish && !job) { ctx.strokeStyle = 'rgba(255,220,100,.9)'; ctx.lineWidth = 3; rr(ctx, sx - 38, sy - 18, 76, 64, 8); ctx.stroke(); }
  }
  // فرن (لو اتحدث)
  // كاونتر تحضير قدام البوتاجازات (المطبخ أكبر)
  { const cx0 = KITCHEN.x + 76, cw0 = KITCHEN.w - 190;
    ctx.fillStyle = 'rgba(0,0,0,.14)'; ellipse(ctx, cx0 + cw0 / 2, KITCHEN.y + 232, cw0 / 2, 6); ctx.fill();
    ctx.fillStyle = '#a87548'; rr(ctx, cx0, KITCHEN.y + 204, cw0, 24, 8); ctx.fill(); ctx.fillStyle = '#c99a68'; rr(ctx, cx0, KITCHEN.y + 200, cw0, 10, 5); ctx.fill();
    [0.12, 0.34, 0.58, 0.82].forEach((f, i) => { const bx2 = cx0 + cw0 * f; ctx.fillStyle = ['#e8dcc0', '#7a9a5a', '#d9a040', '#c9503c'][i]; ellipse(ctx, bx2, KITCHEN.y + 196, 15, 8); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.5)'; ellipse(ctx, bx2 - 4, KITCHEN.y + 194, 4, 2); ctx.fill(); }); }
  // ترابيزة جانبية يمين عليها الفرن
  { const tx = KITCHEN.x + 6, ty = KITCHEN.y + 240, tw = 90;
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ellipse(ctx, tx + tw / 2, ty + 74, tw / 2 + 4, 8); ctx.fill();
    ctx.fillStyle = '#6a4426'; ctx.fillRect(tx + 6, ty + 28, 8, 46); ctx.fillRect(tx + tw - 14, ty + 28, 8, 46);
    ctx.fillStyle = '#a87548'; rr(ctx, tx, ty + 18, tw, 14, 5); ctx.fill(); ctx.fillStyle = '#c99a68'; rr(ctx, tx, ty + 14, tw, 8, 4); ctx.fill();
    if (st.oven) { ctx.fillStyle = '#8a5a3a'; rr(ctx, tx + 12, ty - 32, tw - 24, 50, 6); ctx.fill(); ctx.fillStyle = '#3a2a20'; rr(ctx, tx + 19, ty - 24, tw - 38, 28, 4); ctx.fill(); const og = 0.5 + Math.sin(t * 3) * 0.1; ctx.fillStyle = 'rgba(255,160,60,' + og + ')'; rr(ctx, tx + 23, ty - 20, tw - 46, 20, 3); ctx.fill(); ctx.fillStyle = '#c9a04a'; ellipse(ctx, tx + 24, ty + 10, 3, 3); ctx.fill(); ellipse(ctx, tx + tw - 24, ty + 10, 3, 3); ctx.fill(); }
    else { ctx.fillStyle = 'rgba(255,255,255,.5)'; txt(ctx, 'فرن', tx + tw / 2, ty - 6, 12, 'rgba(255,255,255,.55)'); } }
  // ترابيزة جانبية شمال عليها التلفون (قدام ترابيزة الفرن)
  { const tx = KITCHEN.x + 2, ty = KITCHEN.y + 146, tw = 58;
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ellipse(ctx, tx + tw / 2, ty + 56, tw / 2 + 2, 7); ctx.fill();
    ctx.fillStyle = '#6a4426'; ctx.fillRect(tx + 6, ty + 14, 6, 42); ctx.fillRect(tx + tw - 12, ty + 14, 6, 42);
    ctx.fillStyle = '#a87548'; rr(ctx, tx, ty + 4, tw, 12, 5); ctx.fill(); ctx.fillStyle = '#c99a68'; rr(ctx, tx, ty, tw, 8, 4); ctx.fill(); }
}

const sinkRowY = () => WASH.y + 86;
const sinkPosX = (st, i) => W / 2 + (i - ((st.sinks || 1) - 1) / 2) * 130 - 24;
function drawElevator(ctx, rt, t) {
  const open = rt.elevAct && rt.elevAct.floor === rt.floor ? clamp(rt.elevAct.t, 0, 1) : 0;
  const { x, y, w, h } = ELEV;
  ctx.fillStyle = 'rgba(60,40,20,.18)'; ellipse(ctx, x + w / 2, y + h + 8, w / 2 + 8, 7); ctx.fill();
  ctx.fillStyle = '#a88a6a'; rr(ctx, x - 6, y - 14, w + 12, h + 20, 6); ctx.fill();
  ctx.fillStyle = '#6e5c48'; rr(ctx, x, y, w, h, 4); ctx.fill();
  if (open > 0.05) { ctx.fillStyle = 'rgba(255,228,150,.3)'; ctx.fillRect(x + 3, y + 3, w - 6, h - 6); }
  const dw = (w / 2) * (1 - open);
  const g2 = ctx.createLinearGradient(0, y, 0, y + h); g2.addColorStop(0, '#c8b890'); g2.addColorStop(1, '#9a8a68');
  ctx.fillStyle = g2;
  ctx.fillRect(x, y, Math.max(0, dw), h); ctx.fillRect(x + w - Math.max(0, dw), y, Math.max(0, dw), h);
  ctx.strokeStyle = '#4a3a28'; ctx.lineWidth = 2; rr(ctx, x, y, w, h, 3); ctx.stroke();
  if (dw > 2) { ctx.beginPath(); ctx.moveTo(x + w / 2, y + 2); ctx.lineTo(x + w / 2, y + h - 2); ctx.stroke(); }
  ctx.fillStyle = '#8a7154'; rr(ctx, x - 2, y - 38, w + 4, 24, 7); ctx.fill();
  txt(ctx, 'أسانسير ⬍', x + w / 2, y - 25, 12, '#ffe898');
}
function drawWashZone(ctx, st, rt, t) {
  // منطقة الغسيل منفصلة تمامًا عن البوفيه والطبخ
  ctx.fillStyle = '#6a7a8a'; ctx.fillRect(WASH.x, WASH.y, WASH.w, WASH.h);
  ctx.strokeStyle = '#5d6d7c'; ctx.lineWidth = 1;
  for (let i = 0; i < 17; i++) { ctx.beginPath(); ctx.moveTo(WASH.x + i * 40, WASH.y); ctx.lineTo(WASH.x + i * 40, WASH.y + WASH.h); ctx.stroke(); }
  for (let i = 0; i * 40 < WASH.h; i++) { ctx.beginPath(); ctx.moveTo(WASH.x, WASH.y + i * 40); ctx.lineTo(WASH.x + WASH.w, WASH.y + i * 40); ctx.stroke(); }
  // حيطة فاصلة فوق المنطقة
  ctx.fillStyle = '#46545f'; ctx.fillRect(WASH.x - 4, WASH.y - 14, WASH.w + 8, 16);
  ctx.fillStyle = '#37434d'; ctx.fillRect(WASH.x - 4, WASH.y - 14, WASH.w + 8, 4);
  ctx.fillStyle = '#2e3a44'; rr(ctx, W / 2 - 95, WASH.y + 6, 190, 26, 13); ctx.fill();
  txt(ctx, '🧽 منطقة الغسيل', W / 2, WASH.y + 20, 13, '#cfe8f8');
  const n = st.sinks || 1, sy = sinkRowY();
  for (let si = 0; si < n; si++) {
    const sx = sinkPosX(st, si);
    ctx.fillStyle = 'rgba(0,0,0,.15)'; ellipse(ctx, sx + 24, sy + 44, 36, 7); ctx.fill();
    ctx.fillStyle = '#8a99a8'; rr(ctx, sx - 10, sy - 10, 68, 50, 7); ctx.fill();
    ctx.fillStyle = '#c8ccd2'; rr(ctx, sx, sy, 48, 30, 5); ctx.fill();
    ctx.fillStyle = '#8a9098'; rr(ctx, sx + 5, sy + 5, 38, 20, 4); ctx.fill();
    ctx.fillStyle = 'rgba(190,225,240,.5)'; ellipse(ctx, sx + 24, sy + 15, 13, 6); ctx.fill();
    ctx.strokeStyle = '#d8dde2'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(sx + 24, sy - 9); ctx.lineTo(sx + 24, sy - 22); ctx.lineTo(sx + 36, sy - 22); ctx.stroke();
  }
  // طبق وسخ مستني
  if (st.dirty > 0) { const dx0 = WASH.x + WASH.w - 96;
    ctx.fillStyle = '#f6f2ea'; ellipse(ctx, dx0 + 24, sy + 8, 16, 7); ctx.fill();
    ctx.fillStyle = '#2a2622'; ellipse(ctx, dx0 + 6, sy - 4, 10, 10); ctx.fill();
    txt(ctx, an(st.dirty), dx0 + 6, sy - 3, 11, '#fff');
    txt(ctx, 'أطباق وسخة', dx0 + 24, sy + 36, 11, '#2e3a44'); }
  // الأطباق النضيفة
  { const cx0 = WASH.x + 60;
    ctx.fillStyle = '#f6f2ea'; ellipse(ctx, cx0 + 24, sy + 8, 15, 6); ctx.fill();
    ctx.fillStyle = '#e0d8c4'; ellipse(ctx, cx0 + 24, sy + 3, 15, 6); ctx.fill();
    txt(ctx, 'نضيفة: ' + an(st.plates), cx0 + 24, sy + 36, 11, '#2e3a44'); }
  // شريط الغسيل الأوتوماتيك
  if (((st.dishwasher || 0) > 0 || (shopLv(st) >= 4 && rt.waiters.length > 0)) && st.dirty > 0) {
    const bx = W / 2 - 48, by = sy + 74;
    ctx.fillStyle = 'rgba(42,32,26,.85)'; rr(ctx, bx, by, 96, 12, 6); ctx.fill();
    ctx.fillStyle = '#5aa9e6'; rr(ctx, bx + 2, by + 2, 92 * clamp((st.washT || 0) / WASH_TIME, 0, 1), 8, 4); ctx.fill();
  }
  // ركن صغير جنب الأحواض مخصص للغسّالين بس
  const dwN = st.dishwasher || 0;
  if (dwN > 0) {
    const xA = sinkPosX(st, 0) + 60;
    const xB = sinkPosX(st, Math.min(dwN - 1, n - 1)) + 70 + (dwN - 1) * 30 + 30;
    ctx.fillStyle = 'rgba(255,255,255,.14)'; rr(ctx, xA, sy - 16, xB - xA, 88, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 2; ctx.setLineDash([6, 5]); rr(ctx, xA, sy - 16, xB - xA, 88, 10); ctx.stroke(); ctx.setLineDash([]);
  }
  // الغسّالين واقفين على الأحواض
  for (let di = 0; di < dwN; di++) {
    const sx = sinkPosX(st, Math.min(di, (st.sinks || 1) - 1)), scrub = st.dirty > 0 ? Math.sin(t * 9 + di * 2) * 2.5 : 0;
    drawChibi(ctx, sx + 70 + di * 30, sy + 58 + scrub * 0.4, 62, { ...COOKS[(3 + di) % COOKS.length], blink: (t + di) % 5 < 0.12 });
    if (st.dirty > 0) {
      ctx.fillStyle = 'rgba(255,255,255,.75)';
      for (let bi = 0; bi < 3; bi++) { const bt = (t * 1.4 + bi * 0.33 + di * 0.5) % 1; ellipse(ctx, sx + 20 + bi * 9, sy + 6 - bt * 22, 3 - bt * 1.5, 3 - bt * 1.5); ctx.fill(); }
    }
  }
}
// ---------- الصوت والراديو ----------
const RADIO = (() => {
  const mk = (name, song, bpm, len, voices) => ({ name, song, bpm, len, voices });
  const hij = [146.83, 155.56, 185.0, 196.0, 220.0, 233.08, 261.63, 293.66];
  const mel0 = [0, -1, 2, -1, 3, -1, 2, 1, 0, -1, 4, 3, 2, -1, 1, 0].map(d => d < 0 ? 0 : hij[d]);
  const bass0 = [1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0].map(v => v ? 73.42 : 0);
  const hat16 = [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1].map(v => v ? 5200 : 0);
  const pent = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];
  const mel1 = [4, -1, 4, 5, 6, -1, 5, 4, 2, -1, 2, 3, 4, 3, 2, -1].map(d => d < 0 ? 0 : pent[d]);
  const kick1 = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0].map(v => v ? 98 : 0);
  const bass1 = [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0].map(v => v ? 65.41 : 0);
  const hat1 = hat16.map(f => f ? 6800 : 0);
  const padA = [110, 130.81, 164.81, 196.0], padB = [87.31, 110, 130.81, 164.81];
  const padVoice = i => { const a = new Array(32).fill(0); a[0] = padA[i]; a[16] = padB[i]; return a; };
  const mel2 = new Array(32).fill(0); [[2, 220], [5, 261.63], [10, 329.63], [12, 293.66], [18, 261.63], [21, 220], [26, 196]].forEach(pp => mel2[pp[0]] = pp[1]);
  const hat2 = new Array(32).fill(0); for (let i = 2; i < 32; i += 4) hat2[i] = 3800;
  return [
    mk('إذاعة بلدي', 'ناي وطبلة', 108, 16, [
      { notes: mel0, wave: 'triangle', vol: 0.5, dur: 0.22 },
      { notes: bass0, wave: 'sine', vol: 0.5, dur: 0.16 },
      { notes: hat16, wave: 'square', vol: 0.05, dur: 0.03 },
    ]),
    mk('كيه-بوب مشعل', 'نجوم الرقص', 128, 16, [
      { notes: mel1, wave: 'square', vol: 0.22, dur: 0.16 },
      { notes: kick1, wave: 'sine', vol: 0.6, dur: 0.12 },
      { notes: bass1, wave: 'sawtooth', vol: 0.14, dur: 0.1 },
      { notes: hat1, wave: 'square', vol: 0.05, dur: 0.03 },
    ]),
    mk('لوفاي أجنبي', 'قهوة بالليل', 66, 32, [
      { notes: padVoice(0), wave: 'sine', vol: 0.16, dur: 3.2 },
      { notes: padVoice(1), wave: 'sine', vol: 0.14, dur: 3.2 },
      { notes: padVoice(2), wave: 'sine', vol: 0.14, dur: 3.2 },
      { notes: padVoice(3), wave: 'sine', vol: 0.12, dur: 3.2 },
      { notes: mel2, wave: 'triangle', vol: 0.3, dur: 0.5 },
      { notes: hat2, wave: 'square', vol: 0.03, dur: 0.03 },
    ]),
  ];
})();
const SND = { ctx: null, mg: null, sg: null, timer: null, nextT: 0, step: 0 };
function sndInit() {
  if (SND.ctx) return SND.ctx;
  const A = window.AudioContext || window.webkitAudioContext; if (!A) return null;
  try { SND.ctx = new A(); SND.mg = SND.ctx.createGain(); SND.mg.connect(SND.ctx.destination); SND.sg = SND.ctx.createGain(); SND.sg.connect(SND.ctx.destination); } catch (e) { SND.ctx = null; }
  return SND.ctx;
}
function sndVol(st) {
  if (!SND.ctx) return;
  const s2 = st.snd || { on: false, vol: 3 };
  SND.mg.gain.value = s2.on ? 0.10 + 0.16 * ((s2.vol == null ? 3 : s2.vol) / 5) : 0;
  SND.sg.gain.value = s2.on ? 0.30 : 0;
}
function tone(g, f, t0, d, type, vol) {
  const c = SND.ctx; if (!c || !g) return;
  const o = c.createOscillator(), e = c.createGain();
  o.type = type; o.frequency.value = f;
  e.gain.setValueAtTime(0.0001, t0); e.gain.exponentialRampToValueAtTime(Math.max(0.001, vol), t0 + 0.015); e.gain.exponentialRampToValueAtTime(0.001, t0 + Math.max(0.03, d));
  o.connect(e); e.connect(g); o.start(t0); o.stop(t0 + Math.max(0.05, d) + 0.05);
}
function sfx(st, name) {
  const c = SND.ctx; if (!c || !(st.snd && st.snd.on)) return;
  const t0 = c.currentTime + 0.01, g = SND.sg;
  if (name === 'tap') tone(g, 660, t0, 0.05, 'sine', 0.35);
  else if (name === 'serve') { tone(g, 523, t0, 0.08, 'triangle', 0.5); tone(g, 784, t0 + 0.07, 0.1, 'triangle', 0.5); }
  else if (name === 'coin') { tone(g, 988, t0, 0.06, 'square', 0.25); tone(g, 1319, t0 + 0.06, 0.12, 'square', 0.25); }
  else if (name === 'cook') { tone(g, 392, t0, 0.12, 'triangle', 0.5); tone(g, 523, t0 + 0.1, 0.2, 'triangle', 0.5); }
  else if (name === 'wash') tone(g, 880, t0, 0.05, 'sine', 0.22);
  else if (name === 'angry') { tone(g, 220, t0, 0.14, 'sawtooth', 0.3); tone(g, 165, t0 + 0.12, 0.2, 'sawtooth', 0.3); }
  else if (name === 'buy') [523, 659, 784, 1047].forEach((f, i) => tone(g, f, t0 + i * 0.06, 0.1, 'triangle', 0.4));
  else if (name === 'ring') { tone(g, 1047, t0, 0.08, 'square', 0.22); tone(g, 1047, t0 + 0.14, 0.08, 'square', 0.22); }
}
function musicTick(st) {
  const want = !!(st.snd && st.snd.on) && !!SND.ctx;
  if (want && !SND.timer) {
    SND.nextT = SND.ctx.currentTime + 0.08; SND.step = 0;
    SND.timer = setInterval(() => musicSchedule(st), 110);
  } else if (!want && SND.timer) { clearInterval(SND.timer); SND.timer = null; }
}
function musicSchedule(st) {
  const c = SND.ctx; if (!c) return;
  const sdef = RADIO[(st.snd.st || 0) % RADIO.length];
  const spb = 60 / sdef.bpm / 2;
  let guard = 0;
  while (SND.nextT < c.currentTime + 0.35 && guard++ < 64) {
    const i = SND.step % sdef.len, t0 = Math.max(SND.nextT, c.currentTime + 0.01);
    for (const v of sdef.voices) { const f = v.notes[i]; if (f > 0) tone(SND.mg, f, t0, v.dur, v.wave, v.vol); }
    SND.nextT += spb; SND.step++;
  }
}
function drawRadio(ctx, st, rt, t) {
  const rx = 52, ry = HALL.y + 27, on = !!(st.snd && st.snd.on);
  ctx.fillStyle = '#7a5636'; rr(ctx, rx - 34, ry - 20, 68, 40, 6); ctx.fill();
  ctx.strokeStyle = '#4a3018'; ctx.lineWidth = 2; rr(ctx, rx - 34, ry - 20, 68, 40, 6); ctx.stroke();
  ctx.fillStyle = '#2a1e14'; rr(ctx, rx - 28, ry - 14, 42, 28, 3); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.rect(rx - 28, ry - 14, 42, 28); ctx.clip();
  if (on) {
    const hue = [140, 300, 210][(st.snd.st || 0) % 3];
    const gg = ctx.createLinearGradient(rx - 28, ry - 14, rx - 28, ry + 14); gg.addColorStop(0, 'hsl(' + hue + ',45%,30%)'); gg.addColorStop(1, 'hsl(' + hue + ',55%,16%)');
    ctx.fillStyle = gg; ctx.fillRect(rx - 28, ry - 14, 42, 28);
    ctx.fillStyle = 'hsla(' + hue + ',80%,70%,.9)';
    const vv = (st.snd.vol == null ? 3 : st.snd.vol) / 5;
    for (let k = 0; k < 5; k++) { const bh = 3 + (Math.sin(t * 6 + k * 1.7) + 1) * 5 * (vv + 0.3); ctx.fillRect(rx - 24 + k * 8, ry + 12 - bh, 5, bh); }
  } else {
    ctx.fillStyle = '#1a1410'; ctx.fillRect(rx - 28, ry - 14, 42, 28);
    ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.fillRect(rx - 28, ry - 14, 42, 8);
  }
  ctx.restore();
  ctx.fillStyle = '#3a2a1e'; ellipse(ctx, rx + 21, ry - 8, 5, 5); ctx.fill(); ellipse(ctx, rx + 21, ry + 8, 5, 5); ctx.fill();
  ctx.fillStyle = on ? '#ffd24a' : '#8a7a5a'; ellipse(ctx, rx + 21, ry - 8, 2.5, 2.5); ctx.fill(); ellipse(ctx, rx + 21, ry + 8, 2.5, 2.5); ctx.fill();
  ctx.strokeStyle = '#4a3018'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(rx - 24, ry - 20); ctx.lineTo(rx - 36, ry - 34); ctx.stroke();
  ctx.fillStyle = on ? '#ffd24a' : '#6a5a42'; ellipse(ctx, rx - 37, ry - 35, 3, 3); ctx.fill();
  if (on) txt(ctx, ['♪', '♫'][Math.floor(t * 2) % 2], rx + 42, ry - 20 - (t * 12 % 10), 13, '#ffe898');
  rt._radioRect = { x: rx - 40, y: ry - 38, w: 86, h: 60 };
}
function drawRadioPanel(ctx, st, rt, t) {
  const p = { x: W / 2 - 210, y: 400, w: 420, h: 330 };
  rt._radioPanelRect = p;
  ctx.fillStyle = 'rgba(20,14,10,.55)'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#f6ead2'; rr(ctx, p.x, p.y, p.w, p.h, 14); ctx.fill();
  ctx.strokeStyle = '#6a4a2e'; ctx.lineWidth = 3; rr(ctx, p.x, p.y, p.w, p.h, 14); ctx.stroke();
  txt(ctx, '📻 راديو المطبخ', W / 2, p.y + 32, 20, '#4a3018');
  const on = st.snd && st.snd.on;
  const stn = RADIO[(st.snd.st || 0) % RADIO.length];
  txt(ctx, on ? 'بيلعب دلوقتي: ' + stn.song + ' 🎶' : 'الصوت مقفول 🔇', W / 2, p.y + 62, 15, on ? '#5f8f3e' : '#8a7a5a');
  const btns = [];
  const pw = { x: W / 2 - 80, y: p.y + 78, w: 160, h: 40, act: 'power' };
  ctx.fillStyle = on ? '#c94f4f' : '#7ab648'; rr(ctx, pw.x, pw.y, pw.w, pw.h, 12); ctx.fill();
  txt(ctx, on ? 'طفي الصوت' : 'شغّلي الصوت', W / 2, pw.y + 25, 16, '#fff');
  btns.push(pw);
  txt(ctx, 'المحطات:', W / 2, p.y + 148, 14, '#6a4a2e');
  RADIO.forEach((s2, i) => {
    const b = { x: p.x + 24 + i * 126, y: p.y + 160, w: 118, h: 52, act: 'st', i };
    const sel = (st.snd.st || 0) === i;
    ctx.fillStyle = sel ? '#e8bc62' : '#e4d4b4'; rr(ctx, b.x, b.y, b.w, b.h, 10); ctx.fill();
    ctx.strokeStyle = sel ? '#a8763e' : '#b8a684'; ctx.lineWidth = sel ? 3 : 1.5; rr(ctx, b.x, b.y, b.w, b.h, 10); ctx.stroke();
    txt(ctx, s2.name, b.x + b.w / 2, b.y + 22, 12, '#4a3018');
    txt(ctx, s2.song, b.x + b.w / 2, b.y + 40, 11, sel ? '#7a4a1a' : '#8a7a5a');
    if (sel && on) txt(ctx, ['♪', '♫'][Math.floor(t * 3) % 2], b.x + b.w - 14, b.y + 16, 13, '#a8763e');
    btns.push(b);
  });
  txt(ctx, 'درجة الصوت:', W / 2, p.y + 242, 14, '#6a4a2e');
  const vm = { x: W / 2 - 150, y: p.y + 254, w: 44, h: 36, act: 'vol-' }, vp = { x: W / 2 + 106, y: p.y + 254, w: 44, h: 36, act: 'vol+' };
  ctx.fillStyle = '#d9c9a8'; rr(ctx, vm.x, vm.y, vm.w, vm.h, 10); ctx.fill(); rr(ctx, vp.x, vp.y, vp.w, vp.h, 10); ctx.fill();
  txt(ctx, '−', vm.x + 22, vm.y + 24, 20, '#4a3018'); txt(ctx, '+', vp.x + 22, vp.y + 24, 20, '#4a3018');
  const vol = st.snd.vol == null ? 3 : st.snd.vol;
  for (let i = 0; i < 5; i++) { ctx.fillStyle = i < vol ? '#7ab648' : '#d4c4a0'; ellipse(ctx, W / 2 - 60 + i * 30, p.y + 272, 9, 9); ctx.fill(); }
  btns.push(vm, vp);
  const cl = { x: p.x + p.w - 42, y: p.y + 10, w: 32, h: 32, act: 'close' };
  ctx.fillStyle = '#c94f4f'; rr(ctx, cl.x, cl.y, cl.w, cl.h, 10); ctx.fill(); txt(ctx, '✕', cl.x + 16, cl.y + 22, 16, '#fff');
  btns.push(cl);
  rt._radioBtns = btns;
}
function drawPet(ctx, p2, t) {
  const step = p2.moving ? Math.sin(t * 12) * 3 : 0;
  ctx.save(); ctx.translate(p2.x, p2.y);
  ctx.fillStyle = 'rgba(60,40,20,.18)'; ellipse(ctx, 0, 4, 20, 6); ctx.fill();
  ctx.fillStyle = '#e8a86a'; ellipse(ctx, 0, -12, 17, 11); ctx.fill();
  ellipse(ctx, 14, -20, 9, 8); ctx.fill();
  ctx.beginPath(); ctx.moveTo(8, -26); ctx.lineTo(10, -33); ctx.lineTo(14, -27); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(17, -27); ctx.lineTo(21, -33); ctx.lineTo(22, -26); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#e8a86a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-15, -12); ctx.quadraticCurveTo(-26, -20 + step, -24, -30 + step); ctx.stroke();
  ctx.fillRect(-10 + step, -6, 4, 8); ctx.fillRect(4 - step, -6, 4, 8);
  ctx.fillStyle = '#2a1e14'; ellipse(ctx, 17, -21, 1.6, 1.6); ctx.fill();
  ctx.restore();
  if (p2.heart > 0) txt(ctx, '❤', p2.x + 16, p2.y - 44 - (1.2 - p2.heart) * 14, 16, '#e85a7a');
}
function drawReviewsPanel(ctx, st, rt, t) {
  const p = { x: W / 2 - 230, y: 260, w: 460, h: 560 };
  rt._revPanel = p;
  ctx.fillStyle = 'rgba(20,14,10,.55)'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#f6ead2'; rr(ctx, p.x, p.y, p.w, p.h, 14); ctx.fill();
  ctx.strokeStyle = '#a8763e'; ctx.lineWidth = 3; rr(ctx, p.x, p.y, p.w, p.h, 14); ctx.stroke();
  const avg = st.reviews.length ? (st.reviews.reduce((a2, r) => a2 + r.s, 0) / st.reviews.length) : 0;
  txt(ctx, '⭐ لوحة التقييمات', W / 2, p.y + 30, 20, '#4a3018');
  txt(ctx, st.reviews.length ? 'المتوسط: ' + avg.toFixed(1) + ' من ٥ (' + an(st.reviews.length) + ' تقييم)' : 'لسه مفيش تقييمات — خلّي الزباين يبسطوا!', W / 2, p.y + 56, 14, '#8a7a5a');
  const list = st.reviews.slice(-8).reverse();
  list.forEach((r, i) => {
    const ry = p.y + 74 + i * 56;
    ctx.fillStyle = '#fdf6e4'; rr(ctx, p.x + 18, ry, p.w - 36, 48, 8); ctx.fill();
    txt(ctx, '★'.repeat(r.s) + '☆'.repeat(5 - r.s), p.x + 30, ry + 20, 14, '#e8a030', 'left');
    txt(ctx, r.x, p.x + p.w - 30, ry + 20, 13, '#4a3a2a', 'right');
    txt(ctx, 'يوم ' + an(r.d), p.x + 30, ry + 40, 11, '#8a7a5a', 'left');
  });
  const cl = { x: p.x + p.w - 42, y: p.y + 10, w: 32, h: 32 };
  ctx.fillStyle = '#c94f4f'; rr(ctx, cl.x, cl.y, cl.w, cl.h, 10); ctx.fill(); txt(ctx, '✕', cl.x + 16, cl.y + 22, 16, '#fff');
  rt._revClose = cl;
}
function drawPhotoView(ctx, st, rt, t) {
  const ph = rt.photoView;
  ctx.fillStyle = 'rgba(20,14,10,.6)'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#8a5a30'; rr(ctx, W / 2 - 150, 380, 300, 360, 8); ctx.fill();
  ctx.fillStyle = '#f6ead2'; rr(ctx, W / 2 - 132, 398, 264, 264, 4); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.rect(W / 2 - 132, 398, 264, 264); ctx.clip(); drawChibi(ctx, W / 2, 648, 240, ph.look); ctx.restore();
  txt(ctx, 'ذكريات الزباين 💛', W / 2, 700, 18, '#ffe898');
  txt(ctx, (ph.f === 0 ? 'الدور الأول' : FLOORS[ph.f].name) + ' • يوم ' + an(ph.d) + (ph.dish ? ' • طلب ' + ph.dish : ''), W / 2, 724, 14, '#f0e2c8');
}
function drawKitchenFloor(ctx, st, rt, t) {
  const FL = FLOORS[KF];
  ctx.fillStyle = FL.wall; ctx.fillRect(HALL.x, HALL.y, HALL.w, 54);
  ctx.fillStyle = FL.wall2; ctx.fillRect(HALL.x, HALL.y + 46, HALL.w, 8);
  ctx.fillStyle = FL.floor; ctx.fillRect(HALL.x, HALL.y + 54, HALL.w, NAVY - HALL.y - 54);
  ctx.strokeStyle = FL.floor2; ctx.lineWidth = 1;
  for (let i = 0; i < 22; i++) { const ty2 = HALL.y + 54 + i * 52;
    ctx.beginPath(); ctx.moveTo(HALL.x, ty2); ctx.lineTo(HALL.x + HALL.w, ty2); ctx.stroke();
    for (let sx2 = HALL.x + (i % 2) * 44; sx2 < HALL.x + HALL.w; sx2 += 88) { ctx.beginPath(); ctx.moveTo(sx2, ty2); ctx.lineTo(sx2, ty2 + 52); ctx.stroke(); } }
  ctx.fillStyle = '#c9a04a'; rr(ctx, W / 2 - 100, HALL.y + 6, 200, 28, 14); ctx.fill();
  txt(ctx, FL.name, W / 2, HALL.y + 21, 15, '#3a2a1e');
  { const fl = openFloors(st), ix = fl.indexOf(rt.floor);
    const nm2 = f2 => f2 === KF ? 'الأرضي 🍳' : f2 === 0 ? 'الأول' : f2 === 4 ? 'المسرح' : f2 === 5 ? 'الغرف' : f2 === 7 ? 'السينما' : 'VIP ' + an(f2);
    ctx.fillStyle = 'rgba(28,24,20,.35)'; rr(ctx, W / 2 - 120, HALL.y + 38, 240, 20, 10); ctx.fill();
    txt(ctx, (ix > 0 ? '⇩ ' + nm2(fl[ix - 1]) + '  •  ' : '') + 'اسحبي للتنقل' + (ix < fl.length - 1 ? '  •  ⇧ ' + nm2(fl[ix + 1]) : ''), W / 2, HALL.y + 49, 11, '#f0e2c8'); }
  txt(ctx, 'منطقة الطبخ 🍳', KITCHEN.x + KITCHEN.w - 16, KITCHEN.y - 10, 12, 'rgba(60,40,20,.75)', 'right');
  drawOrderTickets(ctx, st, rt, t);
  drawKitchen(ctx, st, t);
  // فاصل بين الطبخ والبوفيه
  ctx.fillStyle = '#6e5232'; ctx.fillRect(SIDE.x - 4, SIDE.y - 12, SIDE.w + 8, 12);
  drawSideboard(ctx, st, t);
  drawWashZone(ctx, st, rt, t);
  drawPhone(ctx, st, rt, t);
  drawRadio(ctx, st, rt, t);
  drawElevator(ctx, rt, t);
}

// ---------- فقاعات الزباين ----------
function bubbleAnchorY(cu) { return Math.max(cu.y - 104, 172); }
function drawBubble(ctx, x, y, kind, dish, t) {
  const bob = Math.sin(t * 3 + x) * 2.5;
  y += bob;
  if (kind === 'think') {
    ctx.fillStyle = 'rgba(40,36,32,.92)'; ellipse(ctx, x, y - 34, 22, 20); ctx.fill();
    txt(ctx, '؟', x, y - 33, 22, '#e8c048');
    ellipse(ctx, x - 8, y - 8, 4, 4); ctx.fill(); ellipse(ctx, x - 3, y - 15, 6, 6); ctx.fill();
  } else if (kind === 'order' && dish) {
    ctx.fillStyle = '#fff'; ellipse(ctx, x, y - 44, 34, 30); ctx.fill();
    ctx.strokeStyle = '#c9b894'; ctx.lineWidth = 2.5; ctx.stroke();
    ellipse(ctx, x - 10, y - 10, 5, 5); ctx.fill(); ellipse(ctx, x - 4, y - 18, 7, 7); ctx.fill();
    drawDishArt(ctx, dish.art, x, y - 46, 19);
  } else if (kind === 'thanks') {
    ctx.fillStyle = '#fff'; ellipse(ctx, x, y - 40, 30, 24); ctx.fill();
    ctx.strokeStyle = '#e8a0a0'; ctx.lineWidth = 2.5; ctx.stroke();
    txt(ctx, 'شكرًا! ❤', x, y - 39, 15, '#c94f4f');
  } else if (kind === 'angry') {
    ctx.fillStyle = '#c94f4f'; ellipse(ctx, x, y - 36, 24, 21); ctx.fill();
    txt(ctx, '💢', x, y - 36, 18, '#fff');
  }
}
function drawPatience(ctx, x, y, r) {
  ctx.fillStyle = 'rgba(0,0,0,.3)'; rr(ctx, x - 26, y, 52, 7, 3); ctx.fill();
  ctx.fillStyle = r > 0.5 ? '#7ab648' : r > 0.25 ? '#e8a040' : '#c94f4f';
  rr(ctx, x - 24, y + 1.5, 48 * clamp(r, 0, 1), 4, 2); ctx.fill();
}
// ---------- HUD ----------
const DAYS_AR = ['السبت', 'الحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعه'];
function drawBills(ctx, st, rt, t) {
  const shown = rt.bills.slice(-2);
  shown.forEach((b, i) => {
    const bw = 300;
    const rows = b.items.length + 5;
    const bh = 70 + rows * 22;
    const bx = W / 2 - bw / 2 + (i === 1 ? 34 : 0), by = 70 + i * 12;
    const alpha = b.t > 2.8 ? clamp(1 - (b.t - 2.8) / 0.6, 0, 1) : Math.min(1, b.t * 4);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = 'rgba(40,30,20,.35)'; rr(ctx, bx + 4, by + 5, bw, bh, 6); ctx.fill();
    ctx.fillStyle = '#fffdf4'; rr(ctx, bx, by, bw, bh, 6); ctx.fill();
    ctx.strokeStyle = '#c9b894'; ctx.lineWidth = 1.5; rr(ctx, bx, by, bw, bh, 6); ctx.stroke();
    ctx.fillStyle = '#fffdf4';
    for (let ti = 0; ti < 14; ti++) { const x0 = bx + 6 + ti * (bw - 12) / 14, x1 = bx + 6 + (ti + 1) * (bw - 12) / 14; ctx.beginPath(); ctx.moveTo(x0, by + bh); ctx.lineTo((x0 + x1) / 2, by + bh + 7); ctx.lineTo(x1, by + bh); ctx.closePath(); ctx.fill(); }
    txt(ctx, '🧾 فاتورة — ' + st.name, bx + bw / 2, by + 20, 16, '#5a3a1e');
    ctx.strokeStyle = '#d8cbb0'; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(bx + 14, by + 32); ctx.lineTo(bx + bw - 14, by + 32); ctx.stroke(); ctx.setLineDash([]);
    let ry = by + 50;
    const line = (name, val, color, bold) => { txt(ctx, name, bx + bw - 16, ry, bold ? 14 : 12, color || '#3a2a1e', 'right'); txt(ctx, money(val), bx + 16, ry, bold ? 14 : 12, color || '#3a2a1e', 'left'); ry += 22; };
    b.items.forEach(it => line(it.name, it.price));
    line('خدمة ١٢٪', b.service, '#8a6a4a');
    line('ضريبة ١٤٪', b.tax, '#8a6a4a');
    line('الإجمالي', b.total, '#3a2a1e', true);
    line('بقشيش', b.tip, '#7ab648');
    line('المطلوب', b.grand, '#c94f4f', true);
    ctx.globalAlpha = 1;
  });
}
function drawHUD(ctx, st, t) {
  ctx.fillStyle = 'rgba(46,32,20,.95)'; ctx.fillRect(0, 0, W, 60);
  txt(ctx, DAYS_AR[(st.day - 1) % 7] + ' • الجاي بعد ' + mmss(st.dayT), 14, 18, 14, '#f0e2c8', 'left');
  ctx.fillStyle = '#e8c048'; ellipse(ctx, 470, 18, 10, 10); ctx.fill();
  ctx.fillStyle = '#a87818'; ellipse(ctx, 470, 18, 6.5, 6.5); ctx.fill();
  txt(ctx, money(st.coins), 486, 19, 16, '#ffe898', 'left');
  const mh = maxHearts(st);
  txt(ctx, '❤', 18, 44, 13, '#e06060');
  ctx.fillStyle = 'rgba(255,255,255,.15)'; rr(ctx, 34, 37, 100, 13, 6); ctx.fill();
  ctx.fillStyle = '#c94f4f'; rr(ctx, 34, 37, 100 * (st.hearts / mh), 13, 6); ctx.fill();
  txt(ctx, an(Math.floor(st.hearts)) + '/' + an(mh), 84, 44, 11, '#fff');
  if (st.hearts < mh) txt(ctx, mmss(st.heartT), 142, 44, 10, '#c9b894', 'left');
  txt(ctx, 'مستوى المحل', 236, 44, 11, '#c9b894', 'left');
  ctx.fillStyle = 'rgba(255,255,255,.15)'; rr(ctx, 316, 37, 120, 12, 6); ctx.fill();
  ctx.fillStyle = '#e8a040'; rr(ctx, 316, 37, 120 * shopLvProg(st), 12, 6); ctx.fill();
  txt(ctx, an(shopLv(st)) + '/٩٩', 376, 43, 10, '#fff');
  txt(ctx, '🌟 ' + an(st.served), 466, 44, 12, '#c9b894', 'left');
  txt(ctx, '🍬 ' + an(st.sweets || 0), 556, 44, 12, '#e88aa0', 'left');
  // زرار ملء الشاشة
  ctx.fillStyle = 'rgba(255,255,255,.09)'; ellipse(ctx, 618, 18, 14, 14); ctx.fill();
  ctx.strokeStyle = '#e8c048'; ctx.lineWidth = 2; ctx.beginPath();
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx2, sy2]) => { ctx.moveTo(618 + sx2 * 4, 18 + sy2 * 8); ctx.lineTo(618 + sx2 * 4, 18 + sy2 * 4); ctx.lineTo(618 + sx2 * 8, 18 + sy2 * 4); });
  ctx.stroke();
}
function drawNav(ctx, st, rt) {
  const ng = ctx.createLinearGradient(0, NAVY, 0, H); ng.addColorStop(0, '#503e2a'); ng.addColorStop(1, '#2e2418');
  ctx.fillStyle = ng; ctx.fillRect(0, NAVY, W, H - NAVY);
  ctx.fillStyle = 'rgba(255,224,160,.25)'; ctx.fillRect(0, NAVY, W, 2);
  NAV.forEach((n, i) => {
    const nw = W / NAV.length, bx = nw / 2 + i * nw;
    const active = rt.panel === n.id;
    if (active) {
      const ag = ctx.createRadialGradient(bx, NAVY + 40, 6, bx, NAVY + 40, 52);
      ag.addColorStop(0, 'rgba(255,206,110,.34)'); ag.addColorStop(1, 'rgba(255,206,110,0)');
      ctx.fillStyle = ag; ctx.fillRect(bx - nw / 2, NAVY, nw, 84);
    }
    ctx.fillStyle = active ? '#7a5c36' : 'rgba(255,238,208,.07)'; rr(ctx, bx - nw / 2 + 3, NAVY + 8, nw - 6, 68, 12); ctx.fill();
    if (active) { ctx.strokeStyle = '#f0c060'; ctx.lineWidth = 2; rr(ctx, bx - nw / 2 + 3, NAVY + 8, nw - 6, 68, 12); ctx.stroke(); }
    txt(ctx, n.icon, bx, NAVY + 28, 22, '#fff');
    txt(ctx, n.name, bx, NAVY + 56, 14, active ? '#ffe898' : '#e2cfa8');
    if ((n.id === 'garden' && st.garden && (st.garden.plots.some(pl => pl.done) || (st.farm && st.farm.pens.some(pn => pn.ready)))) || (n.id === 'quests' && qClaimable(st)) || (n.id === 'store' && st.wh && ['veg', 'fish', 'farm'].some(g => whHave(st, g) < 6))) {
      ctx.fillStyle = '#7ab648'; ctx.beginPath(); ctx.arc(bx + 26, NAVY + 14, 8, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
    }
  });
}
// ---------- الطباخين والطاقم ----------
function drawStaff(ctx, st, rt, t) {
  rt.waiters.forEach((w, i) => {
    if ((w.kfloor || 0) !== rt.floor) return;
    if (!w.hidden) drawChibi(ctx, w.x, w.y + Math.sin(t * 8 + i) * (w.moving ? 2 : 0.5), 74, { ...(w.look || WAITER_LOOKS[i % WAITER_LOOKS.length]), blink: (t + i) % 4.4 < 0.12 });
    if (w.carry) drawDishArt(ctx, w.carry.art, w.x + 15, w.y - 30, 16);
    if (w.carryPlates) for (let pi = 0; pi < Math.min(w.carryPlates, 3); pi++) {
      ctx.fillStyle = '#e6dfd0'; ellipse(ctx, w.x + 15, w.y - 27 - pi * 4, 12, 5); ctx.fill();
      ctx.strokeStyle = '#b0a48c'; ctx.lineWidth = 1; ellipse(ctx, w.x + 15, w.y - 27 - pi * 4, 12, 5); ctx.stroke();
    }
  });
}

// ---------- منطق اللعب ----------
function newRuntime() {
  return {
    customers: [], // {x,y,tx,ty,look,state:'walkin'|'think'|'order'|'eating'|'leaving',dishId,patience,tbId,tip}
    waiters: [],   // {x,y,carry,task:{tbId,phase}}
    flies: [],     // {art,x,y,tx,ty,t,kind:'dish'|'coin',tbId}
    bills: [],     // فواتير مفتوحة بتتعرض
    msgs: [],      // {txt,x,y,t,color}
    nextCust: 4,
    hallScroll: 0, placeMode: null, floor: KF,
    girl: { x: 170, y: 540, tx: 170, ty: 540, wait: 3 },
    chatter: { t: 7, active: null, next: null },
    panel: null, foodCat: 'all', selDish: null,
    tutorial: 0, paused: false, over: false,
  };
}
function tablePos(i, rows) { const r2 = Math.max(1, rows || 4); const sp = r2 <= 1 ? 0 : Math.min(266, 800 / (r2 - 1)); return { x: 158 + (i % 2) * 324, y: 230 + sp * Math.floor(i / 2) }; }
function tablePos2(i) { return { x: 158 + (i % 2) * 324, y: 250 + Math.floor(i / 2) * 185 }; }
const SEATS = [{ dx: -92, dy: 6 }, { dx: 92, dy: 6 }, { dx: 0, dy: 86 }];
const PLATES = [{ dx: -52, dy: -6 }, { dx: 52, dy: -6 }, { dx: 30, dy: 6 }];
const slotsCount = st => (2 + (st.hallX || 0)) * 2;
const hallMaxScroll = st => 0; // مفيش سكرول — كل دور بيملى الشاشة على طولها
const tbVisY = (rt, tb) => tb.y - (rt.floor ? 0 : rt.hallScroll);
const tblHw = (st, tb) => { const h0 = tb.big ? 96 : tb.square ? 58 : 74; return st.shape === 'round' ? Math.round(h0 * 0.74) : st.shape === 'square' ? Math.round(h0 * 0.64) : h0; };
const seatPos = (st, rt, tb, seat, f) => { const hw = tblHw(st, tb) + 10, vy = (f || 0) === 0 ? tb.y - (rt.floor === 0 ? rt.hallScroll : 0) : tb.y; return seat === 0 ? { x: tb.x - hw, y: vy + 20 } : seat === 1 ? { x: tb.x + hw, y: vy + 20 } : { x: tb.x, y: vy + 60 }; };
const platePos = (st, rt, tb, seat) => ({ x: tb.x + PLATES[seat].dx * (tb.big ? 1.2 : 1), y: tbVisY(rt, tb) + PLATES[seat].dy });
const floorTables = (st, rt) => tablesOn(st, rt.floor || 0);
const COUNTER_Y = 706;
const STAFF_DOOR = { x: 584, y: 628, w: 38, h: 78 };
// عبور باب المطبخ على مرحلتين ثابتتين (مدخل ثم مخرج) — المرحلة بتتحفظ على الجرسون
// عشان ميحصلش رايح جاي عند خط الكاونتر
function doorRoute(w, tx, ty) {
  const tAbove = ty < COUNTER_Y;
  if ((w.y < COUNTER_Y) !== tAbove && !w.doorStage) w.doorStage = { dir: tAbove ? 'up' : 'down', through: false };
  if (!w.doorStage) return null;
  const doorX = STAFF_DOOR.x + 14;
  const up = w.doorStage.dir === 'up';
  const nearP = { x: doorX, y: COUNTER_Y + (up ? 26 : -26) };
  const farP = { x: doorX, y: COUNTER_Y + (up ? -26 : 26) };
  if (!w.doorStage.through) {
    if (Math.hypot(nearP.x - w.x, nearP.y - w.y) > 14) return nearP;
    w.doorStage.through = true;
  }
  if (Math.hypot(farP.x - w.x, farP.y - w.y) <= 12 || (w.y < COUNTER_Y) === tAbove) { w.doorStage = null; return null; }
  return farP;
}
function wNavGoal(st, rt, w, tx, ty, tf, dt) {
  if ((w.kfloor || 0) !== tf) {
    if (w.rideT != null) {
      w.rideT -= dt;
      if (w.rideT <= 0) { w.rideT = null; w.kfloor = tf; w.x = ELEV_PT.x; w.y = ELEV_PT.y; w.hidden = false; rt.elevAct = { floor: tf, t: 1.3 }; }
      return null;
    }
    if (Math.hypot(ELEV_PT.x - w.x, ELEV_PT.y - w.y) < 12) { w.rideT = 0.9; w.hidden = true; rt.elevAct = { floor: w.kfloor || 0, t: 1.3 }; return null; }
    return ELEV_PT;
  }
  return { x: tx, y: ty };
}
const stoveX = (i, n) => KITCHEN.x + 92 + i * Math.min(130, 386 / Math.max(1, n - 1));
const PHONE = { x: KITCHEN.x + 31, y: KITCHEN.y + 138 };
function drawPhone(ctx, st, rt, t) {
  if (!st.up.phone) { rt._phoneRect = null; return; }
  const ring = rt.phoneCall, sh = ring ? Math.sin(t * 28) * 3 : 0;
  ctx.save(); ctx.translate(PHONE.x + sh, PHONE.y); ctx.scale(1.0, 1.0);
  ctx.fillStyle = '#3a2e28'; rr(ctx, -26, -6, 52, 26, 8); ctx.fill();
  ctx.fillStyle = ring ? '#e0503c' : '#c8453a'; rr(ctx, -30, -16, 60, 14, 7); ctx.fill();
  ctx.fillStyle = '#e8e0d0'; ellipse(ctx, 0, 8, 9, 7); ctx.fill();
  ctx.restore();
  txt(ctx, '☎', PHONE.x, PHONE.y - 28, 20, ring ? '#ffe898' : '#e8d8b8');
  rt._phoneRect = { x: PHONE.x - 36, y: PHONE.y - 44, w: 72, h: 84 };
  if (ring) {
    const bw = 30 + ring.items.length * 26, bx = PHONE.x - 18, by = PHONE.y - 82;
    ctx.fillStyle = '#fffbe8'; rr(ctx, bx, by, bw, 34, 12); ctx.fill(); ctx.strokeStyle = '#e0503c'; ctx.lineWidth = 3; rr(ctx, bx, by, bw, 34, 12); ctx.stroke();
    ring.items.forEach((id, i) => drawDishArt(ctx, dishById(id).art, bx + 22 + i * 26, by + 20, 13));
    txt(ctx, 'دليفري! دوسي ردّي', bx, by - 10, 13, '#ffe898', 'left');
    ctx.fillStyle = 'rgba(0,0,0,.35)'; rr(ctx, bx, by + 38, bw, 6, 3); ctx.fill(); ctx.fillStyle = '#e0503c'; rr(ctx, bx, by + 38, bw * clamp(ring.t / 28, 0, 1), 6, 3); ctx.fill();
  }
  const act = (rt.delivs || []).filter(d => d.state !== 'done').length;
  if (act) txt(ctx, '🛵 ' + an(act), PHONE.x + 34, PHONE.y + 20, 14, '#ffe898');
}
function drawCounterGlass(ctx, t) {
  const gy = SIDE.y + 2, gx = 16, gw = 450;
  ctx.fillStyle = 'rgba(190,220,238,.22)'; ctx.fillRect(gx, gy, gw, 54);
  ctx.save(); ctx.beginPath(); ctx.rect(gx, gy, gw, 54); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,.3)';
  for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(gx + 50 + i * 120, gy); ctx.transform(1, 0, -0.35, 1, 0, 0); ctx.fillRect(0, 0, 12, 54); ctx.restore(); }
  ctx.restore();
  ctx.fillStyle = '#7a5232'; ctx.fillRect(gx - 4, gy - 6, gw + 8, 8);
  for (let i = 0; i <= 3; i++) ctx.fillRect(gx + i * (gw / 3) - 2, gy - 6, 5, 60);
}
function drawStaffDoor(ctx, t, rt) {
  const { x, y, w, h } = STAFF_DOOR;
  const open = rt ? (rt.doorOpen || 0) : 0;
  // كتل الحيطة حوالين الفتحة
  ctx.fillStyle = '#6b4a30'; ctx.fillRect(x - 6, y - 10, w + 12, 10); ctx.fillRect(x - 6, y + h, w + 12, 10);
  ctx.fillStyle = '#4a3524'; ctx.fillRect(x - 6, y - 10, w + 12, 3); ctx.fillRect(x - 6, y + h + 7, w + 12, 3);
  // قوائم الباب
  ctx.fillStyle = '#5a3a24'; ctx.fillRect(x - 5, y - 10, 6, h + 20); ctx.fillRect(x + w - 1, y - 10, 6, h + 20);
  ctx.fillStyle = '#7a5232'; ctx.fillRect(x - 3, y - 8, 3, h + 16); ctx.fillRect(x + w + 1, y - 8, 3, h + 16);
  // فتحة الباب
  ctx.fillStyle = '#241812'; ctx.fillRect(x + 1, y, w - 2, h);
  // ورقة الباب: مفصلة على الشمال، بتفتح وتقفل
  ctx.save();
  ctx.translate(x + 2, y);
  const a = open * 1.25;
  ctx.transform(1, 0, -Math.sin(a) * 0.5, 1, 0, 0);
  const pw = Math.max(6, (w - 6) * Math.cos(a * 0.8));
  ctx.fillStyle = 'rgba(0,0,0,.25)'; rr(ctx, 2, 7, pw, h - 7, 3); ctx.fill();
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#a5714a'); grad.addColorStop(1, '#7a5232');
  ctx.fillStyle = grad; rr(ctx, 0, 2, pw, h - 4, 3); ctx.fill();
  ctx.strokeStyle = '#4a3524'; ctx.lineWidth = 1.5; rr(ctx, 0, 2, pw, h - 4, 3); ctx.stroke();
  if (pw > 13) {
    const gx = 4, gy = 8, gw = pw - 8, gh = h * 0.42;
    ctx.fillStyle = '#bfe0ee'; rr(ctx, gx, gy, gw, gh, 2); ctx.fill();
    ctx.strokeStyle = '#4a3524'; ctx.lineWidth = 1.2; rr(ctx, gx, gy, gw, gh, 2); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.45)';
    ctx.beginPath(); ctx.moveTo(gx + 3, gy + gh); ctx.lineTo(gx + gw * 0.45, gy); ctx.lineTo(gx + gw * 0.7, gy); ctx.lineTo(gx + gw * 0.28, gy + gh); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(74,53,36,.55)'; rr(ctx, 4, h * 0.62, pw - 8, h * 0.28, 2); ctx.stroke();
  }
  ctx.fillStyle = '#e8c268'; ellipse(ctx, pw - 5, h / 2, 3, 3); ctx.fill();
  ctx.fillStyle = '#a8842e'; ellipse(ctx, pw - 5.5, h / 2 - 0.5, 1.4, 1.4); ctx.fill();
  ctx.restore();
}
const ROOM_POS = (i, n) => { n = n || 4; const rows = Math.ceil(n / 2), col = i % 2, row = Math.floor(i / 2), rh = rows <= 2 ? 252 : 164, pitch = rows <= 2 ? 272 : 180, rx = 12 + col * 314, ry = (rows <= 2 ? 150 : 142) + row * pitch; return { rx, ry, rw: 302, rh, cx: rx + 151, ty: ry + (rows <= 2 ? 150 : 104) }; };
const floorPos = (f, slot, n) => { if (f === 5) { const r0 = ROOM_POS(slot, n); return { x: r0.cx, y: r0.ty }; } const rows = Math.ceil(n / 2), row = Math.floor(slot / 2), x = 158 + (slot % 2) * 324; if (f === 4 || f === 7) { const sp2 = rows <= 1 ? 0 : Math.min(230, 700 / (rows - 1)); return { x, y: 372 + sp2 * row }; } const sp = rows <= 1 ? 0 : Math.min(266, 800 / (rows - 1)); return { x, y: 230 + sp * row }; };
function relayoutFloor(st, f) { const L = tablesOn(st, f); L.forEach((tb, i) => { const q = floorPos(f, i, L.length); tb.x = q.x; tb.y = q.y; }); }
function mkTable(slot, big, floor) { const f = floor || (big ? 1 : 0); const pos = f === 5 ? { x: ROOM_POS(slot).cx, y: ROOM_POS(slot).ty } : (f === 4 || f === 7) ? floorPos(f, slot, 4) : big ? tablePos2(slot) : tablePos(slot); return { id: f === 0 ? 'tb' + slot : f === 1 ? 'vb' + slot : 'f' + f + 't' + slot, slot, ...pos, big: !!big, floor: f, square: !big && slot % 2 === 1, coins: 0, tip: 0, thanks: 0, angry: 0, finished: 0 }; }
function custLook() { return { ...pick(CUSTOMER_LOOKS) }; }
const WAITER_LOOKS = [
  { name: 'محمود', hair: '#2e2a28', hairStyle: 'short', eye: '#4a3a2e', outfit: '#3a3a42', apron: '#f6f2ea', skin: '#e8bd94' },
  { name: 'أميرة', hair: '#5e4230', hairStyle: 'bun', eye: '#42556a', outfit: '#3a3a42', apron: '#f6f2ea', skin: '#f2cfae', lashes: true },
  { name: 'حسن', hair: '#1e1e24', hairStyle: 'spiky', eye: '#3a3a3a', outfit: '#3a3a42', apron: '#f6f2ea', skin: '#c98a5a' },
  { name: 'هبة', hair: '#4a2a1e', hairStyle: 'twin', eye: '#4a5e46', outfit: '#3a3a42', apron: '#f6f2ea', skin: '#ecc49c', lashes: true },
];
const CHILD_LOOKS = [
  { hair: '#4a3a2e', hairStyle: 'twin', eye: '#5a4632', outfit: '#e88aa0', skin: '#f2cfae', lashes: true, child: true },
  { hair: '#2e2a28', hairStyle: 'short', eye: '#42556a', outfit: '#f0c040', skin: '#efc9a3', child: true },
  { hair: '#5e4230', hairStyle: 'bob', eye: '#7a5a2e', outfit: '#7ab6d8', skin: '#eac096', lashes: true, child: true },
];
const GIRL_LOOK = { hair: '#6e4a34', hairStyle: 'twin', eye: '#4a5e46', outfit: '#e88aa0', skin: '#f2cfae', lashes: true, child: true };
const MEN_LOOKS = CUSTOMER_LOOKS.filter(l => !l.lashes && !l.old);
const WOMEN_LOOKS = CUSTOMER_LOOKS.filter(l => l.lashes);
const OLD_LOOKS = CUSTOMER_LOOKS.filter(l => l.old);
const FAMILIES = [['F', 'C'], ['M', 'F'], ['M', 'F', 'C'], ['O', 'O'], ['O', 'O', 'M'], ['O', 'O', 'F'], ['F', 'C', 'C'], ['M', 'F', 'O']];
const VIP_LOOKS = [
  { skin: '#e8b88a', hair: '#2a2a2e', hairStyle: 'short', eye: '#3a3a42', outfit: '#2e2e38', glasses: true },
  { skin: '#d8a878', hair: '#4a2a1e', hairStyle: 'bob', eye: '#4a3a2e', outfit: '#3e2e4e', glasses: true, lashes: true },
  { skin: '#c98a5a', hair: '#1e1e24', hairStyle: 'short', eye: '#2e2e36', outfit: '#4e2e2e' },
  { skin: '#f0c89a', hair: '#6a6a72', hairStyle: 'long', eye: '#4a4a52', outfit: '#24303e', glasses: true, lashes: true },
];
function vipLook() { return { ...pick(VIP_LOOKS) }; }

function startCook(st, rt, stoveIdx, dishId) {
  const d = dishById(dishId || rt.selDish);
  if (!d || !st.unlocked[d.id]) return false;
  if (st.hearts < d.hearts) { pushMsg(rt, 'القلوب مش كفاية! استني شوية', KITCHEN.x + 200, KITCHEN.y - 20, '#e06060'); return false; }
  const need = ingNeed(d), lack = Object.keys(need).filter(g => whHave(st, g) < need[g]);
  if (lack.length) { pushMsg(rt, 'ناقص ' + lack.map(g => WH_GROUPS[g].icon + ' ' + WH_GROUPS[g].name.split(' ')[0]).join(' و') + ' — افتحي المخزن 📦 أو اطلعي المزرعة', KITCHEN.x + 200, KITCHEN.y - 20, '#e06060'); return false; }
  const ccost = cookCost(d);
  if (st.coins < ccost) { pushMsg(rt, 'محتاجة ' + money(ccost) + ' جنيه عشان تطبخي ' + d.name, KITCHEN.x + 200, KITCHEN.y - 20, '#e06060'); return false; }
  if ((st.stock[d.id] || 0) >= maxStockPer(st)) { pushMsg(rt, 'المخزون مليان من الطبق ده', KITCHEN.x + 200, KITCHEN.y - 20, '#e8a040'); return false; }
  if (st.cooking.length >= st.cooksN) { pushMsg(rt, 'كل الشيفات مشغولين', KITCHEN.x + 200, KITCHEN.y - 20, '#e8a040'); return false; }
  if (st.cooking.find(c => c.stove === stoveIdx)) return false;
  // أقل شيف فاضي ياخد الشغلانة — مفيش شيف واقف من غير شغل
  const usedCooks = st.cooking.map(c => c.cook);
  let cookIdx = 0; while (usedCooks.includes(cookIdx)) cookIdx++;
  st.hearts -= d.hearts; st.coins -= ccost; Object.keys(need).forEach(g => whTake(st, g, need[g]));
  st.cooking.push({ dishId: d.id, t: 0, dur: d.cook * 0.6 * cookSpeedMul(st) / (st.chefLv || 1), stove: stoveIdx, cook: cookIdx });
  pushMsg(rt, 'بدأ الطبخ: ' + d.name + ' (−' + money(ccost) + ')', stoveX(stoveIdx, st.stoves), KITCHEN.y + 60, '#7ab648');
  return true;
}
function pushMsg(rt, txt, x, y, color) { rt.msgs.push({ txt, x, y, t: 0, color }); }
const REORDER_LINES = ['عايز كمان طبق! 😋', 'هطلب حاجة تانية!', 'الأكل تحفة، هطلب تاني!', 'مش قادر أقاوم، واحد كمان!', 'لسه جعان 😅 ممكن كمان؟', 'الطبق ده عجبني أوي، تاني لو سمحتي!'];
const DELIV_THANKS = [
  'العميل: تحية للشيف، الأكل جامد! 👩‍🍳',
  'العميل: يسلم إيد اللي طبخ ❤',
  'العميل: شكرًا للموصّل، وصل بسرعة! 🛵',
  'العميل: الأكل لسه سخن، ربنا يباركلكم 🙏',
  'العميل: أحلى مطعم في المنطقة ⭐',
  'العميل: البقشيش ده للموصّل الشاطر! 🛵',
  'العميل: تحياتي للشيف على الطعم ده 👏',
];
const DELIV_REJECT = [
  'العميل رفض الأوردر — ده مش اللي طلبه! 😡',
  'الأوردر وصل غلط والعميل رده 😞',
  'العميل زعل: الأكل مش بتاعه! راجعي الشنطة المرة الجاية',
];
function sendOff(cu) { cu.state = 'leaving'; if ((cu.onFloor || 0) > 0) { cu.leaving = true; cu.tx = ELEV_PT.x; cu.ty = ELEV_PT.y; } else { cu.tx = 46; cu.ty = 330; } }

function lookFor(role) {
  return role === 'M' ? { ...pick(MEN_LOOKS) } : role === 'F' ? { ...pick(WOMEN_LOOKS) } : role === 'O' ? { ...pick(OLD_LOOKS) } : { ...pick(CHILD_LOOKS) };
}
function wantDish(st) { let u = DISHES.filter(d => st.unlocked[d.id]); const dr = u.filter(d => d.cu === 'dr'), fd = u.filter(d => d.cu !== 'dr'); if (dr.length && fd.length) u = Math.random() < 0.3 ? dr : fd; const i = u.filter(d => (st.stock[d.id] || 0) > 0); return (i.length && Math.random() < 0.8 ? pick(i) : pick(u)).id; }
function spawnCustomer(st, rt) { const before0 = rt.customers.length; spawnCustomer0(st, rt); tagCustomers(st, rt, before0); }
function spawnCustomer0(st, rt) {
  const occupants = tb => rt.customers.filter(c => c.tbId === tb.id && c.state !== 'leaving').length;
  const freeSeats = tb => 3 - occupants(tb);
  const unlockedIds = DISHES.filter(d => st.unlocked[d.id]);
  const inStock = unlockedIds.filter(d => (st.stock[d.id] || 0) > 0);
  const want = () => wantDish(st);
  const upF = openFloors(st).filter(f => f > 0);
  if (upF.length && Math.random() < 0.3 + 0.05 * (upF.length - 1)) {
    const f = pick(upF);
    const freeTb = tablesOn(st, f).filter(tb => occupants(tb) < 3 && !(tb.finished > 0) && !(tb.bill && tb.bill.length) && !tb.billing);
    if (!freeTb.length) return;
    const tb = pick(freeTb);
    const usedSeats = rt.customers.filter(c => c.tbId === tb.id && c.state !== 'leaving').map(c => c.seat);
    const seat = [0, 1, 2].find(s2 => !usedSeats.includes(s2));
    const sp = seatPos(st, rt, tb, seat, f);
    const dv = want();
    const perf = FLOORS[f].theater ? ((st.up && st.up.performer) || 0) : 0;
    rt.customers.push({
      x: 46, y: 330, tx: ELEV_PT.x, ty: ELEV_PT.y, floor: f, onFloor: 0, vip: true, fmult: FLOORS[f].mult * (1 + 0.1 * perf),
      look: (FLOORS[f].theater || FLOORS[f].cinema) ? { ...pick(CUSTOMER_LOOKS) } : vipLook(), state: 'walkin', thinkT: rnd(1.0, 2.0), dishId: dv, patience: pricePatience(st, dv) * (1 + 0.12 * perf), tbId: tb.id, eatT: 0, tip: 0, seat,
    });
    return;
  }
  // عيلة أو زبون لوحده
  const family = Math.random() < 0.55 ? pick(FAMILIES) : null;
  const size = family ? family.length : 1;
  const roles = family || ['?'];
  const grp = { roles, looks: roles.map(r => r === '?' ? custLook() : lookFor(r)), fam: !!family };
  if (!seatGroup(st, rt, grp)) { rt.queue = rt.queue || []; if (rt.queue.length < 6) rt.queue.push(grp); }
}
function seatGroup(st, rt, grp) {
  const size = grp.roles.length;
  const occ = tb => rt.customers.filter(c => c.tbId === tb.id && c.state !== 'leaving').length;
  const freeTb = st.tables.filter(tb => 3 - occ(tb) >= size && !(tb.finished > 0) && !(tb.bill && tb.bill.length) && !tb.billing);
  if (!freeTb.length) return false;
  const tb = pick(freeTb);
  const usedSeats = rt.customers.filter(c => c.tbId === tb.id && c.state !== 'leaving').map(c => c.seat);
  const seats = [0, 1, 2].filter(s2 => !usedSeats.includes(s2)).slice(0, size);
  const gid = 'g' + Math.floor(Math.random() * 1e9);
  const before0 = rt.customers.length;
  grp.roles.forEach((role, mi) => {
    const seat = seats[mi];
    const sp = seatPos(st, rt, tb, seat, 0);
    const dm = wantDish(st);
    const qs = grp.qpos ? grp.qpos[mi] : null;
    rt.customers.push({
      x: qs ? qs.x : 46 - mi * 30, y: qs ? qs.y : 330 + (mi % 2) * 18, tx: sp.x, ty: sp.y, floor: 0, onFloor: 0, group: gid,
      look: grp.looks[mi], child: role === 'C',
      state: 'walkin', dishId: dm, patience: (grp.fam ? 1.15 : 1) * pricePatience(st, dm), tbId: tb.id, eatT: 0, tip: 0, seat,
    });
  });
  tagCustomers(st, rt, before0);
  return true;
}
const QPOS = i => ({ x: 48, y: 410 + i * 40 });
function serveCustomer(st, rt, cu) {
  const d = dishById(cu.dishId);
  if (!d || (st.stock[d.id] || 0) <= 0) { pushMsg(rt, 'مفيش من الطبق ده في البوفيه!', cu.x, cu.y - 60, '#e06060'); return false; }
  if (st.plates <= 0) { pushMsg(rt, 'مفيش أطباق نضيفة! اغسلي من الحوض', cu.x, cu.y - 60, '#e06060'); return false; }
  st.stock[d.id]--; st.plates--;
  const tb = allTables(st).find(t2 => t2.id === cu.tbId);
  rt.flies.push({ art: d.art, x: ELEV_PT.x, y: ELEV_PT.y - 30, tx: tb.x, ty: tbVisY(rt, tb) - 4, t: 0, kind: 'dish', tbId: cu.tbId, cust: cu });
  return true;
}
function finishServe(st, rt, fl) {
  const cu = fl.cust;
  if (!cu || cu.state !== 'order') return;
  cu.servedDish = dishById(cu.dishId);
  cu.state = 'eating'; cu.eatT = 3.2; sfx(st, 'serve');
  cu.tip = cu.patience > 0.6 ? Math.round(dishPrice(st, dishById(cu.dishId)) * 0.2) : 0;
  cu.tip = Math.round((cu.tip + (cu.tipBonus || 0)) * (st.up.silver ? 1.5 : 1));
  const tbB = allTables(st).find(t2 => t2.id === cu.tbId);
  if (tbB) {
    tbB.bill = tbB.bill || [];
    const d0 = dishById(cu.dishId), p0 = dishPrice(st, d0);
    if (cu.extra) { tbB.bill.push({ name: cu.extra.name, price: Math.round(cu.extra.price * (cu.fmult || 1)) }); cu.tip += Math.round(cu.extra.price * 0.3); }
    tbB.bill.push({ name: d0.name, price: Math.round((p0 * (cu.fmult || (cu.vip ? 2 : 1))) * (st.up.silver ? 1.1 : 1)) });
    if (cu.vip) tbB.bill.push({ name: 'خدمة VIP', price: Math.round(p0 * 0.4) });
    tbB.bill.push({ name: 'مية معدنية', price: 5 });
  }
}
function updateGame(st, rt, dt) {
  if (rt.callView && rt.phoneCall) return;
  if (rt.paused || !st.started) return;
  // يوم جاي
  st.dayT -= dt;
  if (st.dayT <= 0) { st.day++; st.dayT = DAY_LEN; dailyEnsure(st); st.hearts = Math.min(maxHearts(st), st.hearts + 6); pushMsg(rt, 'يوم جديد! يوم ' + an(st.day), W / 2, 120, '#ffe898'); }
  // قلوب
  if (st.hearts < maxHearts(st)) { st.heartT -= dt; if (st.heartT <= 0) { st.hearts = Math.min(maxHearts(st), st.hearts + 1); st.heartT = 10; } }
  // طبخ
  for (let i = st.cooking.length - 1; i >= 0; i--) {
    const c = st.cooking[i];
    c.t += dt;
    if (c.t >= c.dur) {
      st.cooking.splice(i, 1);
      const d = dishById(c.dishId);
      const add = Math.min(d.batch + (st.dishLv[d.id] || 1) - 1, maxStockPer(st) - (st.stock[d.id] || 0));
      st.stock[d.id] = (st.stock[d.id] || 0) + Math.max(0, add);
      st.dishProg[d.id] = (st.dishProg[d.id] || 0) + 1; st.q.cooked++; sfx(st, 'cook');
      const needLv = 2 + (st.dishLv[d.id] || 1);
      if (st.dishProg[d.id] >= needLv) { st.dishProg[d.id] = 0; st.dishLv[d.id] = (st.dishLv[d.id] || 1) + 1; pushMsg(rt, d.name + ' بقى لفل ' + an(st.dishLv[d.id]) + '!', W / 2, 100, '#7ab648'); }
      pushMsg(rt, d.name + ' جاهز! +' + an(add), SIDE.x + 200, SIDE.y - 8, '#7ab648');
    }
  }
  updateChatter(st, rt, dt);
  // باب المطبخ: بيفتح لما حد من الطاقم يقرب منه، وبيقفل لوحده
  if (rt.elevAct) { rt.elevAct.t -= dt * 1.1; if (rt.elevAct.t <= 0) rt.elevAct = null; }
  // الشيفات بتشتغل لوحدها: أوردر مستني + بوتاجاز فاضي + شيف فاضية
  // (ممنوع وهي فاتحة بانيل أو مختارة بوتاجاز — ميسحبش البوتاجاز من إيدها)
  if (st.started && !rt.panel && st.cooking.length < st.cooksN) {
    for (let si = 0; si < st.stoves && st.cooking.length < st.cooksN; si++) {
      if (si === rt.stovePick) continue;
      if (st.cooking.find(c => c.stove === si)) continue;
      const order = rt.customers.filter(c => c.state === 'order').sort((a, b) => a.patience - b.patience)
        .find(cu => { const d = dishById(cu.dishId); return d && (st.stock[d.id] || 0) < 3 && (st.stock[d.id] || 0) + d.batch + ((st.dishLv[d.id] || 1) - 1) <= maxStockPer(st) && !st.cooking.find(c => c.dishId === d.id) && st.hearts >= d.hearts && st.coins >= cookCost(d); });
      if (!order) break;
      if (startCook(st, rt, si, order.dishId)) pushMsg(rt, 'بدأت تطبخ ' + dishById(order.dishId).name + ' 👩‍🍳', SIDE.x + 190, SIDE.y - 42, '#7ab648');
    }
  }
  // طابور الانتظار: أول مجموعة تاخد أول ترابيزة فاضية
  if (rt.queue && rt.queue.length) { const g0 = rt.queue[0]; g0.qpos = g0.roles.map((r, mi) => ({ x: 48 + mi * 22, y: QPOS(0).y })); if (seatGroup(st, rt, g0)) rt.queue.shift(); }
  // زباين جداد
  rt.nextCust -= dt;
  if (rt.nextCust <= 0 && rt.customers.filter(c => c.state !== 'leaving').length >= Math.ceil(allTables(st).length * 1.5) + 1) rt.nextCust = 3;
  else if (rt.nextCust <= 0) { spawnCustomer(st, rt); rt.nextCust = clamp(12 - shopLv(st) * 0.4 - (st.tables.length - 3) * 0.6, 5, 11) * rnd(0.85, 1.25); }
  // حركة الزباين
  for (let i = rt.customers.length - 1; i >= 0; i--) {
    const cu = rt.customers[i];
    if (cu.state === 'ride') {
      cu.rideT -= dt;
      if (cu.rideT <= 0) {
        cu.onFloor = cu.rideTo; cu.x = ELEV_PT.x; cu.y = ELEV_PT.y; rt.elevAct = { floor: cu.rideTo, t: 1.3 };
        if (cu.leaving) { cu.state = 'walkout'; cu.tx = 46; cu.ty = 330; }
        else cu.state = 'walkseat';
      }
      continue;
    }
    if (cu.state === 'walkin' || cu.state === 'walkseat' || cu.state === 'walkout' || cu.state === 'leaving') {
      if (cu.state === 'walkin' && !(cu.floor || 0)) { const tb0 = st.tables.find(t2 => t2.id === cu.tbId); if (tb0) { const sp0 = seatPos(st, rt, tb0, cu.seat, 0); cu.tx = sp0.x; cu.ty = sp0.y; } }
      if (cu.state === 'walkseat') { const tb0 = tablesOn(st, cu.floor || 0).find(t2 => t2.id === cu.tbId); if (tb0) { const sp0 = seatPos(st, rt, tb0, cu.seat, cu.floor); cu.tx = sp0.x; cu.ty = sp0.y; } }
      const dx = cu.tx - cu.x, dy = cu.ty - cu.y, dist = Math.hypot(dx, dy);
      const sp = 90 * dt;
      if (dist < sp) {
        cu.x = cu.tx; cu.y = cu.ty;
        if (cu.state === 'walkin') {
          if ((cu.floor || 0) > 0) { cu.state = 'ride'; cu.rideTo = cu.floor; cu.rideT = 1.2; rt.elevAct = { floor: 0, t: 1.3 }; }
          else { cu.state = 'think'; cu.thinkT = rnd(1.2, 2.4); }
        } else if (cu.state === 'walkseat') { cu.state = 'think'; cu.thinkT = rnd(1.2, 2.4); }
        else if (cu.state === 'leaving' && cu.leaving && (cu.onFloor || 0) > 0) { cu.state = 'ride'; cu.rideTo = 0; cu.rideT = 1.2; rt.elevAct = { floor: cu.onFloor, t: 1.3 }; }
        else rt.customers.splice(i, 1);
      }
      else { cu.x += dx / dist * sp; cu.y += dy / dist * sp; }
      continue;
    }
    if (cu.state === 'think' || cu.state === 'order' || cu.state === 'eating') { const tbS = tablesOn(st, cu.floor || 0).find(t2 => t2.id === cu.tbId); if (tbS) { const spS = seatPos(st, rt, tbS, cu.seat, cu.floor); cu.x = spS.x; cu.y = spS.y; } }
    if (cu.state === 'think') {
      cu.thinkT -= dt;
      if (cu.thinkT <= 0) {
        cu.state = 'order';
        if (cu.maxRounds == null) cu.maxRounds = 1 + (Math.random() < 0.45 ? 1 : 0) + (Math.random() < 0.2 ? 1 : 0);
        cu.rounds = cu.rounds || 1;
        cu.extra = Math.random() < 0.4 ? pick(EXTRAS) : null;
        if (cu.extra) pushMsg(rt, 'عايز ' + cu.extra.name + ' ' + cu.extra.icon, cu.x, cu.y - 78, '#c98a2a');
      }
      continue;
    }
    if (cu.state === 'order') {
      cu.patience -= dt / 38;
      if (rt.waiters.length && !cu.waiterOnIt) {
        const w = rt.waiters.find(w2 => !w2.task);
        if (w && (st.stock[cu.dishId] || 0) > 0 && st.plates > 0) { cu.waiterOnIt = true; w.task = { cust: cu, phase: 'greet' }; }
      }
      if (cu.patience <= 0) {
        const tb = tablesOn(st, cu.floor || 0).find(t2 => t2.id === cu.tbId); if (tb) tb.angry = 1;
        st.lost++; st.xp = Math.max(0, st.xp - 3);
        pushMsg(rt, 'زبون زعل ومشي!', cu.x, cu.y - 60, '#e06060');
        sendOff(cu); cu.angry = true; sfx(st, 'angry'); if (st.up.reviews) pushReview(st, Math.random() < 0.5 ? 1 : 2, pick(REVIEW_BAD));
      }
      continue;
    }
    if (cu.state === 'eating') {
      cu.eatT -= dt;
      if (cu.eatT <= 0) {
        const tb = tablesOn(st, cu.floor || 0).find(t2 => t2.id === cu.tbId);
        const d = dishById(cu.dishId);
        const mult = cu.fmult || (cu.vip ? 2 : 1);
        tb.tip += cu.tip; tb.finished = (tb.finished || 0) + 1; tb.thanks = 1.6; cu.servedDish = null;
        if ((cu.rounds || 1) < (cu.maxRounds || 1) && cu.patience > 0.25) {
          cu.rounds = (cu.rounds || 1) + 1; cu.extra = null; cu.state = 'think'; cu.thinkT = 2.2;
          const nd = Math.random() < 0.35 ? cu.dishId : wantDish(st); cu.dishId = nd; cu.patience = 1;
          pushMsg(rt, pick(REORDER_LINES), cu.x, cu.y - 78, '#c98a2a');
        } else sendOff(cu);
      }
    }
  }
  // الجرسون الفاضي يلمّ الأطباق الوسخة من أي ترابيزة
  for (const w of rt.waiters) {
    if (w.task) continue;
    const dtb = allTables(st).find(tb => (tb.finished || 0) > 0 && !tb.waiterOnIt);
    if (dtb) { dtb.waiterOnIt = true; w.task = { tb: dtb, phase: 'collect' }; }
  }
  // تلفون الدليفري
  if (st.up.phone) {
    rt.delivs = rt.delivs || [];
    if (rt.phoneCall && !rt.callView) { rt.phoneCall.t -= dt; if (rt.phoneCall.t <= 0) { pushMsg(rt, 'فاتك مكالمة دليفري! 📞', PHONE.x - 30, PHONE.y - 60, '#e06060'); rt.phoneCall = null; rt.phoneT = 20 + Math.random() * 20; } }
    else { rt.phoneT = (rt.phoneT == null ? 12 : rt.phoneT) - dt; if (rt.phoneT <= 0 && !rt.phoneCall && rt.delivs.filter(d => d.state !== 'done').length < 3) { const u = DISHES.filter(d => st.unlocked[d.id]); const n = 1 + (Math.random() < 0.5 ? 1 : 0) + (Math.random() < 0.2 ? 1 : 0); const its = Array.from({ length: n }, () => pick(u).id); const nm = its.map(id => dishById(id).name).join(' و');
      const LINES = ['السلام عليكم، ممكن ' + nm + ' توصيل؟', 'ألو؟ عايز ' + nm + ' بسرعة لو سمحتي!', 'مساء الخير، عاوز أطلب ' + nm + ' للبيت.', 'يا Moon Moon، ابعتي ' + nm + ' لو سمحتي 🙏', 'ألو، عندكم ' + nm + '؟ عايزهم دليفري.'];
      rt.phoneCall = { items: its, t: 28, look: custLook(), line: pick(LINES) }; sfx(st, 'ring'); } }

  }
  // موصّلين الدليفري: كل أوردر مبعوت لوحده، وكام أوردر ممكن يكونوا في الطريق مع بعض
  if (rt.delivs) for (let di = rt.delivs.length - 1; di >= 0; di--) {
    const d = rt.delivs[di];
    if (d.state !== 'away') continue;
    d.away -= dt;
    if (d.away > 0) continue;
    const need = {}; d.items.forEach(id => { need[id] = (need[id] || 0) + 1; });
    const got = {}; (d.bag || []).forEach(id => { got[id] = (got[id] || 0) + 1; });
    const ok = Object.keys(need).every(id => (got[id] || 0) === need[id]) && Object.keys(got).every(id => (need[id] || 0) === got[id]);
    if (ok) {
      const tip2 = Math.round(d.pay * 0.25);
      st.coins += d.pay + tip2; st.served++; st.xp += 10;
      pushMsg(rt, 'الأوردر وصل سليم! +' + money(d.pay) + ' وبقشيش ' + money(tip2) + ' 🛵', W / 2, 260, '#ffe898');
      pushMsg(rt, pick(DELIV_THANKS), W / 2, 300, '#8ad8ff');
    } else {
      st.lost++; st.xp = Math.max(0, st.xp - 3);
      pushMsg(rt, pick(DELIV_REJECT), W / 2, 280, '#e06060');
    }
    rt.delivs.splice(di, 1); save(st);
  }
  // الجرسونات
  for (const w of rt.waiters) {
    w.moving = false;
    if (!w.task) {
      const wi = rt.waiters.indexOf(w); const home = { x: ELEV.x - 26 - (wi % 3) * 46, y: ELEV_PT.y + 8 + Math.floor(wi / 3) * 42 };
      const hg = wNavGoal(st, rt, w, home.x, home.y, 0, dt);
      if (!hg) continue;
      const hdx = hg.x - w.x, hdy = hg.y - w.y, hdist = Math.hypot(hdx, hdy);
      if (hdist > 4) { const hsp = 90 * (st.waiterLv || 1) * dt; w.x += hdx / hdist * Math.min(hsp, hdist); w.y += hdy / hdist * Math.min(hsp, hdist); }
      continue;
    }
    let target, tf;
    if (w.task.tb) {
      const tb = w.task.tb;
      const tbf = tb.floor || (tb.big ? 1 : 0);
      if (w.task.phase === 'collect') { tf = tbf; target = { x: tb.x + 60, y: Math.max(((tbf === 0 && rt.floor === 0) ? tbVisY(rt, tb) : tb.y) + 10, 120) }; }
      else { tf = KF; target = { x: sinkPosX(st, 0) + 84, y: sinkRowY() + 60 }; }
    } else {
      const cu = w.task.cust;
      const tb = tablesOn(st, cu.floor || 0).find(t2 => t2.id === cu.tbId);
      if (w.task.phase === 'fetch') { tf = KF; target = { x: SIDE.x + 70 + rt.waiters.indexOf(w) * 44, y: SIDE.y + 46 }; }
      else { tf = cu.floor || 0; target = { x: tb.x + 60, y: Math.max(((tf === 0 && rt.floor === 0) ? tbVisY(rt, tb) : tb.y) + 10, 120) }; }
    }
    // أول ما يوصل الترابيزة في greet: وقفة قصيرة يسجّل فيها الطلب
    if (w.task.cust && w.task.phase === 'greetwait') { w.greetT = (w.greetT == null ? 0.7 : w.greetT) - dt; }
    const goal = wNavGoal(st, rt, w, target.x, target.y, tf, dt);
    if (!goal) continue;
    const dx = goal.x - w.x, dy = goal.y - w.y, dist = Math.hypot(dx, dy);
    const onTf = (w.kfloor || 0) === tf;
    const tdist = Math.hypot(target.x - w.x, target.y - w.y);
    const sp = 120 * (st.waiterLv || 1) * dt;
    w.moving = !onTf || tdist > 6;
    if (!onTf || tdist > 6) { w.x += dx / dist * Math.min(sp, dist); w.y += dy / dist * Math.min(sp, dist); continue; }
    if (w.task.tb) {
      const tb = w.task.tb;
      if (w.task.phase === 'collect') {
        const n2 = tb.finished || 0; tb.finished = 0;
        if (n2 > 0) { w.carryPlates = n2; w.task = { tb, phase: 'tosink' }; }
        else { w.task = null; tb.waiterOnIt = false; }
      } else {
        const np = w.carryPlates || 0; w.carryPlates = 0;
        if (shopLv(st) >= 4) { st.plates += np; pushMsg(rt, 'الجرسون غسل الأطباق ✓', WASH.x + WASH.w - 90, sinkRowY() - 20, '#7ab648'); }
        else st.dirty += np;
        tb.waiterOnIt = false; w.task = null;
      }
      continue;
    }
    const cu = w.task.cust;
    if (w.task.phase === 'greet') {
      if (cu.state !== 'order') { w.task = null; cu.waiterOnIt = false; continue; }
      w.task.phase = 'greetwait'; w.greetT = 0.7; continue;
    }
    if (w.task.phase === 'greetwait') {
      if (cu.state !== 'order') { w.task = null; cu.waiterOnIt = false; continue; }
      if (w.greetT == null) w.greetT = 0.7;
      if (w.greetT <= 0) {
        w.greetT = null;
        if ((st.stock[cu.dishId] || 0) > 0 && st.plates > 0) w.task.phase = 'fetch';
        else { w.task = null; cu.waiterOnIt = false; }
      }
      continue;
    }
    if (w.task.phase === 'fetch') {
      if (cu.state !== 'order' || (st.stock[cu.dishId] || 0) <= 0 || st.plates <= 0) { w.task = null; if (cu) cu.waiterOnIt = false; continue; }
      st.stock[cu.dishId]--; st.plates--; w.carry = dishById(cu.dishId); w.task.phase = 'deliver';
    } else {
      w.carry = null;
      if (cu.state === 'order') finishServe(st, rt, { cust: cu, tbId: cu.tbId });
      w.task = null; cu.waiterOnIt = false;
    }
  }
  // غسيل أطباق اوتوماتيك
  { // الغسّال على الحوض + الجرسونات (من مستوى ٤) بيغسلوا لوحدهم
    const washers = (st.dishwasher || 0) + (shopLv(st) >= 4 ? rt.waiters.length : 0);
    if (washers > 0 && st.dirty > 0) {
      st.washT = (st.washT || 0) + dt * (st.dishLv2 || 1) * washers;
      let wn = 0; while (st.washT >= WASH_TIME && st.dirty > 0) { st.washT -= WASH_TIME; st.dirty--; st.plates++; wn++; }
      if (wn) sfx(st, 'wash');
    } else if (st.dirty <= 0) st.washT = 0;
  }
  // الطيران (أكل/فلوس)
  for (let i = rt.flies.length - 1; i >= 0; i--) {
    const fl = rt.flies[i]; fl.t += dt * 2.6;
    if (fl.t >= 1) { rt.flies.splice(i, 1); if (fl.kind === 'dish') finishServe(st, rt, fl); }
  }
  for (const tb of st.tables) { if (tb.thanks > 0) tb.thanks -= dt; if (tb.angry > 0) tb.angry -= dt; }
  // الدفع: أول ما كل اللي على الترابيزة يخلصوا، الفلوس بتتضاف لوحدها (من غير فاتورة)
  for (const tb of allTables(st)) {
    if (tb.bill && tb.bill.length && !rt.customers.find(c => c.tbId === tb.id && c.state !== 'leaving')) {
      const items = tb.bill; tb.bill = null;
      const sub = items.reduce((a2, b2) => a2 + b2.price, 0);
      const tip = tb.tip || 0; tb.tip = 0;
      const grand = sub + Math.round(sub * 0.26) + tip;
      st.coins += grand; st.served++; st.xp += 8; sfx(st, 'coin');
      if (st.up.reviews) { const happy = tip > 0; pushReview(st, happy ? (Math.random() < 0.7 ? 5 : 4) : 3, pick(happy ? REVIEW_GOOD : REVIEW_MID)); }
      pushMsg(rt, '+' + money(grand), tb.x, tbVisY(rt, tb) - 60, '#ffe898');
      if (rt.tutorial === 4) rt.tutorial = 5;
      save(st);
    }
  }
  // القطة ميمي
  if (st.up.pet) {
    const p2 = rt.pet = rt.pet || { x: 320, y: 520, tx: 320, ty: 520, wait: 1, heart: 0 };
    if (p2.heart > 0) p2.heart -= dt;
    p2.wait -= dt;
    if (p2.wait <= 0) { p2.tx = rnd(90, 540); p2.ty = rnd(390, 1050); p2.wait = rnd(2, 5); }
    const dx2 = p2.tx - p2.x, dy2 = p2.ty - p2.y, dd2 = Math.hypot(dx2, dy2);
    if (dd2 > 4) { p2.x += dx2 / dd2 * 60 * dt; p2.y += dy2 / dd2 * 60 * dt; p2.moving = true; } else p2.moving = false;
  }
  // المزرعة والبحيرة
  if (st.started && st.farm) for (const pn of st.farm.pens) { if (!pn.ready) { const a = animalById(pn.type); pn.t += dt; if (pn.t >= a.time) pn.ready = true; } }
  if (rt.banner) { rt.banner.t += dt; }
  const lk = rt.lake;
  if (lk && rt.panel === 'garden' && rt.gardenTab === 'lake') {
    lk.t += dt;
    if (lk.s === 'wait' && lk.t >= lk.wait) { lk.s = 'bite'; lk.t = 0; }
    else if (lk.s === 'bite' && lk.t >= RODS[st.lake.rod || 0].win * (st.lake.tool === 'net' ? 1.5 : 1)) { lk.s = 'result'; lk.res = 'السمكة هربت 😅 جرّبي تاني'; }
  } else if (lk && lk.s !== 'idle' && lk.s !== 'result') { lk.s = 'idle'; }
  // الجنينة: الزرع بيكبر مع الوقت
  if (st.started && st.garden) for (const pl of st.garden.plots) { if (pl.crop && !pl.done) { const c = cropById(pl.crop); if (c) { pl.t += dt; if (pl.t >= c.grow) pl.done = true; } } }
  // تحذير نقص المكونات قبل ما تخلص خالص
  rt._lowT = (rt._lowT || 0) - dt;
  if (rt._lowT <= 0) {
    rt._lowT = 1.2; rt._lowWarn = rt._lowWarn || {};
    Object.keys(WH_GROUPS).forEach(g => {
      const hv = whHave(st, g), G = WH_GROUPS[g], fl = rt._lowWarn[g] || 0;
      if (hv === 0) { if (fl < 2) { rt._lowWarn[g] = 2; pushMsg(rt, '⛔ ' + G.icon + ' ' + G.name + ' خلص خالص — الطبخ اللي محتاجه واقف لحد ما تملي المخزن', W / 2, 250, '#e06060'); } }
      else if (hv <= 5) { if (fl < 1) { rt._lowWarn[g] = 1; pushMsg(rt, '⚠ ' + G.icon + ' ' + G.name + ' قرب يخلص (فاضل ' + an(hv) + ') — زرعي أو اشتري من المخزن', W / 2, 230, '#e8a040'); } }
      else if (hv >= 10 && fl) rt._lowWarn[g] = 0;
    });
  }
  for (let i = rt.msgs.length - 1; i >= 0; i--) { rt.msgs[i].t += dt; rt.msgs[i].y -= dt * 22; if (rt.msgs[i].t > 2.2) rt.msgs.splice(i, 1); }
}

// ---------- البنت الصغيرة والهزار ----------
const GIRL_SPOTS = [{ x: 170, y: 540 }, { x: 340, y: 575 }, { x: 500, y: 545 }, { x: 250, y: 600 }, { x: 430, y: 600 }];
const CHATTER_PAIRS = [
  [{ who: 'girl', txt: 'بتعملي الكشري إزاي يا ماما؟' }, { who: 'cook', txt: 'بصل محمر وشعيرية، وسيبيها تاخد لونها' }],
  [{ who: 'girl', txt: 'ممكن أقلب على النار؟' }, { who: 'cook', txt: 'لا يا حبيبتي، النار مش لعبة' }],
  [{ who: 'girl', txt: 'مذاكرتي صعبة النهارده' }, { who: 'waiter', txt: 'خلصيها الأول وبعدين هاتي مهلبية' }],
  [{ who: 'cook', txt: 'مين عايز مهلبية بالمكسرات؟' }, { who: 'girl', txt: 'أنااا! 🥣' }],
  [{ who: 'girl', txt: 'أنا كبرت، أقدر أساعدك!' }, { who: 'cook', txt: 'تمام، رتبي الأطباق بس من غير ما تكسريها' }],
  [{ who: 'girl', txt: 'الزباين بيحبوا الأكل ليه؟' }, { who: 'cook', txt: 'عشان بنطبخ بحب يا حبيبتي' }],
  [{ who: 'waiter', txt: 'ترابيزة ٢ عايزة كشري تاني!' }, { who: 'cook', txt: 'حاضر، على النار حالا' }],
  [{ who: 'girl', txt: 'لماذا البصل بيعيّط؟' }, { who: 'cook', txt: 'عشان بيفتكر أيام ما كان في الأرض 😄' }],
  [{ who: 'cook', txt: 'الملوخية بتاعت النهارده تقيلة' }, { who: 'waiter', txt: 'الزباين هيطلبوها بالاسم' }],
  [{ who: 'girl', txt: 'أنا هبقى شيف لما أكبر' }, { who: 'cook', txt: 'هتبقي أحسن مني يا قمر' }],
  [{ who: 'waiter', txt: 'الصالة زحمة النهارده!' }, { who: 'cook', txt: 'الحمد لله، رزق حلال' }],
  [{ who: 'girl', txt: 'ماما، ريحة الأكل حلوة!' }, { who: 'cook', txt: 'دي ريحة الشغل الصح يا بنتي' }],
];
const CHATTER_SINGLES = [
  { who: 'girl', txt: 'ماما أنا جعانة!' },
  { who: 'girl', txt: 'خلصت مذاكرة، وعد!' },
  { who: 'girl', txt: 'الريحة حلوة أوي!' },
  { who: 'girl', txt: 'هساعد في التقديم النهارده!' },
  { who: 'girl', txt: 'عندي امتحان بكرة 😬' },
  { who: 'cook', txt: 'السر في البهارات وعلى نار هادية' },
  { who: 'cook', txt: 'جربت وصفة جديدة النهارده' },
  { who: 'cook', txt: 'الأكل الحلو محتاج صبر' },
  { who: 'cook', txt: 'نار هادية وقلب حنين' },
  { who: 'waiter', txt: 'الزباين مبسوطين الحمد لله' },
  { who: 'waiter', txt: 'الصالة مليانة النهارده!' },
  { who: 'waiter', txt: 'ترابيزة ٣ بتمدح في الأكل' },
  { who: 'waiter', txt: 'جاي حالا!' },
];
function chatterPos(st, rt, who) {
  if (who === 'girl') return rt.floor === KF ? { x: rt.girl.x, y: rt.girl.y - 72 } : null;
  if (who === 'cook') return rt.floor === KF ? { x: KITCHEN.x + 80, y: KITCHEN.y + 108 - 84 } : null;
  if (who === 'waiter' && rt.waiters.length && (rt.waiters[0].kfloor || 0) === rt.floor && !rt.waiters[0].hidden) return { x: rt.waiters[0].x, y: rt.waiters[0].y - 80 };
  return null;
}
function updateChatter(st, rt, dt) {
  const g = rt.girl, ch = rt.chatter;
  // مشي البنت
  if (g.wait > 0) g.wait -= dt;
  else {
    const dx = g.tx - g.x, dy = g.ty - g.y, dist = Math.hypot(dx, dy);
    if (dist < 4) { const spot = pick(GIRL_SPOTS); g.tx = spot.x; g.ty = spot.y; g.wait = rnd(3, 7); }
    else { const sp = 70 * dt; g.x += dx / dist * sp; g.y += dy / dist * sp; }
  }
  // الهزار
  if (ch.active) {
    ch.active.t -= dt;
    if (ch.active.t <= 0) { ch.active = ch.next; if (ch.active) ch.active.t = 3.4; ch.next = null; if (!ch.active) ch.t = rnd(8, 14); }
    return;
  }
  ch.t -= dt;
  if (ch.t <= 0) {
    const useWaiter = rt.waiters.length > 0;
    let pair = null;
    if (Math.random() < 0.5) {
      const opts = CHATTER_PAIRS.filter(pr => pr.every(l => l.who !== 'waiter' || useWaiter));
      if (opts.length) pair = pick(opts);
    }
    if (pair) { ch.active = { ...pair[0], t: 3.2 }; ch.next = { ...pair[1], t: 3.4 }; }
    else {
      const opts = CHATTER_SINGLES.filter(l => l.who !== 'waiter' || useWaiter);
      ch.active = { ...pick(opts), t: 3.2 };
    }
  }
}
function drawGirl(ctx, st, rt, t) {
  const g = rt.girl;
  const walking = Math.hypot(g.tx - g.x, g.ty - g.y) > 4;
  drawChibi(ctx, g.x, g.y - (walking ? Math.abs(Math.sin(t * 9)) * 2.5 : Math.sin(t * 2.4) * 1), 58, { ...GIRL_LOOK, blink: t % 3.3 < 0.12 });
}
function drawChatter(ctx, st, rt) {
  const a = rt.chatter.active;
  if (!a) return;
  const pos = chatterPos(st, rt, a.who);
  if (!pos) return;
  const wpx = Math.min(a.txt.length * 7.4 + 26, 300);
  const bx = clamp(pos.x, wpx / 2 + 14, W - wpx / 2 - 14), by = Math.max(pos.y, 150);
  ctx.fillStyle = 'rgba(255,252,244,.96)'; rr(ctx, bx - wpx / 2, by - 34, wpx, 30, 12); ctx.fill();
  ctx.strokeStyle = '#c9b894'; ctx.lineWidth = 1.6; rr(ctx, bx - wpx / 2, by - 34, wpx, 30, 12); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(pos.x - 6, by - 6); ctx.lineTo(pos.x + 6, by - 6); ctx.lineTo(pos.x, by + 4); ctx.closePath();
  ctx.fillStyle = 'rgba(255,252,244,.96)'; ctx.fill();
  txt(ctx, a.txt, bx, by - 18, 13, '#4a3524');
}
// ---------- ترقيات ----------
const SHOP = [
  { tab: 'kitchen', id: 'stove', name: 'بوتاجاز جديد', desc: 'مكان طبخ زيادة', max: 4, base: 120, mul: 1.9 },
  { tab: 'kitchen', id: 'fridge', name: 'تلاجة تانية', desc: 'مخزون أكبر من كل طبق', max: 2, base: 220, mul: 2.0 },
  { tab: 'kitchen', id: 'sink', name: 'حوض غسيل تاني', desc: 'يغسل أطباق أكتر مع كل دوسة', max: 2, base: 150, mul: 1.8 },
  { tab: 'kitchen', id: 'stoveTier', name: 'بوتاجاز أحسن', desc: 'يطبخ أسرع ٢٥٪', max: 2, base: 160, mul: 2.2 },
  { tab: 'kitchen', id: 'oven', name: 'فرن', desc: 'يزود إنتاج كل دفعة +١', max: 1, base: 280, mul: 1 },
  { tab: 'kitchen', id: 'plates', name: 'أطباق زيادة', desc: '+٥ أطباق نضيفة (لحد ٢٠٠ طبق)', max: 37, base: 80, mul: 1.6 },
  { tab: 'hall', id: 'silver', name: 'أطباق وأدوات فضة ✨', desc: 'شكل فخم: البقشيش +٥٠٪ والحساب +١٠٪', max: 1, base: 3000, mul: 1 },
  { tab: 'hall', id: 'table', name: 'ترابيزة جديدة', desc: 'مربعة أو مستطيلة بـ ٣ كراسي — تحطّيها بنفسك', max: 7, base: 110, mul: 1.9 },
  { tab: 'hall', id: 'expandHall', name: 'توسيع الصالة', desc: 'صف جديد — مكان ٢ ترابيزة زيادة', max: 6, base: 600, mul: 1.6 },
  { tab: 'hall', id: 'vipHall', name: 'الدور التاني VIP', desc: 'صالة فوق بـ ٤ ترابيزات كبيرة وزباين أغنيا يدفعوا الضعف', max: 1, base: 2500, mul: 1 },
  { tab: 'hall', id: 'phone', name: 'تلفون الدليفري ☎️', desc: 'بيرن بأوردرات برّه — جرسون يوصّلها ويرجع بالفلوس', max: 1, base: 1500, mul: 1 },
  { tab: 'hall', id: 'vip2', name: 'الدور التالت VIP ✨', desc: '٤ ترابيزات VIP تانية — الحساب ×٢٫٥ (محتاج الدور التاني)', max: 1, base: 6000, mul: 1 },
  { tab: 'hall', id: 'vip3', name: 'الدور الرابع VIP 👑', desc: '٤ ترابيزات فخمة — الحساب ×٣ (محتاج التالت)', max: 1, base: 12000, mul: 1 },
  { tab: 'hall', id: 'ftable', name: 'ترابيزة زيادة في الدور اللي واقفة فيه', desc: 'اطلعي الدور الأول (VIP أو المسرح أو الغرف) وبعدين اشتري — لحد ٤ زيادة في كل دور', max: 99, base: 900, mul: 1.45 },
  { tab: 'hall', id: 'rooms', name: 'دور الغرف الخاصة 🚪📺', desc: '٤ غرف مقفولة، كل ترابيزة في أوضة وفيها شاشة — الحساب ×٣٫٥ (محتاج الرابع)', max: 1, base: 15000, mul: 1 },
  { tab: 'hall', id: 'theater', name: 'دور المسرح 🎭', desc: 'مسرح فيه عرض حي و٤ ترابيزات — الحساب ×٢٫٥', max: 1, base: 9000, mul: 1 },
  { tab: 'hall', id: 'cinema', name: 'دور السينما 🎬', desc: 'شاشة كبيرة بيعرض عليها كرتون ميشو و٤ ترابيزات — الحساب ×٣ (محتاج دور الغرف)', max: 1, base: 22000, mul: 1 },
  { tab: 'hall', id: 'speed', name: 'خدمة أسرع', desc: 'الطبخ أسرع ١٥٪', max: 5, base: 90, mul: 1.7 },
  { tab: 'hall', id: 'hearts', name: 'طاقة أكبر', desc: 'القلوب القصوى +٥', max: 4, base: 100, mul: 1.8 },
  { tab: 'hall', id: 'sweets', name: 'حلويات', desc: '+٦ قطع — اهديها لزبون مستني يستحمل', max: 10, base: 40, mul: 1.2 },
  { tab: 'hall', id: 'pet', name: 'قطة المطعم 🐱', desc: 'ميمي بتلف بين ترابيزات الصالة — دوسي عليها تبسط الزباين', max: 1, base: 3000, mul: 1 },
  { tab: 'hall', id: 'reviews', name: 'لوحة التقييمات ⭐', desc: 'الزباين يسيبوا رأيهم — لوحة على حيطة الصالة', max: 1, base: 1500, mul: 1 },
  { tab: 'hall', id: 'camera', name: 'ركن الصور 📷', desc: 'صوّري الزباين وعلّقي ذكرياتهم في بروايز تحت كل دور', max: 1, base: 2500, mul: 1 },
  { tab: 'staff', id: 'cook', name: 'شيف جديد', desc: 'يطبخ دفعة لوحده', max: 4, base: 220, mul: 2.1 },
  { tab: 'staff', id: 'chefLv', name: 'تدريب الشيفات', desc: 'طبخ أسرع', max: 4, base: 120, mul: 1.8 },
  { tab: 'staff', id: 'waiter', name: 'جرسون', desc: 'يقدّم الأكل للترابيزات ويلمّ الأطباق الوسخة ويودّيها الحوض — لوحده', max: 8, base: 60, mul: 1.7 },
  { tab: 'staff', id: 'waiterLv', name: 'تدريب الجرسونات', desc: 'يمشي أسرع', max: 4, base: 100, mul: 1.7 },
  { tab: 'staff', id: 'dishwasher', name: 'غسّال أطباق', desc: 'واحد أو اتنين يقفوا على الحوض ويغسلوا الأطباق الوسخة قدامك', max: 2, base: 260, mul: 2.2 },
  { tab: 'staff', id: 'dishLv2', name: 'غسيل أسرع', desc: 'الغسّال يخلص بسرعة', max: 3, base: 110, mul: 1.7 },
  { tab: 'staff', id: 'performer', name: 'فنان على المسرح 🎤', desc: 'مطربة أو ممثل أو راقصة يقدّموا عرض في دور المسرح — كل فنان يزود حساب المسرح ١٠٪ والزباين يستحملوا أكتر', max: 3, base: 4000, mul: 1.8 },
];
const shopItem = id => SHOP.find(s2 => s2.id === id);
const shopCost = (st, id) => { const s2 = shopItem(id); return Math.round(s2.base * Math.pow(s2.mul, st.up[id] || 0)); };
function applyUpgrade(st, rt, id) {
  if (id === 'stove') st.stoves++;
  const s2 = shopItem(id);
  const lv = st.up[id] || 0;
  if (lv >= s2.max) return false;
  if ((id === 'vip2' && !st.vipHall) || (id === 'rooms' && !st.up.vip3) || (id === 'vip3' && !st.up.vip2) || (id === 'theater' && !st.vipHall) || (id === 'cinema' && !(st.up && st.up.rooms)) || (id === 'performer' && !(st.up && st.up.theater))) { pushMsg(rt, 'لازم تفتحي الدور اللي قبله الأول', W / 2, 300, '#e06060'); return false; }
  const cost = shopCost(st, id);
  if (st.coins < cost) { pushMsg(rt, 'الفلوس مش كفاية', W / 2, 300, '#e06060'); return false; }
  st.coins -= cost; st.up[id] = lv + 1;
  if (id === 'plates') st.platesMax += 5, st.plates += 5;
  if (id === 'stoveTier') st.stoveTier++;
  if (id === 'oven') st.oven = true;
  if (id === 'sideSlots') st.sideSlots += 4;
  if (id === 'expandHall') st.hallX = (st.hallX || 0) + 1;
  if (id === 'vip2' || id === 'vip3' || id === 'theater' || id === 'rooms' || id === 'cinema') { const fN = { vip2: 2, vip3: 3, theater: 4, rooms: 5, cinema: 7 }[id]; st.fl = st.fl || {}; st.fl[fN] = [0, 1, 2, 3].map(i => mkTable(i, true, fN)); }
  if (id === 'vipHall') { st.vipHall = true; st.tables2 = [0, 1, 2, 3].map(i => mkTable(i, true)); }
  if (id === 'sweets') st.sweets = (st.sweets || 0) + 6;
  if (id === 'cook') { st.cooksN++; st.cooks.push({ i: st.cooksN - 1 }); }
  if (id === 'waiter') { const wi = rt.waiters.length; rt.waiters.push({ x: ELEV_PT.x, y: ELEV_PT.y, kfloor: rt.floor, carry: null, task: null, moving: false, look: WAITER_LOOKS[wi % WAITER_LOOKS.length] }); }
  if (id === 'dishwasher') st.dishwasher = (st.dishwasher || 0) + 1;
  if (id === 'sink') st.sinks = (st.sinks || 1) + 1;
  if (id === 'fridge') st.fridge = (st.fridge || 0) + 1;
  if (id === 'chefLv') st.chefLv = (st.chefLv || 1) + 0.25;
  if (id === 'waiterLv') st.waiterLv = (st.waiterLv || 1) + 0.3;
  if (id === 'dishLv2') st.dishLv2 = (st.dishLv2 || 1) + 0.5;
  sfx(st, 'buy');
  pushMsg(rt, 'اتشرى: ' + s2.name + ' ✓', W / 2, 300, '#7ab648');
  save(st);
  return true;
}
function addTable(st, slot) { const tb = mkTable(slot, false); st.tables.push(tb); if (!st.tableSlots.includes(slot)) st.tableSlots.push(slot); return tb; }

// ---------- رسم الزباين ----------
function drawCustomers(ctx, st, rt, t) {
  ctx.save();
  ctx.beginPath(); ctx.rect(HALL.x, HALL.y, HALL.w, HALL.h); ctx.clip();
  for (const cu of rt.customers) {
    if (cu.state === 'ride') continue;
    if ((cu.onFloor !== undefined ? cu.onFloor : (cu.floor || 0)) !== rt.floor) continue;
    const walking = cu.state === 'walkin' || cu.state === 'walkseat' || cu.state === 'walkout' || cu.state === 'leaving';
    const bob = walking ? Math.abs(Math.sin(t * 9)) * 3 : Math.sin(t * 2.2 + cu.x) * 1.2;
    if (cu.state === 'eating' && cu.servedDish) { const tb = floorTables(st, rt).find(t2 => t2.id === cu.tbId); if (tb) { const pp = platePos(st, rt, tb, cu.seat); drawDishArt(ctx, cu.servedDish.art, pp.x, pp.y, 24); } }
    drawChibi(ctx, cu.x, cu.y - bob, cu.child ? 52 : 76, { ...cu.look, blink: (t + cu.x * 0.1) % 3.8 < 0.12 });
    if (['think', 'order', 'eating', 'waiting'].includes(cu.state) && !walking) { ctx.fillStyle = '#8a4438'; rr(ctx, cu.x - 17, cu.y - 14, 34, 16, 4); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1; rr(ctx, cu.x - 17, cu.y - 14, 34, 16, 4); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.12)'; rr(ctx, cu.x - 14, cu.y - 12, 28, 5, 2); ctx.fill(); }
    if (cu.vip) txt(ctx, '⭐', cu.x + 26, cu.y - 84, 16, '#c9a04a');
    if (cu.badge) txt(ctx, cu.badge, cu.x + 26, cu.y - 84, 16, '#fff');
    if (cu.state === 'think') drawBubble(ctx, cu.x, bubbleAnchorY(cu), 'think', null, t);
    if (cu.state === 'order') { drawBubble(ctx, cu.x, bubbleAnchorY(cu), 'order', dishById(cu.dishId), t);
      if (cu.extra) { const ex = cu.x + 30, ey = bubbleAnchorY(cu) - 52; ctx.fillStyle = '#fff6dc'; ellipse(ctx, ex, ey, 15, 15); ctx.fill(); ctx.strokeStyle = '#c98a2a'; ctx.lineWidth = 2; ellipse(ctx, ex, ey, 15, 15); ctx.stroke(); txt(ctx, '+', ex - 17, ey - 12, 14, '#c98a2a'); txt(ctx, cu.extra.icon, ex, ey + 1, 17, '#000'); }
      if ((cu.maxRounds || 1) > 1) txt(ctx, an(cu.rounds || 1) + '/' + an(cu.maxRounds), cu.x - 34, bubbleAnchorY(cu) - 96, 11, '#8a6a2a'); drawPatience(ctx, cu.x, cu.y + 10, cu.patience); }
    if (cu.angry) drawBubble(ctx, cu.x, bubbleAnchorY(cu), 'angry', null, t);
  }
  if (rt.floor === 0 && rt.queue && rt.queue.length) {
    rt.queue.forEach((g, qi) => { const q = QPOS(qi); g.roles.forEach((r, mi) => { const x = q.x + mi * 22; drawChibi(ctx, x, q.y - Math.sin(t * 2 + qi) * 1.2, r === 'C' ? 44 : 60, { ...g.looks[mi], blink: (t + qi) % 3.8 < 0.12 }); }); });
    txt(ctx, '⏳ ' + an(rt.queue.length), 30, 386, 12, '#8a5a2a');
  }
  for (const tb of floorTables(st, rt)) { if (tb.thanks > 0) drawBubble(ctx, tb.x + 60, tbVisY(rt, tb) - 40, 'thanks', null, t); }
  ctx.restore();
  for (const fl of rt.flies) { const e = fl.t * fl.t * (3 - 2 * fl.t); drawDishArt(ctx, fl.art, fl.x + (fl.tx - fl.x) * e, fl.y + (fl.ty - fl.y) * e - Math.sin(e * Math.PI) * 40, 19); }
}
// ---------- البانيلات ----------
function panelRect() { return { x: 22, y: 72, w: W - 44, h: NAVY - 96 }; }
function drawFoodPanel(ctx, st, rt) {
  const p = panelRect();
  ctx.fillStyle = 'rgba(246,240,228,.98)'; rr(ctx, p.x, p.y, p.w, p.h, 14); ctx.fill();
  ctx.strokeStyle = '#8a5f3a'; ctx.lineWidth = 3; ctx.stroke();
  txt(ctx, 'القايمة — ظبطي سعر كل طبق بـ −/+ واختاري اللي يتطبخ', p.x + p.w / 2, p.y + 24, 17, '#5a3a1e');
  const cats = FOOD_CATS;
  rt._chips = [];
  cats.forEach((c, i) => {
    const cx = p.x + p.w - 40 - i * 72;
    ctx.fillStyle = rt.foodCat === c[0] ? '#c94f4f' : '#e8dcc0'; rr(ctx, cx - 34, p.y + 42, 68, 28, 14); ctx.fill();
    txt(ctx, c[1], cx, p.y + 57, c[1].length > 6 ? 11 : 14, rt.foodCat === c[0] ? '#fff' : '#5a3a1e');
    rt._chips.push({ id: c[0], x: cx - 34, y: p.y + 42, w: 68, h: 28 });
  });
  const fl = foodList(st, rt);
  const list = fl.rows;
  rt._foodRows = []; rt._priceRows = [];
  list.forEach((d, i) => {
    const ry = p.y + 84 + i * 52;
    const unlocked = st.unlocked[d.id];
    ctx.fillStyle = unlocked ? 'rgba(138,95,58,.08)' : 'rgba(0,0,0,.06)'; rr(ctx, p.x + 16, ry, p.w - 32, 46, 8); ctx.fill();
    drawDishArt(ctx, d.art, p.x + 44, ry + 23, 20);
    txt(ctx, d.name, p.x + 74, ry + 14, 15, '#3a2a1e', 'left');
    const lv = st.dishLv[d.id] || 1, need = 2 + lv;
    txt(ctx, 'لفل ' + an(lv) + ' (' + an(st.dishProg[d.id] || 0) + '/' + an(need) + ') • ❤' + an(d.hearts) + ' • طبخ ' + money(cookCost(d)) + ' • مخزون ' + an(st.stock[d.id] || 0), p.x + 74, ry + 34, 11, '#8a6a4a', 'left');
    const bx = p.x + p.w - 110;
    if (unlocked) {
      const sel = rt.selDish === d.id;
      const full = (st.stock[d.id] || 0) >= maxStockPer(st);
      // تحكم السعر
      ctx.fillStyle = '#e8dcc0'; rr(ctx, bx - 108, ry + 8, 26, 30, 6); ctx.fill();
      txt(ctx, '−', bx - 95, ry + 24, 18, '#5a3a1e');
      ctx.fillStyle = '#fff8ea'; rr(ctx, bx - 78, ry + 8, 32, 30, 6); ctx.fill();
      txt(ctx, money(dishPrice(st, d)), bx - 62, ry + 24, 13, '#5a3a1e');
      ctx.fillStyle = '#e8dcc0'; rr(ctx, bx - 42, ry + 8, 26, 30, 6); ctx.fill();
      txt(ctx, '+', bx - 29, ry + 24, 16, '#5a3a1e');
      rt._priceRows.push({ id: d.id, dir: -1, x: bx - 108, y: ry + 8, w: 26, h: 30 });
      rt._priceRows.push({ id: d.id, dir: 1, x: bx - 42, y: ry + 8, w: 26, h: 30 });
      ctx.fillStyle = full ? '#9a9284' : (sel ? '#7ab648' : '#c94f4f'); rr(ctx, bx, ry + 8, 90, 30, 8); ctx.fill();
      txt(ctx, full ? 'المخزون مليان' : (sel ? 'اتختار ✓' : 'اختار'), bx + 45, ry + 24, full ? 11 : 14, '#fff');
      rt._foodRows.push({ id: d.id, kind: 'select', x: bx, y: ry + 8, w: 90, h: 30 });
    } else {
      const lvLock = shopLv(st) < (d.lvl || 0);
      ctx.fillStyle = lvLock ? '#b8ac94' : '#8a8a8a'; rr(ctx, bx, ry + 8, 90, 30, 8); ctx.fill();
      txt(ctx, lvLock ? '🔒 مستوى ' + an(d.lvl) : 'افتح بـ' + money(d.unlock), bx + 45, ry + 24, 12, '#fff');
      rt._foodRows.push({ id: d.id, kind: 'unlock', x: bx, y: ry + 8, w: 90, h: 30 });
    }
  });
  rt._foodNav = foodNavRects(p, fl.pages);
  const ny = p.y + 84 + FOOD_PAGE * 52 + 6;
  txt(ctx, 'صفحة ' + an(rt.foodPage + 1) + ' من ' + an(fl.pages) + ' • ' + an(fl.total) + ' طبق', p.x + p.w / 2, ny + 20, 14, '#5a3a1e');
  if (rt._foodNav) {
    const nv = rt._foodNav;
    ctx.fillStyle = rt.foodPage > 0 ? '#c94f4f' : '#cfc6b4'; rr(ctx, nv.prev.x, nv.prev.y, nv.prev.w, nv.prev.h, 10); ctx.fill();
    txt(ctx, '◀ الصفحة اللي قبلها', nv.prev.x + nv.prev.w / 2, nv.prev.y + 21, 13, '#fff');
    ctx.fillStyle = rt.foodPage < fl.pages - 1 ? '#c94f4f' : '#cfc6b4'; rr(ctx, nv.next.x, nv.next.y, nv.next.w, nv.next.h, 10); ctx.fill();
    txt(ctx, 'الصفحة الجاية ▶', nv.next.x + nv.next.w / 2, nv.next.y + 21, 13, '#fff');
  }
  txt(ctx, 'كل ما مستوى المحل يعلا بتتفتح أطباق أحلى — الأطباق المفتوحة بتيجي الأول', p.x + p.w / 2, p.y + p.h - 18, 12, '#8a6a4a');
}
function drawShopPanel(ctx, st, rt, tab) {
  const p = panelRect();
  ctx.fillStyle = 'rgba(246,240,228,.98)'; rr(ctx, p.x, p.y, p.w, p.h, 14); ctx.fill();
  ctx.strokeStyle = '#8a5f3a'; ctx.lineWidth = 3; ctx.stroke();
  const title = tab === 'kitchen' ? 'ترقيات المطبخ' : tab === 'hall' ? 'ترقيات وديكور الصالة' : 'الطاقم';
  txt(ctx, title, p.x + p.w / 2, p.y + 26, 19, '#5a3a1e');
  rt._shopRows = [];
  const items = SHOP.filter(s2 => s2.tab === tab);
  items.forEach((s2, i) => {
    const ry = p.y + 48 + i * 52;
    const lv = st.up[s2.id] || 0, maxed = lv >= s2.max, cost = shopCost(st, s2.id);
    ctx.fillStyle = 'rgba(138,95,58,.08)'; rr(ctx, p.x + 16, ry, p.w - 32, 46, 8); ctx.fill();
    txt(ctx, s2.name + ' (' + an(lv) + '/' + an(s2.max) + ')', p.x + 30, ry + 14, 15, '#3a2a1e', 'left');
    txt(ctx, s2.desc, p.x + 30, ry + 34, 11, '#8a6a4a', 'left');
    const bx = p.x + p.w - 120;
    ctx.fillStyle = maxed ? '#8a8a8a' : st.coins >= cost ? '#7ab648' : '#c9a04a'; rr(ctx, bx, ry + 8, 100, 30, 8); ctx.fill();
    txt(ctx, maxed ? 'تم ✓' : 'اشتري ' + money(cost), bx + 50, ry + 24, 13, '#fff');
    if (!maxed) rt._shopRows.push({ id: s2.id, x: bx, y: ry + 8, w: 100, h: 30 });
  });
  if (tab === 'hall') {
    const my = p.y + 48 + items.length * 52;
    ctx.fillStyle = '#c9a04a'; rr(ctx, p.x + 16, my, 230, 32, 8); ctx.fill();
    txt(ctx, '↔ حرّك ترابيزة (مجانًا)', p.x + 131, my + 17, 13, '#fff');
    rt._shopRows.push({ id: 'moveTable', x: p.x + 16, y: my, w: 230, h: 32 });
    ctx.fillStyle = '#5a7a9a'; rr(ctx, p.x + 258, my, 260, 32, 8); ctx.fill();
    txt(ctx, '✏️ اسم المطعم: ' + st.name, p.x + 388, my + 17, 13, '#fff');
    rt._shopRows.push({ id: 'rename', x: p.x + 258, y: my, w: 260, h: 32 });
    const dy = my + 44;
    txt(ctx, 'الديكور:', p.x + p.w - 30, dy + 10, 14, '#5a3a1e', 'right');
    rt._decoRows = [];
    { const sy2 = dy + 26 + 3 * 40 + 8; txt(ctx, 'شكل الترابيزات:', p.x + p.w - 30, sy2 + 10, 14, '#5a3a1e', 'right');
      [['round', '⚪ مدورة'], ['rect', '▭ مستطيلة'], ['square', '◻ مربعة']].forEach((o2, oi) => { const bx = p.x + p.w - 120 - oi * 128, by = sy2 + 26; ctx.fillStyle = (st.shape || 'rect') === o2[0] ? '#7ab648' : '#c9a04a'; rr(ctx, bx, by, 120, 36, 8); ctx.fill(); txt(ctx, o2[1], bx + 60, by + 19, 13, '#fff'); }); }
    ['wall', 'floor', 'cloth'].forEach((kind, ki) => {
      const names = { wall: 'الحيطة', floor: 'الأرضية', cloth: 'المفارش' };
      DECOS[kind].forEach((dd, di) => {
        const owned = st.decoOwned[kind].includes(di);
        const active = st.deco[kind] === di;
        const bx = p.x + p.w - 120 - (di * 128), by = dy + 26 + ki * 40;
        ctx.fillStyle = active ? '#7ab648' : owned ? '#c9a04a' : '#8a8a8a'; rr(ctx, bx, by, 120, 32, 8); ctx.fill();
        txt(ctx, names[kind] + ': ' + dd.n + (owned ? '' : ' ' + money(dd.price)), bx + 60, by + 17, 11, '#fff');
        rt._decoRows.push({ kind, idx: di, x: bx, y: by, w: 120, h: 32 });
      });
    });
  }
}
function drawPlant(ctx, x, y, prog, crop, done, t) {
  // ساق وأوراق — بتكبر مع التقدم
  const h = 8 + prog * 44;
  ctx.strokeStyle = crop.leaf; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 3, y - h * 0.6, x, y - h); ctx.stroke();
  const lw = 4 + prog * 8;
  ctx.fillStyle = crop.leaf;
  ellipse(ctx, x - lw * 0.7, y - h * 0.45, lw, lw * 0.45); ctx.fill();
  ellipse(ctx, x + lw * 0.7, y - h * 0.65, lw, lw * 0.45); ctx.fill();
  if (prog > 0.55) { // ثمار
    const n = done ? 4 : 2;
    for (let fi = 0; fi < n; fi++) {
      const fx = x + (fi % 2 ? 1 : -1) * (7 + fi * 3), fy = y - h * (0.5 + 0.18 * fi);
      ctx.fillStyle = crop.main; ctx.beginPath(); ctx.arc(fx, fy, done ? 6 : 4.5, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.arc(fx - 1.5, fy - 1.5, 1.6, 0, TAU); ctx.fill();
    }
  }
  if (done) { // لمعة الحصاد
    const pulse = 0.5 + Math.sin(t * 5) * 0.5;
    ctx.strokeStyle = 'rgba(255,220,120,' + (0.4 + pulse * 0.5) + ')'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y - h * 0.6, 16 + pulse * 4, 0, TAU); ctx.stroke();
  }
}
function pagerDraw(ctx, rt, key, pages, x, y, w) {
  if (pages <= 1) return;
  const pg = clamp(rt.pg[key] || 0, 0, pages - 1); rt.pg[key] = pg;
  [[-1, x, '◀ السابق'], [1, x + w - 130, 'التالي ▶']].forEach(([dir, bx, lb]) => {
    const on = dir < 0 ? pg > 0 : pg < pages - 1;
    ctx.fillStyle = on ? '#5f8f3e' : '#c9c2ae'; rr(ctx, bx, y, 130, 32, 9); ctx.fill();
    txt(ctx, lb, bx + 65, y + 17, 14, '#fff');
    rt._pgBtns.push({ key, dir, pages, x: bx, y, w: 130, h: 32 });
  });
  txt(ctx, 'صفحة ' + an(pg + 1) + ' من ' + an(pages), x + w / 2, y + 17, 13, '#6a5a4a');
}
function drawLakeScene(ctx, st, rt, t, L) {
  const lk = rt.lake;
  ctx.save(); ctx.beginPath(); rr(ctx, L.x, L.y, L.w, L.h, 12); ctx.clip();
  const g = ctx.createLinearGradient(0, L.y, 0, L.y + L.h * 0.38); g.addColorStop(0, '#bfdcec'); g.addColorStop(1, '#eef4e4');
  ctx.fillStyle = g; ctx.fillRect(L.x, L.y, L.w, L.h);
  ctx.fillStyle = '#9ab88a'; ctx.beginPath(); ctx.moveTo(L.x, L.y + 90); for (let i = 0; i <= 8; i++) ctx.lineTo(L.x + i * L.w / 8, L.y + 62 + (i % 2 ? 0 : 22)); ctx.lineTo(L.x + L.w, L.y + 100); ctx.lineTo(L.x, L.y + 100); ctx.fill();
  ctx.fillStyle = '#e8d88a'; ellipse(ctx, L.x + L.w - 70, L.y + 36, 22, 22); ctx.fill();
  const wy = L.y + 100;
  const wg = ctx.createLinearGradient(0, wy, 0, L.y + L.h); wg.addColorStop(0, '#5a9ab8'); wg.addColorStop(1, '#2e6a8a');
  ctx.fillStyle = wg; ctx.fillRect(L.x, wy, L.w, L.h - 100);
  ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2;
  for (let r = 0; r < 8; r++) { ctx.beginPath(); for (let x = 0; x <= L.w; x += 10) { const yy = wy + 18 + r * 26 + Math.sin(x / 22 + t * 1.6 + r) * 3; if (x) ctx.lineTo(L.x + x, yy); else ctx.moveTo(L.x + x, yy); } ctx.stroke(); }
  // رصيف خشب
  ctx.fillStyle = '#8a6a45'; ctx.fillRect(L.x, wy + 40, 150, 16); ctx.fillStyle = '#6a4a2e'; ctx.fillRect(L.x + 16, wy + 56, 10, 50); ctx.fillRect(L.x + 120, wy + 56, 10, 50);
  drawChibi(ctx, L.x + 70, wy + 44, 96, { ...GIRL_LOOK, child: false, blink: t % 4 < 0.12 });
  const bx = L.x + 330, by = wy + 96 + Math.sin(t * 2.4) * (lk.s === 'wait' ? 2 : 1) + (lk.s === 'bite' ? Math.sin(t * 30) * 5 : 0);
  ctx.strokeStyle = '#4a3a2a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(L.x + 92, wy - 20); ctx.lineTo(L.x + 190, wy - 70); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(L.x + 190, wy - 70); ctx.quadraticCurveTo(L.x + 280, wy - 30, bx, by); ctx.stroke();
  if (lk.s !== 'idle' && lk.s !== 'result') { ctx.fillStyle = '#e04a3a'; ellipse(ctx, bx, by, 7, 7); ctx.fill(); ctx.fillStyle = '#fff'; ellipse(ctx, bx, by - 3, 7, 3.5); ctx.fill(); }
  if (lk.s === 'bite') { ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 3; for (let i = 1; i <= 2; i++) { ctx.beginPath(); ctx.ellipse(bx, by + 4, 10 + i * 10 + (t * 30 % 10), 4 + i * 3, 0, 0, TAU); ctx.stroke(); } txt(ctx, '❗', bx, by - 34, 34, '#fff'); }
  ctx.restore();
  ctx.strokeStyle = '#4a7a9a'; ctx.lineWidth = 3; rr(ctx, L.x, L.y, L.w, L.h, 12); ctx.stroke();
  const msg = lk.s === 'idle' ? 'دوسي على الزرار تحت وارمي السنارة' : lk.s === 'wait' ? 'مستنية السمكة تعضّ... 🎣' : lk.s === 'bite' ? 'السمكة عضّت، دوسي دلوقتي' : (lk.res || '');
  txt(ctx, msg, L.x + L.w / 2, L.y + L.h - 22, 17, lk.s === 'bite' ? '#ffe898' : '#f4fbff');
}
function drawGardenPanel(ctx, st, rt, t) {
  const p = panelRect();
  rt._seedRows = []; rt._gardenPlots = []; rt._gardenBuy = null; rt._gardenTabs = []; rt._seedShop = []; rt._pgBtns = []; rt._animalShop = []; rt._pens = []; rt._collectAll = null; rt._lakeBtn = null; rt._lakeArea = null; rt._rodRows = []; rt._storeItems = [];
  rt.pg = rt.pg || {};
  ctx.fillStyle = 'rgba(246,248,236,.98)'; rr(ctx, p.x, p.y, p.w, p.h, 14); ctx.fill();
  ctx.strokeStyle = '#5a7a3a'; ctx.lineWidth = 3; ctx.stroke();
  txt(ctx, '🌿 المزرعة والبحيرة', p.x + p.w / 2, p.y + 30, 22, '#4f6a2a');
  rt.gardenTab = rt.gardenTab || 'grow';
  const lockedN = CROPS.filter(c => !st.garden.unlocked.includes(c.id)).length;
  [{ id: 'grow', n: '🌱 زراعة' }, { id: 'shop', n: '🛒 بذور' }, { id: 'store', n: '🏪 متجر' }, { id: 'farm', n: '🐄 مزرعة' }, { id: 'lake', n: '🎣 بحيرة' }].forEach((tb2, ti) => {
    const bw = 112, bx = p.x + p.w - 16 - bw - ti * (bw + 6), by = p.y + 46;
    const act = rt.gardenTab === tb2.id;
    ctx.fillStyle = act ? '#5f8f3e' : '#e8e0cc'; rr(ctx, bx, by, bw, 34, 9); ctx.fill();
    txt(ctx, tb2.n + (tb2.id === 'shop' && lockedN ? ' ' + an(lockedN) : ''), bx + bw / 2, by + 18, 14, act ? '#fff' : '#6a5a3a');
    rt._gardenTabs.push({ id: tb2.id, x: bx, y: by, w: bw, h: 34 });
  });
  const tab = rt.gardenTab;
  if (tab === 'shop') {
    txt(ctx, 'مستوى المحل: ' + an(shopLv(st)) + ' — افتحي محاصيل جديدة بالفلوس، وكل ما مستواكي يعلا محاصيل أحلى بتتاح', p.x + p.w / 2, p.y + 98, 13, '#6a5a4a');
    const locked = CROPS.filter(c => !st.garden.unlocked.includes(c.id)).sort((a, b) => a.lvl - b.lvl);
    if (!locked.length) txt(ctx, 'فتحتي كل المحاصيل! بطلة 🌟', p.x + p.w / 2, p.y + 220, 17, '#5f8f3e');
    const per = 8, pages = Math.max(1, Math.ceil(locked.length / per)); rt.pg.shop = clamp(rt.pg.shop || 0, 0, pages - 1);
    locked.slice(rt.pg.shop * per, rt.pg.shop * per + per).forEach((c, i) => {
      const ry = p.y + 112 + i * 76;
      const canLv = shopLv(st) >= c.lvl;
      ctx.fillStyle = canLv ? '#f6f2e4' : '#ece6d6'; rr(ctx, p.x + 16, ry, p.w - 32, 68, 10); ctx.fill();
      ctx.strokeStyle = '#c9b894'; ctx.lineWidth = 2; rr(ctx, p.x + 16, ry, p.w - 32, 68, 10); ctx.stroke();
      txt(ctx, canLv ? c.icon : '🔒', p.x + 44, ry + 32, 24, '#fff');
      txt(ctx, c.name, p.x + 78, ry + 26, 15, '#4a3a2a', 'left');
      txt(ctx, 'بذرة ' + money(c.seed) + ' • ' + an(c.grow) + ' ث • الحصاد ' + money(c.sell), p.x + 78, ry + 48, 12, '#8a7a5a', 'left');
      const bx = p.x + p.w - 180, bw2 = 164;
      ctx.fillStyle = canLv ? '#7ab648' : '#b8ac94'; rr(ctx, bx, ry + 16, bw2, 36, 9); ctx.fill();
      txt(ctx, canLv ? 'افتحيها ' + money(c.price) : '🔒 مستوى ' + an(c.lvl), bx + bw2 / 2, ry + 35, 14, '#fff');
      rt._seedShop.push({ id: c.id, x: bx, y: ry + 16, w: bw2, h: 36 });
    });
    pagerDraw(ctx, rt, 'shop', pages, p.x + 16, p.y + 112 + per * 76 + 4, p.w - 32);
    return;
  }
  if (tab === 'store') {
    txt(ctx, 'معاكي: أطباق ' + an(st.platesMax) + '/٢٠٠ • حلل ' + an(st.up.pots || 0) + '/٦ • علف ' + an(st.feed || 0) + ' • طُعم ' + an(st.lake.bait || 0), p.x + p.w / 2, p.y + 98, 13, '#6a5a4a');
    const card = (i, id, icon, name, desc, price, dis) => {
      const col = i % 3, row = Math.floor(i / 3), bx = p.x + 16 + col * 192, by = p.y + 114 + row * 100;
      ctx.fillStyle = dis ? '#e6e0d0' : '#f2ecdc'; rr(ctx, bx, by, 180, 92, 10); ctx.fill(); ctx.strokeStyle = '#c9b894'; ctx.lineWidth = 2; rr(ctx, bx, by, 180, 92, 10); ctx.stroke();
      txt(ctx, icon, bx + 28, by + 30, 28, '#fff'); txt(ctx, name, bx + 112, by + 24, 14, '#4a3a2a'); txt(ctx, desc, bx + 90, by + 50, 10.5, '#8a7a5a');
      txt(ctx, price, bx + 90, by + 76, 14, dis ? '#8a7a5a' : '#c94f4f');
      rt._storeItems.push({ id, x: bx, y: by, w: 180, h: 92 });
    };
    STORE.forEach((it, i) => { const pr = storePrice(st, it.id); const dis = (it.id === 'plates' && st.platesMax >= 200) || (it.id === 'pot' && (st.up.pots || 0) >= 6); card(i, it.id, it.icon, it.name, it.desc, dis ? 'خلصت ✓' : 'اشتري ' + money(pr), dis); });
    txt(ctx, '🐄 بهايم — بتتحط في المزرعة', p.x + p.w - 20, p.y + 114 + 200 + 26, 16, '#4f6a2a', 'right');
    ANIMALS.forEach((a, i) => { const ok = shopLv(st) >= a.lvl; card(i + 6, 'a:' + a.id, ok ? a.icon : '🔒', a.name, a.prod + ' ' + a.pname + ' ' + money(a.sell), ok ? 'اشتري ' + money(a.price) : '🔒 مستوى ' + an(a.lvl), !ok); });
    return;
  }
  if (tab === 'farm') {
    txt(ctx, 'اشتري حيوانات، وكل واحد بيجيب منتج بعد شوية — دوسي عليه تلمّيه وتاخدي فلوس', p.x + p.w / 2, p.y + 98, 13, '#6a5a4a');
    ANIMALS.forEach((a, i) => {
      const col = i % 3, row = Math.floor(i / 3);
      const bx = p.x + 16 + col * 192, by = p.y + 112 + row * 80, canLv = shopLv(st) >= a.lvl;
      const own = st.farm.pens.filter(pn => pn.type === a.id).length;
      ctx.fillStyle = canLv ? '#f2ecdc' : '#e6e0d0'; rr(ctx, bx, by, 180, 72, 10); ctx.fill();
      ctx.strokeStyle = '#c9b894'; ctx.lineWidth = 2; rr(ctx, bx, by, 180, 72, 10); ctx.stroke();
      txt(ctx, canLv ? a.icon : '🔒', bx + 26, by + 30, 28, '#fff');
      txt(ctx, a.name + (own ? ' ×' + an(own) : ''), bx + 108, by + 20, 15, '#4a3a2a');
      txt(ctx, a.prod + ' ' + a.pname + ' ' + money(a.sell), bx + 108, by + 40, 12, '#5f8f3e');
      txt(ctx, canLv ? 'اشتري ' + money(a.price) : '🔒 مستوى ' + an(a.lvl), bx + 108, by + 60, 13, canLv ? '#c94f4f' : '#8a7a5a');
      rt._animalShop.push({ id: a.id, x: bx, y: by, w: 180, h: 72 });
    });
    const gy = p.y + 112 + 160 + 12;
    txt(ctx, 'حظيرتك (' + an(st.farm.pens.length) + '/' + an(MAX_PENS) + ')', p.x + p.w - 20, gy + 14, 16, '#4f6a2a', 'right');
    const anyReady = st.farm.pens.some(pn => pn.ready);
    ctx.fillStyle = anyReady ? '#7ab648' : '#c9c2ae'; rr(ctx, p.x + 16, gy, 200, 30, 9); ctx.fill();
    txt(ctx, 'لمّ الكل ✨', p.x + 116, gy + 16, 14, '#fff'); rt._collectAll = { x: p.x + 16, y: gy, w: 200, h: 30 };
    if (!st.farm.pens.length) txt(ctx, 'لسه مفيش حيوانات — اشتري أول فرخة 🐔', p.x + p.w / 2, gy + 120, 16, '#8a7a5a');
    st.farm.pens.forEach((pn, i) => {
      const a = animalById(pn.type), col = i % 3, row = Math.floor(i / 3);
      const bx = p.x + 16 + col * 192, by = gy + 40 + row * 100;
      ctx.fillStyle = '#d9e6c4'; rr(ctx, bx, by, 180, 90, 10); ctx.fill();
      ctx.strokeStyle = pn.ready ? '#e8b830' : '#8a6a45'; ctx.lineWidth = pn.ready ? 4 : 3; rr(ctx, bx, by, 180, 90, 10); ctx.stroke();
      ctx.strokeStyle = 'rgba(138,106,69,.5)'; ctx.lineWidth = 2; for (let k = 1; k < 8; k++) { ctx.beginPath(); ctx.moveTo(bx + k * 22, by + 76); ctx.lineTo(bx + k * 22, by + 88); ctx.stroke(); }
      txt(ctx, a.icon, bx + 40, by + 40 + Math.sin(t * 2 + i) * 2, 36, '#fff');
      txt(ctx, a.name, bx + 120, by + 20, 14, '#4a3a2a');
      if (pn.ready) { txt(ctx, a.prod + ' جاهز!', bx + 120, by + 46 + Math.sin(t * 5) * 2, 15, '#b8860b'); txt(ctx, '+' + money(a.sell), bx + 120, by + 66, 13, '#5f8f3e'); }
      else { ctx.fillStyle = '#b9c7a3'; rr(ctx, bx + 80, by + 44, 88, 10, 5); ctx.fill(); ctx.fillStyle = '#7ab648'; rr(ctx, bx + 80, by + 44, 88 * clamp(pn.t / a.time, 0, 1), 10, 5); ctx.fill(); txt(ctx, an(Math.max(0, Math.ceil(a.time - pn.t))) + ' ث', bx + 124, by + 66, 12, '#6a5a4a'); }
      rt._pens.push({ i, x: bx, y: by, w: 180, h: 90 });
    });
    return;
  }
  if (tab === 'lake') {
    txt(ctx, 'ارمي السنارة، استني السمكة تعضّ، ودوسي بسرعة تشدّيها! كل سمكة بتتباع بفلوس', p.x + p.w / 2, p.y + 98, 13, '#6a5a4a');
    const L = { x: p.x + 16, y: p.y + 108, w: p.w - 32, h: 320 };
    rt.lake = rt.lake || { s: 'idle', t: 0 };
    drawLakeScene(ctx, st, rt, t, L); rt._lakeArea = L;
    const by = L.y + L.h + 56, lk = rt.lake; rt._toolBtns = [];
    ['rod', 'net'].forEach((tk, ti) => { const on = (st.lake.tool || 'rod') === tk, tb = { tool: tk, x: p.x + 16 + ti * ((p.w - 32) / 2 + 4), y: L.y + L.h + 8, w: (p.w - 32) / 2 - 4, h: 38 }; ctx.fillStyle = on ? '#5f8f3e' : '#e4ddc8'; rr(ctx, tb.x, tb.y, tb.w, tb.h, 10); ctx.fill(); txt(ctx, tk === 'rod' ? '🎣 سنارة (سمكة كبيرة)' : '🕸️ شبكة (٢-٣ سمك أصغر)', tb.x + tb.w / 2, tb.y + 20, 14, on ? '#fff' : '#5a4a3a'); rt._toolBtns.push(tb); });
    ctx.fillStyle = lk.s === 'bite' ? '#e8a030' : lk.s === 'wait' ? '#a9b8c4' : '#3a8ab8'; rr(ctx, p.x + 16, by, p.w - 32, 48, 12); ctx.fill();
    txt(ctx, lk.s === 'bite' ? '🐟 شدّي دلوقتي!' : lk.s === 'wait' ? '⏳ مستنية السمكة...' : (st.lake.tool === 'net' ? '🕸️ ارمي الشبكة (' : '🎣 ارمي السنارة (') + (st.lake.bait > 0 ? 'معاكي طُعم ' + an(st.lake.bait) : 'طُعم ' + money(BAIT)) + ')', p.x + p.w / 2, by + 25, 18, '#fff');
    rt._lakeBtn = { x: p.x + 16, y: by, w: p.w - 32, h: 48 };
    const rod = RODS[st.lake.rod || 0];
    txt(ctx, 'السنارة: ' + rod.name + ' • قيمة الصيد ×' + an(rod.mul), p.x + p.w - 20, by + 74, 13, '#4f6a2a', 'right');
    RODS.forEach((r, i) => {
      const bx = p.x + 16 + i * 192, ry = by + 88, owned = (st.lake.rod || 0) >= r.id;
      ctx.fillStyle = owned ? '#e4f0d0' : '#f2ecdc'; rr(ctx, bx, ry, 180, 60, 10); ctx.fill();
      ctx.strokeStyle = (st.lake.rod || 0) === r.id ? '#5f8f3e' : '#c9b894'; ctx.lineWidth = 2; rr(ctx, bx, ry, 180, 60, 10); ctx.stroke();
      txt(ctx, r.name, bx + 90, ry + 20, 14, '#4a3a2a');
      txt(ctx, owned ? ((st.lake.rod || 0) === r.id ? 'بتستعمليها ✓' : 'معاكي ✓') : (shopLv(st) >= r.lvl ? 'اشتريها ' + money(r.price) : '🔒 مستوى ' + an(r.lvl)), bx + 90, ry + 42, 13, owned ? '#5f8f3e' : '#c94f4f');
      rt._rodRows.push({ id: r.id, x: bx, y: ry, w: 180, h: 60 });
    });
    const ly = by + 160;
    txt(ctx, 'سجل الصيد', p.x + p.w / 2, ly + 8, 16, '#4f6a2a');
    FISH.forEach((f, i) => {
      const col = i % 5, row = Math.floor(i / 5), bx = p.x + 16 + col * 118, ry = ly + 24 + row * 66, got = st.lake.caught[f.id] || 0, open = shopLv(st) >= f.lvl;
      ctx.fillStyle = got ? '#e4f0d0' : '#ece6d6'; rr(ctx, bx, ry, 112, 60, 9); ctx.fill();
      txt(ctx, got ? f.icon : (open ? '❔' : '🔒'), bx + 24, ry + 26, 22, '#fff');
      txt(ctx, f.name, bx + 74, ry + 20, 13, '#4a3a2a');
      txt(ctx, got ? '×' + an(got) : (open ? money(f.val) : 'مستوى ' + an(f.lvl)), bx + 74, ry + 42, 12, '#6a5a4a');
    });
    return;
  }
  // الزراعة
  txt(ctx, 'اختاري بذرة من فوق، دوسي على أرض فاضية تزرعيها، ولما تكبر دوسي عليها تحصديها', p.x + p.w / 2, p.y + 98, 13, '#6a5a4a');
  const seeds = CROPS.filter(c => st.garden.unlocked.includes(c.id));
  const per = 6, pages = Math.max(1, Math.ceil(seeds.length / per)); rt.pg.seed = clamp(rt.pg.seed || 0, 0, pages - 1);
  seeds.slice(rt.pg.seed * per, rt.pg.seed * per + per).forEach((c, ci) => {
    const col = ci % 3, row = Math.floor(ci / 3);
    const bx = p.x + 16 + col * 192, by = p.y + 112 + row * 84;
    const sel = rt.gardenSel === c.id;
    ctx.fillStyle = sel ? '#e4f0d0' : '#f2ecdc'; rr(ctx, bx, by, 180, 74, 10); ctx.fill();
    ctx.strokeStyle = sel ? '#5f8f3e' : '#c9b894'; ctx.lineWidth = sel ? 3 : 2; rr(ctx, bx, by, 180, 74, 10); ctx.stroke();
    txt(ctx, c.icon, bx + 24, by + 28, 22, '#fff');
    txt(ctx, c.name, bx + 96, by + 24, 15, '#4a3a2a');
    txt(ctx, 'بذرة ' + money(c.seed) + ' • ' + an(c.grow) + ' ث', bx + 96, by + 46, 12, '#8a7a5a');
    txt(ctx, 'الحصاد ' + money(c.sell), bx + 96, by + 64, 12, '#5f8f3e');
    rt._seedRows.push({ id: c.id, x: bx, y: by, w: 180, h: 74 });
  });
  pagerDraw(ctx, rt, 'seed', pages, p.x + 16, p.y + 112 + 2 * 84, p.w - 32);
  const plots = st.garden.plots, py0 = p.y + 112 + 2 * 84 + 44;
  plots.forEach((pl, gi) => {
    const col = gi % 4, row = Math.floor(gi / 4);
    const bx = p.x + 16 + col * 148, by = py0 + row * 110, bw = 140, bh = 100;
    ctx.fillStyle = '#6a4a2e'; rr(ctx, bx, by, bw, bh, 10); ctx.fill();
    ctx.fillStyle = '#8a6a45'; rr(ctx, bx + 5, by + 5, bw - 10, bh - 10, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(60,40,20,.4)'; ctx.lineWidth = 2;
    for (let li = 1; li <= 2; li++) { ctx.beginPath(); ctx.moveTo(bx + 12, by + 12 + li * 28); ctx.lineTo(bx + bw - 12, by + 12 + li * 28); ctx.stroke(); }
    const cx = bx + bw / 2, gy = by + bh - 32;
    if (!pl.crop) {
      txt(ctx, rt.gardenSel ? '+ ازرعي ' + cropById(rt.gardenSel).name : 'أرض فاضية', cx, by + 48, 12, rt.gardenSel ? '#ffe898' : '#c9b49a');
    } else {
      const c = cropById(pl.crop), prog = clamp(pl.t / c.grow, 0, 1);
      drawPlant(ctx, cx, gy, prog, c, pl.done, t);
      if (pl.done) { txt(ctx, 'حصاد ' + c.name + '! ✨', cx, by + 20, 14, '#ffe898'); }
      else {
        ctx.fillStyle = '#3a2a1a'; rr(ctx, bx + 12, by + bh - 20, bw - 24, 11, 6); ctx.fill();
        ctx.fillStyle = '#7ab648'; rr(ctx, bx + 12, by + bh - 20, (bw - 24) * prog, 11, 6); ctx.fill();
        txt(ctx, c.name + ' — فاضل ' + an(Math.max(0, Math.ceil(c.grow - pl.t))) + ' ث', cx, by + 20, 12, '#f0e2c8');
      }
    }
    rt._gardenPlots.push({ i: gi, x: bx, y: by, w: bw, h: bh });
  });
  if (plots.length < 24) {
    const rows = Math.ceil(plots.length / 4), price = 300 * (plots.length - 3);
    const bx = p.x + 16, by = py0 + rows * 110 + 4;
    ctx.fillStyle = '#7ab648'; rr(ctx, bx, by, 276, 34, 9); ctx.fill();
    txt(ctx, '+ أرض جديدة (' + money(price) + ')', bx + 138, by + 18, 15, '#fff');
    rt._gardenBuy = { x: bx, y: by, w: 276, h: 34, price };
  }
}
function drawStorePanel(ctx, st, rt) {
  const p = panelRect(); rt._whBtns = [];
  ctx.fillStyle = 'rgba(250,246,236,.98)'; rr(ctx, p.x, p.y, p.w, p.h, 14); ctx.fill(); ctx.strokeStyle = '#8a5f3a'; ctx.lineWidth = 3; ctx.stroke();
  txt(ctx, '📦 المخزن', p.x + p.w / 2, p.y + 30, 22, '#5a3a1e');
  const tot = whTotal(st), cap = st.wh.cap;
  ctx.fillStyle = '#e0d4b8'; rr(ctx, p.x + 30, p.y + 52, p.w - 60, 18, 9); ctx.fill();
  ctx.fillStyle = tot >= cap ? '#c94f4f' : tot > cap * 0.8 ? '#e8a040' : '#7ab648'; rr(ctx, p.x + 30, p.y + 52, Math.min(p.w - 60, Math.max(18, (p.w - 60) * tot / cap)), 18, 9); ctx.fill();
  txt(ctx, 'المخزن ' + an(tot) + ' / ' + an(cap) + (tot >= cap ? ' — مليان! كبّريه 👇' : ''), p.x + p.w / 2, p.y + 90, 16, '#4a3a2a');
  const uy = p.y + 106, lvm = (st.wh.lv || 0) >= WH_MAXLV;
  ctx.fillStyle = lvm ? '#8a8a8a' : tot >= cap * 0.8 ? '#e8a040' : '#c9a04a'; rr(ctx, p.x + 30, uy, p.w - 60, 44, 10); ctx.fill();
  txt(ctx, lvm ? 'المخزن وصل أقصى حجم ✓' : '⬆ كبّري المخزن (+٣٠ مكان) — ' + money(whUpCost(st)), p.x + p.w / 2, uy + 23, 17, '#fff'); rt._whBtns.push({ up: true, x: p.x + 30, y: uy, w: p.w - 60, h: 44 });
  let y = uy + 62; txt(ctx, 'المكونات اللي معاكي (الطبخ بيستهلكها):', p.x + p.w - 24, y + 8, 15, '#5a3a1e', 'right'); y += 28;
  Object.keys(WH_GROUPS).forEach(g => { const G = WH_GROUPS[g], have = whHave(st, g);
    ctx.fillStyle = have < 3 ? '#f6dcd2' : '#efe6d0'; rr(ctx, p.x + 20, y, p.w - 40, 56, 10); ctx.fill();
    txt(ctx, G.icon + ' ' + G.name, p.x + p.w - 36, y + 20, 16, '#4a3a2a', 'right'); txt(ctx, 'معاكي ' + an(have) + (have < 3 ? ' — قربت تخلص!' : ''), p.x + p.w - 36, y + 42, 14, have < 3 ? '#c94f4f' : '#6a5a4a', 'right');
    const b = { buy: g, x: p.x + 34, y: y + 10, w: 190, h: 36 }; ctx.fillStyle = '#5f8f3e'; rr(ctx, b.x, b.y, b.w, b.h, 8); ctx.fill(); txt(ctx, 'اشتري ١٠ بـ ' + money(G.price * 10), b.x + b.w / 2, b.y + 19, 14, '#fff'); rt._whBtns.push(b); y += 62; });
  y += 6; txt(ctx, 'من المزرعة والبحيرة (تقدري تبيعي منها بفلوس):', p.x + p.w - 24, y + 8, 15, '#5a3a1e', 'right');
  const ks = Object.keys(st.wh.items).filter(k => k[0] !== 'g');
  const allVal = ks.reduce((a, k) => a + st.wh.items[k] * whItemInfo(k).val, 0), allN = ks.reduce((a, k) => a + st.wh.items[k], 0);
  if (ks.length) { const sb = { sellall: true, x: p.x + 20, y: y - 6, w: 120, h: 28 }; ctx.fillStyle = '#d9822b'; rr(ctx, sb.x, sb.y, sb.w, sb.h, 8); ctx.fill(); txt(ctx, '💰 بيع الكل', sb.x + sb.w / 2, sb.y + 15, 14, '#fff'); rt._whBtns.push(sb); }
  y += 26;
  if (!ks.length) txt(ctx, 'فاضي — احصدي من المزرعة أو اصطادي من البحيرة 🌿🎣', p.x + p.w / 2, y + 30, 14, '#8a7a5a');
  ks.slice(0, 24).forEach((k, i) => { const col = i % 3, row = Math.floor(i / 3), bx = p.x + 20 + col * 188, by = y + row * 56, info = whItemInfo(k);
    ctx.fillStyle = '#f2ecdc'; rr(ctx, bx, by, 180, 50, 8); ctx.fill(); ctx.strokeStyle = '#c9b894'; ctx.lineWidth = 1.5; rr(ctx, bx, by, 180, 50, 8); ctx.stroke();
    txt(ctx, info.icon + ' ' + info.name + ' ×' + an(st.wh.items[k]), bx + 90, by + 17, 13, '#4a3a2a'); txt(ctx, 'بيع ١ بـ ' + money(info.val), bx + 90, by + 38, 12, '#b8860b'); rt._whBtns.push({ sell: k, x: bx, y: by, w: 180, h: 50 }); });
  txt(ctx, 'كل طبخة بتاخد مكونات من المخزن — لما تخلص اشتري أو اجمعي من المزرعة', p.x + p.w / 2, p.y + p.h - 16, 12, '#8a6a4a');
  if (rt._whConfirm && !ks.length) rt._whConfirm = false;
  if (rt._whConfirm) {
    ctx.fillStyle = 'rgba(60,40,20,.45)'; rr(ctx, p.x, p.y, p.w, p.h, 14); ctx.fill();
    const mw = p.w - 80, mh = 210, mx = p.x + 40, my = p.y + p.h / 2 - mh / 2;
    ctx.fillStyle = '#fffaf0'; rr(ctx, mx, my, mw, mh, 16); ctx.fill(); ctx.strokeStyle = '#d9822b'; ctx.lineWidth = 3; ctx.stroke();
    txt(ctx, 'بيع كل اللي في المخزن؟', mx + mw / 2, my + 34, 20, '#5a3a1e');
    txt(ctx, an(allN) + ' قطعة (محاصيل وسمك) بـ ' + money(allVal), mx + mw / 2, my + 72, 16, '#4a3a2a');
    txt(ctx, 'المكونات اللي الطبخ بيستهلكها (🥬🐟) مش هتتباع', mx + mw / 2, my + 100, 13, '#8a6a4a');
    const yes = { cy: true, x: mx + 24, y: my + 135, w: (mw - 64) / 2, h: 52 }, no = { cn: true, x: mx + 40 + (mw - 64) / 2, y: my + 135, w: (mw - 64) / 2, h: 52 };
    ctx.fillStyle = '#d9822b'; rr(ctx, yes.x, yes.y, yes.w, yes.h, 12); ctx.fill(); txt(ctx, 'أيوه، بيعي الكل', yes.x + yes.w / 2, yes.y + 27, 16, '#fff');
    ctx.fillStyle = '#9a9a9a'; rr(ctx, no.x, no.y, no.w, no.h, 12); ctx.fill(); txt(ctx, 'لأ، إلغاء', no.x + no.w / 2, no.y + 27, 16, '#fff');
    rt._whBtns = [yes, no];
  }
}
function drawQuestsPanel(ctx, st, rt, t) {
  const p = panelRect(); rt._qBtns = [];
  const stg = stageOf(st), sg = STAGES[stg - 1], ms = missionsFor(stg);
  ctx.fillStyle = 'rgba(250,246,236,.98)'; rr(ctx, p.x, p.y, p.w, p.h, 14); ctx.fill();
  ctx.strokeStyle = '#a8782a'; ctx.lineWidth = 3; ctx.stroke();
  txt(ctx, '🎯 المهمات', p.x + p.w / 2, p.y + 30, 22, '#8a5a1a');
  const canAll = ms.some(m => !st.q.claimed.includes(m.i) && missionProg(st, m) >= m.n);
  ctx.fillStyle = canAll ? '#7ab648' : '#cfc7b2'; rr(ctx, p.x + 24, p.y + 12, 130, 34, 10); ctx.fill();
  txt(ctx, 'استلم الكل', p.x + 24 + 65, p.y + 30, 15, '#fff');
  rt._qAll = { x: p.x + 24, y: p.y + 12, w: 130, h: 34 };
  txt(ctx, 'المرحلة ' + an(stg) + ' من ' + an(STAGES.length) + ' — ' + sg.name, p.x + p.w / 2, p.y + 62, 17, '#4a3a2a');
  ctx.fillStyle = '#e0d4b8'; rr(ctx, p.x + 40, p.y + 78, p.w - 80, 14, 7); ctx.fill();
  ctx.fillStyle = '#e8a040'; rr(ctx, p.x + 40, p.y + 78, (p.w - 80) * st.q.claimed.length / 5, 14, 7); ctx.fill();
  txt(ctx, an(st.q.claimed.length) + '/٥ مهمات — كل ٥ مهمات بتنقلك لمرحلة جديدة', p.x + p.w / 2, p.y + 108, 13, '#6a5a4a');
  // مهمات النهاردة
  dailyEnsure(st); rt._qDaily = [];
  txt(ctx, '🌞 مهمات النهاردة (بتتجدد كل يوم)', p.x + p.w / 2, p.y + 128, 14, '#2a6a9a');
  st.daily.ms.forEach((m, i) => {
    const dy = p.y + 138 + i * 56, pr = dailyProg(st, m), done = pr >= m.n, cl = st.daily.claimed.includes(i);
    ctx.fillStyle = cl ? '#e4f0d0' : '#eef4fa'; rr(ctx, p.x + 16, dy, p.w - 32, 48, 10); ctx.fill();
    ctx.strokeStyle = done && !cl ? '#4a9ad8' : '#c9b894'; ctx.lineWidth = done && !cl ? 3 : 2; rr(ctx, p.x + 16, dy, p.w - 32, 48, 10); ctx.stroke();
    txt(ctx, m.name, p.x + p.w - 30, dy + 20, 13, '#4a3a2a', 'right');
    ctx.fillStyle = '#ddd2b6'; rr(ctx, p.x + p.w - 30 - 200, dy + 30, 200, 9, 4); ctx.fill();
    ctx.fillStyle = cl ? '#7ab648' : '#4a9ad8'; rr(ctx, p.x + p.w - 30 - 200, dy + 30, 200 * pr / m.n, 9, 4); ctx.fill();
    const bx = p.x + 28;
    ctx.fillStyle = cl ? '#b8c9a0' : done ? '#7ab648' : '#cfc7b2'; rr(ctx, bx, dy + 6, 110, 36, 10); ctx.fill();
    txt(ctx, cl ? 'اتسلمت ✓' : money(m.reward), bx + 55, dy + 28, 13, '#fff');
    rt._qDaily.push({ i, x: bx, y: dy + 6, w: 110, h: 36 });
  });
  ms.forEach((m, i) => {
    const by = p.y + 340 + i * 88, pr = missionProg(st, m), done = pr >= m.n, cl = st.q.claimed.includes(m.i);
    ctx.fillStyle = cl ? '#e4f0d0' : '#f6f0e0'; rr(ctx, p.x + 16, by, p.w - 32, 78, 10); ctx.fill();
    ctx.strokeStyle = done && !cl ? '#e8a030' : '#c9b894'; ctx.lineWidth = done && !cl ? 3 : 2; rr(ctx, p.x + 16, by, p.w - 32, 78, 10); ctx.stroke();
    txt(ctx, an(i + 1) + '. ' + m.name, p.x + p.w - 30, by + 22, 15, '#4a3a2a', 'right');
    ctx.fillStyle = '#ddd2b6'; rr(ctx, p.x + p.w - 30 - 230, by + 40, 230, 12, 6); ctx.fill();
    ctx.fillStyle = cl ? '#7ab648' : '#e8a040'; rr(ctx, p.x + p.w - 30 - 230, by + 40, 230 * pr / m.n, 12, 6); ctx.fill();
    txt(ctx, an(pr) + '/' + an(m.n) + ' • الجايزة ' + money(m.reward), p.x + p.w - 30, by + 66, 12, '#8a7a5a', 'right');
    const bx = p.x + 30, bw = 130;
    ctx.fillStyle = cl ? '#b8c9a0' : done ? '#7ab648' : '#cfc7b2'; rr(ctx, bx, by + 20, bw, 38, 10); ctx.fill();
    txt(ctx, cl ? 'اتسلمت ✓' : done ? 'استلمي!' : 'جاري...', bx + bw / 2, by + 40, 15, '#fff');
    rt._qBtns.push({ i: m.i, x: bx, y: by + 20, w: bw, h: 38 });
  });
  const ny = p.y + 340 + 5 * 88 + 6;
  if (stg < STAGES.length) {
    const nx = STAGES[stg];
    const ct = CUST_TYPES.find(c => c.st === stg + 1);
    txt(ctx, 'المرحلة الجاية: ' + nx.name, p.x + p.w / 2, ny + 12, 16, '#8a5a1a');
    txt(ctx, 'بتفتح أطباق: ' + (nx.dishes || []).map(id => (dishById(id) || {}).name).join(' + '), p.x + p.w / 2, ny + 38, 13, '#4a3a2a');
    txt(ctx, 'زباين جداد: ' + (ct ? ct.ic + ' ' + ct.name + ' (بقشيش أكتر)' : '—') + ' • شكل جديد + جايزة ' + money(300 * (stg + 1)) + ' + 🎁 صندوق كنز ' + money(500 * (stg + 1)), p.x + p.w / 2, ny + 62, 13, '#4a3a2a');
  } else txt(ctx, 'وصلتي لآخر مرحلة! مطعم الملوك 👑', p.x + p.w / 2, ny + 30, 17, '#8a5a1a');
  for (let i = 0; i < STAGES.length; i++) { ctx.fillStyle = i < stg ? '#e8a040' : '#d8cfb8'; ellipse(ctx, p.x + 40 + i * ((p.w - 80) / 11), ny + 92, i + 1 === stg ? 10 : 7, i + 1 === stg ? 10 : 7); ctx.fill(); }
}
function drawTracker(ctx, st, rt, t) {
  if (!st.q || rt.panel === 'quests') { rt._trk = null; return; }
  const stg = stageOf(st), ms = missionsFor(stg);
  const open = ms.filter(m => !st.q.claimed.includes(m.i));
  const ready = open.find(m => missionProg(st, m) >= m.n);
  const cur = ready || open[0];
  const x = W - 196, y = HALL.y + 6, w = 184, h = 56;
  ctx.fillStyle = ready ? 'rgba(232,160,48,.96)' : 'rgba(40,32,24,.84)'; rr(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = '#e8c048'; ctx.lineWidth = 1.5; rr(ctx, x, y, w, h, 10); ctx.stroke();
  txt(ctx, '🎯 مرحلة ' + an(stg) + ' • ' + an(st.q.claimed.length) + '/٥', x + w - 10, y + 15, 12, ready ? '#3a2a1e' : '#ffe898', 'right');
  if (cur) {
    txt(ctx, ready ? 'مهمة خلصت — دوسي استلمي!' : cur.name, x + w - 10, y + 33, 11, ready ? '#3a2a1e' : '#f0e2c8', 'right');
    ctx.fillStyle = 'rgba(255,255,255,.2)'; rr(ctx, x + 10, y + 43, w - 20, 7, 3); ctx.fill();
    ctx.fillStyle = '#7ab648'; rr(ctx, x + 10, y + 43, (w - 20) * missionProg(st, cur) / cur.n, 7, 3); ctx.fill();
  }
  rt._trk = { x, y, w, h };
}
function drawCallView(ctx, st, rt, t) {
  const c = rt.phoneCall; if (!rt.callView || !c) { rt._callBtns = null; return; }
  ctx.fillStyle = 'rgba(28,24,20,.95)'; ctx.fillRect(0, 0, W, H);
  const x = 60, y = 290, w = W - 120, h = 456;
  ctx.fillStyle = '#fbf3df'; rr(ctx, x, y, w, h, 20); ctx.fill(); ctx.strokeStyle = '#c98a2a'; ctx.lineWidth = 4; rr(ctx, x, y, w, h, 20); ctx.stroke();
  txt(ctx, '📞 مكالمة دليفري', x + w / 2, y + 30, 22, '#8a4b2a');
  // صورة صغيرة للعميل
  const cx = x + 90, cy = y + 140;
  ctx.fillStyle = '#e8dcc0'; ellipse(ctx, cx, cy, 64, 64); ctx.fill();
  ctx.save(); ellipse(ctx, cx, cy, 64, 64); ctx.clip();
  drawChibi(ctx, cx, cy + 112, 190, { ...c.look, blink: false });
  ctx.restore();
  ctx.strokeStyle = '#c98a2a'; ctx.lineWidth = 4; ellipse(ctx, cx, cy, 64, 64); ctx.stroke();
  // فقاعة كلام
  const bx = x + 170, by = y + 70, bw = w - 190, bh = 140;
  ctx.fillStyle = '#fff'; rr(ctx, bx, by, bw, bh, 18); ctx.fill(); ctx.strokeStyle = '#c9b894'; ctx.lineWidth = 3; rr(ctx, bx, by, bw, bh, 18); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(bx + 2, by + 70); ctx.lineTo(bx - 20, by + 84); ctx.lineTo(bx + 2, by + 96); ctx.fill();
  const words = c.line.split(' '); const lines = []; let cur = '';
  words.forEach(wd => { if ((cur + ' ' + wd).trim().length > 22) { lines.push(cur); cur = wd; } else cur = (cur + ' ' + wd).trim(); }); lines.push(cur);
  lines.slice(0, 4).forEach((ln, i) => txt(ctx, ln, bx + bw / 2, by + bh / 2 - (Math.min(lines.length, 4) - 1) * 14 + i * 28, 19, '#4a3a2a'));
  // صور الأطباق
  txt(ctx, 'اللي طالبه:', x + w / 2, y + 242, 16, '#8a7a5a');
  const n = c.items.length, cw = 132, gx = x + w / 2 - (n * cw) / 2;
  c.items.forEach((id, i) => { const d = dishById(id), px = gx + i * cw + cw / 2;
    ctx.fillStyle = '#f2ecdc'; rr(ctx, px - 60, y + 256, 120, 96, 12); ctx.fill(); ctx.strokeStyle = '#c9b894'; ctx.lineWidth = 2; rr(ctx, px - 60, y + 256, 120, 96, 12); ctx.stroke();
    drawDishArt(ctx, d.art, px, y + 296, 26); txt(ctx, d.name, px, y + 336, d.name.length > 9 ? 12 : 14, '#4a3a2a'); });
  const total = Math.round(c.items.reduce((a2, id) => a2 + dishPrice(st, dishById(id)), 0) * 1.3 + 20);
  txt(ctx, 'الحساب: ' + money(total) + ' (مع التوصيل)', x + w / 2, y + 372, 15, '#c94f4f');
  const ok = { x: x + 24, y: y + h - 52, w: 230, h: 40 }, no = { x: x + w - 24 - 150, y: y + h - 52, w: 150, h: 40 };
  ctx.fillStyle = '#5f8f3e'; rr(ctx, ok.x, ok.y, ok.w, ok.h, 12); ctx.fill(); txt(ctx, '✓ اقبلي الأوردر', ok.x + ok.w / 2, ok.y + 21, 17, '#fff');
  ctx.fillStyle = '#b8483a'; rr(ctx, no.x, no.y, no.w, no.h, 12); ctx.fill(); txt(ctx, '✕ ارفضي', no.x + no.w / 2, no.y + 21, 17, '#fff');
  rt._callBtns = { ok, no };
}
function drawDelivPrep(ctx, st, rt, t) {
  const dp = rt.delivPrep; if (!dp) { rt._prepRects = null; return; }
  const d = dp.order;
  ctx.fillStyle = 'rgba(28,24,20,.92)'; ctx.fillRect(0, 0, W, H);
  const x = 40, y = 200, w = W - 80, h = 640;
  ctx.fillStyle = '#fbf3df'; rr(ctx, x, y, w, h, 18); ctx.fill(); ctx.strokeStyle = '#c98a2a'; ctx.lineWidth = 4; rr(ctx, x, y, w, h, 18); ctx.stroke();
  txt(ctx, '🛵 تجهيز أوردر الدليفري', x + w / 2, y + 34, 22, '#8a4b2a');
  txt(ctx, 'العميل طلب:', x + w - 24, y + 66, 15, '#4a3a2a', 'right');
  const n = d.items.length, cw = 110;
  d.items.forEach((id, i) => { const dd = dishById(id), px = x + w / 2 + (i - (n - 1) / 2) * cw;
    ctx.fillStyle = '#f2ecdc'; rr(ctx, px - 48, y + 78, 96, 88, 12); ctx.fill(); ctx.strokeStyle = '#c9b894'; ctx.lineWidth = 2; rr(ctx, px - 48, y + 78, 96, 88, 12); ctx.stroke();
    drawDishArt(ctx, dd.art, px, y + 112, 24); txt(ctx, dd.name, px, y + 148, dd.name.length > 9 ? 11 : 13, '#4a3a2a'); });
  txt(ctx, 'الشنطة (' + an(dp.bag.length) + '/' + an(n) + ') — دوسي على طبق من المنيو تحت (دوسي عليه تاني تشيليه)', x + w - 24, y + 196, 12, '#4a3a2a', 'right');
  const bag = [];
  for (let i = 0; i < n; i++) { const px = x + w / 2 + (i - (n - 1) / 2) * cw, py = y + 214;
    ctx.fillStyle = dp.bag[i] ? '#e4f0d4' : 'rgba(0,0,0,.06)'; rr(ctx, px - 48, py, 96, 80, 12); ctx.fill();
    ctx.strokeStyle = dp.bag[i] ? '#7ab648' : '#c9b894'; ctx.setLineDash(dp.bag[i] ? [] : [6, 5]); ctx.lineWidth = 2; rr(ctx, px - 48, py, 96, 80, 12); ctx.stroke(); ctx.setLineDash([]);
    if (dp.bag[i]) { const dd = dishById(dp.bag[i]); drawDishArt(ctx, dd.art, px, py + 32, 22); txt(ctx, dd.name, px, py + 64, 11, '#4a3a2a'); }
    else txt(ctx, '؟', px, py + 44, 22, '#b0a48c');
    bag.push({ i, x: px - 48, y: py, w: 96, h: 80 }); }
  txt(ctx, 'المنيو — اسحبيه عشان تشوفي كل الأصناف المفتوحة (أكل + مشروبات + حلويات):', x + w - 24, y + 322, 13, '#4a3a2a', 'right');
  const menu = [], un = DISHES.filter(dd => st.unlocked[dd.id]);
  const gvx = x + 14, gvy = y + 334, gvw = w - 28, gvh = y + h - 60 - 16 - gvy;
  const pRows = Math.ceil(un.length / 4), pContent = pRows * 92, pMax = Math.max(0, pContent - gvh);
  rt._prepMax = pMax; rt.prepScroll = clamp(rt.prepScroll || 0, 0, pMax);
  ctx.save(); ctx.beginPath(); ctx.rect(gvx, gvy, gvw, gvh); ctx.clip(); ctx.translate(0, -rt.prepScroll);
  un.forEach((dd, i) => { const col = i % 4, row = Math.floor(i / 4), px = x + w - 140 - col * 126, py = y + 336 + row * 92;
    const needN = d.items.filter(b => b === dd.id).length;
    ctx.fillStyle = '#f2ecdc'; rr(ctx, px, py, 116, 82, 12); ctx.fill();
    ctx.strokeStyle = '#c9b894'; ctx.lineWidth = 2; rr(ctx, px, py, 116, 82, 12); ctx.stroke();
    drawDishArt(ctx, dd.art, px + 58, py + 32, 22);
    txt(ctx, dd.name, px + 58, py + 62, dd.name.length > 9 ? 10 : 12, '#4a3a2a');
    if (needN) { ctx.fillStyle = '#c94f4f'; ellipse(ctx, px + 16, py + 16, 11, 11); ctx.fill(); txt(ctx, an(needN), px + 16, py + 17, 11, '#fff'); }
    if (py - rt.prepScroll + 82 > gvy - 4 && py - rt.prepScroll < gvy + gvh + 4) menu.push({ id: dd.id, x: px, y: py - rt.prepScroll, w: 116, h: 82 }); });
  ctx.restore();
  if (pMax > 0) {
    ctx.fillStyle = 'rgba(90,58,30,.18)'; rr(ctx, x + w - 12, gvy, 5, gvh, 3); ctx.fill();
    const th2 = Math.max(26, gvh * gvh / pContent);
    ctx.fillStyle = 'rgba(90,58,30,.55)'; rr(ctx, x + w - 12, gvy + (gvh - th2) * (rt.prepScroll / pMax), 5, th2, 3); ctx.fill();
    txt(ctx, '⇕', x + w - 30, gvy + gvh - 8, 14, 'rgba(90,58,30,.6)');
  }
  const full = dp.bag.length === n;
  const send = { x: x + 24, y: y + h - 60, w: 270, h: 44 }, reject = { x: x + 306, y: y + h - 60, w: 110, h: 44 }, close = { x: x + 428, y: y + h - 60, w: 108, h: 44 };
  ctx.fillStyle = full ? '#5f8f3e' : '#a8a094'; rr(ctx, send.x, send.y, send.w, send.h, 12); ctx.fill();
  txt(ctx, 'ابعتي الأوردر 🛵', send.x + send.w / 2, send.y + 24, 17, '#fff');
  ctx.fillStyle = '#c94f4f'; rr(ctx, reject.x, reject.y, reject.w, reject.h, 12); ctx.fill();
  txt(ctx, 'رفض ✖', reject.x + reject.w / 2, reject.y + 24, 16, '#fff');
  ctx.fillStyle = '#b8483a'; rr(ctx, close.x, close.y, close.w, close.h, 12); ctx.fill();
  txt(ctx, 'قفل', close.x + close.w / 2, close.y + 24, 16, '#fff');
  rt._prepRects = { send, reject, close, menu, bag, gridView: { x: gvx, y: gvy, w: gvw, h: gvh } };
}
function drawBanner(ctx, st, rt) {
  const b = rt.banner; if (!b) return;
  ctx.fillStyle = 'rgba(28,24,20,.78)'; ctx.fillRect(0, 0, W, H);
  const x = 50, y = 250, w = W - 100, h = 440;
  ctx.fillStyle = '#fffaf0'; rr(ctx, x, y, w, h, 18); ctx.fill(); ctx.strokeStyle = '#e8a040'; ctx.lineWidth = 5; rr(ctx, x, y, w, h, 18); ctx.stroke();
  txt(ctx, '🎉 مرحلة جديدة! 🎉', W / 2, y + 50, 30, '#c94f4f');
  txt(ctx, 'المرحلة ' + an(b.stage) + ': ' + b.name, W / 2, y + 100, 22, '#4a3a2a');
  txt(ctx, 'شكل المطعم اتغيّر وبقى أحلى ✨', W / 2, y + 146, 16, '#6a5a4a');
  txt(ctx, 'أطباق جديدة اتفتحت: ' + (b.dishes.join(' + ') || '—'), W / 2, y + 190, 16, '#5f8f3e');
  txt(ctx, 'زباين جداد: ' + (b.cust ? b.cust.ic + ' ' + b.cust.name + ' — بيدفعوا بقشيش أكتر' : '—'), W / 2, y + 234, 16, '#8a5a9a');
  txt(ctx, 'جايزة ' + money(b.bonus) + ' + ٣ حلويات 🍬', W / 2, y + 278, 18, '#b8860b');
  if (b.chest) txt(ctx, '🎁 صندوق الكنز: ' + money(b.chest) + ' + ٥ حلويات إضافية!', W / 2, y + 312, 17, '#b8860b');
  ctx.fillStyle = '#7ab648'; rr(ctx, W / 2 - 100, y + 340, 200, 56, 14); ctx.fill();
  txt(ctx, 'تمام!', W / 2, y + 369, 22, '#fff');
}

// ---------- تعليمات أول مرة ----------
const TUT = [
  { txt: 'أهلاً بيكي في مطعمك! دوسي على زرار "الأكل" تحت عشان تفتحي القايمة', target: () => ({ x: 64, y: NAVY + 40 }) },
  { txt: 'اختاري طبق من القايمة بدوسة على "اختار"', target: () => ({ x: 553, y: 200 }) },
  { txt: 'دوسي على بوتاجاز فاضي واختاري من القايمة الطبق اللي الشيف يطبخه عليه', target: () => ({ x: KITCHEN.x + 80, y: KITCHEN.y + 148 }) },
  { txt: 'لما زبون يطلب، دوسي على فقاعة الطلب عشان تقدمي الأكل', target: () => ({ x: 320, y: 240 }) },
  { txt: 'بعد ما ياكلوا الفلوس هتتضاف لرصيدك لوحدها، وكمّلي المهمات عشان تعدّي المراحل 🎯', target: () => ({ x: 320, y: 240 }) },
];
function drawTutorial(ctx, rt, t) {
  if (rt.tutorial >= TUT.length || rt.panel === 'garden' || rt.panel === 'quests') return;
  const step = TUT[rt.tutorial];
  const tg = step.target();
  ctx.fillStyle = 'rgba(28,24,20,.85)'; rr(ctx, W / 2 - 300, 54, 600, 34, 12); ctx.fill();
  txt(ctx, step.txt, W / 2, 72, 15, '#ffe898');
  const hx = tg.x, hy = tg.y - 26 + Math.sin(t * 5) * 6;
  txt(ctx, '👇', hx, hy, 26, '#fff');
}
// ---------- حساب مناطق الدوس (للرسم والإدخال معًا) ----------
function computeRegions(st, rt) {
  const p = panelRect();
  rt._chips = []; rt._foodRows = []; rt._shopRows = []; rt._decoRows = []; rt._priceRows = [];
  if (rt.panel === 'food') {
    FOOD_CATS.forEach((c0, i) => { const cx = p.x + p.w - 40 - i * 72; rt._chips.push({ id: c0[0], x: cx - 34, y: p.y + 42, w: 68, h: 28 }); });
    const fl2 = foodList(st, rt);
    rt._foodNav = foodNavRects(p, fl2.pages);
    fl2.rows.forEach((d, i) => {
      const ry = p.y + 84 + i * 52, bx = p.x + p.w - 110;
      rt._foodRows.push({ id: d.id, kind: st.unlocked[d.id] ? 'select' : 'unlock', x: bx, y: ry + 8, w: 90, h: 30 });
      if (st.unlocked[d.id]) {
        rt._priceRows.push({ id: d.id, dir: -1, x: bx - 108, y: ry + 8, w: 26, h: 30 });
        rt._priceRows.push({ id: d.id, dir: 1, x: bx - 42, y: ry + 8, w: 26, h: 30 });
      }
    });
  }
  if (rt.panel === 'kitchen' || rt.panel === 'hall' || rt.panel === 'staff') {
    SHOP.filter(s2 => s2.tab === rt.panel).forEach((s2, i) => {
      const ry = p.y + 48 + i * 52;
      if ((st.up[s2.id] || 0) < s2.max) rt._shopRows.push({ id: s2.id, x: p.x + p.w - 120, y: ry + 8, w: 100, h: 30 });
    });
    if (rt.panel === 'hall') {
      const items = SHOP.filter(s2 => s2.tab === 'hall');
      rt._shopRows.push({ id: 'moveTable', x: p.x + 16, y: p.y + 48 + items.length * 52, w: 230, h: 32 });
      rt._shopRows.push({ id: 'rename', x: p.x + 258, y: p.y + 48 + items.length * 52, w: 260, h: 32 });
      const dy = p.y + 48 + items.length * 52 + 44;
      { const sy2 = dy + 26 + 3 * 40 + 8; ['round', 'rect', 'square'].forEach((k2, oi) => rt._decoRows.push({ shape: k2, x: p.x + p.w - 120 - oi * 128, y: sy2 + 26, w: 120, h: 36 })); }
      ['wall', 'floor', 'cloth'].forEach((kind, ki) => { DECOS[kind].forEach((dd, di) => { rt._decoRows.push({ kind, idx: di, x: p.x + p.w - 120 - di * 128, y: dy + 26 + ki * 40, w: 120, h: 32 }); }); });
    }
  }
}
// ---------- الإدخال ----------
function hit(x, y, r) { return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }
function toggleFs() {
  try {
    if (document.fullscreenElement || document.webkitFullscreenElement) { const ex = document.exitFullscreen || document.webkitExitFullscreen; if (ex) ex.call(document); return; }
    const el = document.documentElement;
    const rq = el.requestFullscreen || el.webkitRequestFullscreen;
    if (!rq) return;
    const p = rq.call(el);
    if (p && p.then) p.then(() => { try { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('portrait').catch(() => {}); } catch (e) {} }).catch(() => {});
  } catch (e) {}
}
function onTap(st, rt, x, y) {
  if (!st.started) { st.started = true; save(st); return; }
  if (rt.banner) { if (rt.banner.t > 0.4) rt.banner = null; return; }
  if (rt.callView) {
    const cb = rt._callBtns || {};
    if (rt.phoneCall && cb.ok && hit(x, y, cb.ok)) {
      rt.delivs = rt.delivs || [];
      const items = rt.phoneCall.items; const sub = items.reduce((a2, id) => a2 + dishPrice(st, dishById(id)), 0);
      rt.delivs.push({ items, state: 'ready', pay: Math.round(sub * 1.3 + 20), id: Math.random() });
      pushMsg(rt, 'قبلتي الأوردر ✓ دوسي على التلفون تجهزيه من المنيو 🛵', PHONE.x + 40, PHONE.y - 60, '#7ab648'); rt.phoneCall = null; rt.phoneT = 25 + Math.random() * 25; rt.callView = false;
    } else if (rt.phoneCall && cb.no && hit(x, y, cb.no)) { pushMsg(rt, 'رفضتي المكالمة', PHONE.x + 40, PHONE.y - 60, '#e8d8b8'); rt.phoneCall = null; rt.phoneT = 20 + Math.random() * 20; rt.callView = false; }
    else if (!rt.phoneCall) rt.callView = false;
    return;
  }
  if (rt.delivPrep) {
    const pv = rt._prepRects || {};
    if (pv.close && hit(x, y, pv.close)) { rt.delivPrep = null; return; }
    if (pv.reject && hit(x, y, pv.reject)) {
      const dq = rt.delivPrep.order;
      rt.delivs = (rt.delivs || []).filter(d2 => d2 !== dq);
      rt.delivPrep = null;
      pushMsg(rt, 'رفضتي الأوردر ✖', PHONE.x + 40, PHONE.y - 60, '#e8d8b8');
      return;
    }
    if (pv.send && hit(x, y, pv.send)) {
      const dp = rt.delivPrep, d = dp.order;
      if (dp.bag.length === d.items.length) {
        d.bag = dp.bag.slice(); d.state = 'away'; d.away = 12 + d.items.length * 3;
        rt.delivPrep = null;
        pushMsg(rt, 'الشيف جهّز الأوردر طازة والموصّل خرج بيه 🛵', W / 2, 300, '#7ab648');
      }
      return;
    }
    for (const r of (pv.menu || [])) if (hit(x, y, r)) { const dp = rt.delivPrep; if (dp.bag.length < dp.order.items.length) dp.bag.push(r.id); return; }
    for (const r of (pv.bag || [])) if (hit(x, y, r)) { rt.delivPrep.bag.splice(r.i, 1); return; }
    return;
  }
  computeRegions(st, rt);
  // زرار ملء الشاشة (فوق على اليمين)
  if (Math.hypot(x - 618, y - 18) <= 18) { toggleFs(); return; }
  // الراديو
  if (rt.radioOpen) {
    for (const b of (rt._radioBtns || [])) if (hit(x, y, b)) {
      if (b.act === 'close') rt.radioOpen = false;
      else if (b.act === 'power') { st.snd.on = !st.snd.on; sndVol(st); musicTick(st); sfx(st, 'tap'); save(st); }
      else if (b.act === 'st') { st.snd.st = b.i; SND.step = 0; SND.nextT = SND.ctx ? SND.ctx.currentTime + 0.05 : 0; sfx(st, 'tap'); save(st); }
      else if (b.act === 'vol-') { st.snd.vol = Math.max(0, (st.snd.vol == null ? 3 : st.snd.vol) - 1); sndVol(st); save(st); }
      else if (b.act === 'vol+') { st.snd.vol = Math.min(5, (st.snd.vol == null ? 3 : st.snd.vol) + 1); sndVol(st); sfx(st, 'tap'); save(st); }
      return;
    }
    if (rt._radioPanelRect && hit(x, y, rt._radioPanelRect)) return;
    rt.radioOpen = false; return;
  }
  if (!rt.panel && rt.floor === KF && rt._radioRect && hit(x, y, rt._radioRect)) { rt.radioOpen = true; return; }
  // صورة مكبرة — أي دوسة تقفلها
  if (rt.photoView) { rt.photoView = null; return; }
  // لوحة التقييمات
  if (rt.revOpen) {
    if (rt._revClose && hit(x, y, rt._revClose)) rt.revOpen = false;
    else if (!(rt._revPanel && hit(x, y, rt._revPanel))) rt.revOpen = false;
    return;
  }
  if (!rt.panel && st.up.reviews && rt.floor === 0 && rt._revRect && hit(x, y, rt._revRect)) { rt.revOpen = true; return; }
  // ركن الصور
  if (!rt.panel && st.up.camera && rt.floor !== KF) {
    if (rt._camRect && hit(x, y, rt._camRect)) {
      const seated = rt.customers.filter(c => (c.onFloor !== undefined ? c.onFloor : (c.floor || 0)) === rt.floor && ['think', 'order', 'eating'].includes(c.state));
      if (!seated.length) { pushMsg(rt, 'مفيش زبون يتصوّر دلوقتي 📷', W / 2, 300, '#e06060'); return; }
      const c0 = pick(seated);
      st.photos = st.photos || [];
      st.photos.push({ f: rt.floor, look: c0.look, d: st.day, dish: c0.servedDish ? c0.servedDish.name : null });
      while (st.photos.length > 12) st.photos.shift();
      pushMsg(rt, 'اتخدت صورة للزبون 📸', W / 2, 300, '#7ab648');
      sfx(st, 'buy'); save(st); return;
    }
    for (const fr of (rt._photoRects || [])) if (hit(x, y, fr)) { rt.photoView = fr.ph; return; }
  }
  // القطة ميمي
  if (!rt.panel && st.up.pet && rt.floor === 0 && rt.pet) {
    const py2 = rt.pet.y - (rt.hallScroll || 0);
    if (Math.hypot(x - rt.pet.x, y - py2) < 42) {
      rt.pet.heart = 1.2;
      const seated0 = rt.customers.filter(c => !(c.floor || 0) && ['think', 'order', 'eating'].includes(c.state));
      if (seated0.length) { const c0 = pick(seated0); c0.patience = Math.min(1.25, c0.patience + 0.25); pushMsg(rt, 'ميمي بسّت الزباين 😻', rt.pet.x, py2 - 44, '#e85a7a'); }
      else pushMsg(rt, 'ميمي مبسوطة 😻', rt.pet.x, py2 - 44, '#e85a7a');
      sfx(st, 'tap'); return;
    }
  }
  // شريط التنقل
  if (y >= NAVY) {
    NAV.forEach((n, i) => { const nw = W / NAV.length, bx = nw / 2 + i * nw; if (x > bx - nw / 2 && x < bx + nw / 2) { rt.panel = rt.panel === n.id ? null : n.id; rt.stovePick = null; } });
    computeRegions(st, rt);
    if (rt.tutorial === 0 && rt.panel === 'food') rt.tutorial = 1;
    return;
  }
  if (!rt.panel && rt._trk && hit(x, y, rt._trk)) { rt.panel = 'quests'; return; }
  if (!rt.panel && st.up.phone && rt._phoneRect && hit(x, y, rt._phoneRect)) {
    if (rt.phoneCall) {
      rt.delivs = rt.delivs || [];
      const items0 = rt.phoneCall.items, sub0 = items0.reduce((a2, id) => a2 + dishPrice(st, dishById(id)), 0);
      const nd0 = { items: items0, state: 'ready', pay: Math.round(sub0 * 1.3 + 20), id: Math.random() };
      rt.delivs.push(nd0);
      pushMsg(rt, 'قبلتي الأوردر ✓ اختاري الأطباق من المنيو 🛵', PHONE.x + 40, PHONE.y - 60, '#7ab648');
      rt.phoneCall = null; rt.phoneT = 25 + Math.random() * 25; rt.callView = false;
      rt.delivPrep = { order: nd0, bag: [] }; rt.prepScroll = 0;
    } else {
      const rd0 = (rt.delivs || []).find(d => d.state === 'ready');
      if (rd0) { rt.delivPrep = { order: rd0, bag: [] }; rt.prepScroll = 0; }
      else pushMsg(rt, (rt.delivs || []).some(d => d.state === 'away') ? 'الموصّل في الطريق... 🛵' : 'التلفون ساكت دلوقتي ☎', PHONE.x + 40, PHONE.y - 60, '#e8d8b8');
    }
    return;
  }
  // داخل بانيل مفتوح
  if (rt.panel === 'food') {
    for (const pr of (rt._priceRows || [])) if (hit(x, y, pr)) {
      const d = dishById(pr.id), cur = dishPrice(st, d);
      const lo = Math.max(10, Math.round(d.price / 2)), hi = d.price * 2;
      const nv = clamp(cur + pr.dir * 5, lo, hi);
      if (nv !== cur) { st.prices = st.prices || {}; st.prices[d.id] = nv; pushMsg(rt, d.name + ' بـ ' + money(nv), W / 2, 340, '#7ab648'); save(st); }
      return;
    }
    for (const c of (rt._chips || [])) if (hit(x, y, c)) { rt.foodCat = c.id; rt.foodPage = 0; return; }
    if (rt._foodNav) {
      const fl3 = foodList(st, rt);
      if (hit(x, y, rt._foodNav.prev)) { if (rt.foodPage > 0) rt.foodPage--; else pushMsg(rt, 'دي أول صفحة', W / 2, 300, '#8a7a5a'); return; }
      if (hit(x, y, rt._foodNav.next)) { if (rt.foodPage < fl3.pages - 1) rt.foodPage++; else pushMsg(rt, 'دي آخر صفحة', W / 2, 300, '#8a7a5a'); return; }
    }
    for (const r of (rt._foodRows || [])) if (hit(x, y, r)) {
      if (r.kind === 'select') {
        if (rt.stovePick != null) {
          const si = rt.stovePick; rt.stovePick = null; rt.selDish = r.id;
          if (startCook(st, rt, si, r.id)) { rt.panel = null; if (rt.tutorial === 2) rt.tutorial = 3; save(st); }
          return;
        }
        rt.selDish = r.id; if (rt.tutorial === 1) { rt.tutorial = 2; rt.panel = null; if (rt.floor !== KF) rt.floor = KF; } pushMsg(rt, 'اختارتِ ' + dishById(r.id).name + ' — دوسي على بوتاجاز', W / 2, 340, '#7ab648');
      }
      else { const d = dishById(r.id); if (shopLv(st) < (d.lvl || 0)) { pushMsg(rt, d.name + ' بيتفتح في مستوى ' + an(d.lvl) + ' ⭐', W / 2, 300, '#e06060'); } else if (st.coins >= d.unlock) { st.coins -= d.unlock; st.unlocked[d.id] = true; pushMsg(rt, 'اتفتح طبق جديد: ' + d.name + '!', W / 2, 300, '#7ab648'); save(st); } else pushMsg(rt, 'الفلوس مش كفاية لطبق ' + d.name, W / 2, 300, '#e06060'); }
      return;
    }
    const p = panelRect(); if (hit(x, y, p)) return; rt.panel = null; rt.stovePick = null; return;
  }
  if (rt.panel === 'kitchen' || rt.panel === 'hall' || rt.panel === 'staff') {
    for (const r of (rt._shopRows || [])) if (hit(x, y, r)) {
      if (r.id === 'moveTable') { rt.placeMode = { kind: 'movePick' }; rt.panel = null; return; }
      if (r.id === 'rename') { openRename(st, rt); return; }
      if (r.id === 'ftable') {
        const f = rt.floor;
        if (!f || f === KF) { pushMsg(rt, 'اطلعي الدور اللي عايزة تزودي فيه ترابيزة الأول', W / 2, 300, '#e06060'); return; }
        const L = tablesOn(st, f);
        if (L.length >= 12 || (f === 5 && L.length >= 6)) { pushMsg(rt, 'الدور ده مليان ترابيزات', W / 2, 300, '#e06060'); return; }
        const cost = shopCost(st, 'ftable');
        if (st.coins < cost) { pushMsg(rt, 'الفلوس مش كفاية', W / 2, 300, '#e06060'); return; }
        st.coins -= cost; st.up.ftable = (st.up.ftable || 0) + 1;
        if (f === 1) { st.tables2 = st.tables2 || []; st.tables2.push(mkTable(st.tables2.length, true)); st.platesMax += 2; st.plates += 2; }
        else { st.fl[f].push(mkTable(st.fl[f].length, true, f)); }
        relayoutFloor(st, f);
        pushMsg(rt, 'ترابيزة جديدة اتضافت في الدور ✓', W / 2, 300, '#7ab648'); save(st); return;
      }
      if (r.id === 'table') {
        const s2 = shopItem('table'), lv = st.up.table || 0;
        if (lv >= s2.max) return;
        if (st.tables.length >= slotsCount(st)) { pushMsg(rt, 'الصالة مليانة — وسّعيها الأول!', W / 2, 300, '#e06060'); return; }
        const cost = shopCost(st, 'table');
        if (st.coins < cost) { pushMsg(rt, 'الفلوس مش كفاية', W / 2, 300, '#e06060'); return; }
        st.coins -= cost; st.up.table = lv + 1;
        rt.placeMode = { kind: 'new' }; rt.panel = null;
        pushMsg(rt, 'اختاري مكان الترابيزة الجديدة', W / 2, 300, '#7ab648'); save(st); return;
      }
      applyUpgrade(st, rt, r.id); return;
    }
    for (const r of (rt._decoRows || [])) if (hit(x, y, r)) {
      if (r.shape) { st.shape = r.shape; pushMsg(rt, 'شكل الترابيزات اتغيّر ✓', W / 2, 300, '#7ab648'); save(st); return; }
      if (st.decoOwned[r.kind].includes(r.idx)) st.deco[r.kind] = r.idx;
      else { const dd = DECOS[r.kind][r.idx]; if (st.coins >= dd.price) { st.coins -= dd.price; st.decoOwned[r.kind].push(r.idx); st.deco[r.kind] = r.idx; pushMsg(rt, 'ديكور جديد: ' + dd.n + ' ✓', W / 2, 300, '#7ab648'); } else pushMsg(rt, 'الفلوس مش كفاية', W / 2, 300, '#e06060'); }
      save(st); return;
    }
    const p = panelRect(); if (hit(x, y, p)) return; rt.panel = null; return;
  }
  if (rt.panel === 'store') {
    for (const r of (rt._whBtns || [])) if (hit(x, y, r)) {
      if (r.sellall) { rt._whConfirm = true; return; }
      if (r.cn) { rt._whConfirm = false; return; }
      if (r.cy) { let n = 0, v = 0; for (const k of Object.keys(st.wh.items)) { if (k[0] === 'g') continue; const q = st.wh.items[k]; n += q; v += q * whItemInfo(k).val; delete st.wh.items[k]; } st.coins += v; rt._whConfirm = false; pushMsg(rt, 'بعتي ' + an(n) + ' قطعة بـ ' + money(v) + ' 💰', W / 2, 300, '#7ab648'); save(st); return; }
      if (r.buy) { const g = WH_GROUPS[r.buy], cost = g.price * 10; if (whTotal(st) + 10 > st.wh.cap) { pushMsg(rt, 'المخزن مش هيشيل ١٠ زيادة — كبّريه أو بيعي حاجة', W / 2, 300, '#e06060'); return; } if (st.coins < cost) { pushMsg(rt, 'الفلوس مش كفاية', W / 2, 300, '#e06060'); return; } st.coins -= cost; whAdd(st, 'g:' + r.buy, 10); pushMsg(rt, 'اشتريتي ١٠ ' + g.icon + ' ✓', W / 2, 300, '#7ab648'); save(st); return; }
      if (r.sell) { const k = r.sell; if (!st.wh.items[k]) return; const info = whItemInfo(k); st.wh.items[k]--; if (!st.wh.items[k]) delete st.wh.items[k]; st.coins += info.val; pushMsg(rt, 'بعتي ' + info.icon + ' +' + money(info.val), W / 2, 300, '#c9a04a'); save(st); return; }
      if (r.up) { if ((st.wh.lv || 0) >= WH_MAXLV) { pushMsg(rt, 'المخزن وصل أقصى حجم', W / 2, 300, '#e8a040'); return; } const c = whUpCost(st); if (st.coins < c) { pushMsg(rt, 'محتاجة ' + money(c) + ' عشان تكبّري المخزن', W / 2, 300, '#e06060'); return; } st.coins -= c; st.wh.lv = (st.wh.lv || 0) + 1; st.wh.cap += 30; pushMsg(rt, 'المخزن كبر! السعة ' + an(st.wh.cap) + ' 📦', W / 2, 300, '#7ab648'); save(st); return; }
    }
    if (rt._whConfirm) { rt._whConfirm = false; return; }
    const p = panelRect(); if (!hit(x, y, p)) rt.panel = null; return;
  }
  if (rt.panel === 'quests') {
    if (rt._qAll && hit(x, y, rt._qAll)) { claimAllMissions(st, rt); return; }
    for (const r of (rt._qBtns || [])) if (hit(x, y, r)) { claimMission(st, rt, r.i); return; }
    for (const r of (rt._qDaily || [])) if (hit(x, y, r)) { claimDaily(st, rt, r.i); return; }
    const p = panelRect(); if (!hit(x, y, p)) rt.panel = null; return;
  }
  if (rt.panel === 'garden') {
    const p = panelRect();
    for (const r of (rt._gardenTabs || [])) if (hit(x, y, r)) { rt.gardenTab = r.id; rt.gardenSel = null; return; }
    for (const r of (rt._pgBtns || [])) if (hit(x, y, r)) { rt.pg[r.key] = clamp((rt.pg[r.key] || 0) + r.dir, 0, r.pages - 1); return; }
    for (const r of (rt._seedShop || [])) if (hit(x, y, r)) {
      const c = cropById(r.id);
      if (shopLv(st) < c.lvl) { pushMsg(rt, c.name + ' بتتفتح في مستوى ' + an(c.lvl) + ' ⭐', W / 2, 200, '#e06060'); return; }
      if (st.coins < c.price) { pushMsg(rt, 'الفلوس مش كفاية — محتاجة ' + money(c.price), W / 2, 200, '#e06060'); return; }
      st.coins -= c.price; st.garden.unlocked.push(c.id);
      pushMsg(rt, 'اتفتح محصول جديد: ' + c.name + ' ' + c.icon, W / 2, 200, '#5f8f3e'); save(st); return;
    }
    for (const r of (rt._seedRows || [])) if (hit(x, y, r)) { rt.gardenSel = rt.gardenSel === r.id ? null : r.id; return; }
    for (const r of (rt._gardenPlots || [])) if (hit(x, y, r)) {
      const pl = st.garden.plots[r.i];
      if (!pl.crop) {
        if (!rt.gardenSel) { pushMsg(rt, 'اختاري بذرة من فوق الأول 🌱', W / 2, 200, '#e06060'); return; }
        const c = cropById(rt.gardenSel);
        if (st.coins < c.seed) { pushMsg(rt, 'الفلوس مش كفاية للبذرة', W / 2, 200, '#e06060'); return; }
        st.coins -= c.seed; pl.crop = c.id; pl.t = 0; pl.done = false;
        pushMsg(rt, 'اتزرعت ' + c.name + ' 🌱', r.x + r.w / 2, r.y + 10, '#5f8f3e'); save(st); return;
      }
      const c = cropById(pl.crop);
      if (pl.done) {
        const stored = whAdd(st, 'c:' + c.id, 1); if (!stored) st.coins += c.sell; st.xp += 6; st.q.harvest++; pl.crop = null; pl.t = 0; pl.done = false;
        pushMsg(rt, 'حصاد ' + c.name + (stored ? ' اتحط في المخزن 📦' : ' — المخزن مليان فاتباع +' + money(c.sell)), r.x + r.w / 2, r.y + 10, stored ? '#5f8f3e' : '#e8a040'); save(st); return;
      }
      pushMsg(rt, 'لسه بتكبر... فاضل ' + an(Math.max(0, Math.ceil(c.grow - pl.t))) + ' ث', r.x + r.w / 2, r.y + 10, '#8a7a5a'); return;
    }
    if (rt._gardenBuy && hit(x, y, rt._gardenBuy)) {
      if (st.coins >= rt._gardenBuy.price) {
        st.coins -= rt._gardenBuy.price; st.garden.plots.push({ crop: null, t: 0, done: false });
        pushMsg(rt, 'أرض جديدة اتضافت للجنينة ✓', W / 2, 200, '#5f8f3e'); save(st);
      } else pushMsg(rt, 'الفلوس مش كفاية', W / 2, 200, '#e06060');
      return;
    }
    for (const r of (rt._storeItems || [])) if (hit(x, y, r)) { buyStore(st, rt, r.id); return; }
    for (const r of (rt._animalShop || [])) if (hit(x, y, r)) {
      const a = animalById(r.id);
      if (shopLv(st) < a.lvl) { pushMsg(rt, a.name + ' بتتفتح في مستوى ' + an(a.lvl) + ' ⭐', W / 2, 200, '#e06060'); return; }
      if (st.farm.pens.length >= MAX_PENS) { pushMsg(rt, 'الحظيرة مليانة! (' + an(MAX_PENS) + ' حيوان)', W / 2, 200, '#e06060'); return; }
      if (st.coins < a.price) { pushMsg(rt, 'الفلوس مش كفاية — محتاجة ' + money(a.price), W / 2, 200, '#e06060'); return; }
      st.coins -= a.price; st.farm.pens.push({ type: a.id, t: 0, ready: false });
      pushMsg(rt, 'اشتريتي ' + a.name + ' ' + a.icon, W / 2, 200, '#5f8f3e'); save(st); return;
    }
    const collect = pn => { const a = animalById(pn.type); if (!whAdd(st, 'a:' + a.id, 1)) st.coins += a.sell; st.xp += 4; st.q.animal++; pn.ready = false; pn.t = 0; return a; };
    if (rt._collectAll && hit(x, y, rt._collectAll)) {
      let n = 0, tot = 0; st.farm.pens.forEach(pn => { if (pn.ready) { tot += animalById(pn.type).sell; collect(pn); n++; } });
      pushMsg(rt, n ? 'لميتي ' + an(n) + ' منتج +' + money(tot) : 'مفيش حاجة جاهزة لسه', W / 2, 200, n ? '#c9a04a' : '#8a7a5a'); if (n) save(st); return;
    }
    for (const r of (rt._pens || [])) if (hit(x, y, r)) {
      const pn = st.farm.pens[r.i], a = animalById(pn.type);
      if (pn.ready) { collect(pn); pushMsg(rt, a.prod + ' +' + money(a.sell), r.x + r.w / 2, r.y + 10, '#c9a04a'); save(st); }
      else if (st.feed > 0) { st.feed--; pn.t += a.time * 0.5; if (pn.t >= a.time) pn.ready = true; pushMsg(rt, 'علف! ' + a.name + ' هتخلّص أسرع 🌾 (باقي علف ' + an(st.feed) + ')', r.x + r.w / 2, r.y + 10, '#5f8f3e'); save(st); }
      else pushMsg(rt, a.name + ' لسه بتنتج... فاضل ' + an(Math.max(0, Math.ceil(a.time - pn.t))) + ' ث', r.x + r.w / 2, r.y + 10, '#8a7a5a');
      return;
    }
    for (const r of (rt._toolBtns || [])) if (hit(x, y, r)) { const lk0 = rt.lake; if (lk0 && lk0.s === 'wait') { pushMsg(rt, 'استني الرمية دي تخلص الأول ⏳', W / 2, 200, '#8a7a5a'); return; } st.lake.tool = r.tool; pushMsg(rt, r.tool === 'net' ? 'هترمي الشبكة 🕸️' : 'هترمي السنارة 🎣', W / 2, 200, '#5f8f3e'); save(st); return; }
    for (const r of (rt._rodRows || [])) if (hit(x, y, r)) {
      const rd = RODS[r.id], cur = st.lake.rod || 0;
      if (cur >= rd.id) { if (cur === rd.id) pushMsg(rt, 'دي السنارة اللي بتستعمليها ✓', W / 2, 200, '#5f8f3e'); else pushMsg(rt, 'عندك سنارة أحسن منها ✓', W / 2, 200, '#5f8f3e'); return; }
      if (shopLv(st) < rd.lvl) { pushMsg(rt, rd.name + ' بتتفتح في مستوى ' + an(rd.lvl) + ' ⭐', W / 2, 200, '#e06060'); return; }
      if (rd.id > cur + 1) { pushMsg(rt, 'اشتري السنارة اللي قبلها الأول', W / 2, 200, '#e06060'); return; }
      if (st.coins < rd.price) { pushMsg(rt, 'الفلوس مش كفاية — محتاجة ' + money(rd.price), W / 2, 200, '#e06060'); return; }
      st.coins -= rd.price; st.lake.rod = rd.id; pushMsg(rt, 'اشتريتي ' + rd.name + ' 🎣', W / 2, 200, '#5f8f3e'); save(st); return;
    }
    if ((rt._lakeBtn && hit(x, y, rt._lakeBtn)) || (rt._lakeArea && hit(x, y, rt._lakeArea))) {
      const lk = rt.lake = rt.lake || { s: 'idle', t: 0 };
      if (lk.s === 'idle' || lk.s === 'result') {
        if (st.lake.bait > 0) st.lake.bait--; else { if (st.coins < BAIT) { pushMsg(rt, 'محتاجة ' + money(BAIT) + ' طُعم — اشتري من المتجر 🏪', W / 2, 200, '#e06060'); return; } st.coins -= BAIT; }
        lk.s = 'wait'; lk.t = 0; lk.wait = rnd(1.8, 4.5) * RODS[st.lake.rod || 0].wait * (st.lake.tool === 'net' ? 1.3 : 1); lk.res = '';
      } else if (lk.s === 'wait') { pushMsg(rt, 'لسه السمكة ما عضّتش — استني ⏳', W / 2, 200, '#8a7a5a'); }
      else if (lk.s === 'bite') {
        const pool = FISH.filter(f => shopLv(st) >= f.lvl), tot = pool.reduce((a, f) => a + f.w, 0);
        let rr0 = Math.random() * tot, f = pool[0]; for (const f2 of pool) { rr0 -= f2.w; if (rr0 <= 0) { f = f2; break; } }
        const net = st.lake.tool === 'net', cnt = net ? 2 + (Math.random() < 0.5 ? 1 : 0) : 1, got = [];
        let stAll = true, valAll = 0;
        for (let ci = 0; ci < cnt; ci++) {
          let r2 = Math.random() * tot, f1 = pool[0]; for (const f2 of pool) { r2 -= f2.w; if (r2 <= 0) { f1 = f2; break; } }
          const v1 = Math.round(f1.val * RODS[st.lake.rod || 0].mul * (net ? 0.8 : 1));
          const ok = whAdd(st, 'f:' + f1.id, 1); if (!ok) { st.coins += v1; valAll += v1; stAll = false; }
          st.xp += 3; st.q.fish++; st.lake.caught[f1.id] = (st.lake.caught[f1.id] || 0) + 1; got.push(f1.icon + ' ' + f1.name);
        }
        lk.s = 'result'; lk.res = (net ? 'الشبكة جابت ' : 'اصطدتي ') + got.join(' + ') + (stAll ? ' — اتحطت في المخزن 📦' : ' (المخزن مليان) +' + money(valAll)); save(st);
      }
      return;
    }
    if (!hit(x, y, p)) { rt.panel = null; rt.gardenSel = null; }
    return;
  }
  // وضع حطّ/نقل الترابيزات
  if (rt.placeMode) {
    if (rt._cancelRect && hit(x, y, rt._cancelRect)) { rt.placeMode = null; return; }
    const pm = rt.placeMode;
    if (pm.kind === 'movePick') {
      for (const tb of st.tables) {
        if (Math.hypot(x - tb.x, y - tbVisY(rt, tb)) < 85) {
          if (rt.customers.find(c => c.tbId === tb.id && c.state !== 'leaving')) { pushMsg(rt, 'فيه زباين قاعدين على الترابيزة دي!', tb.x, tbVisY(rt, tb) - 60, '#e06060'); return; }
          rt.placeMode = { kind: 'move', tbId: tb.id }; return;
        }
      }
      if (y > HALL.y + HALL.h) rt.placeMode = null;
      return;
    }
    const ly = y + rt.hallScroll;
    for (let sl = 0; sl < slotsCount(st); sl++) {
      if (st.tableSlots.includes(sl)) continue;
      const pos = tablePos(sl, Math.ceil(slotsCount(st) / 2));
      if (Math.abs(x - pos.x) < 135 && Math.abs(ly - pos.y) < 80) {
        if (pm.kind === 'new') { addTable(st, sl); pushMsg(rt, 'ترابيزة جديدة اتحطّت ✓', pos.x, pos.y - rt.hallScroll - 60, '#7ab648'); }
        else { const tb = st.tables.find(t2 => t2.id === pm.tbId); if (tb) { st.tableSlots = st.tableSlots.filter(s2 => s2 !== tb.slot); tb.slot = sl; tb.id = 'tb' + sl; tb.x = pos.x; tb.y = pos.y; st.tableSlots.push(sl); pushMsg(rt, 'الترابيزة اتنقلت ✓', pos.x, pos.y - rt.hallScroll - 60, '#7ab648'); } }
        rt.placeMode = null; save(st); return;
      }
    }
    if (y > HALL.y + HALL.h && pm.kind !== 'new') rt.placeMode = null;
    return;
  }
  // بوتاجاز: بدء الطبخ بالصنف المختار (في دور المطبخ)
  if (rt.floor === KF) for (let i = 0; i < st.stoves; i++) {
    const sx = stoveX(i, st.stoves), sy = KITCHEN.y + 148;
    if (x > sx - 38 && x < sx + 38 && y > sy - 18 && y < sy + 46) {
      const busyJob = st.cooking.find(c => c.stove === i); if (busyJob) { pushMsg(rt, 'شغال — بيطبخ ' + dishById(busyJob.dishId).name, sx, sy - 30, '#e8a040'); return; }
      rt.stovePick = i; rt.panel = 'food'; computeRegions(st, rt);
      pushMsg(rt, 'اختاري الطبق اللي يتطبخ على البوتاجاز ده', W / 2, 340, '#7ab648');
      return;
    }
  }
  // إهداء حلويات لزبون مستني (دوسة على الزبون نفسه)
  for (const cu of rt.customers) {
    if ((cu.onFloor !== undefined ? cu.onFloor : (cu.floor || 0)) !== rt.floor) continue;
    if (cu.state === 'order' && Math.hypot(x - cu.x, y - cu.y) < 42) {
      if (cu.gifted) { pushMsg(rt, 'خد هديته خلاص 😊', cu.x, cu.y - 64, '#c9b894'); return; }
      if ((cu.patience || 0) < 0.22) { pushMsg(rt, 'زعلان أوي.. مش نافع 😞', cu.x, cu.y - 64, '#e06060'); return; }
      if ((st.sweets || 0) <= 0) { pushMsg(rt, 'الحلويات خلصت! اشتري من محل الصالة', W / 2, 340, '#e8a040'); return; }
      st.sweets--; cu.gifted = true; cu.patience = Math.max(cu.patience, 1.0);
      const gtb = floorTables(st, rt).find(t3 => t3.id === cu.tbId); if (gtb) gtb.thanks = 1.6;
      pushMsg(rt, 'هدية حلوة! 🍬', cu.x, cu.y - 64, '#e88aa0');
      save(st); return;
    }
  }
  // فقاعات الأوردر: تقديم
  for (const cu of rt.customers) {
    if ((cu.onFloor !== undefined ? cu.onFloor : (cu.floor || 0)) !== rt.floor) continue;
    if (cu.state === 'order' && Math.hypot(x - cu.x, y - (bubbleAnchorY(cu) - 44)) < 48) {
      if (serveCustomer(st, rt, cu)) { if (rt.tutorial === 3) rt.tutorial = 4; save(st); }
      return;
    }
  }
  // تنضيف الأطباق الوسخة من الترابيزة بدوسة (تروح الحوض)
  for (const tb of floorTables(st, rt)) {
    if ((tb.finished || 0) > 0 && Math.hypot(x - tb.x, y - tbVisY(rt, tb)) < 65) {
      if (shopLv(st) >= 4) { st.plates += tb.finished; pushMsg(rt, 'اتنضفت واتغسلت فورًا ✓', tb.x, tbVisY(rt, tb) - 40, '#7ab648'); }
      else { st.dirty += tb.finished; pushMsg(rt, 'نضفت الترابيزة ✓', tb.x, tbVisY(rt, tb) - 40, '#7ab648'); }
      tb.finished = 0;
      return;
    }
  }
  // طبق من البوفيه: اطبخيه تاني على طول
  if (rt.floor === KF) {
    const entries = Object.keys(st.stock).filter(id => st.stock[id] > 0).slice(0, 24);
    for (let i = 0; i < entries.length; i++) {
      const px = SIDE.x + 56 + (i % 6) * 96, py = SIDE.y + 72 + Math.floor(i / 6) * 44;
      if (x > px - 46 && x < px + 46 && y > py - 24 && y < py + 26) {
        const freeStove = Array.from({ length: st.stoves }, (_, si) => si).find(si => !st.cooking.find(c => c.stove === si));
        if (freeStove === undefined) { pushMsg(rt, 'كل البوتاجازات شغالة!', px, py - 34, '#e8a040'); return; }
        if (startCook(st, rt, freeStove, entries[i])) save(st);
        return;
      }
    }
  }
  // الحوض: غسيل أطباق (كل حوض يغسل طبق مع كل دوسة) — في منطقة الغسيل بدور المطبخ
  if (rt.floor === KF) {
    const sy3 = sinkRowY(), sx0 = sinkPosX(st, 0), sx1 = sinkPosX(st, (st.sinks || 1) - 1) + 48;
    if (x > sx0 - 46 && x < sx1 + 46 && y > sy3 - 56 && y < sy3 + 100) {
      if (st.dirty > 0) { const n = Math.min((st.sinks || 1) * 3 + 2 * (st.dishwasher || 0), st.dirty); st.dirty -= n; st.plates += n; pushMsg(rt, n > 1 ? 'اتغسل ' + an(n) + ' أطباق ✓' : 'اتغسل طبق ✓', W / 2, sy3 - 30, '#7ab648'); }
      return;
    }
  }
}
// ---------- الرسم الرئيسي ----------
function draw(ctx, st, rt, t) {
  silverOn = !!(st.up && st.up.silver);
  ctx.fillStyle = '#6e5840'; ctx.fillRect(0, 0, W, H);
  if (rt.floor === KF) {
    drawKitchenFloor(ctx, st, rt, t);
    drawStaff(ctx, st, rt, t);
    drawGirl(ctx, st, rt, t);
  } else {
    rt._phoneRect = null;
    drawHall(ctx, st, rt, t);
    drawElevator(ctx, rt, t);
    drawStaff(ctx, st, rt, t);
  }
  drawChatter(ctx, st, rt);
  drawCustomers(ctx, st, rt, t);
  drawTracker(ctx, st, rt, t);
  { const lg = ctx.createRadialGradient(W / 2, 260, 90, W / 2, 400, 780);
    lg.addColorStop(0, 'rgba(255,216,150,.13)'); lg.addColorStop(0.55, 'rgba(255,192,116,.06)'); lg.addColorStop(1, 'rgba(58,32,12,.16)');
    ctx.fillStyle = lg; ctx.fillRect(0, 60, W, NAVY - 60); }
  drawHUD(ctx, st, t);
  drawNav(ctx, st, rt);
  for (const m of rt.msgs) { ctx.globalAlpha = clamp(1 - (m.t - 1.4), 0, 1); txt(ctx, m.txt, m.x, m.y, 15, m.color); ctx.globalAlpha = 1; }
  if (rt.panel === 'food') drawFoodPanel(ctx, st, rt);
  else if (rt.panel === 'kitchen' || rt.panel === 'hall' || rt.panel === 'staff') drawShopPanel(ctx, st, rt, rt.panel);
  else if (rt.panel === 'garden') drawGardenPanel(ctx, st, rt, t);
  else if (rt.panel === 'quests') drawQuestsPanel(ctx, st, rt, t);
  else if (rt.panel === 'store') drawStorePanel(ctx, st, rt);
  if (rt.radioOpen) drawRadioPanel(ctx, st, rt, t);
  if (rt.revOpen) drawReviewsPanel(ctx, st, rt, t);
  if (rt.photoView) drawPhotoView(ctx, st, rt, t);
  drawCallView(ctx, st, rt, t);
  drawDelivPrep(ctx, st, rt, t);
  drawBanner(ctx, st, rt);
  drawTutorial(ctx, rt, t);
  if (!st.started) {
    ctx.fillStyle = 'rgba(28,24,20,.72)'; ctx.fillRect(0, 0, W, H);
    txt(ctx, '🍽 ' + st.name, W / 2, 340, 40, '#ffe898');
    txt(ctx, 'اطبخي أكل مصري وكوري وصيني، قدّمي للزباين، وطوّري مطعمك!', W / 2, 398, 17, '#f0e2c8');
    txt(ctx, 'كله بالدوس: اختاري الطبق، دوسي على البوتاجاز، قدّمي الأوردر، ولمّي الفلوس', W / 2, 428, 13, '#c9b894');
    ctx.fillStyle = '#c94f4f'; rr(ctx, W / 2 - 110, 470, 220, 56, 14); ctx.fill();
    txt(ctx, 'ابدئي الشغل ▶', W / 2, 499, 22, '#fff');
  }
}
// ---------- التشغيل ----------
let canvasEl = null;
function openRename(st, rt) {
  if (!canvasEl || document.getElementById('rt-rename')) return;
  const host = canvasEl.parentElement;
  if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
  const wrap = document.createElement('div');
  wrap.id = 'rt-rename';
  wrap.style.cssText = 'position:absolute;left:50%;top:36%;transform:translate(-50%,-50%);background:#f6f0e4;border:3px solid #8a5f3a;border-radius:14px;padding:14px;z-index:10;width:78%;max-width:340px;text-align:center;direction:rtl;box-shadow:0 6px 24px rgba(0,0,0,.4);font-family:Tahoma,sans-serif';
  const label = document.createElement('div');
  label.textContent = 'إيه اسم مطعمك؟';
  label.style.cssText = 'font-size:16px;color:#4a3a2a;margin-bottom:8px';
  const inp = document.createElement('input');
  inp.value = st.name; inp.maxLength = 24;
  inp.style.cssText = 'width:90%;font-size:18px;padding:8px;border:2px solid #c9b894;border-radius:9px;text-align:center;font-family:Tahoma,sans-serif';
  const btn = document.createElement('button');
  btn.textContent = 'تم ✓';
  btn.style.cssText = 'margin-top:10px;background:#7ab648;color:#fff;border:0;border-radius:9px;padding:9px 26px;font-size:16px;font-family:Tahoma,sans-serif';
  const done = () => { const v = inp.value.trim(); if (v) { st.name = v.slice(0, 24); save(st); pushMsg(rt, 'اسم مطعمك بقى: ' + st.name + ' ✓', W / 2, 300, '#7ab648'); } wrap.remove(); };
  btn.onclick = done;
  inp.onkeydown = e => { if (e.key === 'Enter') done(); };
  wrap.append(label, inp, btn); host.append(wrap);
  inp.focus(); inp.select();
}
function mount(canvas, opts) {
  opts = opts || {};
  canvasEl = canvas;
  const ctx = canvas.getContext('2d');
  const st = loadState();
  if (opts.save && typeof opts.save === 'object') { const d = st; Object.assign(d, opts.save, { cooking: [] }); }
  if (Array.isArray(st.up)) { const arr = st.up; st.up = { cook: arr[0] || 0, stove: arr[1] || 0, table: arr[2] || 0, speed: arr[3] || 0, hearts: arr[4] || 0, stock: arr[5] || 0 }; }
  // حقول مشتقة
  st.stoves = numStoves(st); st.cooksN = numCooks(st); st.stoveTier = st.stoveTier || 0;
  st.sideSlots = 4 + (st.up.sideSlots || 0) * 4;
  st.platesMax = 15 + (st.up.plates || 0) * 5; if (st.plates === undefined) st.plates = st.platesMax; else if (!st.platesV2) { st.plates += st.platesMax - (6 + (st.up.plates || 0) * 6); } st.platesV2 = true;
  st.dirty = st.dirty || 0; st.oven = st.oven || false; st.dishwasher = st.dishwasher ? (st.dishwasher === true ? 1 : st.dishwasher) : 0;
  st.sinks = st.sinks || 1; st.fridge = st.fridge || 0;
  st.chefLv = st.chefLv || 1; st.waiterLv = st.waiterLv || 1; st.dishLv2 = st.dishLv2 || 1;
  st.dayT = st.dayT || DAY_LEN;
  st.deco = st.deco || { wall: 0, floor: 0, cloth: 0 };
  st.decoOwned = st.decoOwned || { wall: [0], floor: [0], cloth: [0] };
  st.name = (typeof st.name === 'string' && st.name.trim()) ? st.name : 'Moon Moon';
  if (st.name === 'مطعم أماني' || st.name === 'مطعم اماني') st.name = 'Moon Moon';
  if (!st.garden || !Array.isArray(st.garden.plots) || !st.garden.plots.length) st.garden = { plots: [] };
  while (st.garden.plots.length < 4) st.garden.plots.push({ crop: null, t: 0, done: false });
  st.garden.plots = st.garden.plots.map(pl => ({ crop: pl.crop || null, t: pl.t || 0, done: !!pl.done }));
  if (!Array.isArray(st.garden.unlocked)) st.garden.unlocked = [];
  CROPS.filter(c => !c.lvl).forEach(c => { if (!st.garden.unlocked.includes(c.id)) st.garden.unlocked.push(c.id); });
  st.garden.plots.forEach(pl => { if (pl.crop && !st.garden.unlocked.includes(pl.crop)) st.garden.unlocked.push(pl.crop); });
  st.hallX = st.hallX || 0; st.vipHall = !!st.vipHall;
  if (!st.farm || !Array.isArray(st.farm.pens)) st.farm = { pens: [] };
  st.farm.pens = st.farm.pens.filter(pn => animalById(pn.type)).map(pn => ({ type: pn.type, t: pn.t || 0, ready: !!pn.ready }));
  if (!st.lake) st.lake = {}; st.lake.rod = st.lake.rod || 0; st.lake.caught = st.lake.caught || {};
  if (!st.wh || typeof st.wh !== 'object') st.wh = { cap: 40, lv: 0, items: { 'g:veg': 20, 'g:fish': 10, 'g:farm': 10 } };
  if (!st.wh.items) st.wh.items = {};
  if (!st.q) { st.q = { stage: 1, claimed: [], cooked: 0, harvest: 0, fish: 0, animal: 0, snap: {} }; st.q.snap = {}; MKINDS.forEach(k => { st.q.snap[MSTAT[k]] = qStat(st, MSTAT[k]); }); }
  st.q.claimed = st.q.claimed || [];
  if (!Array.isArray(st.tableSlots)) st.tableSlots = Array.from({ length: numTables(st) }, (_, i) => i);
  st.tables = st.tableSlots.map(slot => mkTable(slot, false));
  if (st.vipHall && !Array.isArray(st.tables2)) st.tables2 = [0, 1, 2, 3].map(i => mkTable(i, true));
  (st.tables2 || []).forEach(tb => { tb.floor = 1; });
  st.snd = st.snd || { on: false, st: 0, vol: 3 };
  st.reviews = st.reviews || []; st.photos = st.photos || []; dailyEnsure(st);
  st.fl = st.fl || {}; [2, 3, 4, 5, 7].forEach(f => { if (floorOpen(st, f) && !Array.isArray(st.fl[f])) st.fl[f] = [0, 1, 2, 3].map(i => mkTable(i, true, f)); });
  [1, 2, 3, 4, 7].forEach(f => { if (floorOpen(st, f) && tablesOn(st, f).length) relayoutFloor(st, f); });
  { const rows0 = Math.ceil(slotsCount(st) / 2); (st.tables || []).forEach(tb => { const q0 = tablePos(tb.slot, rows0); tb.x = q0.x; tb.y = q0.y; }); }
  if (!st.platesV3) {
    const nT = allTables(st).length;
    const want = Math.min(200, 15 + (st.up.plates || 0) * 5 + Math.max(0, nT - 4) * 2);
    if (st.platesMax < want) { st.plates += want - st.platesMax; st.platesMax = want; }
    const onTb = allTables(st).reduce((a2, tb2) => a2 + (tb2.finished || 0), 0);
    const missing = st.platesMax - (st.plates + (st.dirty || 0) + onTb);
    if (missing > 0) st.plates += missing;
    st.platesV3 = true;
  }
  st.feed = st.feed || 0; st.lake.bait = st.lake.bait || 0;
  st.cooks = Array.from({ length: st.cooksN }, (_, i) => ({ i }));
  const rt = newRuntime();
  rt.waiters = Array.from({ length: st.up.waiter || 0 }, (_, i) => ({ x: SIDE.x + 150 + i * 44, y: SIDE.y + 66, kfloor: KF, carry: null, task: null, moving: false, look: WAITER_LOOKS[i % WAITER_LOOKS.length] }));
  onSaveCb = opts.onSave || null;
  rt.tutorial = st.tutDone ? TUT.length : 0;
  function fit() {
    canvas.width = W; canvas.height = H;
    const rw = (root && root.clientWidth) || window.innerWidth;
    const ch = Math.min(rw * H / W, window.innerHeight * 0.98);
    canvas.style.height = Math.round(ch) + 'px'; canvas.style.width = Math.round(ch * W / H) + 'px'; canvas.style.margin = '0 auto';
  }
  fit(); window.addEventListener('resize', fit);
  let last = 0, raf = 0;
  function loop(ts) {
    const dt = Math.min(0.05, (ts - last) / 1000 || 0); last = ts;
    updateGame(st, rt, dt);
    musicTick(st);
    draw(ctx, st, rt, ts / 1000);
    raf = requestAnimationFrame(loop);
  }
  raf = requestAnimationFrame(loop);
  const tapHandler = e => {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const cx = (e.clientX !== undefined ? e.clientX : e.changedTouches[0].clientX);
    const cy = (e.clientY !== undefined ? e.clientY : e.changedTouches[0].clientY);
    if (!SND.ctx) { sndInit(); sndVol(st); }
    musicTick(st); sfx(st, 'tap');
    onTap(st, rt, (cx - rect.left) / rect.width * W, (cy - rect.top) / rect.height * H);
    if (rt.tutorial >= TUT.length && !st.tutDone) { st.tutDone = true; save(st); }
  };
  let pd = null;
  const swipeFloor = dyc => {
    const fl = openFloors(st), ix = fl.indexOf(rt.floor);
    if (dyc < -70 && ix < fl.length - 1) { rt.floor = fl[ix + 1]; rt.placeMode = null; return true; }
    if (dyc > 70 && ix > 0) { rt.floor = fl[ix - 1]; rt.placeMode = null; return true; }
    return false;
  };
  canvas.addEventListener('pointerdown', e => { pd = { x: e.clientX, y: e.clientY, scroll: rt.hallScroll, prep: rt.prepScroll || 0, moved: false, switched: false }; });
  canvas.addEventListener('pointermove', e => {
    if (!pd) return;
    const rect = canvas.getBoundingClientRect();
    const gy = (pd.y - rect.top) / rect.height * H;
    const dy = e.clientY - pd.y;
    const dyc = dy / rect.height * H;
    if (rt.delivPrep) {
      const gv = (rt._prepRects || {}).gridView;
      if (gv && gy > gv.y && gy < gv.y + gv.h && (rt._prepMax || 0) > 0) {
        if (Math.abs(dy) > 8) pd.moved = true;
        rt.prepScroll = clamp(pd.prep - dyc, 0, rt._prepMax);
      } else if (Math.abs(dy) > 8) pd.moved = true;
      return;
    }
    const ms = hallMaxScroll(st);
    if (!rt.floor && ms > 0 && gy > HALL.y && gy < HALL.y + HALL.h) {
      const want = pd.scroll - dyc;
      if (!pd.switched && !rt.panel && !rt.placeMode && (want < -70 || want > ms + 70)) { if (swipeFloor(dyc)) { pd.switched = true; pd.moved = true; } return; }
      if (Math.abs(dy) > 8) { pd.moved = true; rt.hallScroll = clamp(want, 0, ms); }
      return;
    }
    if (Math.abs(dy) > 8) pd.moved = true;
    if (!pd.switched && !rt.panel && !rt.placeMode && gy < NAVY && Math.abs(dyc) > 70) { if (swipeFloor(dyc)) pd.switched = true; }
  });
  canvas.addEventListener('pointerup', e => { const wasDrag = pd && pd.moved; pd = null; if (!wasDrag) tapHandler(e); });
  canvas.addEventListener('pointercancel', () => { pd = null; });
  canvas.addEventListener('wheel', e => {
    const rect = canvas.getBoundingClientRect();
    const gy = (e.clientY - rect.top) / rect.height * H;
    if (!rt.floor && gy > HALL.y && gy < HALL.y + HALL.h && hallMaxScroll(st) > 0) { e.preventDefault(); rt.hallScroll = clamp(rt.hallScroll + e.deltaY * 0.6, 0, hallMaxScroll(st)); }
  }, { passive: false });
  window.__allCrops = () => CROPS.map(c => c.id);
  window.__rest = { spawn: () => spawnCustomer(st, rt), st, rt, whHave, whAdd, startCook, tap: (x, y) => onTap(st, rt, x, y), tick: s => { updateGame(st, rt, s); }, draw: () => draw(ctx, st, rt, performance.now() / 1000), scroll: v => { rt.hallScroll = v; }, apply: id => applyUpgrade(st, rt, id), mkTable, relayoutFloor, tablePos };
  return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', fit); };
}
return { mount, DISHES, W, H };
})();
function initRestaurant(root, opts) {
  root.querySelectorAll('canvas.rt-cv').forEach(c => c.remove());
  const cv = document.createElement('canvas');
  cv.className = 'rt-cv';
  cv.style.cssText = 'width:100%;display:block;border-radius:12px;touch-action:none;';
  root.prepend(cv);
  return GAME.mount(cv, opts || {});
}
