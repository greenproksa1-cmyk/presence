/**
 * Copy for the Saudi Menu Workshop chef registration.
 *
 * Kept next to the feature instead of the shared dictionary so the visitor
 * dictionary (typed and complete) is not touched by this patch. Pure data:
 * safe to import from client and server components.
 */

export const CHEF_SPECIALTY_KEYS = [
  "EXECUTIVE_CHEF",
  "SOUS_CHEF",
  "STATION_CHEF",
  "COOK",
  "CENTRAL_KITCHEN_SUPERVISOR",
  "CULINARY_TRAINER",
  "OTHER",
] as const;

export type ChefSpecialtyKey = (typeof CHEF_SPECIALTY_KEYS)[number];

export const chefSpecialtyLabels: Record<"ar" | "en", Record<ChefSpecialtyKey, string>> = {
  ar: {
    EXECUTIVE_CHEF: "شيف تنفيذي",
    SOUS_CHEF: "سوت شيف",
    STATION_CHEF: "شيف مطبخ بارد/حار",
    COOK: "طباخ",
    CENTRAL_KITCHEN_SUPERVISOR: "مسؤول مطبخ مركزي",
    CULINARY_TRAINER: "مدرب طهي",
    OTHER: "أخرى",
  },
  en: {
    EXECUTIVE_CHEF: "Executive chef",
    SOUS_CHEF: "Sous chef",
    STATION_CHEF: "Cold/hot kitchen chef",
    COOK: "Cook",
    CENTRAL_KITCHEN_SUPERVISOR: "Central kitchen supervisor",
    CULINARY_TRAINER: "Culinary trainer",
    OTHER: "Other",
  },
};

export interface ChefCopy {
  nav: string;
  adminNav: string;
  eyebrow: string;
  title: string;
  description: string;
  workshopName: string;
  formHeading: string;
  requiredHint: string;
  personalSection: string;
  workSection: string;
  fullName: string;
  fullNamePlaceholder: string;
  phone: string;
  phonePlaceholder: string;
  phoneHint: string;
  email: string;
  emailPlaceholder: string;
  company: string;
  companyPlaceholder: string;
  origin: string;
  originPlaceholder: string;
  originHint: string;
  specialty: string;
  specialtyPlaceholder: string;
  consent: string;
  privacyLink: string;
  submit: string;
  submitting: string;
  secureNote: string;
  visitorLink: string;
  pageNote: string;
  cardTitle: string;
  cardSubtitle: string;
  cardBadge: string;
  cardNote: string;
  chefNumber: string;
  date: string;
  hours: string;
  venue: string;
  status: string;
  confirmed: string;
  cancelled: string;
  phoneLabel: string;
  emailLabel: string;
  originLabel: string;
  specialtyLabel: string;
  issuedAt: string;
  scanHint: string;
  successTitle: string;
  successDescription: string;
  viewCard: string;
  saveHint: string;
  registerAnother: string;
  notFoundTitle: string;
  notFoundBody: string;
  backToForum: string;
  copyNumber: string;
  copied: string;
  print: string;
  downloadPdf: string;
  generatingPdf: string;
  pdfError: string;
  shareWhatsApp: string;
  pdfFileName: string;
  downloadImage: string;
  imageFileName: string;
  shareMessage: string;
  errors: {
    nameRequired: string;
    nameLength: string;
    emailRequired: string;
    emailInvalid: string;
    phoneRequired: string;
    phoneInvalid: string;
    companyRequired: string;
    originRequired: string;
    specialtyInvalid: string;
    consentRequired: string;
    duplicatePhone: string;
    rateLimited: string;
    captcha: string;
    system: string;
    generic: string;
  };
  admin: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    filterAll: string;
    filterLabel: string;
    name: string;
    specialty: string;
    company: string;
    origin: string;
    phone: string;
    email: string;
    date: string;
    status: string;
    exportCsv: string;
    exportExcel: string;
    empty: string;
    showing: string;
    previous: string;
    next: string;
    card: string;
    total: string;
  };
}

