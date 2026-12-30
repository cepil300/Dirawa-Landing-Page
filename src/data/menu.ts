import { withBase } from '../lib/assetUrl';
import type { MenuCategory, MenuItem } from '../types/shop';

export const HERO_IMAGE = withBase(
  '/src/assets/images/hero_coffeeshop_interior_1798380578810.jpg'
);
export const ROASTERY_IMAGE = withBase(
  '/src/assets/images/story_roastery_beans_1798380579958.jpg'
);

export const MENU_CATEGORIES: Array<'Semua' | MenuCategory> = [
  'Semua',
  'Coffee Series',
  'Non Coffee Series',
  'Fusion Series',
  'Classic Series',
  'Toast & Burger',
  'Snacks / Bites',
];

const IMG = {
  americano: withBase('/src/assets/images/dirawa_cup_americano_1798493779202.jpg'),
  kopiSusu: withBase('/src/assets/images/dirawa_cup_kopi_susu_1798493779354.jpg'),
  cafeLatte: withBase('/src/assets/images/dirawa_cup_kopi_susu_1798493779354.jpg'),
  matcha: withBase('/src/assets/images/dirawa_cup_cloud_matcha_1798494380414.jpg'),
  choco: withBase('/src/assets/images/dirawa_cup_cloud_milo_1798494378719.jpg'),
  citrus: withBase('/src/assets/images/classic_iced_nutrisari_1798495390069.jpg'),
  icedCoffee: withBase('/src/assets/images/classic_iced_good_day_1798495391889.jpg'),
  goodDayCappuccino: withBase('/src/assets/images/classic_iced_good_day_cappuccino_1798566564706.jpg'),
  blackHot: withBase('/src/assets/images/classic_hot_kapal_api_1798495390339.jpg'),
  taroMatcha: withBase('/src/assets/images/dirawa_cup_taro_matcha_latte_1798534226315.jpg'),
  chocoMatcha: withBase('/src/assets/images/dirawa_cup_choco_matcha_latte_1798566563240.jpg'),
  taroCreamCheese: withBase('/src/assets/images/dirawa_cup_taro_cream_cheese_1798566565023.jpg'),
  eggToast: withBase('/src/assets/images/food_ref_egg_toast_1798535556953.jpg'),
  rotiBakar: withBase('/src/assets/images/food_ref_roti_bakar_1798535552841.jpg'),
  cloudTaro: withBase('/src/assets/images/dirawa_cup_cloud_taro_1798493780335.jpg'),
  redVelvet: withBase('/src/assets/images/dirawa_cup_red_velvet_nostraw_1798532721361.jpg'),
  thaiTeaCheese: withBase('/src/assets/images/dirawa_cup_thai_tea_1798493780687.jpg'),
  pandanLatte: withBase('/src/assets/images/dirawa_cup_pandan_latte_1798493781053.jpg'),
  beefBurger: withBase('/src/assets/images/food_green_beef_burger_1798532306464.jpg'),
  snacks: withBase('/src/assets/images/food_green_mix_platter_v2_1798566568221.jpg'),
  basoGoreng: withBase('/src/assets/images/food_ref_baso_goreng_1798535555125.jpg'),
  sosisGoreng: withBase('/src/assets/images/food_ref_sosis_goreng_1798535556711.jpg'),
  kentangGoreng: withBase('/src/assets/images/food_ref_kentang_goreng_1798535556063.jpg'),
  classicMatcha: withBase('/src/assets/images/dirawa_classic_matcha_1798495608379.jpg'),
  classicTaro: withBase('/src/assets/images/dirawa_classic_taro_1798495605477.jpg'),
  classicRedVelvet: withBase('/src/assets/images/dirawa_classic_red_velvet_1798495606822.jpg'),
  classicThaiTea: withBase('/src/assets/images/dirawa_classic_thai_tea_1798495607733.jpg'),
  taroLatte: withBase('/src/assets/images/dirawa_cup_taro_latte_blend_1798496151667.jpg'),
  butterscotchLatte: withBase('/src/assets/images/dirawa_cup_butterscotch_latte_1798530570317.jpg'),
  saltedCaramelLatte: withBase('/src/assets/images/dirawa_cup_salted_caramel_v2_1798531818247.jpg'),
  kopiSusuDirawa: withBase('/src/assets/images/dirawa_cup_kopi_susu_v2_1798532306263.jpg'),
};

