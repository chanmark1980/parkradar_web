/**
 * 精明格價網 — Trilingual i18n Dictionary (繁體中文 / 簡體中文 / English)
 */
(function (global) {
  const DICT = {
    'zh-Hant': {
      brandName: '精明格價網',
      brandSub: 'HK SMART PRICE WATCH',
      navLive: '✨ 即時資訊',
      navCatalog: '🛍️ 九大超市・十大分類格價庫',
      navAbout: '💐 介紹我們 & FAQ',
      heroEyebrow: '消委會「格價資訊通」每日同步・已更新至 2026-11-26',
      heroTitlePrefix: '每日 30 秒，輕鬆睇晒全港',
      heroTitleHighlight: '9 大超市最平大跌價',
      heroDesc: '專為精明香港職業女性而設的圖像化格價神器！免去逐間格價煩惱，每日一早為你精選消委會最新大跌價及全港最大差價清單，買護膚品、洗衣珠、咖啡零食一眼慳盡。',
      heroCtaCatalog: '逛逛十大分類格價庫 →',
      heroCtaDrops: '即睇今日大跌價清單',
      statSkus: '每日追蹤貨品',
      statStores: '全港連鎖商戶',
      statMaxSpread: '今日最高差價',
      heroFloatTitle: '每日 11:00 自動同步消委會開放數據',
      heroFloatSub: '覆蓋全港 9 大商戶・今日最高差價達 300%！',
      rankKicker: 'TODAY\'S CHEAPEST LEADERBOARD',
      rankTitle: '今日邊間超市／藥妝最平？',
      rankSub: '根據今日消委會已格價清單統計，點擊商戶即直達該店最抵貨品',
      dropsKicker: 'DAILY PRICE DROP RADAR',
      dropsTitle: '今日必買・精選大跌價 & 最大差價清單',
      dropsSub: '毋須逐件搜尋！我們已預先幫你格好全港 9 大商戶價錢，培養每日慳錢小習慣',
      catKicker: '10 VISUAL CATEGORIES',
      catTitle: '十大分類・一圖直達精明格價',
      catSub: '點擊任何分類大圖，即刻進入「全港九大超市・十大分類格價庫」睇盡最平之選',
      catalogHeroTitle: '全港九大超市・十大分類格價庫',
      catalogHeroDesc: '揀選下方大型分類相片或商戶標籤，即時對比惠康、百佳、Market Place、屈臣氏、萬寧、AEON、大昌食品、莎莎及龍豐最新單價與優惠。',
      searchPlaceholder: '搜尋品牌或貨品，例如：Bioderma、Anessa、洗衣珠、咖啡...',
      sortSpread: '排序：差價由大到細（最抵買）',
      sortDrop: '排序：近 30 日跌幅最大',
      sortLowest: '排序：最低單價由平到貴',
      allCategories: '✨ 全部分類',
      allStores: '全部 9 大商戶',
      showingPrefix: '共顯示',
      showingSuffix: '款已格價精選貨品',
      cheapestLabel: '全港最平',
      savePrefix: '即慳',
      compareBtn: '詳睇 9 店格價',
      buyBtn: '前往網購優惠',
      watchlistTitle: '我的精明心水清單',
      watchlistEmpty: '你未收藏任何貨品～點擊產品卡上的 ❤️ 即可加入每日格價心水清單！',
      promoTitle: '精明 OL 網購額外賺回贈（聯盟合作專區）',
      promoDesc: '透過本網合作夥伴連結前往百佳網店、惠康網店、屈臣氏或莎莎下單，商品售價完全相同，並可享限時信用卡／迎新優惠。',
      promoBtn: '查看合作網店優惠',
      aboutHeroTitle: '關於「精明格價網」與詳盡 FAQ',
      aboutHeroDesc: '我們致力將香港消費者委員會開放數據轉化為時尚、直觀、每日必看的格價體驗，協助忙碌的香港女性與家庭輕鬆對抗通脹。',
      aboutCard1Title: '官方權威數據來源',
      aboutCard1Desc: '所有價格及優惠摘要均源自香港政府開放數據平台（DATA.GOV.HK）及消費者委員會「格價資訊通」，每日涵蓋 9 大商戶約 2,800 款日用品。',
      aboutCard2Title: '專為女性打造的直觀美學',
      aboutCard2Desc: '告別冷冰冰的純文字表格！我們為 10 大分類配以高質感商業視覺圖片、大號易讀桌面字體及柔和護眼深色模式，每日格價都賞心悅目。',
      aboutCard3Title: '免費透明・每日慳錢習慣',
      aboutCard3Desc: '完全免費使用，無需註冊登入即可收藏心水貨品；每日為你整理最新大跌價及最大差價清單，30 秒輕鬆格出全港最抵買之選。',
      archTitle: '防封鎖（Anti-Block）每日數據同步架構',
      archSub: '針對「call data 時避免被 block」的工程級 4 步解決方案，穩定零中斷',
      archStep1Title: '1. 每日定時單次抓取',
      archStep1Desc: '透過 GitHub Actions / Cloudflare Cron 於每日 11:00 HKT 單次拉取消委會開放 JSON/CSV，附帶禮貌 User-Agent。',
      archStep2Title: '2. ETag 條件請求 & 退避重試',
      archStep2Desc: '攜帶 If-None-Match 標頭，數據未變動即回傳 304 節省流量；遇 429/5xx 自動指數退避重試，不觸發 WAF。',
      archStep3Title: '3. 邊緣 CDN 靜態快照',
      archStep3Desc: '原子寫入靜態 JSON 並分發至全球 CDN 邊緣節點，承受萬人同時格價而上游請求量維持每日 1 次。',
      archStep4Title: '4. 瀏覽器本地 TTL 快取',
      archStep4Desc: '前端採用 6 小時 localStorage 快取及內置預載快照，離線或上游維修時仍可流暢格價。',
      faqTitle: '常見問題 FAQ（詳盡版）',
      faqSub: '涵蓋數據更新、準確性、網購差價、多買優惠、聯盟披露及私隱保障',
      faqs: [
        {
          q: '1. 精明格價網的價格資料從何而來？多久更新一次？',
          a: '本站所有超市及藥妝價格均源自香港消費者委員會於 DATA.GOV.HK 發布的「格價資訊通」（Online Price Watch）官方開放數據集，每日更新一次（通常於香港時間上午 10:30–11:00 完成同步）。涵蓋全港 9 大連鎖商戶（惠康、百佳、Market Place、屈臣氏、萬寧、AEON、大昌食品、莎莎、龍豐）約 2,800 款貨品及 10 大分類。'
        },
        {
          q: '2. 為什麼網店看到的價格與實體分店有時會略有不同？',
          a: '根據消費者委員會的備註，格價資訊通所收集的售價及主要優惠摘要來自各連鎖超市／健與美零售店的網上購物平台或流動應用程式。部分商戶的實體店可能因地區租金、清貨特價或門市限定推廣而與網店價格略有差異，建議結帳前以商戶最終標價為準。'
        },
        {
          q: '3. 「最大差價」與「近 30 日跌幅」是如何計算的？',
          a: '「最大差價」是指同一貨品在全港 9 大商戶中最高單價與最低單價之差額及百分比（差價% = (最高價 − 最低價) ÷ 最低價 × 100%）。而「近 30 日跌幅」則採用消委會官方公式：(今日最低價 − 過去 30 日平均價) ÷ 過去 30 日平均價 × 100%，幫你一眼分辨真跌價定先加後減。'
        },
        {
          q: '4. 點解「多買優惠」（如買 2 送 1）有時單價看似較高？',
          a: '消委會的標準單價一律以購買單一件貨品計算。個別商戶（如萬寧、屈臣氏或百佳）的單件正價可能較高，但同時提供「買 2 件慳 $20」或「買 2 送 1」等組合優惠。本站特別在每張產品卡以金色提示條標註官方優惠備註，方便你自行比較單買定囤貨更抵！'
        },
        {
          q: '5. 本站是否免費使用？如何透過廣告或聯盟連結（Affiliate）維持營運？',
          a: '精明格價網對所有消費者完全免費！為維持日常營運與數據整理成本，本站在部分「前往網購優惠」按鈕及合作專區配置了聯盟行銷連結（Affiliate Links）及非干擾式廣告位。透過連結購買絕不會增加你的購物金額，我們亦堅持依真實最低價排序，絕不因佣金而影響格價公正性。'
        },
        {
          q: '6. 我的「心水清單」與深色模式設定會上傳到伺服器嗎？',
          a: '不會。你的語言選擇、深色模式偏好及 ❤️ 心水格價清單全部安全儲存於你個人瀏覽器內，毋須註冊登入，完全保障個人私隱。'
        }
      ],
      footerNote: '數據來源：香港消費者委員會「格價資訊通」開放數據（DATA.GOV.HK）。價格僅供參考，一切以商戶最終結帳價為準。',
      gtmInspectorBtn: '🔍 GTM / GA4 自訂事件監測器',
      toastSaved: '已加入你的精明心水清單 ❤️',
      toastRemoved: '已從心水清單移除',
      toastAffiliate: '已觸發 GA4 / GTM 聯盟點擊事件並準備前往商戶網店'
    },
    'zh-Hans': {
      brandName: '精明比价网',
      brandSub: 'HK SMART PRICE WATCH',
      navLive: '✨ 即时资讯',
      navCatalog: '🛍️ 九大超市・十大分类比价库',
      navAbout: '💐 关于我们 & FAQ',
      heroEyebrow: '消委会「格价资讯通」每日同步・已更新至 2026-11-26',
      heroTitlePrefix: '每日 30 秒，轻松看遍全港',
      heroTitleHighlight: '9 大超市最便宜大跌价',
      heroDesc: '专为精明职场女性打造的图像化比价神器！免去逐家比价烦恼，每日一早为你精选消委会最新大跌价及全港最大差价清单，买护肤品、洗衣珠、咖啡零食一眼省到尽。',
      heroCtaCatalog: '逛逛十大分类比价库 →',
      heroCtaDrops: '立即看今日大跌价清单',
      statSkus: '每日追踪货品',
      statStores: '全港连锁商户',
      statMaxSpread: '今日最高差价',
      heroFloatTitle: '每日 11:00 自动同步消委会开放数据',
      heroFloatSub: '覆盖全港 9 大商户・今日最高差价达 300%！',
      rankKicker: 'TODAY\'S CHEAPEST LEADERBOARD',
      rankTitle: '今日哪家超市／药妆最便宜？',
      rankSub: '根据今日消委会已比价清单统计，点击商户直达该店最划算货品',
      dropsKicker: 'DAILY PRICE DROP RADAR',
      dropsTitle: '今日必买・精选大跌价 & 最大差价清单',
      dropsSub: '无需逐件搜索！我们已预先帮你比好全港 9 大商户价格，养成每日省钱小习惯',
      catKicker: '10 VISUAL CATEGORIES',
      catTitle: '十大分类・一图直达精明比价',
      catSub: '点击任何分类大图，立刻进入「全港九大超市・十大分类比价库」看遍最低价',
      catalogHeroTitle: '全港九大超市・十大分类比价库',
      catalogHeroDesc: '点击下方大型分类照片或商户标签，即时对比惠康、百佳、Market Place、屈臣氏、万宁、AEON、大昌食品、莎莎及龙丰最新单价与优惠。',
      searchPlaceholder: '搜索品牌或货品，例如：Bioderma、Anessa、洗衣珠、咖啡...',
      sortSpread: '排序：差价由大到小（最划算）',
      sortDrop: '排序：近 30 日跌幅最大',
      sortLowest: '排序：最低单价由低到高',
      allCategories: '✨ 全部分类',
      allStores: '全部 9 大商户',
      showingPrefix: '共显示',
      showingSuffix: '款已比价精选货品',
      cheapestLabel: '全港最低',
      savePrefix: '立省',
      compareBtn: '详看 9 店比价',
      buyBtn: '前往网购优惠',
      watchlistTitle: '我的精明心水清单',
      watchlistEmpty: '你还没有收藏任何货品～点击产品卡上的 ❤️ 即可加入每日比价心水清单！',
      promoTitle: '精明 OL 网购额外赚回赠（联盟合作专区）',
      promoDesc: '通过本网合作伙伴链接前往百佳网店、惠康网店、屈臣氏或莎莎下单，商品售价完全相同，还可享限时信用卡／迎新优惠。',
      promoBtn: '查看合作网店优惠',
      aboutHeroTitle: '关于「精明比价网」与详尽 FAQ',
      aboutHeroDesc: '我们致力于将香港消费者委员会开放数据转化为时尚、直观、每日必看的比价体验，帮助忙碌的职场女性与家庭轻松应对通胀。',
      aboutCard1Title: '官方权威数据来源',
      aboutCard1Desc: '所有价格及优惠摘要均源自香港政府开放数据平台（DATA.GOV.HK）及消费者委员会「格价资讯通」，每日涵盖 9 大商户约 2,800 款日用品。',
      aboutCard2Title: '专为女性打造的直观美学',
      aboutCard2Desc: '告别冰冷的纯文字表格！我们为 10 大分类配备高质感商业视觉图片、大号易读桌面字体及柔和护眼深色模式，每日比价赏心悦目。',
      aboutCard3Title: '免费透明・每日省钱习惯',
      aboutCard3Desc: '完全免费使用，无需注册登录即可收藏心水货品；每日为你整理最新大跌价及最大差价清单，30 秒轻松选出全港最划算好物。',
      archTitle: '防封锁（Anti-Block）每日数据同步架构',
      archSub: '针对「请求数据时避免被封锁」的工程级 4 步解决方案，稳定零中断',
      archStep1Title: '1. 每日定时单次抓取',
      archStep1Desc: '通过 GitHub Actions / Cloudflare Cron 于每日 11:00 HKT 单次拉取消委会开放 JSON/CSV，附带规范 User-Agent。',
      archStep2Title: '2. ETag 条件请求 & 退避重试',
      archStep2Desc: '携带 If-None-Match 请求头，数据未变动即返回 304 节省流量；遇 429/5xx 自动指数退避重试，不触发 WAF。',
      archStep3Title: '3. 边缘 CDN 静态快照',
      archStep3Desc: '原子写入静态 JSON 并分发至全球 CDN 边缘节点，承受万人同时比价而上游请求量维持每日 1 次。',
      archStep4Title: '4. 浏览器本地 TTL 缓存',
      archStep4Desc: '前端采用 6 小时 localStorage 缓存及内置预载快照，离线或上游维护时仍可流畅比价。',
      faqTitle: '常见问题 FAQ（详尽版）',
      faqSub: '涵盖数据更新、准确性、网购差价、多买优惠、联盟披露及隐私保障',
      faqs: [
        {
          q: '1. 精明比价网的价格资料从何而来？多久更新一次？',
          a: '本站所有超市及药妆价格均源自香港消费者委员会于 DATA.GOV.HK 发布的「格价资讯通」官方开放数据集，每日更新一次（通常于香港时间上午 10:30–11:00 完成同步）。涵盖全港 9 大连锁商户约 2,800 款货品及 10 大分类。'
        },
        {
          q: '2. 为什么网店价格与实体门店有时会略有不同？',
          a: '消委会格价资讯通收集的售价与主要优惠来自各连锁超市与药妆的网上购物平台或 App。实体分店可能因地区租金、清仓特价或门店限定活动而略有差异，请以商户最终结账价为准。'
        },
        {
          q: '3. 「最大差价」与「近 30 日跌幅」是如何计算的？',
          a: '「最大差价」为同一货品在 9 大商户中最高单价与最低单价之差额及百分比；「近 30 日跌幅」采用消委会官方公式：(今日价 − 过去 30 日均价) ÷ 过去 30 日均价 × 100%，帮你一眼识别真降价。'
        },
        {
          q: '4. 为什么「多买优惠」（如买 2 送 1）有时单价看似较高？',
          a: '消委会标准单价以购买单件计算。部分商户单件正价较高，但提供买 2 省 $20 或买 2 送 1 等组合优惠，本站会在每张卡片上以金色提示条完整列出官方优惠备注。'
        },
        {
          q: '5. 本站是否免费？联盟链接（Affiliate）会影响排序公正性吗？',
          a: '完全免费！本站通过非干扰式广告位及部分网购联盟链接维持日常运营，绝不增加消费者购物成本，且所有价格排序均严格按消委会真实最低价自动生成。'
        },
        {
          q: '6. 我的收藏清单和深色模式设置会上传服务器吗？',
          a: '不会。所有偏好设置和 ❤️ 心水清单均仅保存在你的本地浏览器中，无需登录注册，保护隐私。'
        }
      ],
      footerNote: '数据来源：香港消费者委员会「格价资讯通」开放数据（DATA.GOV.HK）。价格仅供参考，一切以商户最终结账价为准。',
      gtmInspectorBtn: '🔍 GTM / GA4 自定义事件监测器',
      toastSaved: '已加入你的精明心水清单 ❤️',
      toastRemoved: '已从心水清单移除',
      toastAffiliate: '已触发 GA4 / GTM 联盟点击事件并准备前往商户网店'
    },
    en: {
      brandName: 'Smart Price Watch HK',
      brandSub: '9 SUPERMARKETS · DAILY DROPS',
      navLive: '✨ Live Deals',
      navCatalog: '🛍️ 9-Store · 10-Category Catalog',
      navAbout: '💐 About & FAQ',
      heroEyebrow: 'Synced Daily from HK Consumer Council Open Data · Updated 2026-11-26',
      heroTitlePrefix: 'Compare 9 HK Supermarkets in 30 Seconds —',
      heroTitleHighlight: 'Today\'s Biggest Price Drops',
      heroDesc: 'A chic, visual daily price-comparison companion designed for savvy Hong Kong women. Skip tedious manual searches—discover today\'s sharpest price drops and widest store spreads across skincare, laundry, coffee & groceries at a glance.',
      heroCtaCatalog: 'Explore 10-Category Catalog →',
      heroCtaDrops: 'See Today\'s Top Drops',
      statSkus: 'Daily Tracked SKUs',
      statStores: 'Major HK Retailers',
      statMaxSpread: 'Today\'s Max Spread',
      heroFloatTitle: 'Daily 11:00 HKT Consumer Council Open Data Sync',
      heroFloatSub: '9 Major HK Chains · Up to 300% Price Spread Today!',
      rankKicker: 'TODAY\'S CHEAPEST LEADERBOARD',
      rankTitle: 'Which HK Store Is Cheapest Today?',
      rankSub: 'Ranked by Consumer Council verified lowest-price wins across today\'s deals—tap any store to filter',
      dropsKicker: 'DAILY PRICE DROP RADAR',
      dropsTitle: 'Today\'s Pre-Compared Price Drops & Biggest Spreads',
      dropsSub: 'No blank search bar—we pre-compare all 9 major Hong Kong retailers every morning so saving becomes a 30-second daily habit',
      catKicker: '10 VISUAL CATEGORIES',
      catTitle: 'Shop by Visual Category',
      catSub: 'Tap any category showcase to jump straight into our 9-Supermarket × 10-Category Price Database',
      catalogHeroTitle: '9 HK Supermarkets · 10-Category Price Catalog',
      catalogHeroDesc: 'Tap a visual category card or retailer filter below to compare live unit prices and bundle offers across Wellcome, PARKnSHOP, Market Place, Watsons, Mannings, AEON, DCH Food Mart, Sa Sa, and Lung Fung.',
      searchPlaceholder: 'Search brand or item (e.g., Bioderma, Anessa, Laundry, Coffee)...',
      sortSpread: 'Sort: Biggest Price Spread (Best Savings)',
      sortDrop: 'Sort: Steepest 30-Day Price Drop',
      sortLowest: 'Sort: Lowest Unit Price',
      allCategories: '✨ All Categories',
      allStores: 'All 9 Retailers',
      showingPrefix: 'Showing',
      showingSuffix: 'pre-compared products',
      cheapestLabel: 'HK Lowest',
      savePrefix: 'Save',
      compareBtn: 'Compare 9 Stores',
      buyBtn: 'Shop Deal',
      watchlistTitle: 'My Smart Watchlist',
      watchlistEmpty: 'Your watchlist is empty—tap ❤️ on any product card to track your daily essentials!',
      promoTitle: 'Extra Cashback & Partner Online Deals (Affiliate Zone)',
      promoDesc: 'Shop via our partner links to PARKnSHOP, Wellcome, Watsons, or Sa Sa at the exact same retail price while unlocking seasonal credit card offers.',
      promoBtn: 'Browse Partner Offers',
      aboutHeroTitle: 'About Smart Price Watch HK & Complete FAQ',
      aboutHeroDesc: 'We turn Hong Kong Consumer Council open data into a stylish, visual, daily-habit shopping tool built for busy working women and modern households.',
      aboutCard1Title: 'Official Open Data Authority',
      aboutCard1Desc: 'Every price and promo note comes from the HK Government Open Data Portal (DATA.GOV.HK) and Consumer Council Online Price Watch—covering ~2,800 SKUs across 9 chains.',
      aboutCard2Title: 'Visual-First Feminine Design',
      aboutCard2Desc: 'Zero dry spreadsheets. Enjoy large editorial category photography, generous desktop typography (18px+ base), and an eye-friendly rose-gold Dark Mode.',
      aboutCard3Title: '100% Free · Daily Saving Habit',
      aboutCard3Desc: 'Completely free with no account required—save your favorite essentials and check today\'s sharpest drops across 9 HK chains in 30 seconds.',
      archTitle: 'Anti-Block Daily Data Sync Architecture',
      archSub: 'A 4-stage production pipeline designed to fetch open data responsibly without ever getting blocked',
      archStep1Title: '1. Single Daily Cron Fetch',
      archStep1Desc: 'GitHub Actions / Cloudflare Cron fetches the official JSON/CSV once daily at 11:00 HKT with an identified polite User-Agent.',
      archStep2Title: '2. ETag & Exponential Backoff',
      archStep2Desc: 'Sends If-None-Match headers (HTTP 304 saves bandwidth) and applies jittered exponential backoff on 429/5xx responses.',
      archStep3Title: '3. Global CDN Static Snapshot',
      archStep3Desc: 'Atomically publishes static JSON to edge CDN—serving tens of thousands of shoppers with only 1 upstream call per day.',
      archStep4Title: '4. Client TTL Cache + Fallback',
      archStep4Desc: 'Browsers cache the snapshot for 6 hours in localStorage with an instant built-in fallback for zero downtime.',
      faqTitle: 'Frequently Asked Questions (Comprehensive)',
      faqSub: 'Everything about daily price updates, accuracy, bundle promos, affiliate disclosure & privacy',
      faqs: [
        {
          q: '1. Where does Smart Price Watch HK get its prices, and how often are they updated?',
          a: 'All prices come from the Hong Kong Consumer Council\'s "Online Price Watch" open dataset on DATA.GOV.HK, refreshed once daily (typically updated by 11:00 HKT). It tracks ~2,800 daily essentials across 9 major chains: Wellcome, PARKnSHOP, Market Place, Watsons, Mannings, AEON, DCH Food Mart, Sa Sa, and Lung Fung.'
        },
        {
          q: '2. Why can in-store shelf prices sometimes differ from online prices shown here?',
          a: 'Per Consumer Council methodology, prices and promo summaries are collected from each chain\'s official e-shop or mobile app. Physical branches may occasionally vary due to neighborhood promotions or clearance stock.'
        },
        {
          q: '3. How are "Price Spread" and "30-Day Price Drop" calculated?',
          a: 'Price Spread measures the difference between the highest and lowest single-unit price across all 9 chains: (Max − Min) ÷ Min × 100%. The 30-Day Price Drop follows the Consumer Council formula: (Today\'s Price − 30-Day Average) ÷ 30-Day Average × 100%.'
        },
        {
          q: '4. Why do some stores look pricier per unit when they have "Buy 2 Get 1 Free" promos?',
          a: 'Standard comparison prices are based on purchasing a single unit. Retailers frequently offer multi-buy discounts (e.g., Buy 2 Save $20 or Buy 2 Get 1 Free). We highlight every official Consumer Council promo note in gold badges so you can decide whether to buy single or stock up.'
        },
        {
          q: '5. Is this site free, and do affiliate links affect your price rankings?',
          a: '100% free for shoppers! We sustain daily operations via non-intrusive ad placements and partner affiliate links. Affiliate links never increase your price, and product rankings strictly follow verified lowest prices.'
        },
        {
          q: '6. Is my Watchlist or Dark Mode preference stored on your servers?',
          a: 'No. Your language, theme, and ❤️ Watchlist items stay privately inside your own browser—no account signup required.'
        }
      ],
      footerNote: 'Data Source: Hong Kong Consumer Council Online Price Watch Open Data (DATA.GOV.HK). Prices are for reference only; verify final checkout price on retailer sites.',
      gtmInspectorBtn: '🔍 GTM / GA4 Live Event Inspector',
      toastSaved: 'Added to your Smart Watchlist ❤️',
      toastRemoved: 'Removed from Watchlist',
      toastAffiliate: 'GA4 / GTM affiliate_outbound_click fired — opening retailer'
    }
  };

  global.SPWi18n = {
    DICT,
    getLang() {
      try {
        const saved = localStorage.getItem('spw_lang');
        if (saved && DICT[saved]) return saved;
      } catch {}
      return 'zh-Hant';
    },
    setLang(lang) {
      if (!DICT[lang]) return;
      try { localStorage.setItem('spw_lang', lang); } catch {}
      document.documentElement.lang = lang === 'en' ? 'en-HK' : lang + '-HK';
    },
    t(lang, key) {
      return (DICT[lang] && DICT[lang][key]) || DICT['zh-Hant'][key] || key;
    }
  };
})(window);