export const chefCopy: Record<"ar" | "en", ChefCopy> = {
  ar: {
    nav: "سجّل كطاهي",
    adminNav: "الطهاة",
    eyebrow: "تسجيل خاص بالطهاة",
    title: "ورشة المنيو السعودي",
    description:
      "سجّل كطاهي في ورشة المنيو السعودي ضمن منتدى مكة للإعاشة والتموين الغذائي. التسجيل هنا مستقل عن تسجيل الزوار، وبعد الإرسال تظهر لك بطاقة الطاهي مع رمز QR مباشرة.",
    workshopName: "ورشة المنيو السعودي",
    formHeading: "بيانات الطاهي",
    requiredHint: "جميع الحقول المطلوبة.",
    personalSection: "البيانات الشخصية",
    workSection: "بيانات العمل والورشة",
    fullName: "الاسم الكامل",
    fullNamePlaceholder: "مثال: محمد العتيبي",
    phone: "رقم الجوال",
    phonePlaceholder: "05xxxxxxxx",
    phoneHint: "جوال سعودي يبدأ بـ 05، أو الرقم الدولي مع مفتاح الدولة.",
    email: "البريد الإلكتروني",
    emailPlaceholder: "name@example.com",
    company: "جهة العمل",
    companyPlaceholder: "اسم المطعم أو الفندق أو الشركة",
    origin: "من وين جاي",
    originPlaceholder: "المدينة أو الجهة",
    originHint: "المدينة أو الجهة القادم منها.",
    specialty: "التخصص",
    specialtyPlaceholder: "اختر التخصص",
    consent: "أوافق على استخدام اسمي وبياناتي لإدارة تسجيلي في الورشة والتواصل معي بخصوصها.",
    privacyLink: "سياسة الخصوصية",
    submit: "سجّل كطاهي",
    submitting: "جارٍ التسجيل…",
    secureNote: "بياناتك محفوظة لدى فريق المنتدى ولا تُستخدم إلا لإدارة الورشة.",
    visitorLink: "تسجيل الزوار",
    pageNote: "أوقات الزيارة أدناه هي أوقات زيارة المنتدى العامة.",
    cardTitle: "بطاقة الطاهي",
    cardSubtitle: "ورشة المنيو السعودي",
    cardBadge: "طاهي مسجّل",
    cardNote: "بطاقة خاصة بورشة المنيو السعودي، وليست تذكرة دخول لزوار المنتدى.",
    chefNumber: "رقم الطاهي",
    date: "تاريخ المنتدى",
    hours: "أوقات الزيارة العامة",
    venue: "المكان",
    status: "الحالة",
    confirmed: "مؤكدة",
    cancelled: "ملغاة",
    phoneLabel: "رقم الجوال",
    emailLabel: "البريد الإلكتروني",
    originLabel: "قادم من",
    specialtyLabel: "التخصص",
    issuedAt: "تاريخ الإصدار",
    scanHint: "امسح الرمز لعرض بطاقة الطاهي",
    successTitle: "تم تسجيلك في الورشة",
    successDescription: "بطاقتك كطاهي جاهزة الآن. احفظ الرابط أو حمّل نسخة PDF أو صورة.",
    viewCard: "عرض البطاقة",
    saveHint: "احفظ هذا الرابط للرجوع إلى بطاقتك في أي وقت.",
    registerAnother: "تسجيل طاهي آخر",
    notFoundTitle: "البطاقة غير موجودة",
    notFoundBody: "تأكد من الرابط، أو تواصل مع فريق المنتدى لمساعدتك.",
    backToForum: "العودة إلى موقع المنتدى",
    copyNumber: "نسخ رقم الطاهي",
    copied: "تم النسخ",
    print: "طباعة",
    downloadPdf: "تحميل PDF",
    generatingPdf: "جارٍ التحضير…",
    pdfError: "تعذّر إنشاء الملف. حاول مرة أخرى.",
    shareWhatsApp: "مشاركة عبر واتساب",
    pdfFileName: "بطاقة-طاهي",
    downloadImage: "تحميل صورة",
    imageFileName: "بطاقة-طاهي",
    shareMessage: "بطاقتي كطاهي في ورشة المنيو السعودي",
    errors: {
      nameRequired: "الاسم مطلوب.",
      nameLength: "الاسم يجب أن يكون بين 3 و120 حرفًا.",
      emailRequired: "البريد الإلكتروني مطلوب.",
      emailInvalid: "البريد الإلكتروني غير صحيح.",
      phoneRequired: "رقم الجوال مطلوب.",
      phoneInvalid: "أدخل جوالًا سعوديًا صحيحًا يبدأ بـ 05 أو بالرمز الدولي.",
      companyRequired: "جهة العمل مطلوبة.",
      originRequired: "حدّد من وين جاي (المدينة أو الجهة).",
      specialtyInvalid: "اختر التخصص من القائمة.",
      consentRequired: "يجب الموافقة على استخدام البيانات للمتابعة.",
      duplicatePhone: "هذا الجوال مسجّل مسبقًا في الورشة. تواصل معنا إذا احتجت تعديلًا.",
      rateLimited: "محاولات كثيرة. انتظر قليلًا ثم حاول مرة أخرى.",
      captcha: "أكمل التحقق ثم حاول مرة أخرى.",
      system: "تعذّر إتمام التسجيل الآن. حاول بعد قليل.",
      generic: "راجع البيانات وحاول مرة أخرى.",
    },
    admin: {
      title: "تسجيل الطهاة — ورشة المنيو السعودي",
      subtitle: "طلبات الطهاة منفصلة تمامًا عن تسجيلات الزوار.",
      searchPlaceholder: "ابحث بالاسم أو الجوال أو البريد أو جهة العمل",
      filterAll: "كل التخصصات",
      filterLabel: "التخصص",
      name: "الاسم",
      specialty: "التخصص",
      company: "جهة العمل",
      origin: "قادم من",
      phone: "الجوال",
      email: "البريد",
      date: "تاريخ التسجيل",
      status: "الحالة",
      exportCsv: "تصدير CSV",
      exportExcel: "تصدير Excel",
      empty: "لا يوجد طهاة مسجلون بعد.",
      showing: "المعروض",
      previous: "السابق",
      next: "التالي",
      card: "البطاقة",
      total: "إجمالي الطهاة",
    },
  },
  en: {
    nav: "Register as a chef",
    adminNav: "Chefs",
    eyebrow: "Registration for chefs",
    title: "Saudi Menu Workshop",
    description:
      "Register as a chef for the Saudi Menu Workshop at the Makkah Food Catering and Supply Forum. This registration is separate from visitor registration, and your chef card with a QR code appears as soon as you submit it.",
    workshopName: "Saudi Menu Workshop",
    formHeading: "Chef details",
    requiredHint: "All fields are required.",
    personalSection: "Personal details",
    workSection: "Work and workshop",
    fullName: "Full name",
    fullNamePlaceholder: "e.g. Mohammed Alotaibi",
    phone: "Mobile number",
    phonePlaceholder: "05xxxxxxxx",
    phoneHint: "A Saudi mobile starting with 05, or the international number with its country code.",
    email: "Email",
    emailPlaceholder: "name@example.com",
    company: "Employer",
    companyPlaceholder: "Restaurant, hotel or company name",
    origin: "Coming from",
    originPlaceholder: "City or organization",
    originHint: "The city or organization you are coming from.",
    specialty: "Specialty",
    specialtyPlaceholder: "Choose a specialty",
    consent: "I agree to the use of my name and details to manage my workshop registration and to contact me about it.",
    privacyLink: "Privacy policy",
    submit: "Register as a chef",
    submitting: "Submitting…",
    secureNote: "Your details stay with the forum team and are used only to run the workshop.",
    visitorLink: "Visitor registration",
    pageNote: "The hours below are the forum's public visit hours.",
    cardTitle: "Chef card",
    cardSubtitle: "Saudi Menu Workshop",
    cardBadge: "Registered chef",
    cardNote: "This card belongs to the Saudi Menu Workshop. It is not a visitor admission ticket.",
    chefNumber: "Chef number",
    date: "Forum date",
    hours: "Public visit hours",
    venue: "Venue",
    status: "Status",
    confirmed: "Confirmed",
    cancelled: "Cancelled",
    phoneLabel: "Mobile",
    emailLabel: "Email",
    originLabel: "Coming from",
    specialtyLabel: "Specialty",
    issuedAt: "Issued",
    scanHint: "Scan to open the chef card",
    successTitle: "You are registered for the workshop",
    successDescription: "Your chef card is ready. Save the link, or download a PDF or image copy.",
    viewCard: "View the card",
    saveHint: "Save this link to come back to your card any time.",
    registerAnother: "Register another chef",
    notFoundTitle: "Card not found",
    notFoundBody: "Check the link, or contact the forum team for help.",
    backToForum: "Back to the forum website",
    copyNumber: "Copy chef number",
    copied: "Copied",
    print: "Print",
    downloadPdf: "Download PDF",
    generatingPdf: "Preparing…",
    pdfError: "The file could not be created. Please try again.",
    shareWhatsApp: "Share on WhatsApp",
    pdfFileName: "chef-card",
    downloadImage: "Download image",
    imageFileName: "chef-card",
    shareMessage: "My chef card for the Saudi Menu Workshop",
    errors: {
      nameRequired: "Your name is required.",
      nameLength: "The name must be between 3 and 120 characters.",
      emailRequired: "Your email is required.",
      emailInvalid: "That email address is not valid.",
      phoneRequired: "Your mobile number is required.",
      phoneInvalid: "Enter a valid Saudi mobile starting with 05, or the international number.",
      companyRequired: "Your employer is required.",
      originRequired: "Tell us where you are coming from.",
      specialtyInvalid: "Choose a specialty from the list.",
      consentRequired: "You must agree to the data use to continue.",
      duplicatePhone: "This mobile number is already registered for the workshop. Contact us if you need a change.",
      rateLimited: "Too many attempts. Wait a moment and try again.",
      captcha: "Complete the verification and try again.",
      system: "Registration could not be completed now. Please try again shortly.",
      generic: "Check your details and try again.",
    },
    admin: {
      title: "Chef registrations — Saudi Menu Workshop",
      subtitle: "Chef requests are kept fully separate from visitor registrations.",
      searchPlaceholder: "Search name, mobile, email or employer",
      filterAll: "All specialties",
      filterLabel: "Specialty",
      name: "Name",
      specialty: "Specialty",
      company: "Employer",
      origin: "Coming from",
      phone: "Mobile",
      email: "Email",
      date: "Registered",
      status: "Status",
      exportCsv: "Export CSV",
      exportExcel: "Export Excel",
      empty: "No chefs registered yet.",
      showing: "Showing",
      previous: "Previous",
      next: "Next",
      card: "Card",
      total: "Total chefs",
    },
  },
};