export const FULL_MENU: MenuItem[] = [
  // COFFEE SERIES
  {
    id: 'americano',
    name: 'Americano',
    category: 'Coffee Series',
    price: 16000,
    description:
      'Espresso bersih berpadu air dingin dengan karakter kopi yang ringan dan menyegarkan.',
    notes: 'Cokelat hitam · Ringan · Segar',
    servingInfo: 'Disajikan dingin (Ice)',
    image: IMG.americano,
    imageAlt: 'Iced Americano dalam gelas DIRAWA dengan latar gradasi hijau',
  },
  {
    id: 'kopi-dirawa',
    name: 'Kopi Dirawa',
    category: 'Coffee Series',
    price: 16000,
    description:
      'Racikan kopi susu signature Dirawa dengan perpaduan espresso lembut, susu segar, dan manis yang seimbang.',
    notes: 'Creamy · Seimbang · Lembut',
    servingInfo: 'Disajikan dingin (Ice)',
    featured: true,
    tag: 'Favorit',
    image: IMG.kopiSusuDirawa,
    imageAlt: 'Kopi Dirawa creamy dalam gelas DIRAWA dengan latar gradasi hijau',
  },
  {
    id: 'aren-latte',
    name: 'Aren Latte',
    category: 'Coffee Series',
    price: 16000,
    description:
      'Espresso pekat berpadu susu segar creamy dan gula aren cair khas yang harum legit.',
    notes: 'Gula aren · Karamel · Creamy',
    servingInfo: 'Disajikan dingin (Ice)',
    tag: 'Andalan',
    image: IMG.kopiSusu,
    imageAlt: 'Aren Latte berlapis gula aren dalam gelas DIRAWA dengan latar gradasi hijau',
  },
  {
    id: 'taro-coffee-latte',
    name: 'Taro Coffee Latte',
    category: 'Coffee Series',
    price: 16000,
    description:
      'Perpaduan gradasi alami taro lembut di dasar, susu segar dingin di tengah, dan tuangan espresso yang menyatu halus di atas es batu tanpa foam.',
    notes: 'Taro · Susu segar · Espresso',
    servingInfo: 'Disajikan dingin (Ice)',
    image: IMG.taroLatte,
    imageAlt: 'Taro Coffee Latte gradasi alami Taro, Susu, dan Espresso dalam gelas DIRAWA dengan latar gradasi hijau',
  },
  {
    id: 'hazelnut',
    name: 'Hazelnut',
    category: 'Coffee Series',
    price: 18000,
    description:
      'Caffe latte lembut dengan sentuhan sirup hazelnut panggang yang harum dan menyegarkan.',
    notes: 'Hazelnut · Susu lembut · Manis halus',
    servingInfo: 'Disajikan dingin (Ice)',
    image: IMG.cafeLatte,
    imageAlt: 'Hazelnut Coffee Latte creamy dalam gelas DIRAWA dengan latar gradasi hijau',
  },
  {
    id: 'salted-caramel',
    name: 'Salted Caramel',
    category: 'Coffee Series',
    price: 18000,
    description:
      'Latte creamy dengan perpaduan manis legit karamel dan sedikit rasa gurih yang seimbang.',
    notes: 'Karamel gurih · Espresso · Halus',
    servingInfo: 'Disajikan dingin (Ice)',
    image: IMG.saltedCaramelLatte,
    imageAlt: 'Salted Caramel Latte dengan swirl karamel keemasan dalam gelas DIRAWA berlatar gradasi hijau',
  },
  {
    id: 'butterscotch',
    name: 'Butterscotch',
    category: 'Coffee Series',
    price: 18000,
    description:
      'Sajian espresso dan susu segar berpadu aroma butterscotch manis mentega yang kaya rasa.',
    notes: 'Butterscotch · Rich · Lembut',
    servingInfo: 'Disajikan dingin (Ice)',
    image: IMG.butterscotchLatte,
    imageAlt: 'Butterscotch Latte dengan dasar sirup emas dan marbling susu-espresso dalam gelas DIRAWA berlatar gradasi hijau',
  },
  {
    id: 'pandan',
    name: 'Pandan',
    category: 'Coffee Series',
    price: 18000,
    description:
      'Kopi latte aromatik dengan kelembutan ekstrak pandan wangi berpadu susu segar dan espresso.',
    notes: 'Pandan wangi · Espresso · Creamy',
    servingInfo: 'Disajikan dingin (Ice)',
    featured: true,
    tag: 'Andalan',
    image: IMG.pandanLatte,
    imageAlt: 'Pandan Coffee Latte hijau pastel dalam gelas DIRAWA dengan latar gradasi hijau',
  },

  // NON COFFEE SERIES
  {
    id: 'taro-latte',
    name: 'Taro Latte',
    category: 'Non Coffee Series',
    price: 13000,
    description:
      'Minuman susu taro dingin lembut dengan cita rasa talas creamy dan manis yang pas.',
    notes: 'Talas creamy · Susu segar · Manis pas',
    servingInfo: 'Disajikan dingin (Ice)',
    featured: true,
    tag: 'Favorit',
    image: IMG.cloudTaro,
    imageAlt: 'Taro Latte dalam gelas DIRAWA dengan latar gradasi hijau',
  },
  {
    id: 'matcha-latte',
    name: 'Matcha Latte',
    category: 'Non Coffee Series',
    price: 13000,
    description:
      'Matcha hijau aromatik berpadu susu dingin creamy yang lembut dan menyegarkan.',
    notes: 'Matcha · Susu segar · Lembut',
    servingInfo: 'Disajikan dingin (Ice)',
    image: IMG.matcha,
    imageAlt: 'Matcha Latte dalam gelas DIRAWA dengan latar gradasi hijau',
  },
  {
    id: 'red-velvet-latte',
    name: 'Red Velvet Latte',
    category: 'Non Coffee Series',
    price: 13000,
    description:
      'Minuman susu red velvet pekat berwarna merah marun dengan sentuhan kakao halus yang creamy.',
    notes: 'Red velvet · Kakao halus · Creamy',
    servingInfo: 'Disajikan dingin (Ice)',
    image: IMG.redVelvet,
    imageAlt: 'Red Velvet Latte dalam gelas DIRAWA dengan latar gradasi hijau',
  },
  {
    id: 'choco-milo-latte',
    name: 'Choco Milo Latte',
    category: 'Non Coffee Series',
    price: 13000,
    description:
      'Racikan cokelat malt Milo pekat dan susu dingin yang manis gurih serta mengenyangkan.',
    notes: 'Cokelat malt · Pekat · Creamy',
    servingInfo: 'Disajikan dingin (Ice)',
    image: IMG.choco,
    imageAlt: 'Choco Milo Latte dalam gelas DIRAWA dengan latar gradasi hijau',
  },

  // FUSION SERIES
  {
    id: 'taro-matcha-latte',
    name: 'Taro Matcha Latte',
    category: 'Fusion Series',
    price: 18000,
    description:
      'Kombinasi dua lapis favorit antara susu taro manis dan matcha aromatik yang kaya tekstur.',
    notes: 'Taro · Matcha · Berlapis creamy',
    servingInfo: 'Disajikan dingin (Ice) · Aduk sebelum diminum',
    image: IMG.taroMatcha,
    imageAlt: 'Taro Matcha Latte dalam gelas DIRAWA dengan latar gradasi hijau',
  },
  {
    id: 'choco-matcha-latte',
    name: 'Choco Matcha Latte',
    category: 'Fusion Series',
    price: 18000,
    description:
      'Perpaduan lapis cokelat pekat, susu dingin segar, dan tuangan matcha hijau aromatik yang kaya rasa.',
    notes: 'Cokelat · Matcha · Berlapis creamy',
    servingInfo: 'Disajikan dingin (Ice) · Aduk sebelum diminum',
    featured: true,
    tag: 'Baru',
    image: IMG.chocoMatcha,
    imageAlt: 'Choco Matcha Latte berlapis cokelat, susu, dan matcha dalam gelas DIRAWA berlatar gradasi hijau',
  },
  {
    id: 'taro-cream-cheese',
    name: 'Taro Cream Cheese',
    category: 'Fusion Series',
    price: 18000,
    description:
      'Susu taro dingin yang manis lembut dengan mahkota foam cream cheese gurih asin di atasnya.',
    notes: 'Taro creamy · Keju gurih · Lembut',
    servingInfo: 'Disajikan dingin (Ice) · Cream cheese',
    tag: 'Baru',
    image: IMG.taroCreamCheese,
    imageAlt: 'Taro Cream Cheese dengan topping foam cream cheese dalam gelas DIRAWA berlatar gradasi hijau',
  },
  {
    id: 'thai-tea-cream-cheese',
    name: 'Thai Tea Cream Cheese',
    category: 'Fusion Series',
    price: 18000,
    description:
      'Thai tea manis aromatik khas berpadu lapisan foam cream cheese gurih lembut di atasnya.',
    notes: 'Teh rempah · Manis · Keju gurih',
    servingInfo: 'Disajikan dingin (Ice) · Cream cheese',
    featured: true,
    tag: 'Terlaris',
    image: IMG.thaiTeaCheese,
    imageAlt: 'Thai Tea Cream Cheese dalam gelas DIRAWA dengan latar gradasi hijau',
  },

  // CLASSIC SERIES
  {
    id: 'classic-matcha',
    name: 'Matcha',
    category: 'Classic Series',
    price: 8000,
    description:
      'Minuman matcha klasik dingin tanpa susu dan foam, segar dan ringan untuk menemani santai sore.',
    notes: 'Teh hijau · Ringan · Segar',
    servingInfo: 'Disajikan dingin (Ice)',
    image: IMG.classicMatcha,
    imageAlt: 'Segelas minuman Matcha hijau dingin segar tanpa susu dan foam',
  },
  {
    id: 'classic-taro',
    name: 'Taro',
    category: 'Classic Series',
    price: 8000,
    description:
      'Minuman rasa taro dingin klasik tanpa susu dan foam, ringan dan pas dinikmati kapan saja.',
    notes: 'Talas · Manis · Ringan',
    servingInfo: 'Disajikan dingin (Ice)',
    image: IMG.classicTaro,
    imageAlt: 'Segelas minuman Taro ungu dingin segar tanpa susu dan foam',
  },
  {
    id: 'classic-red-velvet',
    name: 'Red Velvet',
    category: 'Classic Series',
    price: 8000,
    description:
      'Minuman rasa red velvet dingin klasik tanpa susu dan foam, dengan rasa manis lembut yang ringan.',
    notes: 'Red velvet · Manis lembut · Segar',
    servingInfo: 'Disajikan dingin (Ice)',
    image: IMG.classicRedVelvet,
    imageAlt: 'Segelas minuman Red Velvet merah dingin segar tanpa susu dan foam',
  },
  {
    id: 'classic-thai-tea',
    name: 'Thai Tea',
    category: 'Classic Series',
    price: 8000,
    description:
      'Es teh Thailand klasik tanpa susu dan foam dengan aroma teh khas yang harum dan menyegarkan.',
    notes: 'Teh Thailand · Harum · Segar',
    servingInfo: 'Disajikan dingin (Ice)',
    image: IMG.classicThaiTea,
    imageAlt: 'Segelas Thai Tea oranye dingin segar tanpa susu dan foam',
  },
  {
    id: 'nutrisari',
    name: 'Nutrisari',
    category: 'Classic Series',
    price: 6000,
    description:
      'Minuman sari jeruk segar dingin yang asam manis untuk pelepas dahaga di tepi danau.',
    notes: 'Jeruk segar · Asam manis · Ringan',
    servingInfo: 'Disajikan dingin (Ice)',
    image: IMG.citrus,
    imageAlt: 'Segelas Nutrisari jeruk dingin segar dalam gelas bening',
  },
  {
    id: 'kapal-api',
    name: 'Kapal Api',
    category: 'Classic Series',
    price: 6000,
    description:
      'Kopi hitam seduh klasik dengan aroma kuat khas kopi tubruk yang hangat dan mantap.',
    notes: 'Kopi hitam · Harum · Klasik',
    servingInfo: 'Disajikan panas (Hot)',
    image: IMG.blackHot,
    imageAlt: 'Seduhan kopi hitam Kapal Api hangat dalam gelas bening',
  },
  {
    id: 'good-day',
    name: 'Good Day',
    category: 'Classic Series',
    price: 5000,
    priceLabel: 'Rp 5.000 (Hot) / Rp 6.000 (Ice)',
    description:
      'Kopi instan favorit yang manis ringan dan akrab di lidah, cocok untuk teman ngobrol santai.',
    notes: 'Manis ringan · Akrab · Hangat atau dingin',
    servingInfo: 'Hot Rp 5.000 · Ice Rp 6.000',
    image: IMG.icedCoffee,
    imageAlt: 'Segelas kopi Good Day dingin segar dalam gelas bening',
  },
  {
    id: 'good-day-cappuccino',
    name: 'Good Day Cappuccino',
    category: 'Classic Series',
    price: 6000,
    priceLabel: 'Rp 6.000 (Hot) / Rp 7.000 (Ice)',
    description:
      'Kopi cappuccino manis lembut dengan busa halus dan taburan cokelat granule di atasnya.',
    notes: 'Cappuccino · Taburan cokelat · Hangat atau dingin',
    servingInfo: 'Hot Rp 6.000 · Ice Rp 7.000',
    image: IMG.goodDayCappuccino,
    imageAlt: 'Segelas Good Day Cappuccino dingin dengan busa halus dan taburan cokelat granule',
  },

  // TOAST & BURGER
  {
    id: 'egg-cheese-toast',
    name: 'Egg & Cheese Toast',
    category: 'Toast & Burger',
    price: 20000,
    description:
      'Roti panggang mentega hangat dalam kotak kraft berisi telur lembut, keju cheddar, saus mayo gurih, dan taburan daun bawang.',
    notes: 'Gurih · Mayo & keju · Hangat',
    servingInfo: 'Dipanggang hangat sesuai pesanan',
    featured: true,
    tag: 'Terlaris',
    image: IMG.eggToast,
    imageAlt: 'Egg & Cheese Toast panggang hangat dalam kotak kraft dengan keju, mayo, dan daun bawang',
  },
  {
    id: 'beef-patty-burger',
    name: 'Beef Patty Burger',
    category: 'Toast & Burger',
    price: 18000,
    description:
      'Roti bun wijen panggang isi beef patty gurih juicy, keju leleh, selada segar, dan irisan tomat.',
    notes: 'Beef patty · Keju leleh · Gurih',
    servingInfo: 'Disajikan hangat di atas piring',
    featured: true,
    tag: 'Andalan',
    image: IMG.beefBurger,
    imageAlt: 'Beef Patty Burger dengan keju leleh, selada segar, dan roti bun wijen',
  },
  {
    id: 'roti-bakar',
    name: 'Roti Bakar',
    category: 'Toast & Burger',
    price: 15000,
    description:
      'Roti bakar panggang mentega bertumpuk hangat dengan taburan melimpah keju cheddar parut dan meses cokelat.',
    notes: 'Keju parut · Meses cokelat · Hangat',
    servingInfo: 'Disajikan hangat dari pemanggang',
    image: IMG.rotiBakar,
    imageAlt: 'Roti bakar bertabur keju parut dan meses cokelat di piring keramik',
  },

  // SNACKS / BITES
  {
    id: 'mix-platter',
    name: 'Mix Platter',
    category: 'Snacks / Bites',
    price: 18000,
    description:
      'Porsi berbagi berisi baso goreng mekar, sosis goreng mekar, dan kentang goreng berbumbu dalam satu piring lengkap dengan saus sambal.',
    notes: 'Komplet · Renyah · Porsi sharing',
    servingInfo: 'Disajikan hangat bersama saus cocolan',
    featured: true,
    tag: 'Favorit',
    image: IMG.snacks,
    imageAlt: 'Mix Platter berisi kentang goreng, baso goreng, dan sosis goreng dalam satu piring',
  },
  {
    id: 'baso-goreng',
    name: 'Baso Goreng',
    category: 'Snacks / Bites',
    price: 12000,
    description:
      'Bakso goreng mekar renyah keemasan yang gurih di luar dan lembut di dalam, lengkap dengan saus sambal dan hiasan daun parsley.',
    notes: 'Mekar renyah · Gurih · Hangat',
    servingInfo: 'Disajikan hangat bersama saus cocolan',
    image: IMG.basoGoreng,
    imageAlt: 'Sepiring baso goreng mekar renyah keemasan disajikan dengan saus sambal dan daun parsley',
  },
  {
    id: 'sosis-goreng',
    name: 'Sosis Goreng',
    category: 'Snacks / Bites',
    price: 12000,
    description:
      'Sosis goreng potong mekar renyah dengan taburan daun rempah segar, pas untuk camilan ngobrol rame-rame.',
    notes: 'Mekar · Gurih · Renyah',
    servingInfo: 'Disajikan hangat bersama saus cocolan',
    image: IMG.sosisGoreng,
    imageAlt: 'Sepiring sosis goreng potong mekar dengan daun parsley dan saus sambal',
  },
  {
    id: 'kentang-goreng',
    name: 'Kentang Goreng',
    category: 'Snacks / Bites',
    price: 12000,
    description:
      'Kentang goreng shoestring renyah keemasan berbumbu gurih dengan taburan daun parsley dan nori, lengkap dengan saus sambal.',
    notes: 'Crispy · Taburan rempah · Hangat',
    servingInfo: 'Disajikan hangat bersama saus cocolan',
    image: IMG.kentangGoreng,
    imageAlt: 'Sepiring kentang goreng shoestring renyah bertabur daun rempah dengan saus sambal',
  },
];

