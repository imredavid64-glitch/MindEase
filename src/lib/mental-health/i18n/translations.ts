/**
 * Multi-language translations for MindEase.
 *
 * Supported languages: EN, ES, ZH, VI, AR, HI, BN
 *
 * Translation keys follow the pattern: section.key
 * All strings must be present in every language (fallback to English).
 *
 * Source: HHS Language Access Plan for mental health services
 * https://www.hhs.gov/civil-rights/for-individuals/special-topics/limited-english-proficiency/index.html
 */

export type LanguageCode = "en" | "es" | "zh" | "vi" | "ar" | "hi" | "bn";

export const SUPPORTED_LANGUAGES: LanguageCode[] = ["en", "es", "zh", "vi", "ar", "hi", "bn"];

export const LANGUAGE_NAMES: Record<LanguageCode, string> = {
  en: "English",
  es: "Español",
  zh: "中文",
  vi: "Tiếng Việt",
  ar: "العربية",
  hi: "हिन्दी",
  bn: "বাংলা",
};

export const LANGUAGE_DIRECTIONS: Record<LanguageCode, "ltr" | "rtl"> = {
  en: "ltr",
  es: "ltr",
  zh: "ltr",
  vi: "ltr",
  ar: "rtl",
  hi: "ltr",
  bn: "ltr",
};

type TranslationMap = Record<string, Record<LanguageCode, string>>;

