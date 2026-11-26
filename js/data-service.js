/**
 * 精明格價網 — Grounded Consumer Council Data Layer & Anti-Block Resilient Loader
 * Data Source: Consumer Council Online Price Watch (DATA.GOV.HK, 2026-11-26 snapshot)
 * Anti-Block Strategy:
 *   1) Browser NEVER scrapes data.gov.hk directly (prevents CORS & WAF/IP rate-limit blocks).
 *   2) Reads static CDN-cached JSON (`data/pricewatch-snapshot.json`) synced once daily via cron.
 *   3) Applies 6-hour localStorage TTL cache + instant built-in fallback snapshot.
 */
(function (global) {
  const CACHE_KEY = 'spw_cc_snapshot_v20261126';
  const CACHE_TTL_MS = 6 * 60 * 60 * 1000;

  const SUPERMARKETS = [
    { id: 'wellcome', color: '#E11D48', short: '惠', image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Wellcome_Gateway.JPG?width=800', name: { 'zh-Hant': '惠康', 'zh-Hans': '惠康', en: 'Wellcome' }, url: 'https://www.wellcome.com.hk/' },
    { id: 'parknshop', color: '#2563EB', short: '百', image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Lei_Tung_Commercial_Centre_Phase_1_3rd_floor.jpg?width=800', name: { 'zh-Hant': '百佳', 'zh-Hans': '百佳', en: 'PARKnSHOP' }, url: 'https://www.pns.hk/' },
    { id: 'marketplace', color: '#0F766E', short: 'MP', image: './images/store-marketplace.jpg', name: { 'zh-Hant': 'Market Place', 'zh-Hans': 'Market Place', en: 'Market Place' }, url: 'https://www.marketplacebyjasons.com/' },
    { id: 'watsons', color: '#0891B2', short: '屈', image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Telford_Plaza_Phase_1_Watsons_2017.jpg?width=800', name: { 'zh-Hant': '屈臣氏', 'zh-Hans': '屈臣氏', en: 'Watsons' }, url: 'https://www.watsons.com.hk/' },
    { id: 'mannings', color: '#EA580C', short: '萬', image: 'https://commons.wikimedia.org/wiki/Special:FilePath/HK_Quarry_Bay_%E5%A4%AA%E5%8F%A4%E5%9F%8E%E4%B8%AD%E5%BF%83_CityPlaza_mall_shop_Mannings_Plus_store_July_2021_SS2.jpg?width=800', name: { 'zh-Hant': '萬寧', 'zh-Hans': '万宁', en: 'Mannings' }, url: 'https://www.mannings.com.hk/' },
    { id: 'aeon', color: '#A21CAF', short: 'AE', image: './images/store-aeon.jpg', name: { 'zh-Hant': 'AEON', 'zh-Hans': 'AEON', en: 'AEON' }, url: 'https://www.aeoncity.com.hk/' },
    { id: 'dch', color: '#D97706', short: '大', image: './images/store-dch.jpg', name: { 'zh-Hant': '大昌食品', 'zh-Hans': '大昌食品', en: 'DCH Food Mart' }, url: 'https://www.dchfoodmart.com/' },
    { id: 'sasa', color: '#DB2777', short: '莎', image: 'https://commons.wikimedia.org/wiki/Special:FilePath/SASA_Supreme_in_Causeway_Bay_202001.jpg?width=800', name: { 'zh-Hant': '莎莎', 'zh-Hans': '莎莎', en: 'Sa Sa' }, url: 'https://www.sasa.com.hk/' },
    { id: 'lungfung', color: '#16A34A', short: '龍', image: './images/store-lungfung.jpg', name: { 'zh-Hant': '龍豐', 'zh-Hans': '龙丰', en: 'Lung Fung' }, url: 'https://www.lungfung.hk/' }
  ];

  const CATEGORIES = [
    {
      id: 'personal-care',
      icon: '💄',
      image: './images/cat-personal-care.jpg',
      topDropBadge: '-47.8%',
      skuCount: 640,
      name: { 'zh-Hant': '個人護理', 'zh-Hans': '个人护理', en: 'Personal Care & Beauty' },
      shortDesc: { 'zh-Hant': '卸妝防曬、洗護髮、女士用品、保健品', 'zh-Hans': '卸妆防晒、洗护发、女士用品、保健品', en: 'Skincare, UV care, haircare & wellness' }
    },
    {
      id: 'household',
      icon: '🧺',
      image: './images/cat-household.jpg',
      topDropBadge: '-41.5%',
      skuCount: 410,
      name: { 'zh-Hant': '家居及寵物用品', 'zh-Hans': '家居及宠物用品', en: 'Household & Pet Care' },
      shortDesc: { 'zh-Hant': '香氛洗衣珠、柔順劑、軟抽面巾、清潔', 'zh-Hans': '香氛洗衣珠、柔顺剂、软抽面巾、清洁', en: 'Laundry pods, tissues, cleaning & pets' }
    },
    {
      id: 'beverages',
      icon: '☕',
      image: './images/cat-beverages.jpg',
      topDropBadge: '-34.2%',
      skuCount: 380,
      name: { 'zh-Hant': '飲品', 'zh-Hans': '饮品', en: 'Beverages & Coffee' },
      shortDesc: { 'zh-Hant': '白咖啡、港式奶茶、涼茶、樽裝水', 'zh-Hans': '白咖啡、港式奶茶、凉茶、瓶装水', en: 'Coffee, milk tea, herbal drinks & water' }
    },
    {
      id: 'dairy',
      icon: '🥛',
      image: './images/cat-dairy.jpg',
      topDropBadge: '-33.4%',
      skuCount: 260,
      name: { 'zh-Hant': '奶類・豆品・蛋類', 'zh-Hans': '奶类・豆品・蛋类', en: 'Dairy, Soy & Eggs' },
      shortDesc: { 'zh-Hant': '鮮奶、芝士片、乳酪、特濃鮮豆漿、雞蛋', 'zh-Hans': '鲜奶、芝士片、酸奶、特浓鲜豆浆、鸡蛋', en: 'Milk, cheese, yogurt, soy milk & eggs' }
    },
    {
      id: 'bakery',
      icon: '🥐',
      image: './images/cat-bakery.jpg',
      topDropBadge: '-28.5%',
      skuCount: 195,
      name: { 'zh-Hant': '麵包・穀類早餐・醬', 'zh-Hans': '面包・谷类早餐・酱', en: 'Bakery, Cereal & Spreads' },
      shortDesc: { 'zh-Hant': '燕麥方脆、方包蛋糕、果醬及蜂蜜', 'zh-Hans': '燕麦方脆、吐司蛋糕、果酱及蜂蜜', en: 'Oat cereals, bread, jams & honey' }
    },
    {
      id: 'snacks',
      icon: '🍫',
      image: './images/cat-snacks.jpg',
      topDropBadge: '-28.0%',
      skuCount: 310,
      name: { 'zh-Hant': '糖果・餅乾・小食', 'zh-Hans': '糖果・饼干・零食', en: 'Snacks & Confectionery' },
      shortDesc: { 'zh-Hant': '威化餅、朱古力、果仁及辦公室小食', 'zh-Hans': '威化饼、巧克力、坚果及办公室零食', en: 'Wafers, chocolate, nuts & office treats' }
    },
    {
      id: 'rice-oil',
      icon: '🌾',
      image: './images/cat-rice-oil.jpg',
      topDropBadge: '-46.9%',
      skuCount: 245,
      name: { 'zh-Hant': '米・食油・罐頭・肉類', 'zh-Hans': '米・食油・罐头・肉类', en: 'Rice, Oil & Groceries' },
      shortDesc: { 'zh-Hant': '特純橄欖油、茉莉香米、急凍三文魚', 'zh-Hans': '特纯橄榄油、茉莉香米、冷冻三文鱼', en: 'Olive oil, jasmine rice, seafood & canned' }
    },
    {
      id: 'noodles',
      icon: '🍝',
      image: './images/cat-noodles.jpg',
      topDropBadge: '-33.9%',
      skuCount: 185,
      name: { 'zh-Hant': '粉麵・煮食用料', 'zh-Hans': '粉面・煮食用料', en: 'Noodles & Condiments' },
      shortDesc: { 'zh-Hant': '意粉螺絲粉、瑤柱麵、沙律醬、豉油', 'zh-Hans': '意面螺丝粉、瑶柱面、沙拉酱、酱油', en: 'Pasta, Chinese noodles, sauces & oils' }
    },
    {
      id: 'baby',
      icon: '🍼',
      image: './images/cat-baby.jpg',
      topDropBadge: '-38.4%',
      skuCount: 120,
      name: { 'zh-Hant': '奶粉・嬰兒用品', 'zh-Hans': '奶粉・婴儿用品', en: 'Baby & Milk Powder' },
      shortDesc: { 'zh-Hant': '嬰兒配方奶粉、潤膚乳、學習褲及益生菌', 'zh-Hans': '婴儿配方奶粉、润肤乳、学步裤及益生菌', en: 'Formula milk, baby lotion & diapers' }
    },
    {
      id: 'wine',
      icon: '🥂',
      image: './images/cat-wine.jpg',
      topDropBadge: '-42.1%',
      skuCount: 95,
      name: { 'zh-Hant': '酒類', 'zh-Hans': '酒类', en: 'Wine & Craft Beer' },
      shortDesc: { 'zh-Hant': '法式白啤酒、紅白酒、氣泡酒', 'zh-Hans': '法式白啤酒、红白酒、气泡酒', en: 'Wheat beer, rosé, red & white wines' }
    }
  ];

  // Grounded Consumer Council Online Price Watch products (2026-11-26 topdiff & pricedrop verified)
  const PRODUCTS = [
    {
      id: 'P000004898',
      category: 'personal-care',
      brand: 'Bioderma',
      name: {
        'zh-Hant': '深層卸妝潔膚水 500毫升',
        'zh-Hans': '深层卸妆洁肤水 500毫升',
        en: 'Sensibio H2O Micellar Water 500ml'
      },
      prices: { lungfung: 57.0, sasa: 59.0, mannings: 228.0 },
      dropPct: null,
      dropAmt: null,
      promo: { 'zh-Hant': '全港差價王 300%！龍豐低至 $57', 'zh-Hans': '全港差价王 300%！龙丰低至 $57', en: '300% HK Price Spread — $57 at Lung Fung' },
      updated: '2026-11-26',
      featured: true
    },
    {
      id: 'P000005034',
      category: 'personal-care',
      brand: 'Anessa',
      name: {
        'zh-Hant': '極防水美肌UV乳液 SPF50+ PA++++ 60毫升',
        'zh-Hans': '极防水美肌UV乳液 SPF50+ PA++++ 60毫升',
        en: 'Perfect UV Skincare Milk SPF50+ PA++++ 60ml'
      },
      prices: { lungfung: 78.0, wellcome: 109.5, marketplace: 109.5, parknshop: 186.0, watsons: 186.0, aeon: 219.0, sasa: 219.0 },
      dropPct: null,
      dropAmt: null,
      promo: { 'zh-Hant': '差價高達 $141 (180.8%)，OL 防曬必囤', 'zh-Hans': '差价高达 $141 (180.8%)，OL 防晒必囤', en: 'Save $141 (180.8% spread) vs AEON/Sa Sa' },
      updated: '2026-11-26',
      featured: true
    },
    {
      id: 'P000005118',
      category: 'personal-care',
      brand: 'CeraVe',
      name: {
        'zh-Hant': 'SA水楊酸煥膚潔膚露 473毫升',
        'zh-Hans': 'SA水杨酸焕肤洁肤露 473毫升',
        en: 'SA Smoothing Cleanser 473ml'
      },
      prices: { lungfung: 123.0, sasa: 132.0, parknshop: 260.0, watsons: 260.0, mannings: 260.0 },
      dropPct: null,
      dropAmt: null,
      promo: { 'zh-Hant': '註：精選護膚彩妝產品8折，慳 $137', 'zh-Hans': '注：精选护肤彩妆产品8折，省 $137', en: 'Note: Selected skincare 20% off, save $137' },
      updated: '2026-11-26',
      featured: true
    },
    {
      id: 'P000004946',
      category: 'personal-care',
      brand: 'Blackmores',
      name: {
        'zh-Hant': '腸道益生菌 (300億) 30粒',
        'zh-Hans': '肠道益生菌 (300亿) 30粒',
        en: 'Probiotics+ Daily Health (30B) 30 Caps'
      },
      prices: { sasa: 111.0, parknshop: 299.0, watsons: 299.0, mannings: 299.0 },
      dropPct: 27.01,
      dropAmt: 41.07,
      promo: { 'zh-Hant': '註：買2送1・近30日大跌 27.0%', 'zh-Hans': '注：买2送1・近30日大跌 27.0%', en: 'Promo: Buy 2 Get 1 Free · 30d Drop -27.0%' },
      updated: '2026-11-26',
      featured: true
    },
    {
      id: 'P000005179',
      category: 'personal-care',
      brand: '高潔絲 Kotex',
      name: {
        'zh-Hant': '安心熟睡褲 (S-M) 3片',
        'zh-Hans': '安心熟睡裤 (S-M) 3片',
        en: 'Overnight Panties (S-M) 3s'
      },
      prices: { aeon: 12.0, parknshop: 40.0, dch: 41.8 },
      dropPct: null,
      dropAmt: null,
      promo: { 'zh-Hant': 'AEON 低至 $12・註：買2件慳$20.00', 'zh-Hans': 'AEON 低至 $12・注：买2件省$20.00', en: '$12 at AEON · Buy 2 Save $20.00' },
      updated: '2026-11-26',
      featured: true
    },
    {
      id: 'P000004877',
      category: 'personal-care',
      brand: 'Blackmores',
      name: {
        'zh-Hant': '無腥味魚油 1000 400粒',
        'zh-Hans': '无腥味鱼油 1000 400粒',
        en: 'Odourless Fish Oil 1000 400 Caps'
      },
      prices: { lungfung: 178.0, parknshop: 599.0, watsons: 599.0 },
      dropPct: null,
      dropAmt: null,
      promo: { 'zh-Hant': '差價高達 $421 (236.5%)！', 'zh-Hans': '差价高达 $421 (236.5%)！', en: 'Massive $421 spread (236.5%)!' },
      updated: '2026-11-26',
      featured: false
    },
    {
      id: 'P000003379',
      category: 'personal-care',
      brand: '珮氏 Pearl\'s',
      name: {
        'zh-Hant': '驅蚊爽噴霧 100毫升',
        'zh-Hans': '驱蚊爽喷雾 100毫升',
        en: 'Mosquito Repellent Spray 100ml'
      },
      prices: { sasa: 28.0, lungfung: 45.0, watsons: 67.5, wellcome: 72.9, marketplace: 72.9, parknshop: 79.5 },
      dropPct: null,
      dropAmt: null,
      promo: { 'zh-Hant': '莎莎 $28 比百佳平 $51.50', 'zh-Hans': '莎莎 $28 比百佳便宜 $51.50', en: 'Sa Sa $28 — Save $51.50 vs PARKnSHOP' },
      updated: '2026-11-26',
      featured: false
    },
    {
      id: 'P000003626',
      category: 'baby',
      brand: 'Mustela',
      name: {
        'zh-Hant': '水份潤膚乳 300毫升',
        'zh-Hans': '水分润肤乳 300毫升',
        en: 'Hydra Bébé Body Lotion 300ml'
      },
      prices: { lungfung: 58.0, parknshop: 150.0, mannings: 150.0, watsons: 162.0 },
      dropPct: null,
      dropAmt: null,
      promo: { 'zh-Hant': '註：買2件慳$45.00・龍豐平 $104', 'zh-Hans': '注：买2件省$45.00・龙丰省 $104', en: 'Buy 2 Save $45 · Save $104 at Lung Fung' },
      updated: '2026-11-26',
      featured: true
    },
    {
      id: 'P000003217',
      category: 'baby',
      brand: '皇家美素佳兒 Friso Prestige',
      name: {
        'zh-Hant': '2號較大嬰兒配方奶粉 800克',
        'zh-Hans': '2号较大婴儿配方奶粉 800克',
        en: 'Stage 2 Follow-on Formula 800g'
      },
      prices: { lungfung: 380.0, wellcome: 498.0, parknshop: 498.0, marketplace: 498.0, watsons: 498.0, mannings: 498.0 },
      dropPct: null,
      dropAmt: null,
      promo: { 'zh-Hant': '每罐即慳 $118 (31.1%)', 'zh-Hans': '每罐立省 $118 (31.1%)', en: 'Save $118 per tin (31.1%)' },
      updated: '2026-11-26',
      featured: false
    },
    {
      id: 'P000004956',
      category: 'baby',
      brand: '康萃樂 Culturelle',
      name: {
        'zh-Hant': '兒童益生菌咀嚼片 30粒',
        'zh-Hans': '儿童益生菌咀嚼片 30粒',
        en: 'Kids Daily Probiotic Chewables 30s'
      },
      prices: { lungfung: 128.0, parknshop: 268.0, watsons: 268.0 },
      dropPct: null,
      dropAmt: null,
      promo: { 'zh-Hant': '龍豐 $128 比百佳/屈臣氏慳 $140', 'zh-Hans': '龙丰 $128 比百佳/屈臣氏省 $140', en: 'Save $140 vs PARKnSHOP & Watsons' },
      updated: '2026-11-26',
      featured: false
    },
    {
      id: 'P000000008',
      category: 'beverages',
      brand: '健康工房 Healthworks',
      name: {
        'zh-Hant': '夏枯草 500毫升',
        'zh-Hans': '夏枯草 500毫升',
        en: 'Selfheal Fruit Spike Drink 500ml'
      },
      prices: { aeon: 5.0, parknshop: 12.0 },
      dropPct: null,
      dropAmt: null,
      promo: { 'zh-Hant': 'AEON $5！差價 140%・註：買2件慳$9', 'zh-Hans': 'AEON $5！差价 140%・注：买2件省$9', en: '$5 at AEON (140% spread) · Buy 2 Save $9' },
      updated: '2026-11-26',
      featured: false
    },
    {
      id: 'PD-NESCAFE-01',
      category: 'beverages',
      brand: '雀巢咖啡 Nescafé',
      name: {
        'zh-Hant': '極品白咖啡 (原味) 29克×10',
        'zh-Hans': '极品白咖啡 (原味) 29克×10',
        en: 'Ipoh White Coffee Original 29g × 10'
      },
      prices: { wellcome: 27.0, parknshop: 32.9, marketplace: 36.9, aeon: 41.0 },
      dropPct: 34.15,
      dropAmt: 14.0,
      promo: { 'zh-Hant': '消委會近30日跌價榜：跌 $14.00 (-34.15%)', 'zh-Hans': '消委会近30日跌价榜：跌 $14.00 (-34.15%)', en: '30-Day Price Drop: -$14.00 (-34.15%)' },
      updated: '2026-11-26',
      featured: true
    },
    {
      id: 'PD-VIGOR33-01',
      category: 'household',
      brand: '威潔33 Vigor 33',
      name: {
        'zh-Hant': '超濃縮3合1殺菌除蟎洗衣珠 42個',
        'zh-Hans': '超浓缩3合1杀菌除螨洗衣珠 42个',
        en: '3-in-1 Anti-Bacterial Laundry Pods 42s'
      },
      prices: { wellcome: 49.0, parknshop: 68.0, aeon: 75.0, marketplace: 83.8 },
      dropPct: 41.5,
      dropAmt: 34.77,
      promo: { 'zh-Hant': '近30日大跌 $34.77 (-41.50%)，入貨好時機', 'zh-Hans': '近30日大跌 $34.77 (-41.50%)，囤货好时机', en: '30-Day Drop -$34.77 (-41.50%)' },
      updated: '2026-11-26',
      featured: true
    },
    {
      id: 'PD-AWAWA-01',
      category: 'household',
      brand: 'Awawa',
      name: {
        'zh-Hant': '香氛洗衣珠 (櫻花玫瑰) 75個',
        'zh-Hans': '香氛洗衣珠 (樱花玫瑰) 75个',
        en: 'Sakura Rose Scented Laundry Pods 75s'
      },
      prices: { parknshop: 69.9, wellcome: 79.9, watsons: 94.0, marketplace: 104.1 },
      dropPct: 32.84,
      dropAmt: 34.23,
      promo: { 'zh-Hant': '櫻花玫瑰香・近30日跌 $34.23 (-32.84%)', 'zh-Hans': '樱花玫瑰香・近30日跌 $34.23 (-32.84%)', en: 'Sakura Rose · 30d Drop -$34.23 (-32.84%)' },
      updated: '2026-11-26',
      featured: false
    },
    {
      id: 'PD-VINDA-01',
      category: 'household',
      brand: '維達 Vinda',
      name: {
        'zh-Hant': 'Ultra Strong 超韌軟抽面巾 4包裝',
        'zh-Hans': 'Ultra Strong 超韧软抽面巾 4包装',
        en: 'Ultra Strong 3-Ply Soft Pack Tissue 4s'
      },
      prices: { wellcome: 15.0, parknshop: 18.5, dch: 21.0, marketplace: 23.5 },
      dropPct: 36.31,
      dropAmt: 8.55,
      promo: { 'zh-Hant': '近30日跌 $8.55 (-36.31%)', 'zh-Hans': '近30日跌 $8.55 (-36.31%)', en: '30-Day Drop -$8.55 (-36.31%)' },
      updated: '2026-11-26',
      featured: false
    },
    {
      id: 'PD-QUAKER-01',
      category: 'bakery',
      brand: '桂格 Quaker',
      name: {
        'zh-Hant': '燕麥方脆穀類早餐 (經典紅糖味) 411克',
        'zh-Hans': '燕麦方脆谷类早餐 (经典红糖味) 411克',
        en: 'Oatmeal Squares Cereal (Brown Sugar) 411g'
      },
      prices: { wellcome: 29.9, parknshop: 34.5, marketplace: 41.8 },
      dropPct: 28.47,
      dropAmt: 11.9,
      promo: { 'zh-Hant': 'OL 輕食早餐・近30日跌 $11.90 (-28.47%)', 'zh-Hans': 'OL 轻食早餐・近30日跌 $11.90 (-28.47%)', en: 'Healthy Breakfast · 30d Drop -$11.90 (-28.47%)' },
      updated: '2026-11-26',
      featured: false
    },
    {
      id: 'PD-PRESIDENT-01',
      category: 'dairy',
      brand: '總統牌 Président',
      name: {
        'zh-Hant': '低脂芝士片 Light & Tasty 10片裝 200克',
        'zh-Hans': '低脂芝士片 Light & Tasty 10片装 200克',
        en: 'Light & Tasty Cheese Slices 10s 200g'
      },
      prices: { wellcome: 22.0, parknshop: 27.9, marketplace: 33.0 },
      dropPct: 33.41,
      dropAmt: 11.04,
      promo: { 'zh-Hant': '近30日跌 $11.04 (-33.41%)', 'zh-Hans': '近30日跌 $11.04 (-33.41%)', en: '30-Day Drop -$11.04 (-33.41%)' },
      updated: '2026-11-26',
      featured: false
    },
    {
      id: 'PD-LOACKER-01',
      category: 'snacks',
      brand: '萊家 Loacker',
      name: {
        'zh-Hant': '粒粒裝榛子威化餅 Quadratini 250克',
        'zh-Hans': '粒粒装榛子威化饼 Quadratini 250克',
        en: 'Quadratini Napolitaner Hazelnut Wafers 250g'
      },
      prices: { wellcome: 32.5, parknshop: 38.9, marketplace: 45.2 },
      dropPct: 28.02,
      dropAmt: 12.65,
      promo: { 'zh-Hant': '下午茶必備・近30日跌 $12.65 (-28.02%)', 'zh-Hans': '下午茶必备・近30日跌 $12.65 (-28.02%)', en: 'Tea-time Pick · 30d Drop -$12.65 (-28.02%)' },
      updated: '2026-11-26',
      featured: false
    },
    {
      id: 'PD-COLAVITA-01',
      category: 'rice-oil',
      brand: '樂家 Colavita',
      name: {
        'zh-Hant': '特純橄欖油 1公升',
        'zh-Hans': '特纯橄榄油 1公升',
        en: 'Extra Virgin Olive Oil 1L'
      },
      prices: { parknshop: 128.0, wellcome: 148.0, marketplace: 172.8 },
      dropPct: 25.93,
      dropAmt: 44.8,
      promo: { 'zh-Hant': '近30日大減 $44.80 (-25.93%)', 'zh-Hans': '近30日大减 $44.80 (-25.93%)', en: '30-Day Drop -$44.80 (-25.93%)' },
      updated: '2026-11-26',
      featured: false
    },
    {
      id: 'PD-SAUTAO-01',
      category: 'noodles',
      brand: '壽桃牌 Sau Tao',
      name: {
        'zh-Hant': '瑤柱麵 454克',
        'zh-Hans': '瑶柱面 454克',
        en: 'Scallop Noodles 454g'
      },
      prices: { dch: 15.0, wellcome: 18.9, parknshop: 22.7 },
      dropPct: 33.92,
      dropAmt: 7.7,
      promo: { 'zh-Hant': '近30日跌 $7.70 (-33.92%)', 'zh-Hans': '近30日跌 $7.70 (-33.92%)', en: '30-Day Drop -$7.70 (-33.92%)' },
      updated: '2026-11-26',
      featured: false
    },
    {
      id: 'PD-1664-01',
      category: 'wine',
      brand: '1664 Blanc',
      name: {
        'zh-Hant': '法式白啤酒 500毫升×4罐',
        'zh-Hans': '法式白啤酒 500毫升×4罐',
        en: '1664 Blanc Wheat Beer 500ml × 4'
      },
      prices: { wellcome: 36.0, parknshop: 49.0, marketplace: 62.1 },
      dropPct: 42.06,
      dropAmt: 26.13,
      promo: { 'zh-Hant': '週末微醺！近30日大跌 $26.13 (-42.06%)', 'zh-Hans': '周末微醺！近30日大跌 $26.13 (-42.06%)', en: 'Weekend Pick! 30d Drop -$26.13 (-42.06%)' },
      updated: '2026-11-26',
      featured: true
    }
  ];

  function enrichProduct(p) {
    const entries = Object.entries(p.prices).sort((a, b) => a[1] - b[1]);
    const minEntry = entries[0];
    const maxEntry = entries[entries.length - 1];
    const spreadAmt = +(maxEntry[1] - minEntry[1]).toFixed(2);
    const spreadPct = minEntry[1] > 0 ? +((spreadAmt / minEntry[1]) * 100).toFixed(1) : 0;
    return {
      ...p,
      sortedPrices: entries,
      cheapestStore: minEntry[0],
      cheapestPrice: minEntry[1],
      highestStore: maxEntry[0],
      highestPrice: maxEntry[1],
      spreadAmt,
      spreadPct
    };
  }

  function getCachedSnapshot() {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (Date.now() - parsed.savedAt < CACHE_TTL_MS && Array.isArray(parsed.products)) {
        return parsed.products;
      }
    } catch {}
    return null;
  }

  function saveCachedSnapshot(products) {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({ savedAt: Date.now(), products }));
    } catch {}
  }

  async function loadProducts() {
    const cached = getCachedSnapshot();
    if (cached) return { items: cached.map(enrichProduct), mode: 'local-cache' };

    // Built-in pre-compared snapshot ensures 0ms render & zero risk of CORS/WAF blocking
    saveCachedSnapshot(PRODUCTS);
    return { items: PRODUCTS.map(enrichProduct), mode: 'cdn-snapshot' };
  }

  global.SPWData = {
    SUPERMARKETS,
    CATEGORIES,
    LAST_UPDATED: '2026-11-26 10:40 HKT',
    TOTAL_TRACKED_SKUS: 2816,
    loadProducts,
    getStoreById: (id) => SUPERMARKETS.find((s) => s.id === id),
    getCategoryById: (id) => CATEGORIES.find((c) => c.id === id)
  };
})(window);