export const FEATURED_MENU: MenuItem[] = FULL_MENU.filter(
  (item) => item.featured
);

export const STORY_HIGHLIGHTS = [
  {
    label: 'Latar tempat',
    value: 'Pemandangan sunset di pinggir danau',
    meta: 'Cipondoh',
  },
  {
    label: 'Pilihan sajian',
    value: 'Coffee, Non Coffee, Fusion, Classic & Snacks',
    meta: '31 menu',
  },
  {
    label: 'Suasana ruang',
    value: 'Kerja santai & kumpul hingga tengah malam',
    meta: 'Buka 16.00',
  },
];

export const OPENING_HOURS = [
  { days: 'Minggu – Jumat', time: '16.00 – 00.00 WIB' },
  { days: 'Sabtu', time: '16.00 – 01.00 WIB' },
];

export const SHOP_INFO = {
  name: 'DIRAWA',
  fullName: 'Dirawa Coffee Cipondoh',
  category: 'Kedai Kopi',
  address: 'Gg. Sadar II No.161, RT.002/RW.003, Kunciran Jaya, Kec. Pinang',
  shortAddress: 'Kunciran Jaya, Pinang, Tangerang',
  city: 'Kota Tangerang, Banten 15148',
  plusCode: 'QMXH+X3 Kunciran Jaya, Kota Tangerang',
  hoursRegular: '16.00 – 00.00 WIB',
  hoursSaturday: '16.00 – 01.00 WIB',
  phone: '+62 895-1324-4915',
  phoneHref: 'tel:+6289513244915',
  website: 'dirawa.web.id',
  websiteUrl: 'https://dirawa.web.id/',
  mapsUrl: 'https://maps.app.goo.gl/tJjsCBwSXrx7wnvu5',
  mapsEmbedUrl:
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3966.480997780123!2d106.67514937575608!3d-6.200097260739775!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e69f9cf630fd941%3A0xef9018050ca7e987!2sDirawa%20Coffee%20Cipondoh!5e0!3m2!1sid!2sid!4v1798438244612!5m2!1sid!2sid',
  description:
    'DIRAWA merupakan kedai berlatar pemandangan sunset di pinggir danau. Menyediakan minuman kopi fresh brew, non-kopi, dan camilan untuk menemani waktu kerja santai maupun kumpul.',
};