export const TRANSLATIONS: TranslationMap = {
  // App-level
  "app.name": {
    en: "MindEase",
    es: "MindEase",
    zh: "MindEase",
    vi: "MindEase",
    ar: "MindEase",
    hi: "MindEase",
    bn: "MindEase",
  },
  "app.tagline": {
    en: "Find mental health resources near you",
    es: "Encuentra recursos de salud mental cerca de ti",
    zh: "找到你附近的心理健康资源",
    vi: "Tìm tài nguyên sức khỏe tâm thần gần bạn",
    ar: "ابحث عن موارد الصحة النفسية بالقرب منك",
    hi: "अपने आस-पास मानसिक स्वास्थ्य संसाधन खोजें",
    bn: "আপনার কাছের মানসিক স্বাস্থ্য সংস্থান খুঁজুন",
  },
  "app.description": {
    en: "A multilingual navigator for youth mental health resources, crisis support, and community care.",
    es: "Un navegador multilingüe para recursos de salud mental juvenil, apoyo en crisis y atención comunitaria.",
    zh: "一个为青少年心理健康资源、危机支持和社区护理服务的多语言导航器。",
    vi: "Trình điều hướng đa ngôn ngữ cho tài nguyên sức khỏe tâm thần thanh thiếu niên, hỗ trợ khủng hoảng và chăm sóc cộng đồng.",
    ar: "متصفح متعدد اللغات لموارد الصحة النفسية للشباب والدعم في الأزمات والرعاية المجتمعية.",
    hi: "युवा मानसिक स्वास्थ्य संसाधनों, संकट सहायता और सामुदायिक देखभाल के लिए बहुभाषी नेविगेटर।",
    bn: "যুব মানসিক স্বাস্থ্য সম্পদ, সংকট সহায়তা এবং সম্প্রদায় যত্নের জন্য একটি বহুভাষিক নেভিগেটর।",
  },

  // Navigation
  "nav.home": {
    en: "Home",
    es: "Inicio",
    zh: "首页",
    vi: "Trang chủ",
    ar: "الرئيسية",
    hi: "होम",
    bn: "হোম",
  },
  "nav.search": {
    en: "Find Resources",
    es: "Buscar Recursos",
    zh: "查找资源",
    vi: "Tìm Tài Nguyên",
    ar: "البحث عن موارد",
    hi: "संसाधन खोजें",
    bn: "সংস্থান খুঁজুন",
  },
  "nav.crisis": {
    en: "Crisis Help",
    es: "Ayuda en Crisis",
    zh: "危机求助",
    vi: "Hỗ Trợ Khủng Hoảng",
    ar: "مساعدة في الأزمات",
    hi: "संकट सहायता",
    bn: "সংকট সহায়তা",
  },
  "nav.checkin": {
    en: "Mood Check-in",
    es: "Registro de Ánimo",
    zh: "情绪签到",
    vi: "Kiểm Tra Tâm Trạng",
    ar: "تسجيل المزاج",
    hi: "मूड चेक-इन",
    bn: "মুড চেক-ইন",
  },
  "nav.language": {
    en: "Language",
    es: "Idioma",
    zh: "语言",
    vi: "Ngôn ngữ",
    ar: "اللغة",
    hi: "भाषा",
    bn: "ভাষা",
  },

  // Crisis banner
  "crisis.banner.title": {
    en: "In crisis? Help is available now.",
    es: "¿En crisis? Hay ayuda disponible ahora.",
    zh: "处于危机中？现在就有帮助。",
    vi: "Trong khủng hoảng? Trợ giúp có sẵn ngay.",
    ar: "في أزمة؟ هناك مساعدة متاحة الآن.",
    hi: "संकट में? अभी मदद उपलब्ध है।",
    bn: "সংকটে? এখনই সাহায্য উপলব্ধ।",
  },
  "crisis.banner.call": {
    en: "Call or text 988",
    es: "Llame o envíe texto al 988",
    zh: "致电或短信 988",
    vi: "Gọi hoặc nhắn tin 988",
    ar: "اتصل أو أرسل رسالة نصية إلى 988",
    hi: "988 पर कॉल या टेक्स्ट करें",
    bn: "988-এ কল বা টেক্সট করুন",
  },
  "crisis.banner.text": {
    en: "Text HOME to 741741",
    es: "Envíe HOME al 741741",
    zh: "发送 HOME 到 741741",
    vi: "Nhắn HOME đến 741741",
    ar: "أرسل HOME إلى 741741",
    hi: "741741 पर HOME भेजें",
    bn: "741741-এ HOME পাঠান",
  },
  "crisis.banner.chat": {
    en: "Chat at 988lifeline.org",
    es: "Chatea en 988lifeline.org",
    zh: "在 988lifeline.org 聊天",
    vi: "Trò chuyện tại 988lifeline.org",
    ar: "الدردشة على 988lifeline.org",
    hi: "988lifeline.org पर चैट करें",
    bn: "988lifeline.org-এ চ্যাট করুন",
  },

  // Search page
  "search.title": {
    en: "Find Mental Health Resources",
    es: "Buscar Recursos de Salud Mental",
    zh: "查找心理健康资源",
    vi: "Tìm Tài Nguyên Sức Khỏe Tâm Thần",
    ar: "البحث عن موارد الصحة النفسية",
    hi: "मानसिक स्वास्थ्य संसाधन खोजें",
    bn: "মানসিক স্বাস্থ্য সংস্থান খুঁজুন",
  },
  "search.subtitle": {
    en: "Enter your location to find counselors, clinics, peer support, and more near you.",
    es: "Ingresa tu ubicación para encontrar consejeros, clínicas, apoyo entre pares y más cerca de ti.",
    zh: "输入您的位置，找到附近的咨询师、诊所、同伴支持等。",
    vi: "Nhập vị trí của bạn để tìm tư vấn viên, phòng khám, hỗ trợ đồng đẳng và hơn thế nữa gần bạn.",
    ar: "أدخل موقعك للعثور على مستشارين وعيادات ودعم الأقران والمزيد بالقرب منك.",
    hi: "अपना स्थान दर्ज करें और अपने आस-पास परामर्शदाता, क्लिनिक, समवयस्क समर्थन और बहुत कुछ खोजें।",
    bn: "আপনার অবস্থান লিখুন এবং আপনার কাছাকাছি কাউন্সেলর, ক্লিনিক, সমবয়সী সহায়তা এবং আরও অনেক কিছু খুঁজুন।",
  },
  "search.location": {
    en: "Your location (city or zip code)",
    es: "Tu ubicación (ciudad o código postal)",
    zh: "您的位置（城市或邮编）",
    vi: "Vị trí của bạn (thành phố hoặc mã bưu điện)",
    ar: "موقعك (مدينة أو رمز بريدي)",
    hi: "आपका स्थान (शहर या ज़िप कोड)",
    bn: "আপনার অবস্থান (শহর বা জিপ কোড)",
  },
  "search.radius": {
    en: "Search radius (km)",
    es: "Radio de búsqueda (km)",
    zh: "搜索半径（公里）",
    vi: "Bán kính tìm kiếm (km)",
    ar: "نطاق البحث (كم)",
    hi: "खोज त्रिज्या (किमी)",
    bn: "অনুসন্ধান ব্যাসার্ধ (কিমি)",
  },
  "search.filters": {
    en: "Filters",
    es: "Filtros",
    zh: "筛选",
    vi: "Bộ Lọc",
    ar: "المرشحات",
    hi: "फ़िल्टर",
    bn: "ফিল্টার",
  },
  "search.results": {
    en: "Results",
    es: "Resultados",
    zh: "结果",
    vi: "Kết Quả",
    ar: "النتائج",
    hi: "परिणाम",
    bn: "ফলাফল",
  },
  "search.noResults": {
    en: "No resources found in this area. Try expanding your search radius or removing filters.",
    es: "No se encontraron recursos en esta área. Intenta ampliar el radio de búsqueda o quitar filtros.",
    zh: "此区域未找到资源。请尝试扩大搜索半径或移除筛选条件。",
    vi: "Không tìm thấy tài nguyên trong khu vực này. Hãy thử mở rộng bán kính tìm kiếm hoặc bỏ bộ lọc.",
    ar: "لم يتم العثور على موارد في هذه المنطقة. حاول توسيع نطاق البحث أو إزالة المرشحات.",
    hi: "इस क्षेत्र में कोई संसाधन नहीं मिला। खोज त्रिज्या बढ़ाने या फ़िल्टर हटाने का प्रयास करें।",
    bn: "এই এলাকায় কোনো সংস্থান পাওয়া যায়নি। আপনার অনুসন্ধান ব্যাসার্ধ বাড়ানো বা ফিল্টার সরানোর চেষ্টা করুন।",
  },
  "search.loading": {
    en: "Searching for resources...",
    es: "Buscando recursos...",
    zh: "正在搜索资源...",
    vi: "Đang tìm kiếm tài nguyên...",
    ar: "جارٍ البحث عن الموارد...",
    hi: "संसाधन खोजे जा रहे हैं...",
    bn: "সংস্থান খোঁজা হচ্ছে...",
  },
  "search.error": {
    en: "Something went wrong. Please try again.",
    es: "Algo salió mal. Por favor, inténtalo de nuevo.",
    zh: "出了点问题。请再试一次。",
    vi: "Đã xảy ra lỗi. Vui lòng thử lại.",
    ar: "حدث خطأ ما. يرجى المحاولة مرة أخرى.",
    hi: "कुछ गलत हो गया। कृपया पुनः प्रयास करें।",
    bn: "কিছু ভুল হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।",
  },

  // Resource types
  "resource.type.crisis-line": {
    en: "Crisis Line",
    es: "Línea de Crisis",
    zh: "危机热线",
    vi: "Đường Dây Khủng Hoảng",
    ar: "خط الأزمات",
    hi: "संकट लाइन",
    bn: "সংকট লাইন",
  },
  "resource.type.counselor": {
    en: "Counselor/Therapist",
    es: "Consejero/Terapeuta",
    zh: "咨询师/治疗师",
    vi: "Tư Vấn Viên/Trị Liệu Sư",
    ar: "مستشار/معالج",
    hi: "परामर्शदाता/थेरेपिस्ट",
    bn: "কাউন্সেলর/থেরাপিস্ট",
  },
  "resource.type.clinic": {
    en: "Clinic",
    es: "Clínica",
    zh: "诊所",
    vi: "Phòng Khám",
    ar: "عيادة",
    hi: "क्लिनिक",
    bn: "ক্লিনিক",
  },
  "resource.type.peer-group": {
    en: "Peer Support Group",
    es: "Grupo de Apoyo entre Pares",
    zh: "同伴支持小组",
    vi: "Nhóm Hỗ Trợ Đồng Đẳng",
    ar: "مجموعة دعم الأقران",
    hi: "समवयस्क सहायता समूह",
    bn: "সমবয়সী সহায়তা গ্রুপ",
  },
  "resource.type.hospital": {
    en: "Hospital / ER",
    es: "Hospital / Urgencias",
    zh: "医院 / 急诊室",
    vi: "Bệnh Viện / Cấp Cứu",
    ar: "مستشفى / طوارئ",
    hi: "अस्पताल / इमरजेंसी",
    bn: "হাসপাতাল / জরুরি",
  },
  "resource.type.school-counselor": {
    en: "School Counselor",
    es: "Consejero Escolar",
    zh: "学校咨询师",
    vi: "Tư Vấn Viên Trường Học",
    ar: "مستشار مدرسي",
    hi: "स्कूल परामर्शदाता",
    bn: "স্কুল কাউন্সেলর",
  },
  "resource.type.telehealth": {
    en: "Telehealth",
    es: "Telesalud",
    zh: "远程医疗",
    vi: "Chăm Sóc Từ Xa",
    ar: "الصحة عن بعد",
    hi: "टेलीहेल्थ",
    bn: "টেলিহেল্থ",
  },

  // Resource card
  "resource.distance": {
    en: "km away",
    es: "km de distancia",
    zh: "公里远",
    vi: "km cách đây",
    ar: "كم بعيدا",
    hi: "किमी दूर",
    bn: "কিমি দূরে",
  },
  "resource.acceptingNew": {
    en: "Accepting new patients",
    es: "Aceptando nuevos pacientes",
    zh: "接受新病人",
    vi: "Đang nhận bệnh nhân mới",
    ar: "يقبل مرضى جدد",
    hi: "नए मरीज़ स्वीकार कर रहा है",
    bn: "নতুন রোগী গ্রহণ করছে",
  },
  "resource.notAccepting": {
    en: "Not accepting new patients",
    es: "No acepta nuevos pacientes",
    zh: "不接受新病人",
    vi: "Không nhận bệnh nhân mới",
    ar: "لا يقبل مرضى جدد",
    hi: "नए मरीज़ नहीं ले रहा",
    bn: "নতুন রোগী গ্রহণ করছে না",
  },
  "resource.virtual": {
    en: "Virtual",
    es: "Virtual",
    zh: "虚拟",
    vi: "Trực Tuyến",
    ar: "افتراضي",
    hi: "वर्चुअल",
    bn: "ভার্চুয়াল",
  },
  "resource.inPerson": {
    en: "In-person",
    es: "Presencial",
    zh: "线下",
    vi: "Tại Chỗ",
    ar: "حضوري",
    hi: "व्यक्तिगत",
    bn: "সশরীরে",
  },
  "resource.languages": {
    en: "Languages",
    es: "Idiomas",
    zh: "语言",
    vi: "Ngôn Ngữ",
    ar: "اللغات",
    hi: "भाषाएँ",
    bn: "ভাষা",
  },
  "resource.insurance": {
    en: "Insurance",
    es: "Seguro",
    zh: "保险",
    vi: "Bảo Hiểm",
    ar: "التأمين",
    hi: "बीमा",
    bn: "বীমা",
  },
  "resource.hours": {
    en: "Hours",
    es: "Horario",
    zh: "时间",
    vi: "Giờ",
    ar: "ساعات",
    hi: "समय",
    bn: "সময়",
  },
  "resource.phone": {
    en: "Phone",
    es: "Teléfono",
    zh: "电话",
    vi: "Điện Thoại",
    ar: "هاتف",
    hi: "फ़ोन",
    bn: "ফোন",
  },
  "resource.website": {
    en: "Website",
    es: "Sitio web",
    zh: "网站",
    vi: "Trang Web",
    ar: "موقع إلكتروني",
    hi: "वेबसाइट",
    bn: "ওয়েবসাইট",
  },
  "resource.source": {
    en: "Source",
    es: "Fuente",
    zh: "来源",
    vi: "Nguồn",
    ar: "المصدر",
    hi: "स्रोत",
    bn: "উৎস",
  },
  "resource.directions": {
    en: "Get Directions",
    es: "Obtener Direcciones",
    zh: "获取路线",
    vi: "Nhận Chỉ Dẫn",
    ar: "الحصول على الاتجاهات",
    hi: "दिशा-निर्देश प्राप्त करें",
    bn: "দিকনির্দেশ পান",
  },
  "resource.call": {
    en: "Call",
    es: "Llamar",
    zh: "致电",
    vi: "Gọi",
    ar: "اتصل",
    hi: "कॉल करें",
    bn: "কল করুন",
  },
  "resource.save": {
    en: "Save",
    es: "Guardar",
    zh: "保存",
    vi: "Lưu",
    ar: "حفظ",
    hi: "सहेजें",
    bn: "সংরক্ষণ",
  },
  "resource.saved": {
    en: "Saved",
    es: "Guardado",
    zh: "已保存",
    vi: "Đã Lưu",
    ar: "تم الحفظ",
    hi: "सहेजा गया",
    bn: "সংরক্ষিত",
  },
  "resource.print": {
    en: "Print Crisis Card",
    es: "Imprimir Tarjeta de Crisis",
    zh: "打印危机卡片",
    vi: "In Thẻ Khủng Hoảng",
    ar: "طباعة بطاقة الأزمات",
    hi: "संकट कार्ड प्रिंट करें",
    bn: "সংকট কার্ড প্রিন্ট করুন",
  },

  // Mood check-in
  "checkin.title": {
    en: "Mood Check-in",
    es: "Registro de Ánimo",
    zh: "情绪签到",
    vi: "Kiểm Tra Tâm Trạng",
    ar: "تسجيل المزاج",
    hi: "मूड चेक-इन",
    bn: "মুড চেক-ইন",
  },
  "checkin.subtitle": {
    en: "Track your mood over time. Private — stays on your device only.",
    es: "Registra tu estado de ánimo con el tiempo. Privado — solo queda en tu dispositivo.",
    zh: "追踪你的情绪随时间变化。私人 — 仅保留在您的设备上。",
    vi: "Theo dõi tâm trạng của bạn theo thời gian. Riêng tư — chỉ lưu trên thiết bị của bạn.",
    ar: "تتبع مزاجك بمرور الوقت. خاص — يبقى على جهازك فقط.",
    hi: "समय के साथ अपना मूड ट्रैक करें। निजी — केवल आपके डिवाइस पर रहता है।",
    bn: "সময়ের সাথে আপনার মুড ট্র্যাক করুন। ব্যক্তিগত — শুধুমাত্র আপনার ডিভাইসে থাকে।",
  },
  "checkin.rating": {
    en: "How are you feeling today? (1-10)",
    es: "¿Cómo te sientes hoy? (1-10)",
    zh: "今天感觉怎么样？(1-10)",
    vi: "Hôm nay bạn cảm thấy thế nào? (1-10)",
    ar: "كيف تشعر اليوم؟ (1-10)",
    hi: "आज आप कैसा महसूस कर रहे हैं? (1-10)",
    bn: "আজ আপনি কেমন অনুভব করছেন? (1-10)",
  },
  "checkin.notes": {
    en: "Notes (optional)",
    es: "Notas (opcional)",
    zh: "备注（可选）",
    vi: "Ghi Chú (tùy chọn)",
    ar: "ملاحظات (اختياري)",
    hi: "नोट्स (वैकल्पिक)",
    bn: "নোট (ঐচ্ছিক)",
  },
  "checkin.save": {
    en: "Save Check-in",
    es: "Guardar Registro",
    zh: "保存签到",
    vi: "Lưu Kiểm Tra",
    ar: "حفظ التسجيل",
    hi: "चेक-इन सहेजें",
    bn: "চেক-ইন সংরক্ষণ",
  },
  "checkin.history": {
    en: "Your History",
    es: "Tu Historial",
    zh: "您的历史",
    vi: "Lịch Sử Của Bạn",
    ar: "سجلّك",
    hi: "आपका इतिहास",
    bn: "আপনার ইতিহাস",
  },
  "checkin.average": {
    en: "Average mood",
    es: "Estado de ánimo promedio",
    zh: "平均情绪",
    vi: "Tâm trạng trung bình",
    ar: "متوسط المزاج",
    hi: "औसत मूड",
    bn: "গড় মুড",
  },
  "checkin.trend": {
    en: "Trend",
    es: "Tendencia",
    zh: "趋势",
    vi: "Xu Hướng",
    ar: "الاتجاه",
    hi: "प्रवृत्ति",
    bn: "প্রবণতা",
  },
  "checkin.improving": {
    en: "Improving",
    es: "Mejorando",
    zh: "改善中",
    vi: "Đang Cải Thiện",
    ar: "يتحسن",
    hi: "सुधार हो रहा है",
    bn: "উন্নতি হচ্ছে",
  },
  "checkin.declining": {
    en: "Declining",
    es: "Empeorando",
    zh: "下降中",
    vi: "Đang Giảm",
    ar: "في تراجع",
    hi: "गिर रहा है",
    bn: "কমছে",
  },
  "checkin.stable": {
    en: "Stable",
    es: "Estable",
    zh: "稳定",
    vi: "Ổn Định",
    ar: "مستقر",
    hi: "स्थिर",
    bn: "স্থিতিশীল",
  },
  "checkin.noData": {
    en: "No check-ins yet. Start tracking your mood today.",
    es: "Aún no hay registros. Empieza a registrar tu estado de ánimo hoy.",
    zh: "尚无签到。今天开始追踪你的情绪。",
    vi: "Chưa có kiểm tra nào. Bắt đầu theo dõi tâm trạng của bạn hôm nay.",
    ar: "لا توجد تسجيلات بعد. ابدأ بتتبع مزاجك اليوم.",
    hi: "अभी तक कोई चेक-इन नहीं। आज अपना मूड ट्रैक करना शुरू करें।",
    bn: "এখনও কোনো চেক-ইন নেই। আজ থেকে আপনার মুড ট্র্যাক করা শুরু করুন।",
  },
  "checkin.crisisPrompt": {
    en: "If you're struggling, please reach out. Help is available 24/7.",
    es: "Si estás luchando, por favor comunícate. La ayuda está disponible 24/7.",
    zh: "如果你正在挣扎，请联系帮助。24/7有帮助可用。",
    vi: "Nếu bạn đang gặp khó khăn, vui lòng liên hệ. Trợ giúp có sẵn 24/7.",
    ar: "إذا كنت تواجه صعوبة، يرجى التواصل. المساعدة متاحة 24/7.",
    hi: "यदि आप संघर्ष कर रहे हैं, तो कृपया संपर्क करें। 24/7 मदद उपलब्ध है।",
    bn: "আপনি যদি সংগ্রাম করছেন, অনুগ্রহ করে যোগাযোগ করুন। 24/7 সাহায্য উপলব্ধ।",
  },

  // Filters
  "filter.types": {
    en: "Resource Type",
    es: "Tipo de Recurso",
    zh: "资源类型",
    vi: "Loại Tài Nguyên",
    ar: "نوع المورد",
    hi: "संसाधन प्रकार",
    bn: "সংস্থানের ধরন",
  },
  "filter.languages": {
    en: "Languages",
    es: "Idiomas",
    zh: "语言",
    vi: "Ngôn Ngữ",
    ar: "اللغات",
    hi: "भाषाएँ",
    bn: "ভাষা",
  },
  "filter.insurance": {
    en: "Insurance",
    es: "Seguro",
    zh: "保险",
    vi: "Bảo Hiểm",
    ar: "التأمين",
    hi: "बीमा",
    bn: "বীমা",
  },
  "filter.virtualOnly": {
    en: "Virtual only",
    es: "Solo virtual",
    zh: "仅虚拟",
    vi: "Chỉ trực tuyến",
    ar: "افتراضي فقط",
    hi: "केवल वर्चुअल",
    bn: "শুধু ভার্চুয়াল",
  },
  "filter.acceptingNewOnly": {
    en: "Accepting new patients only",
    es: "Solo aceptando nuevos pacientes",
    zh: "仅接受新病人",
    vi: "Chỉ nhận bệnh nhân mới",
    ar: "يقبل مرضى جدد فقط",
    hi: "केवल नए मरीज़ स्वीकार",
    bn: "শুধু নতুন রোগী গ্রহণ",
  },
  "filter.maxDistance": {
    en: "Max distance (km)",
    es: "Distancia máxima (km)",
    zh: "最大距离（公里）",
    vi: "Khoảng cách tối đa (km)",
    ar: "الحد الأقصى للمسافة (كم)",
    hi: "अधिकतम दूरी (किमी)",
    bn: "সর্বোচ্চ দূরত্ব (কিমি)",
  },
  "filter.apply": {
    en: "Apply Filters",
    es: "Aplicar Filtros",
    zh: "应用筛选",
    vi: "Áp Dụng Bộ Lọc",
    ar: "تطبيق المرشحات",
    hi: "फ़िल्टर लागू करें",
    bn: "ফিল্টার প্রয়োগ করুন",
  },
  "filter.clear": {
    en: "Clear All",
    es: "Limpiar Todo",
    zh: "清除全部",
    vi: "Xóa Tất Cả",
    ar: "مسح الكل",
    hi: "सभी साफ़ करें",
    bn: "সব সাফ করুন",
  },

  // Footer
  "footer.disclaimer": {
    en: "MindEase is a resource navigator, not a medical service. Always call 911 for emergencies.",
    es: "MindEase es un navegador de recursos, no un servicio médico. Llame al 911 en emergencias.",
    zh: "MindEase 是资源导航器，不是医疗服务。紧急情况请拨打 911。",
    vi: "MindEase là trình điều hướng tài nguyên, không phải dịch vụ y tế. Luôn gọi 911 trong trường hợp khẩn cấp.",
    ar: "MindEase هو متصفح موارد، وليس خدمة طبية. اتصل بـ 911 في حالات الطوارئ.",
    hi: "MindEase एक संसाधन नेविगेटर है, चिकित्सा सेवा नहीं। आपात स्थिति में 911 पर कॉल करें।",
    bn: "MindEase একটি সংস্থান নেভিগেটর, চিকিৎসা সেবা নয়। জরুরি অবস্থায় 911 কল করুন।",
  },
  "footer.sources": {
    en: "Data sources: SAMHSA, 988 Lifeline, Crisis Text Line, Psychology Today, OpenStreetMap, HRSA, NAMI",
    es: "Fuentes de datos: SAMHSA, Línea 988, Línea de Texto de Crisis, Psychology Today, OpenStreetMap, HRSA, NAMI",
    zh: "数据来源：SAMHSA、988 Lifeline、Crisis Text Line、Psychology Today、OpenStreetMap、HRSA、NAMI",
    vi: "Nguồn dữ liệu: SAMHSA, 988 Lifeline, Crisis Text Line, Psychology Today, OpenStreetMap, HRSA, NAMI",
    ar: "مصادر البيانات: SAMHSA, 988 Lifeline, Crisis Text Line, Psychology Today, OpenStreetMap, HRSA, NAMI",
    hi: "डेटा स्रोत: SAMHSA, 988 Lifeline, Crisis Text Line, Psychology Today, OpenStreetMap, HRSA, NAMI",
    bn: "ডেটা উৎস: SAMHSA, 988 Lifeline, Crisis Text Line, Psychology Today, OpenStreetMap, HRSA, NAMI",
  },
  "footer.license": {
    en: "Open source under MIT License.",
    es: "Código abierto bajo Licencia MIT.",
    zh: "基于 MIT 许可证开源。",
    vi: "Mã nguồn mở theo Giấy phép MIT.",
    ar: "مصدر مفتوح بموجب ترخيص MIT.",
    hi: "MIT लाइसेंस के तहत ओपन सोर्स।",
    bn: "MIT লাইসেন্সের অধীনে ওপেন সোর্স।",
  },
};

/**
 * Get a translation for a key in a given language.
 * Falls back to English if not found.
 */
export function t(key: string, lang: LanguageCode = "en"): string {
  const entry = TRANSLATIONS[key];
  if (!entry) return key;
  return entry[lang] || entry.en || key;
}

/**
 * Get all translations for a language.
 */
export function getTranslations(lang: LanguageCode): Record<string, string> {
  const result: Record<string, string> = {};
  for (const key of Object.keys(TRANSLATIONS)) {
    result[key] = t(key, lang);
  }
  return result;
}

/**
 * Check if a language is supported.
 */
export function isSupportedLanguage(lang: string): lang is LanguageCode {
  return SUPPORTED_LANGUAGES.includes(lang as LanguageCode);
}