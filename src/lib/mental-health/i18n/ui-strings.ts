import type { LanguageCode } from "./translations";

/**
 * UI strings added with the pages and components. Merged into TRANSLATIONS.
 *
 * These were written by the developers with AI assistance and have NOT been reviewed by
 * native speakers. Phone numbers and web addresses are never translated. Strings with
 * {placeholders} must keep them (see formatTranslation).
 */

type Row = Record<LanguageCode, string>;

// Argument order matches SUPPORTED_LANGUAGES: en, es, zh, vi, ar, hi, bn.
const r = (en: string, es: string, zh: string, vi: string, ar: string, hi: string, bn: string): Row => ({
  en,
  es,
  zh,
  vi,
  ar,
  hi,
  bn,
});

export const UI_TRANSLATIONS: Record<string, Row> = {
  // ---- Shared ---------------------------------------------------------------------------
  "common.loading": r("Loading…", "Cargando…", "加载中…", "Đang tải…", "جارٍ التحميل…", "लोड हो रहा है…", "লোড হচ্ছে…"),

  // ---- Crisis banner --------------------------------------------------------------------
  "crisis.banner.usOnly": r(
    "These numbers are for the United States. Elsewhere, find a local line at findahelpline.com. In immediate danger, call your local emergency number (911 in the US).",
    "Estos números son para Estados Unidos. En otros países, busca una línea local en findahelpline.com. Si estás en peligro inmediato, llama a tu número de emergencias local (911 en EE. UU.).",
    "这些号码仅适用于美国。其他地区请访问 findahelpline.com 查找当地热线。如有紧急危险，请拨打当地紧急电话（美国为 911）。",
    "Các số này dành cho Hoa Kỳ. Ở nơi khác, hãy tìm đường dây địa phương tại findahelpline.com. Nếu đang gặp nguy hiểm ngay lập tức, hãy gọi số khẩn cấp tại địa phương (911 ở Hoa Kỳ).",
    "هذه الأرقام خاصة بالولايات المتحدة. في أماكن أخرى، ابحث عن خط مساعدة محلي على findahelpline.com. في حال الخطر الفوري، اتصل برقم الطوارئ المحلي (911 في الولايات المتحدة).",
    "ये नंबर केवल संयुक्त राज्य अमेरिका के लिए हैं। अन्य देशों में findahelpline.com पर अपने यहाँ की हेल्पलाइन खोजें। तत्काल खतरे में हों तो अपने स्थानीय आपातकालीन नंबर पर कॉल करें (अमेरिका में 911)।",
    "এই নম্বরগুলো শুধু যুক্তরাষ্ট্রের জন্য। অন্য দেশে findahelpline.com-এ আপনার এলাকার হেল্পলাইন খুঁজুন। তাৎক্ষণিক বিপদে থাকলে স্থানীয় জরুরি নম্বরে কল করুন (যুক্তরাষ্ট্রে 911)।"
  ),

  // ---- Home -----------------------------------------------------------------------------
  "home.feature.search": r(
    "Find counselors, clinics and peer groups near you from OpenStreetMap listings. Filter by language or cost where a listing states it.",
    "Encuentra consejeros, clínicas y grupos de apoyo cerca de ti en los listados de OpenStreetMap. Filtra por idioma o costo cuando el listado lo indica.",
    "从 OpenStreetMap 的条目中查找附近的咨询师、诊所和互助小组。条目注明语言或费用时可按其筛选。",
    "Tìm tư vấn viên, phòng khám và nhóm hỗ trợ gần bạn từ danh sách OpenStreetMap. Lọc theo ngôn ngữ hoặc chi phí khi danh sách có ghi.",
    "ابحث عن مستشارين وعيادات ومجموعات دعم قريبة منك من قوائم OpenStreetMap. صفِّ حسب اللغة أو التكلفة عندما تذكرها القائمة.",
    "OpenStreetMap की सूचियों से अपने पास के परामर्शदाता, क्लिनिक और सहायता समूह खोजें। सूची में जानकारी होने पर भाषा या खर्च से छाँटें।",
    "OpenStreetMap-এর তালিকা থেকে আপনার কাছের কাউন্সেলর, ক্লিনিক ও সহায়তা গোষ্ঠী খুঁজুন। তালিকায় উল্লেখ থাকলে ভাষা বা খরচ অনুযায়ী ছাঁটাই করুন।"
  ),
  "home.feature.crisis": r(
    "988 and Crisis Text Line, one tap away. Free and open 24/7 in the United States.",
    "988 y Crisis Text Line, a un toque. Gratis y 24/7 en Estados Unidos.",
    "988 和 Crisis Text Line，一键直达。在美国免费，全天候 24 小时服务。",
    "988 và Crisis Text Line, chỉ cần một chạm. Miễn phí và hoạt động 24/7 tại Hoa Kỳ.",
    "988 وCrisis Text Line بنقرة واحدة. مجانيان ومتاحان على مدار الساعة في الولايات المتحدة.",
    "988 और Crisis Text Line, बस एक टैप दूर। अमेरिका में मुफ़्त और 24/7 उपलब्ध।",
    "988 ও Crisis Text Line, এক ট্যাপেই। যুক্তরাষ্ট্রে বিনামূল্যে ও ২৪/৭ চালু।"
  ),
  "home.feature.checkin": r(
    "Log how you feel. It stays on this device only.",
    "Registra cómo te sientes. Solo se guarda en este dispositivo.",
    "记录你的感受。内容只保存在这台设备上。",
    "Ghi lại cảm xúc của bạn. Chỉ lưu trên thiết bị này.",
    "سجِّل شعورك. يبقى على هذا الجهاز فقط.",
    "अपनी भावनाएँ दर्ज करें। यह केवल इसी डिवाइस पर रहता है।",
    "আপনার অনুভূতি লিখে রাখুন। এটি শুধু এই ডিভাইসেই থাকে।"
  ),
  "home.how.title": r("How it works", "Cómo funciona", "使用方法", "Cách hoạt động", "كيف يعمل", "यह कैसे काम करता है", "কীভাবে কাজ করে"),
  "home.how.1.title": r("Enter a place", "Ingresa un lugar", "输入地点", "Nhập địa điểm", "أدخل مكانًا", "जगह दर्ज करें", "একটি জায়গা লিখুন"),
  "home.how.1.body": r(
    "Type a city or postal code, or use your location.",
    "Escribe una ciudad o código postal, o usa tu ubicación.",
    "输入城市或邮政编码，或使用你的位置。",
    "Nhập thành phố hoặc mã bưu chính, hoặc dùng vị trí của bạn.",
    "اكتب اسم مدينة أو رمزًا بريديًا، أو استخدم موقعك.",
    "शहर या पिन/पोस्टल कोड लिखें, या अपनी लोकेशन का उपयोग करें।",
    "শহর বা পোস্টাল কোড লিখুন, অথবা আপনার অবস্থান ব্যবহার করুন।"
  ),
  "home.how.2.title": r("See what is nearby", "Mira lo que hay cerca", "查看附近的资源", "Xem những gì ở gần", "اطّلع على ما هو قريب", "पास की सेवाएँ देखें", "কাছে কী আছে দেখুন"),
  "home.how.2.body": r(
    "Results come from OpenStreetMap. If a listing does not say something, such as hours, languages or cost, we show “not stated” instead of guessing.",
    "Los resultados vienen de OpenStreetMap. Si un listado no indica algo, como horario, idiomas o costo, mostramos “no indicado” en lugar de adivinar.",
    "结果来自 OpenStreetMap。如果条目没有注明营业时间、语言或费用等信息，我们会显示“未注明”，而不是猜测。",
    "Kết quả lấy từ OpenStreetMap. Nếu danh sách không ghi giờ làm việc, ngôn ngữ hay chi phí, chúng tôi hiển thị “chưa ghi” thay vì đoán.",
    "تأتي النتائج من OpenStreetMap. إذا لم تذكر القائمة شيئًا مثل ساعات العمل أو اللغات أو التكلفة، نعرض «غير مذكور» بدلًا من التخمين.",
    "परिणाम OpenStreetMap से आते हैं। अगर सूची में समय, भाषाएँ या खर्च जैसी जानकारी नहीं है, तो हम अंदाज़ा लगाने की बजाय “जानकारी नहीं” दिखाते हैं।",
    "ফলাফল OpenStreetMap থেকে আসে। তালিকায় সময়, ভাষা বা খরচের মতো কিছু না থাকলে আমরা অনুমান না করে “উল্লেখ নেই” দেখাই।"
  ),
  "home.how.3.title": r("Call to confirm", "Llama para confirmar", "致电确认", "Gọi để xác nhận", "اتصل للتأكد", "कॉल करके पुष्टि करें", "ফোন করে নিশ্চিত করুন"),
  "home.how.3.body": r(
    "Listings are community-maintained and can be out of date. Call before you go.",
    "Los listados los mantiene la comunidad y pueden estar desactualizados. Llama antes de ir.",
    "条目由社区维护，可能已过时。前往之前请先致电。",
    "Danh sách do cộng đồng duy trì và có thể đã cũ. Hãy gọi trước khi đến.",
    "القوائم يحافظ عليها المجتمع وقد تكون قديمة. اتصل قبل أن تذهب.",
    "सूचियाँ समुदाय द्वारा बनाई जाती हैं और पुरानी हो सकती हैं। जाने से पहले कॉल करें।",
    "তালিকাগুলো কমিউনিটি তৈরি করে এবং পুরনো হতে পারে। যাওয়ার আগে ফোন করুন।"
  ),
  "home.limits.title": r("Good to know", "Conviene saber", "须知", "Cần biết", "من المفيد أن تعرف", "ध्यान रखें", "জেনে রাখুন"),
  "home.limits.body": r(
    "OpenStreetMap coverage varies a lot by area, and many listings have no phone number or hours. An empty list does not mean there is no help nearby. The crisis lines are always shown.",
    "La cobertura de OpenStreetMap varía mucho según la zona, y muchos listados no tienen teléfono ni horario. Una lista vacía no significa que no haya ayuda cerca. Las líneas de crisis siempre se muestran.",
    "OpenStreetMap 的覆盖程度因地区而异，许多条目没有电话或营业时间。列表为空并不代表附近没有帮助。危机热线始终会显示。",
    "Mức độ phủ của OpenStreetMap khác nhau nhiều theo khu vực, và nhiều danh sách không có số điện thoại hay giờ làm việc. Danh sách trống không có nghĩa là gần bạn không có sự giúp đỡ. Các đường dây khủng hoảng luôn được hiển thị.",
    "تختلف تغطية OpenStreetMap كثيرًا من منطقة إلى أخرى، وكثير من القوائم بلا رقم هاتف أو ساعات عمل. القائمة الفارغة لا تعني عدم وجود مساعدة قريبة. خطوط الأزمات تظهر دائمًا.",
    "OpenStreetMap की कवरेज इलाके के हिसाब से काफ़ी अलग होती है, और कई सूचियों में फ़ोन नंबर या समय नहीं होता। खाली सूची का मतलब यह नहीं कि पास में मदद नहीं है। संकट हेल्पलाइन हमेशा दिखाई जाती हैं।",
    "OpenStreetMap-এর কভারেজ এলাকাভেদে অনেক আলাদা, আর অনেক তালিকায় ফোন নম্বর বা সময় নেই। তালিকা খালি মানে কাছে সাহায্য নেই—এমন নয়। সংকট হেল্পলাইন সবসময় দেখানো হয়।"
  ),
  "home.languages.title": r("Available in 7 languages", "Disponible en 7 idiomas", "提供 7 种语言", "Có sẵn bằng 7 ngôn ngữ", "متاح بسبع لغات", "7 भाषाओं में उपलब्ध", "৭টি ভাষায় পাওয়া যায়"),
  "home.languages.body": r(
    "Interface translations have not yet been reviewed by native speakers. Phone numbers are the same in every language.",
    "Las traducciones de la interfaz aún no han sido revisadas por hablantes nativos. Los números de teléfono son los mismos en todos los idiomas.",
    "界面翻译尚未经过母语者审核。电话号码在所有语言中都相同。",
    "Bản dịch giao diện chưa được người bản ngữ kiểm tra. Số điện thoại giống nhau ở mọi ngôn ngữ.",
    "لم يراجع متحدثون أصليون ترجمات الواجهة بعد. أرقام الهواتف هي نفسها في كل اللغات.",
    "इंटरफ़ेस के अनुवादों की अभी मूल भाषियों ने समीक्षा नहीं की है। फ़ोन नंबर हर भाषा में एक ही हैं।",
    "ইন্টারফেসের অনুবাদ এখনও মাতৃভাষী কেউ পর্যালোচনা করেননি। ফোন নম্বর সব ভাষায় একই।"
  ),

  // ---- Search ---------------------------------------------------------------------------
  "search.go": r("Search", "Buscar", "搜索", "Tìm kiếm", "بحث", "खोजें", "খুঁজুন"),
  "search.placePlaceholder": r("City or postal code", "Ciudad o código postal", "城市或邮政编码", "Thành phố hoặc mã bưu chính", "مدينة أو رمز بريدي", "शहर या पिन/पोस्टल कोड", "শহর বা পোস্টাল কোড"),
  "search.useMyLocation": r("Use my location", "Usar mi ubicación", "使用我的位置", "Dùng vị trí của tôi", "استخدام موقعي", "मेरी लोकेशन का उपयोग करें", "আমার অবস্থান ব্যবহার করুন"),
  "search.locating": r("Finding your location…", "Buscando tu ubicación…", "正在获取你的位置…", "Đang xác định vị trí của bạn…", "جارٍ تحديد موقعك…", "आपकी लोकेशन ढूँढ रहे हैं…", "আপনার অবস্থান খোঁজা হচ্ছে…"),
  "search.locationDenied": r(
    "We could not get your location. Type a city or postal code instead.",
    "No pudimos obtener tu ubicación. Escribe una ciudad o código postal.",
    "无法获取你的位置。请改为输入城市或邮政编码。",
    "Không thể lấy vị trí của bạn. Hãy nhập thành phố hoặc mã bưu chính.",
    "تعذّر الحصول على موقعك. اكتب اسم مدينة أو رمزًا بريديًا بدلًا من ذلك.",
    "हम आपकी लोकेशन नहीं पा सके। इसके बजाय शहर या पिन/पोस्टल कोड लिखें।",
    "আপনার অবস্থান পাওয়া যায়নি। এর বদলে শহর বা পোস্টাল কোড লিখুন।"
  ),
  "search.placeNotFound": r(
    "We could not find that place. Try a nearby city or a postal code.",
    "No encontramos ese lugar. Prueba con una ciudad cercana o un código postal.",
    "找不到该地点。请试试附近的城市或邮政编码。",
    "Không tìm thấy địa điểm đó. Hãy thử một thành phố gần đó hoặc mã bưu chính.",
    "لم نعثر على هذا المكان. جرّب مدينة قريبة أو رمزًا بريديًا.",
    "वह जगह नहीं मिली। पास का कोई शहर या पिन/पोस्टल कोड आज़माएँ।",
    "জায়গাটি খুঁজে পাওয়া যায়নি। কাছের কোনো শহর বা পোস্টাল কোড চেষ্টা করুন।"
  ),
  "search.placeError": r(
    "The place search is not responding. Please try again.",
    "La búsqueda de lugares no responde. Inténtalo de nuevo.",
    "地点搜索没有响应。请再试一次。",
    "Dịch vụ tìm địa điểm không phản hồi. Vui lòng thử lại.",
    "خدمة البحث عن الأماكن لا تستجيب. حاول مرة أخرى.",
    "जगह खोजने की सेवा जवाब नहीं दे रही। कृपया फिर कोशिश करें।",
    "জায়গা খোঁজার সেবা সাড়া দিচ্ছে না। আবার চেষ্টা করুন।"
  ),
  "search.setLocation": r(
    "Choose a place to see resources near you.",
    "Elige un lugar para ver recursos cerca de ti.",
    "选择一个地点以查看附近的资源。",
    "Chọn một địa điểm để xem các nguồn hỗ trợ gần bạn.",
    "اختر مكانًا لعرض الموارد القريبة منك.",
    "अपने पास के संसाधन देखने के लिए जगह चुनें।",
    "আপনার কাছের সহায়তা দেখতে একটি জায়গা বেছে নিন।"
  ),
  "search.privacy": r(
    "MindEase does not store your location or searches. To find places, your location is sent through our server to OpenStreetMap services.",
    "MindEase no guarda tu ubicación ni tus búsquedas. Para encontrar lugares, tu ubicación se envía a través de nuestro servidor a los servicios de OpenStreetMap.",
    "MindEase 不会保存你的位置或搜索内容。为查找地点，你的位置会经由我们的服务器发送到 OpenStreetMap 的服务。",
    "MindEase không lưu vị trí hay nội dung tìm kiếm của bạn. Để tìm địa điểm, vị trí của bạn được gửi qua máy chủ của chúng tôi đến các dịch vụ của OpenStreetMap.",
    "لا يخزّن MindEase موقعك أو عمليات بحثك. للعثور على الأماكن، يُرسَل موقعك عبر خادمنا إلى خدمات OpenStreetMap.",
    "MindEase आपकी लोकेशन या खोजें सहेजता नहीं है। जगहें ढूँढने के लिए आपकी लोकेशन हमारे सर्वर के ज़रिए OpenStreetMap की सेवाओं को भेजी जाती है।",
    "MindEase আপনার অবস্থান বা অনুসন্ধান সংরক্ষণ করে না। জায়গা খুঁজতে আপনার অবস্থান আমাদের সার্ভারের মাধ্যমে OpenStreetMap-এর সেবায় পাঠানো হয়।"
  ),
  "search.count": r("{count} results", "{count} resultados", "{count} 条结果", "{count} kết quả", "{count} نتيجة", "{count} परिणाम", "{count}টি ফলাফল"),
  "search.crisisMode": r(
    "Crisis support is shown first",
    "El apoyo en crisis se muestra primero",
    "优先显示危机支持",
    "Hỗ trợ khủng hoảng được hiển thị trước",
    "يظهر دعم الأزمات أولًا",
    "संकट सहायता सबसे पहले दिखाई गई है",
    "সংকট সহায়তা আগে দেখানো হয়েছে"
  ),
  "search.degraded": r(
    "Local listings are unavailable right now. The crisis lines below still work.",
    "Los listados locales no están disponibles ahora. Las líneas de crisis de abajo siguen funcionando.",
    "本地条目暂时无法获取。下方的危机热线仍然可用。",
    "Hiện không thể lấy danh sách địa phương. Các đường dây khủng hoảng bên dưới vẫn hoạt động.",
    "القوائم المحلية غير متاحة حاليًا. خطوط الأزمات أدناه ما زالت تعمل.",
    "स्थानीय सूचियाँ अभी उपलब्ध नहीं हैं। नीचे दी गई संकट हेल्पलाइनें अब भी काम करती हैं।",
    "স্থানীয় তালিকা এখন পাওয়া যাচ্ছে না। নিচের সংকট হেল্পলাইনগুলো এখনও কাজ করছে।"
  ),
  "search.coverage": r(
    "OpenStreetMap coverage varies by area, so an empty or short list does not mean no help is nearby.",
    "La cobertura de OpenStreetMap varía según la zona, así que una lista vacía o corta no significa que no haya ayuda cerca.",
    "OpenStreetMap 的覆盖程度因地区而异，因此列表为空或很短并不代表附近没有帮助。",
    "Mức độ phủ của OpenStreetMap khác nhau theo khu vực, nên danh sách trống hoặc ngắn không có nghĩa là gần bạn không có sự giúp đỡ.",
    "تختلف تغطية OpenStreetMap حسب المنطقة، لذا فالقائمة الفارغة أو القصيرة لا تعني عدم وجود مساعدة قريبة.",
    "OpenStreetMap की कवरेज इलाके के अनुसार अलग होती है, इसलिए खाली या छोटी सूची का मतलब यह नहीं कि पास में मदद नहीं है।",
    "OpenStreetMap-এর কভারেজ এলাকাভেদে আলাদা, তাই তালিকা খালি বা ছোট হলেও কাছে সাহায্য নেই—এমন নয়।"
  ),
  "search.attribution": r(
    "Listings: © OpenStreetMap contributors (ODbL). Community-maintained, may be incomplete or out of date. Call to confirm.",
    "Listados: © colaboradores de OpenStreetMap (ODbL). Mantenidos por la comunidad; pueden estar incompletos o desactualizados. Llama para confirmar.",
    "条目：© OpenStreetMap 贡献者 (ODbL)。由社区维护，可能不完整或已过时。请致电确认。",
    "Danh sách: © những người đóng góp OpenStreetMap (ODbL). Do cộng đồng duy trì, có thể chưa đầy đủ hoặc đã cũ. Hãy gọi để xác nhận.",
    "القوائم: © مساهمو OpenStreetMap (ODbL). يحافظ عليها المجتمع وقد تكون ناقصة أو قديمة. اتصل للتأكد.",
    "सूचियाँ: © OpenStreetMap योगदानकर्ता (ODbL)। समुदाय द्वारा संचालित; अधूरी या पुरानी हो सकती हैं। कॉल करके पुष्टि करें।",
    "তালিকা: © OpenStreetMap অবদানকারীগণ (ODbL)। কমিউনিটি পরিচালিত; অসম্পূর্ণ বা পুরনো হতে পারে। ফোন করে নিশ্চিত করুন।"
  ),
  "search.loadMore": r("Load more ({count} remaining)", "Cargar más ({count} restantes)", "加载更多（还有 {count} 条）", "Tải thêm (còn {count})", "تحميل المزيد (متبقي {count})", "और लोड करें ({count} बाकी)", "আরও দেখুন ({count}টি বাকি)"),
  "search.showFilters": r("Show filters", "Mostrar filtros", "显示筛选", "Hiện bộ lọc", "إظهار عوامل التصفية", "फ़िल्टर दिखाएँ", "ফিল্টার দেখান"),
  "search.hideFilters": r("Hide filters", "Ocultar filtros", "隐藏筛选", "Ẩn bộ lọc", "إخفاء عوامل التصفية", "फ़िल्टर छिपाएँ", "ফিল্টার লুকান"),
  "search.change": r("Change place", "Cambiar lugar", "更换地点", "Đổi địa điểm", "تغيير المكان", "जगह बदलें", "জায়গা বদলান"),

  // ---- Resource card --------------------------------------------------------------------
  "resource.notStated": r("Not stated", "No indicado", "未注明", "Chưa ghi", "غير مذكور", "जानकारी नहीं", "উল্লেখ নেই"),
  "resource.callToConfirm": r("Not stated. Call to confirm.", "No indicado. Llama para confirmar.", "未注明，请致电确认。", "Chưa ghi. Hãy gọi để xác nhận.", "غير مذكور. اتصل للتأكد.", "जानकारी नहीं। कॉल करके पुष्टि करें।", "উল্লেখ নেই। ফোন করে নিশ্চিত করুন।"),
  "resource.nationwide": r("Nationwide (US)", "Todo el país (EE. UU.)", "全美国", "Toàn quốc (Hoa Kỳ)", "على مستوى البلاد (الولايات المتحدة)", "पूरे देश में (अमेरिका)", "সারা দেশে (যুক্তরাষ্ট্র)"),
  "resource.lastVerified": r("Last verified", "Última verificación", "最近核实", "Xác minh lần cuối", "آخر تحقق", "अंतिम सत्यापन", "সর্বশেষ যাচাই"),
  "resource.dateNotStated": r("date not stated", "fecha no indicada", "日期未注明", "chưa ghi ngày", "التاريخ غير مذكور", "तारीख नहीं दी गई", "তারিখ উল্লেখ নেই"),
  "resource.viewOnMap": r("View on map", "Ver en el mapa", "在地图上查看", "Xem trên bản đồ", "عرض على الخريطة", "नक्शे पर देखें", "মানচিত্রে দেখুন"),
  "resource.sourcePage": r("Source page", "Página de origen", "来源页面", "Trang nguồn", "صفحة المصدر", "स्रोत पृष्ठ", "উৎস পৃষ্ঠা"),
  "resource.osmNote": r(
    "From community-maintained map data. It may be out of date.",
    "De datos de mapa mantenidos por la comunidad. Puede estar desactualizado.",
    "来自社区维护的地图数据，可能已过时。",
    "Từ dữ liệu bản đồ do cộng đồng duy trì. Có thể đã cũ.",
    "من بيانات خريطة يحافظ عليها المجتمع. قد تكون قديمة.",
    "समुदाय द्वारा संचालित मानचित्र डेटा से। यह पुराना हो सकता है।",
    "কমিউনিটি পরিচালিত মানচিত্র ডেটা থেকে। এটি পুরনো হতে পারে।"
  ),
  "resource.unsave": r("Remove from saved", "Quitar de guardados", "取消保存", "Bỏ lưu", "إزالة من المحفوظات", "सहेजे गए से हटाएँ", "সংরক্ষণ থেকে সরান"),

  // ---- Insurance labels -----------------------------------------------------------------
  "insurance.medicaid": r("Medicaid", "Medicaid", "Medicaid", "Medicaid", "Medicaid", "Medicaid", "Medicaid"),
  "insurance.medicare": r("Medicare", "Medicare", "Medicare", "Medicare", "Medicare", "Medicare", "Medicare"),
  "insurance.private": r("Private insurance", "Seguro privado", "商业保险", "Bảo hiểm tư nhân", "تأمين خاص", "निजी बीमा", "বেসরকারি বিমা"),
  "insurance.uninsured": r("No insurance", "Sin seguro", "没有保险", "Không có bảo hiểm", "بدون تأمين", "बिना बीमा", "বিমা ছাড়া"),
  "insurance.sliding-scale": r("Sliding scale", "Tarifa según ingresos", "按收入浮动收费", "Phí theo thu nhập", "رسوم حسب الدخل", "आय के अनुसार शुल्क", "আয় অনুযায়ী ফি"),
  "insurance.free": r("Free", "Gratis", "免费", "Miễn phí", "مجاني", "मुफ़्त", "বিনামূল্যে"),

  // ---- Filters --------------------------------------------------------------------------
  "filter.query": r("What are you looking for?", "¿Qué estás buscando?", "你在找什么？", "Bạn đang tìm gì?", "عمّ تبحث؟", "आप क्या खोज रहे हैं?", "আপনি কী খুঁজছেন?"),
  "filter.queryPlaceholder": r("e.g. anxiety, teen", "p. ej. ansiedad, adolescentes", "例如：焦虑、青少年", "ví dụ: lo âu, thanh thiếu niên", "مثال: قلق، مراهقين", "जैसे: चिंता, किशोर", "যেমন: উদ্বেগ, কিশোর"),
  "filter.queryHint": r(
    "Crisis wording (English only for now) moves the crisis lines to the top.",
    "Las palabras de crisis (solo en inglés por ahora) suben las líneas de crisis al principio.",
    "出现危机用语时（目前仅支持英文），危机热线会排到最前面。",
    "Từ ngữ khủng hoảng (hiện chỉ tiếng Anh) sẽ đưa các đường dây khủng hoảng lên đầu.",
    "عبارات الأزمة (بالإنجليزية فقط حاليًا) تنقل خطوط الأزمات إلى الأعلى.",
    "संकट वाले शब्द (अभी केवल अंग्रेज़ी में) संकट हेल्पलाइनों को सबसे ऊपर ले आते हैं।",
    "সংকটের শব্দ (এখনও শুধু ইংরেজিতে) সংকট হেল্পলাইনকে সবার উপরে নিয়ে আসে।"
  ),
  "filter.unknownNote": r(
    "Listings that do not state a language, insurance or price stay in the results, marked “not stated”.",
    "Los listados que no indican idioma, seguro o precio permanecen en los resultados, marcados como “no indicado”.",
    "未注明语言、保险或价格的条目会保留在结果中，并标为“未注明”。",
    "Các danh sách không ghi ngôn ngữ, bảo hiểm hoặc giá vẫn nằm trong kết quả và được đánh dấu “chưa ghi”.",
    "القوائم التي لا تذكر اللغة أو التأمين أو السعر تبقى في النتائج وتُعلَّم بعبارة «غير مذكور».",
    "जिन सूचियों में भाषा, बीमा या कीमत नहीं दी गई, वे परिणामों में रहती हैं और “जानकारी नहीं” के रूप में दिखाई जाती हैं।",
    "যেসব তালিকায় ভাষা, বিমা বা মূল্য উল্লেখ নেই সেগুলো ফলাফলে থাকে এবং “উল্লেখ নেই” চিহ্নিত হয়।"
  ),

  // ---- Crisis page ----------------------------------------------------------------------
  "crisis.page.title": r("Help is available right now", "Hay ayuda disponible ahora mismo", "现在就有帮助可用", "Sự giúp đỡ có ngay bây giờ", "المساعدة متاحة الآن", "मदद अभी उपलब्ध है", "সাহায্য এখনই পাওয়া যাচ্ছে"),
  "crisis.page.intro": r(
    "You do not have to handle this alone. These services are free and confidential.",
    "No tienes que pasar por esto solo o sola. Estos servicios son gratuitos y confidenciales.",
    "你不必独自面对。这些服务免费且保密。",
    "Bạn không phải một mình đối mặt. Các dịch vụ này miễn phí và bảo mật.",
    "ليس عليك مواجهة هذا وحدك. هذه الخدمات مجانية وسرّية.",
    "आपको यह अकेले नहीं झेलना है। ये सेवाएँ मुफ़्त और गोपनीय हैं।",
    "আপনাকে একা এটা সামলাতে হবে না। এই সেবাগুলো বিনামূল্যে ও গোপনীয়।"
  ),
  "crisis.page.call": r("Call 988", "Llama al 988", "拨打 988", "Gọi 988", "اتصل بـ 988", "988 पर कॉल करें", "988-এ কল করুন"),
  "crisis.page.text": r("Text HOME to 741741", "Envía HOME al 741741", "发送 HOME 到 741741", "Nhắn HOME đến 741741", "أرسل HOME إلى 741741", "741741 पर HOME लिखकर भेजें", "741741-এ HOME লিখে পাঠান"),
  "crisis.page.chat": r("Chat online", "Chatea en línea", "在线聊天", "Trò chuyện trực tuyến", "الدردشة عبر الإنترنت", "ऑनलाइन चैट करें", "অনলাইনে চ্যাট করুন"),
  "crisis.page.veterans": r("Veterans: call 988, then press 1", "Veteranos: llama al 988 y oprime 1", "退伍军人：拨打 988，然后按 1", "Cựu chiến binh: gọi 988, sau đó bấm 1", "المحاربون القدامى: اتصل بـ 988 ثم اضغط 1", "पूर्व सैनिक: 988 पर कॉल करें, फिर 1 दबाएँ", "প্রাক্তন সৈনিক: 988-এ কল করে 1 চাপুন"),
  "crisis.page.spanish": r("Spanish: call 988, then press 2", "Español: llama al 988 y oprime 2", "西班牙语：拨打 988，然后按 2", "Tiếng Tây Ban Nha: gọi 988, sau đó bấm 2", "الإسبانية: اتصل بـ 988 ثم اضغط 2", "स्पेनिश: 988 पर कॉल करें, फिर 2 दबाएँ", "স্প্যানিশ: 988-এ কল করে 2 চাপুন"),
  "crisis.page.emergency": r(
    "In immediate danger? Call 911 (US) or your local emergency number.",
    "¿En peligro inmediato? Llama al 911 (EE. UU.) o a tu número de emergencias local.",
    "有紧急危险？请拨打 911（美国）或当地紧急电话。",
    "Đang gặp nguy hiểm ngay lập tức? Hãy gọi 911 (Hoa Kỳ) hoặc số khẩn cấp tại địa phương.",
    "في خطر فوري؟ اتصل بـ 911 (الولايات المتحدة) أو برقم الطوارئ المحلي.",
    "तत्काल खतरे में हैं? 911 (अमेरिका) या अपने स्थानीय आपातकालीन नंबर पर कॉल करें।",
    "তাৎক্ষণিক বিপদে আছেন? 911 (যুক্তরাষ্ট্র) বা স্থানীয় জরুরি নম্বরে কল করুন।"
  ),
  "crisis.page.elsewhere": r("Outside the United States?", "¿Fuera de Estados Unidos?", "不在美国？", "Ngoài Hoa Kỳ?", "خارج الولايات المتحدة؟", "अमेरिका के बाहर हैं?", "যুক্তরাষ্ট্রের বাইরে?"),
  "crisis.page.elsewhereLink": r(
    "Find a helpline in your country",
    "Encuentra una línea de ayuda en tu país",
    "查找你所在国家的求助热线",
    "Tìm đường dây hỗ trợ ở nước bạn",
    "ابحث عن خط مساعدة في بلدك",
    "अपने देश की हेल्पलाइन खोजें",
    "আপনার দেশের হেল্পলাইন খুঁজুন"
  ),
  "crisis.page.local": r("Find local support", "Buscar apoyo local", "查找本地支持", "Tìm hỗ trợ tại địa phương", "ابحث عن دعم محلي", "स्थानीय सहायता खोजें", "স্থানীয় সহায়তা খুঁজুন"),
  "crisis.page.localIntro": r(
    "Search for counselors, therapists and mental health clinics near you.",
    "Busca consejeros, terapeutas y clínicas de salud mental cerca de ti.",
    "查找你附近的心理咨询师、治疗师和心理健康诊所。",
    "Tìm chuyên viên tư vấn, nhà trị liệu và phòng khám sức khỏe tâm thần gần bạn.",
    "ابحث عن مستشارين ومعالجين نفسيين وعيادات للصحة النفسية بالقرب منك.",
    "अपने पास परामर्शदाता, थेरेपिस्ट और मानसिक स्वास्थ्य क्लिनिक खोजें।",
    "আপনার কাছাকাছি কাউন্সেলর, থেরাপিস্ট এবং মানসিক স্বাস্থ্য ক্লিনিক খুঁজুন।"
  ),
  "crisis.page.safe": r("I am safe now", "Ya estoy a salvo", "我现在安全了", "Bây giờ tôi an toàn", "أنا بأمان الآن", "मैं अब सुरक्षित हूँ", "আমি এখন নিরাপদ"),
  "crisis.page.checked": r(
    "Crisis line details last checked {date}.",
    "Datos de las líneas de crisis verificados por última vez el {date}.",
    "危机热线信息最近核对于 {date}。",
    "Thông tin đường dây khủng hoảng được kiểm tra lần cuối vào {date}.",
    "آخر تحقق من بيانات خطوط الأزمات في {date}.",
    "संकट हेल्पलाइन की जानकारी आखिरी बार {date} को जाँची गई।",
    "সংকট হেল্পলাইনের তথ্য সর্বশেষ {date} তারিখে যাচাই করা হয়েছে।"
  ),

  // ---- Check-in -------------------------------------------------------------------------
  "checkin.disclaimer": r(
    "A personal log, not a screening or a diagnosis.",
    "Un registro personal, no una evaluación ni un diagnóstico.",
    "这只是个人记录，不是筛查或诊断。",
    "Chỉ là nhật ký cá nhân, không phải sàng lọc hay chẩn đoán.",
    "سجل شخصي، وليس فحصًا أو تشخيصًا.",
    "यह एक निजी रिकॉर्ड है, कोई जाँच या निदान नहीं।",
    "এটি একটি ব্যক্তিগত নোট, কোনো স্ক্রিনিং বা রোগনির্ণয় নয়।"
  ),
  "checkin.scale": r("1 = very low, 10 = very good", "1 = muy mal, 10 = muy bien", "1 = 非常低落，10 = 非常好", "1 = rất tệ, 10 = rất tốt", "1 = سيئ جدًا، 10 = جيد جدًا", "1 = बहुत खराब, 10 = बहुत अच्छा", "১ = খুব খারাপ, ১০ = খুব ভালো"),
  "checkin.delete": r("Delete", "Eliminar", "删除", "Xóa", "حذف", "हटाएँ", "মুছুন"),
  "checkin.clearAll": r("Delete all my data on this device", "Eliminar todos mis datos de este dispositivo", "删除我在这台设备上的所有数据", "Xóa toàn bộ dữ liệu của tôi trên thiết bị này", "حذف كل بياناتي على هذا الجهاز", "इस डिवाइस से मेरा सारा डेटा हटाएँ", "এই ডিভাইস থেকে আমার সব ডেটা মুছুন"),
  "checkin.confirmClear": r(
    "Delete every saved check-in and saved resource from this browser? This cannot be undone.",
    "¿Eliminar todos los registros y recursos guardados de este navegador? No se puede deshacer.",
    "要删除此浏览器中所有已保存的记录和资源吗？此操作无法撤销。",
    "Xóa mọi bản ghi và nguồn hỗ trợ đã lưu khỏi trình duyệt này? Không thể hoàn tác.",
    "هل تريد حذف كل التسجيلات والموارد المحفوظة من هذا المتصفح؟ لا يمكن التراجع عن ذلك.",
    "इस ब्राउज़र से सभी सहेजे गए रिकॉर्ड और संसाधन हटाएँ? इसे वापस नहीं किया जा सकता।",
    "এই ব্রাউজার থেকে সব সংরক্ষিত রেকর্ড ও সম্পদ মুছবেন? এটি ফেরানো যাবে না।"
  ),
  "checkin.trendUnknown": r("Not enough check-ins yet", "Aún no hay suficientes registros", "记录还不够多", "Chưa đủ bản ghi", "لا توجد تسجيلات كافية بعد", "अभी पर्याप्त रिकॉर्ड नहीं हैं", "এখনও যথেষ্ট রেকর্ড নেই"),
  "checkin.trendNote": r(
    "Compares your recent average with your earlier one. Not a clinical measure.",
    "Compara tu promedio reciente con el anterior. No es una medida clínica.",
    "将你近期的平均值与之前的平均值作比较。并非临床指标。",
    "So sánh mức trung bình gần đây với mức trước đó. Không phải thước đo lâm sàng.",
    "يقارن متوسطك الأخير بمتوسطك السابق. وليس مقياسًا سريريًا.",
    "आपके हाल के औसत की तुलना पहले के औसत से करता है। यह कोई चिकित्सीय माप नहीं है।",
    "আপনার সাম্প্রতিক গড়কে আগের গড়ের সঙ্গে তুলনা করে। এটি চিকিৎসাগত মাপ নয়।"
  ),
  "checkin.savedHere": r("Saved on this device only", "Guardado solo en este dispositivo", "仅保存在这台设备上", "Chỉ lưu trên thiết bị này", "محفوظ على هذا الجهاز فقط", "केवल इसी डिवाइस पर सहेजा गया", "শুধু এই ডিভাইসে সংরক্ষিত"),

  // ---- Footer ---------------------------------------------------------------------------
  "footer.explore": r("Explore", "Explorar", "浏览", "Khám phá", "استكشف", "देखें", "ঘুরে দেখুন"),
  "footer.sourcesTitle": r("Data sources", "Fuentes de datos", "数据来源", "Nguồn dữ liệu", "مصادر البيانات", "डेटा स्रोत", "ডেটার উৎস"),
  "footer.sourceOsm": r(
    "Local listings: OpenStreetMap contributors (ODbL)",
    "Listados locales: colaboradores de OpenStreetMap (ODbL)",
    "本地条目：OpenStreetMap 贡献者 (ODbL)",
    "Danh sách địa phương: những người đóng góp OpenStreetMap (ODbL)",
    "القوائم المحلية: مساهمو OpenStreetMap (ODbL)",
    "स्थानीय सूचियाँ: OpenStreetMap योगदानकर्ता (ODbL)",
    "স্থানীয় তালিকা: OpenStreetMap অবদানকারীগণ (ODbL)"
  ),
  "footer.sourceCrisis": r(
    "Crisis lines: 988 Suicide & Crisis Lifeline and Crisis Text Line",
    "Líneas de crisis: 988 Suicide & Crisis Lifeline y Crisis Text Line",
    "危机热线：988 Suicide & Crisis Lifeline 与 Crisis Text Line",
    "Đường dây khủng hoảng: 988 Suicide & Crisis Lifeline và Crisis Text Line",
    "خطوط الأزمات: 988 Suicide & Crisis Lifeline وCrisis Text Line",
    "संकट हेल्पलाइन: 988 Suicide & Crisis Lifeline और Crisis Text Line",
    "সংকট হেল্পলাইন: 988 Suicide & Crisis Lifeline ও Crisis Text Line"
  ),
  "footer.sourcePlaces": r(
    "Place search: Nominatim (OpenStreetMap)",
    "Búsqueda de lugares: Nominatim (OpenStreetMap)",
    "地点搜索：Nominatim (OpenStreetMap)",
    "Tìm địa điểm: Nominatim (OpenStreetMap)",
    "البحث عن الأماكن: Nominatim (OpenStreetMap)",
    "जगह की खोज: Nominatim (OpenStreetMap)",
    "জায়গা খোঁজা: Nominatim (OpenStreetMap)"
  ),
};
