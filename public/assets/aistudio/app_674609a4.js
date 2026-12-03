const seedItems = [
  { id: "item-1", category: "project", name: "لوحة تحليلات البيانات", version: "v2.1", sizeMB: 128, installType: "source", platform: "JavaScript / Node.js", path: "D:\\Vault\\Projects\\analytics-dashboard", command: "npm run dev", sha256: "", tags: ["لوحة تحكم", "بيانات"], priority: 5, favorite: true, notes: "لوحة إدارة تفاعلية للبيانات والمشاريع.", createdAt: Date.now() - 86400000 * 2 },
  { id: "item-2", category: "model", name: "مساعدك المحلي الذكي", version: "Q4_K_M", sizeMB: 4700, installType: "gguf", platform: "Ollama / GGUF", path: "D:\\Vault\\Models\\local-assistant.gguf", command: "ollama run local-assistant", sha256: "", tags: ["AI", "أوفلاين", "GGUF"], priority: 5, favorite: true, notes: "نموذج لغوي محلي للتشغيل بدون اتصال.", createdAt: Date.now() - 86400000 * 5 },
  { id: "item-3", category: "project", name: "مكتبة الصور الشخصية", version: "v1.0", sizeMB: 860, installType: "source", platform: "React / PWA", path: "D:\\Vault\\Projects\\photo-library", command: "npm run preview", sha256: "", tags: ["صور", "تطبيق", "PWA"], priority: 4, favorite: false, notes: "مكتبة صور شخصية قابلة للتشغيل أوفلاين.", createdAt: Date.now() - 86400000 * 7 },
  { id: "item-4", category: "program", name: "حزمة أدوات المطور", version: "2026 Gold", sizeMB: 23400, installType: "iso", platform: "Windows x64", path: "D:\\Vault\\ISO\\Developer-Gold.iso", command: "setup.exe /S", sha256: "", tags: ["ISO", "مطورو البرامج", "أدوات"], priority: 5, favorite: true, notes: "تجميعة أدوات تطوير ومحررات ومكتبات.", createdAt: Date.now() - 86400000 * 14 },
  { id: "item-5", category: "model", name: "مكتبة الأصول ثلاثية الأبعاد", version: "v3.5", sizeMB: 3100, installType: "iso", platform: "Blender / OBJ / FBX", path: "D:\\Vault\\Models\\3D-Assets.iso", command: "", sha256: "", tags: ["3D", "Blender", "أصول"], priority: 4, favorite: false, notes: "مجموعة نماذج وأصول ثلاثية الأبعاد.", createdAt: Date.now() - 86400000 * 30 },
  { id: "item-6", category: "program", name: "أدوات النظام المحمولة", version: "Portable v9", sizeMB: 920, installType: "portable", platform: "Windows x64", path: "D:\\Vault\\Portable\\SystemTools", command: "SystemTools.exe", sha256: "", tags: ["Portable", "نظام", "تشخيص"], priority: 3, favorite: false, notes: "مجموعة أدوات صيانة وتشخيص محمولة.", createdAt: Date.now() - 86400000 * 32 }
];

const seedPacks = [
  { id: "pack-1", name: "تجميعة المطور الذهبية", version: "v1.0", targetOs: "Windows", theme: "amber", description: "أدوات وبرامج إعداد بيئة التطوير.", itemIds: ["item-1", "item-4", "item-6"], createdAt: Date.now() - 86400000 * 3 },
  { id: "pack-2", name: "الخزنة الذكية أوفلاين", version: "v2.0", targetOs: "Cross-Platform", theme: "purple", description: "نماذج وملفات تعمل بالكامل دون اتصال.", itemIds: ["item-2", "item-5"], createdAt: Date.now() - 86400000 * 10 }
];

const state = {
  items: seedItems,
  packs: seedPacks,
  activities: [
    { text: "تمت إضافة حزمة المطور الذهبية", time: "قبل 3 أيام" },
    { text: "تم فهرسة مكتبة الأصول ثلاثية الأبعاد", time: "قبل 10 أيام" },
    { text: "تم إنشاء مخزن الخزنة الذكية", time: "قبل أسبوعين" }
  ],
  selectedIds: new Set(),
  catalogCategory: "all",
  catalogView: "grid",
  dashboardCategory: "all",
  exportPackId: null,
  exportTab: "ps1",
  editingPackId: null,
  languageCategory: "all",
  languageSearch: "",
  labCategory: "all",
  labDifficulty: "all",
  labSort: "featured",
  labFavoriteOnly: false,
  labFavoriteIds: new Set(),
  forumCategory: "all",
  forumSort: "hot",
  forumSearch: "",
  forumThreads: []
};

const programmingLanguages = [
  { id: "javascript", name: "JavaScript", symbol: "JS", category: "web", color: "#f7df1e", level: "أساسي للويب", tools: "Node.js, React, Vue, Next.js", projects: ["لوحة بيانات تفاعلية", "متجر PWA", "محرر Markdown محلي"] },
  { id: "python", name: "Python", symbol: "PY", category: "data", color: "#3776ab", level: "البيانات والذكاء", tools: "Django, FastAPI, PyTorch, Pandas", projects: ["تحليل بيانات ملفات PDF", "مساعد ذكاء محلي", "بوت مراقبة الشبكة"] },
  { id: "cpp", name: "C++", symbol: "C++", category: "systems", color: "#00599c", level: "أنظمة وأداء عالي", tools: "CMake, Qt, Unreal Engine, STL", projects: ["محاكي ملفات", "محرك ألعاب صغير", "أداة ضغط ملفات"] },
  { id: "csharp", name: "C#", symbol: "C#", category: "systems", color: "#9b4f96", level: "تطبيقات ويندوز والألعاب", tools: ".NET, Unity, ASP.NET Core, WPF", projects: ["منظم ملفات ويندوز", "لعبة Unity ثنائية الأبعاد", "برنامج إدارة مخزون"] },
  { id: "java", name: "Java", symbol: "JV", category: "systems", color: "#ed8b00", level: "شركات وخوادم وأندرويد", tools: "Spring, Maven, Android, Jakarta EE", projects: ["API إدارة مهام", "نظام مكتبة", "تطبيق أندرويد بدون اتصال"] },
  { id: "kotlin", name: "Kotlin", symbol: "KT", category: "mobile", color: "#7f52ff", level: "أندرويد حديث", tools: "Android Studio, Compose, Ktor", projects: ["ملاحظات شخصية مشفرة", "قارئ RSS", "تطبيق عداد لياقة"] },
  { id: "swift", name: "Swift", symbol: "SW", category: "mobile", color: "#f05138", level: "تطبيقات Apple", tools: "Xcode, SwiftUI, Combine", projects: ["محرر صور iOS", "مفكرة يومية", "تطبيق سحابة منزلية"] },
  { id: "go", name: "Go", symbol: "GO", category: "systems", color: "#00add8", level: "خوادم وسحابة وأدوات CLI", tools: "Gin, Fiber, Docker SDK, gRPC", projects: ["خادم تنزيلات أوفلاين", "ماسح منافذ آمن", "نظام إحصاءات خفيفة"] },
  { id: "rust", name: "Rust", symbol: "RS", category: "systems", color: "#dea584", level: "أمان وأداء وواجهات مدمجة", tools: "Cargo, Tauri, Tokio, Bevy", projects: ["تطبيق سطح مكتب خفيف", "عميل VPN قيد التعلم", "محرك بحث ملفات"] },
  { id: "php", name: "PHP", symbol: "PHP", category: "web", color: "#777bb4", level: "مواقع وخوادم تقليدية وحديثة", tools: "Laravel, Symfony, Composer, WordPress", projects: ["نظام حجوزات", "متجر صغير", "لوحة إدارة محتوى"] },
  { id: "sql", name: "SQL", symbol: "SQL", category: "data", color: "#336791", level: "قواعد البيانات والاستعلامات", tools: "PostgreSQL, SQLite, MySQL, SQLAlchemy", projects: ["قاعدة مستودع شخصي", "تحليل مبيعات", "نظام فواتير"] },
  { id: "dart", name: "Dart", symbol: "DT", category: "mobile", color: "#0175c2", level: "تطبيقات متعددة المنصات", tools: "Flutter, Firebase, Riverpod", projects: ["تطبيق مهام وسحابة", "واجهة متجر متعدد المنصات", "عارض خرائط أوفلاين"] },
  { id: "unity", name: "C# / Unity", symbol: "U", category: "games", color: "#bdbdbd", level: "الألعاب التجريبية والجامعات", tools: "Unity, C#, Blender, Shader Graph", projects: ["لعبة قفز ثلاثية الأبعاد", "محاكاة مختبر", "مشهد عرض منتج تفاعلي"] },
  { id: "gdscript", name: "GDScript", symbol: "GD", category: "games", color: "#478cbf", level: "تطوير سهل للألعاب مفتوحة المصدر", tools: "Godot, Blender, FMOD", projects: ["لعبة متاهة", "منصات ثنائية الأبعاد", "محاكي طقوس مغامرة"] }
];

const languageResources = [
  { name: "MDN Web Docs", for: "JavaScript • HTML • CSS", icon: "MDN", link: "developer.mozilla.org", description: "المرجع الأشمل لتقنيات الويب الحديثة." },
  { name: "Python Docs", for: "Python", icon: "PY", link: "docs.python.org", description: "وثائق اللغة والمكتبات القياسية." },
  { name: "Microsoft Learn", for: "C# • C++ • SQL • .NET", icon: "MS", link: "learn.microsoft.com", description: "مسارات ومختبرات مجانية لتقنيات Microsoft." },
  { name: "Java Official", for: "Java • Spring", icon: "JV", link: "dev.java", description: "الوثائق والتعليمات للغة Java الحديثة." },
  { name: "Android Developers", for: "Kotlin • Android", icon: "AT", link: "developer.android.com", description: "Compose وSDK وأدوات تطبيقات الهاتف." },
  { name: "Swift.org", for: "Swift • Apple", icon: "SW", link: "swift.org", description: "وثائق اللغة وأدلة SwiftUI وServer." },
  { name: "Flutter Docs", for: "Dart • Flutter", icon: "FL", link: "docs.flutter.dev", description: "التطبيقات متعددة المنصات من قاعدة واحدة." },
  { name: "Godot Docs", for: "GDScript • الألعاب", icon: "GD", link: "docs.godotengine.org", description: "محرك ألعاب مجاني ومفتوح المصدر." },
  { name: "SQLBolt", for: "SQL", icon: "DB", link: "sqlbolt.com", description: "تمارين تفاعلية قصيرة لتعلم SQL عمليًا." },
  { name: "Exercism", for: "جميع اللغات تقريبًا", icon: "EX", link: "exercism.org", description: "تمارين مع مراجعة من مجتمع المطورين." }
];

const languageIdeas = [
  { title: "مستودع ملفاتي الذكي", language: "Python / SQL", level: "متوسط", icon: "🗂️", text: "تصفية الملفات تلقائيًا، استخراج البيانات الوصفية، وإنشاء فهرس قابل للبحث أوفلاين." },
  { title: "لوحة مراقبة الأجهزة والشبكة", language: "JavaScript / Go", level: "متقدم", icon: "📡", text: "قراءة حالة الأنظمة والخوادم مع تنبيهات ونشاطات ومخططات مباشرة." },
  { title: "مساعد برمجي بدون إنترنت", language: "Python / JS", level: "متقدم", icon: "🤖", text: "واجهتك الخاصة لنموذج لغوي محلي مع أرشفة المحادثات ومراجع الأكواد." },
  { title: "برنامج ISO Studio مصغر", language: "C# / Rust", level: "متقدم", icon: "💿", text: "واجهة للسحب والإفلات وترتيب البرامج وحساب البصمة وتصدير قائمة تثبيت." },
  { title: "متجر تثبيت أوفلاين", language: "PHP / JavaScript", level: "متوسط", icon: "🛒", text: "كتالوج برمجيات يدعم الفئات، البحث، التحديثات، والملاحظات المحلية." },
  { title: "لعبة منصات تعليمية", language: "GDScript / C#", level: "مبتدئ", icon: "🎮", text: "لعبة قصيرة تعلّم البرمجة والحل المنطقي عبر مستويات تزداد تعقيدًا." }
];

const developerTools = [
  { name: "Visual Studio Code", icon: "VS", category: "محرر أكواد", detail: "محرر خفيف يدعم الإضافات واللغات وتقارير الأخطاء." },
  { name: "Git & GitHub Desktop", icon: "GH", category: "إصدارات وكود", detail: "حفظ المراحل والمزامنة وإدارة المشاريع الجماعية." },
  { name: "DbGate / DBeaver", icon: "DB", category: "قواعد بيانات", detail: "إدارة SQL، SQLite، PostgreSQL، وMySQL بصريًا." },
  { name: "Postman / Hoppscotch", icon: "API", category: "واجهات API", detail: "اختبار وعرض توثيق واجهات REST وGraphQL." },
  { name: "Docker Desktop", icon: "DK", category: "بيئات تشغيل", detail: "تشغيل قواعد البيانات والخوادم في حاويات معزولة." },
  { name: "Ollama / LM Studio", icon: "AI", category: "ذكاء محلي", detail: "تشغيل نماذج لغوية أوفلاين وإجراء استعلامات خاصة." },
  { name: "Blender", icon: "3D", category: "مجسمات وألعاب", detail: "تصميم المجسمات والنماذج والمشهد والإضاءة." },
  { name: "Obsidian / MarkText", icon: "MD", category: "توثيق وملاحظات", detail: "توثيق الأفكار والمشاريع والروابط داخل ملفات Markdown." }
];

const forumThreadsSeed = [
  { id: "thread-1", category: "projects", title: "كيف نبني مكتبة فهرسة ملفات أوفلاين؟", author: "سارة العلي", initials: "س", role: "مطوّرة ويب", time: "قبل 12 دقيقة", tag: "Python", body: "أعمل على برنامج يفحص المجلدات ويحفظ البصمات ويمنع تكرار الملفات. ما الأنسب لفهرسة سريعة: SQLite أو JSON أو قاعدة ملفات؟", likes: 48, comments: 12, views: 320, hot: 92, unread: true },
  { id: "thread-2", category: "help", title: "أفضل طريقة لتشغيل نموذج GGUF على لابتوب ضعيف؟", author: "عمر خالد", initials: "ع", role: "Python وAI", time: "قبل 28 دقيقة", tag: "Ollama", body: "لدي 8GB RAM وGPU متوسطة. هل Q4_K_M مناسب؟ وما الإعدادات التي تقلل استهلاك الذاكرة دون فقد كثير من الجودة؟", likes: 31, comments: 9, views: 211, hot: 78, unread: false },
  { id: "thread-3", category: "showcase", title: "شاركت اليوم إصدار VaultISO الأول!", author: "نور سامر", initials: "ن", role: "أنظمة وأمن", time: "قبل ساعة", tag: "ISO", body: "إصدار يضيف فهرسة SHA-256 ومنشئ سكربتات وحزم ISO أوفلاين. أرحب بملاحظاتكم واختباراتكم على ويندوز.", likes: 72, comments: 18, views: 540, hot: 98, unread: true },
  { id: "thread-4", category: "general", title: "ما لغتك البرمجية المفضلة لبناء أدوات سطح المكتب؟", author: "ليث منصور", initials: "ل", role: "مطور تطبيقات", time: "قبل ساعتين", tag: "Desktop", body: "أقارن بين C# وTauri وPython وRust. أريد أداة محلية سريعة مع واجهة جميلة وتصدير بيانات JSON.", likes: 26, comments: 15, views: 188, hot: 69, unread: false },
  { id: "thread-5", category: "projects", title: "أفكار لمشروع تطبيق تعلم البرمجة أوفلاين", author: "ريم أحمد", initials: "ر", role: "مصممة ومطورة", time: "قبل 3 ساعات", tag: "Offline", body: "أريد تطبيقًا يشمل تحديات برمجية وشاشة كود ومسار تعلم متسلسل مع إمكانية العمل كاملًا بلا إنترنت.", likes: 39, comments: 7, views: 246, hot: 81, unread: false },
  { id: "thread-6", category: "general", title: "ملاحظاتكم حول واجهة الشيمر الذهبي وتأثيرات النيون", author: "محمد عادل", initials: "م", role: "مصمم واجهات", time: "قبل 5 ساعات", tag: "UI_Design", body: "جربت تأثير Shimmer وGlass والتدرجات الذهبية. ما الحدود التي تمنع الإفراط وتبقي الواجهة احترافية؟", likes: 22, comments: 6, views: 163, hot: 64, unread: false }
];

state.forumThreads = forumThreadsSeed.map(thread => ({ ...thread }));

const labIdeas = [
  {
    id: "smart-vault",
    title: "مستودع فوضى رقمي ذكي",
    category: "offline",
    icon: "🗂️",
    language: "Python / SQLite",
    difficulty: "متوسط",
    duration: "2–4 أسابيع",
    description: "يفحص مجلداتك ويكتشف الملفات المكررة والأرشيفات القديمة ويقترح تنظيفًا آمنًا دون رفع البيانات للسحابة.",
    tools: ["Python", "SQLite", "SHA-256", "Tkinter أو Tauri"],
    stages: ["مسح مجلدات واستخراج البيانات الوصفية", "تجميع بصمات SHA-256 والملفات المتشابهة", "تحذير ذكي مع معاينة قبل الحذف", "تصنيف وتنظيم مجلدات وإعداد نسخ Rollback"]
  },
  {
    id: "offline-ai",
    title: "مساعد ذكاء اصطناعي خاص بالملفات",
    category: "ai",
    icon: "🤖",
    language: "Python / JavaScript",
    difficulty: "متقدم",
    duration: "4–8 أسابيع",
    description: "يقرأ مستنداتك ومشاريعك وفهرسها ثم يسمح بطرح الأسئلة عليها بالكامل داخل الجهاز.",
    tools: ["Ollama", "RAG", "Embeddings", "FastAPI", "SQLite"],
    stages: ["اختيار مجلدات ووضع قواعد قراءة آمنة", "تقسيم النصوص وفهرستها بالدلالة", "ربط الاستعلامات بالنموذج المحلي", "عرض المصدر وإضافة ذاكرة محادثة أوفلاين"]
  },
  {
    id: "iso-studio",
    title: "استوديو ISO أوفلاين متكامل",
    category: "system",
    icon: "💿",
    language: "C# / Rust",
    difficulty: "متقدم",
    duration: "6–10 أسابيع",
    description: "أداة سطح مكتب تسحب البرامج، تتحقق من SHA-256، تنظم المتطلبات وتنشئ ISO وقائمة تثبيت أوفلاين.",
    tools: ["Tauri أو WPF", "Oscdimg", "PowerShell", "IndexedDB"],
    stages: ["إضافة ملفات ومجلدات والتحقق من البصمة", "بناء قائمة تثبيت وتعليمات Post-Install", "توليد Manifest وسكربت Batch أو PowerShell", "بناء ISO والتحقق النهائي"]
  },
  {
    id: "vault-vault",
    title: "مستودع كلمات مرور ومفاتيح محلي",
    category: "security",
    icon: "🔐",
    language: "Rust / JavaScript",
    difficulty: "متقدم",
    duration: "3–6 أسابيع",
    description: "مدير أسرار مشفّر بالكامل، يدعم كلمات المرور والمفاتيح وجلسات SSH دون مزامنة سحابية.",
    tools: ["Argon2", "AES-GCM", "Web Crypto", "SQLite"],
    stages: ["إنشاء مخزن رئيسي مشتق بمفتاح قوي", "تشفير السجلات وحماية النسخ الاحتياطية", "مولد كلمات مرور وتصنيف الأسرار", "تصدير مشفّر واسترداد آمن"]
  },
  {
    id: "link-library",
    title: "مكتبة روابط وعلامات مرجعية ذكية",
    category: "web",
    icon: "🔖",
    language: "JavaScript / PWA",
    difficulty: "مبتدئ",
    duration: "1–2 أسبوع",
    description: "حفظ الروابط والكتب والمواقع البرمجية مع التصنيف والوسوم والبحث الكامل أوفلاين.",
    tools: ["PWA", "IndexedDB", "Local Search", "Service Worker"],
    stages: ["نموذج روابط ووسوم وفئات", "فهرسة بحث خارجية داخل المتصفح", "حفظ صفحة وصف مختصرة", "تصدير واستيراد روابط JSON"]
  },
  {
    id: "dotfiles-sync",
    title: "مدير Dotfiles وإعدادات بيئة التطوير",
    category: "system",
    icon: "⚙️",
    language: "Rust / Go",
    difficulty: "متوسط",
    duration: "2–3 أسابيع",
    description: "يحفظ إعدادات VS Code والـ Shell والأدوات ويستعيدها على جهاز جديد أو نظام جديد.",
    tools: ["Git", "Symlinks", "PowerShell", "TOML"],
    stages: ["اكتشاف الملفات والإعدادات الشائعة", "إنشاء manifest بالمسارات والأنظمة", "نسخ آمن وربط الرموز", "استعادة موثقة وتقرير فروقات"]
  },
  {
    id: "network-monitor",
    title: "لوحة مراقبة الشبكة والأجهزة",
    category: "security",
    icon: "📡",
    language: "Go / JavaScript",
    difficulty: "متوسط",
    duration: "2–4 أسابيع",
    description: "يراقب الأجهزة والخوادم والمنافذ ويعرض الحالة والتنبيهات في لوحة جانبية حديثة.",
    tools: ["Ping API", "WebSockets", "Chart.js", "SQLite"],
    stages: ["قائمة أجهزة ومنافذ ومستويات تنبيه", "جمع حالات دورية وقراءات استخدام", "مخططات تاريخية وتنبيهات", "تقارير وصادرات يومية"]
  },
  {
    id: "backup-cube",
    title: "نظام نسخ احتياطي ذكي منزلي",
    category: "offline",
    icon: "💾",
    language: "Python / Bash",
    difficulty: "متوسط",
    duration: "3–5 أسابيع",
    description: "نسخ تدريجي ومخططات استعادة وجدولة من دون الاعتماد على مزود سحابي.",
    tools: ["rsync", "Rclone", "Cron", "NAS"],
    stages: ["تكوين قواعد ومجلدات نسخ", "نسخ تفاضلي وبصمات وتشفير", "جدولة وتحذيرات نجاح الفشل", "اختبار استعادة ومرآة خارجية"]
  },
  {
    id: "software-portfolio",
    title: "محفظة مشاريع برمجية تفاعلية",
    category: "web",
    icon: "🧑‍💻",
    language: "JavaScript / React",
    difficulty: "مبتدئ",
    duration: "1–3 أسابيع",
    description: "موقع شخصي يعرض المشاريع والأدوات واللغات ويصدر كتالوجًا قابلًا للطباعة أو المشاركة.",
    tools: ["React", "Markdown", "PWA", "Static Export"],
    stages: ["صفحات المشروع والمهارات والخبرة", "إدارة الفلاتر والفئات والوسوم", "منطقة معاينة صور وLive Demo", "تصدير صفحة ثابتة أو PDF"]
  },
  {
    id: "challenge-arena",
    title: "مختبر تحديات البرمجة اليومية",
    category: "games",
    icon: "🏁",
    language: "JavaScript / Python",
    difficulty: "مبتدئ",
    duration: "2–3 أسابيع",
    description: "منصة تحديات صغيرة بنقاط وسلسلة إنجازات وألغاز برمجية متعددة اللغات.",
    tools: ["PWA", "Monaco Editor", "Web Workers", "SQLite"],
    stages: ["محرر أكواد وتشغيل آمن داخل المتصفح", "اختبارات مرئية وحالات اختبار", "نقاط وسلسلة حضور وملاحظات", "تصنيف صعوبة واقتراح التحديات التالي"]
  },
  {
    id: "visual-database",
    title: "مصمم قواعد بيانات بصري",
    category: "offline",
    icon: "🧩",
    language: "TypeScript / SQL",
    difficulty: "متوسط",
    duration: "3–5 أسابيع",
    description: "لوحة لإنشاء الجداول والعلاقات وتوليد SQL وMigration بصريًا.",
    tools: ["TypeScript", "SQLite", "React Flow", "Prisma"],
    stages: ["رسم الجداول والعلاقات", "مواصفات الحقول والفهارس والقيم الافتراضية", "توليد SQL لكل محرك", "استيراد مخطط موجود ومقارنة التغييرات"]
  },
  {
    id: "virtual-terminal-game",
    title: "لعبة تعلم الشبكات والطرفية",
    category: "games",
    icon: "🎮",
    language: "GDScript / JavaScript",
    difficulty: "متوسط",
    duration: "3–6 أسابيع",
    description: "محاكاة جهاز وشبكة صغيرة يتعلم فيها اللاعب أوامر Shell والشبكات وحل سيناريوهات.",
    tools: ["Godot أو React", "Virtual File System", "Markdown Missions"],
    stages: ["محاكي نظام ملفات وأوامر محدودة", "شبكة افتراضية وأجهزة ومهام", "نظام إنجازات وسجل تعليمي", "مستويات تعاون متعددة ومحرر سيناريوهات"]
  },
  {
    id: "software-inventory-scanner",
    title: "ماسح برمجيات وإصدار قائمة تثبيت أوفلاين",
    category: "tools",
    icon: "🔎",
    language: "Python / PowerShell",
    difficulty: "متوسط",
    duration: "2–4 أسابيع",
    description: "يفحص الجهاز ويكتشف البرامج المثبتة والإصدارات والمصادر، ثم ينشئ قائمة تثبيت أوفلاين قابلة للمراجعة.",
    tools: ["Windows Registry", "Winget", "Scoop", "PowerShell", "SQLite"],
    stages: ["جمع البرامج المثبتة وإصداراتها ومساراتها", "مطابقة أسماء البرامج مع موزعات أوضح", "تجميع حزم المثبتات والتنزيلات المحلية", "تصدير Manifest وقائمة تثبيت آمنة"]
  },
  {
    id: "custom-iso-builder",
    title: "أداة إنشاء ISO مخصصة للبرامج والإعدادات",
    category: "tools",
    icon: "💿",
    language: "C# / Rust",
    difficulty: "متقدم",
    duration: "5–8 أسابيع",
    description: "صانع قرص ISO يضم برامجك المثبتة وملفات إعدادك وتشغيل Post-Install في تجربة شبه المؤتمتة.",
    tools: ["Oscdimg", "PowerShell", "Config Templates", "SHA-256"],
    stages: ["اختيار البرامج والملفات وأوامر التثبيت", "إنشاء شجرة ISO وتغليف إعدادات المستخدم", "توليد قائمة اختيار وسكربت تثبيت صامت", "بناء القرص والتحقق من الإصدار والبصمة"]
  },
  {
    id: "cross-platform-packages",
    title: "مدير حزم تقني موحّد",
    category: "tools",
    icon: "📦",
    language: "Go / Python",
    difficulty: "متوسط",
    duration: "3–6 أسابيع",
    description: "واجهة واحدة لإدارة التثبيت والتحديث والإزالة عبر Winget وScoop وAPT وHomebrew وما يعادلها.",
    tools: ["Winget", "Scoop", "APT", "Homebrew", "TUI"],
    stages: ["تعرف النظام ومدير الحزم المتاح", "صيغة حزم موحدة ومستودع ملفات آمن", "عمليات تثبيت وتحديث وإزالة مع تأكيد", "قائمة محفوظة يمكن تطبيقها على جهاز جديد"]
  },
  {
    id: "hash-integrity-suite",
    title: "فاحص سلامة الملفات SHA-256",
    category: "tools",
    icon: "🛡️",
    language: "Python / JavaScript",
    difficulty: "مبتدئ",
    duration: "1–2 أسبوع",
    description: "حساب بصمات الملفات والمجلدات ومقارنة Manifest والتعرف على الملفات المتغيرة أو التالفة.",
    tools: ["SHA-256", "Manifest JSON", "Worker Threads", "Drag & Drop"],
    stages: ["اختيار ملفات ومجلدات بالسحب والإفلات", "حساب البصمات بشكل تدريجي مع الإلغاء", "مقارنة بصمة متوقعة وبصمة حقيقية", "تصدير تقرير تصادمات وسلامة"]
  },
  {
    id: "dev-environment-generator",
    title: "مولد بيئات تطوير قابلة للتكرار",
    category: "tools",
    icon: "🧰",
    language: "Python / TypeScript",
    difficulty: "متوسط",
    duration: "2–4 أسابيع",
    description: "ينشئ سكربت إعداد كامل للغات والمحررات وأدوات Git وقواعد البيانات بعد إعادة تنصيب النظام.",
    tools: ["Dev Containers", "PowerShell", "Shell", "Docker", "VS Code"],
    stages: ["اختيار Stack والبرمجيات والإضافات", "توليد سكربتات Windows وLinux وmacOS", "تنصيب حسب المود وبطريقة آمنة قابلة للمعاينة", "تصدير قالب بيئة ومزامنة Dotfiles"]
  },
  {
    id: "developer-library",
    title: "مكتبة إضافات VS Code وأدوات التصميم والألعاب",
    category: "tools",
    icon: "🎨",
    language: "JavaScript / JSON",
    difficulty: "مبتدئ",
    duration: "1–3 أسابيع",
    description: "كتالوج شخصي للمحررات والإضافات وخطوط البرمجة وأدوات التصميم والـ 3D والألعاب مع استيراد إعدادات.",
    tools: ["VSIX", "VS Code Settings", "Blender", "Unity", "Godot"],
    stages: ["فئات الأدوات والإضافات والتوافق المنصة", "حفظ إعدادات ومقتطفات وروابط المكونات", "استيراد قائمة VS Code الموصى بها", "تصدير حزمة إعدادات أوفلاين"]
  },
  {
    id: "runtime-manager",
    title: "مدير إصدارات لغات البرمجة",
    category: "tools",
    icon: "🧬",
    language: "Rust / Go",
    difficulty: "متقدم",
    duration: "4–7 أسابيع",
    description: "تثبيت وتبديل وإدارة إصدارات Node وPython وJava و.NET وGo لكل مشروع دون تعارض.",
    tools: ["NVM", "pyenv", "SDKMAN", ".NET CLI", "Version Manifest"],
    stages: ["تعرف إصدارات بيئات التشغيل المثبتة", "ربط المشروع بملف إصدار موحد", "تبديل سريع وتثبيت بدون أثر النظام", "فحص التوافق وتصدير سجل تشغيل المشروع"]
  }
];

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

function formatBytesFromMB(mb) {
  const value = Number(mb) || 0;
  if (value >= 1024 * 1024) return `${(value / (1024 * 1024)).toFixed(2)} TB`;
  if (value >= 1024) return `${(value / 1024).toFixed(2)} GB`;
  return `${value.toFixed(value < 10 ? 1 : 0)} MB`;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function categoryMeta(category) {
  return {
    project: { name: "مشروع", icon: "📁", className: "project" },
    model: { name: "نموذج", icon: "🧠", className: "model" },
    program: { name: "برنامج", icon: "⚙️", className: "program" }
  }[category] || { name: "عنصر", icon: "📦", className: "project" };
}

function saveState() {
  try {
    const payload = {
      items: state.items,
      packs: state.packs,
      activities: state.activities,
      labFavoriteIds: [...state.labFavoriteIds],
      forumThreads: state.forumThreads,
      savedAt: new Date().toISOString()
    };
    localStorage.setItem("vaultIsoV2", JSON.stringify(payload));
    saveVaultIndexedDB(payload);
  } catch (error) {
    console.warn("تعذر حفظ خزنة المستودع:", error);
  }
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem("vaultIsoV2") || "null");
    if (saved?.items?.length) state.items = saved.items;
    if (saved?.packs) state.packs = saved.packs;
    if (saved?.activities) state.activities = saved.activities;
    if (Array.isArray(saved?.labFavoriteIds)) state.labFavoriteIds = new Set(saved.labFavoriteIds);
    if (Array.isArray(saved?.forumThreads)) state.forumThreads = saved.forumThreads;
  } catch (error) {
    console.warn("تعذر قراءة بيانات المستودع:", error);
  }
}

function openVaultDatabase() {
  return new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) {
      resolve(null);
      return;
    }
    const request = indexedDB.open("VaultISO-Database", 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains("vault")) {
        db.createObjectStore("vault");
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function saveVaultIndexedDB(payload) {
  try {
    const db = await openVaultDatabase();
    if (!db) return;
    await new Promise((resolve, reject) => {
      const transaction = db.transaction("vault", "readwrite");
      transaction.objectStore("vault").put(payload, "main");
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    });
  } catch (error) {
    console.warn("تعذر الحفظ الاحتياطي في IndexedDB:", error);
  }
}

async function loadVaultIndexedDB() {
  try {
    const db = await openVaultDatabase();
    if (!db) return null;
    return await new Promise((resolve, reject) => {
      const transaction = db.transaction("vault", "readonly");
      const request = transaction.objectStore("vault").get("main");
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    console.warn("تعذر استرجاع البيانات من IndexedDB:", error);
    return null;
  }
}

function addActivity(text) {
  state.activities.unshift({ text, time: "الآن" });
  state.activities = state.activities.slice(0, 8);
  saveState();
  renderDashboard();
}

function toast(message) {
  const container = $("#toastContainer");
  if (!container) return;
  const element = document.createElement("div");
  element.className = "toast";
  element.textContent = message;
  container.appendChild(element);
  setTimeout(() => element.remove(), 3200);
}

function openModal(id) {
  const modal = document.getElementById(id);
  if (modal) modal.classList.remove("hidden");
}

function closeModal(modal) {
  if (typeof modal === "string") modal = document.getElementById(modal);
  if (modal) modal.classList.add("hidden");
}

function switchView(viewName) {
  $$(".view").forEach(view => view.classList.remove("active"));
  $$(".nav-item").forEach(item => item.classList.toggle("active", item.dataset.view === viewName));

  let viewId = `view-${viewName}`;
  if (!document.getElementById(viewId) && ["projects", "models", "programs"].includes(viewName)) {
    viewId = "view-catalog";
  }

  const view = document.getElementById(viewId);
  if (view) view.classList.add("active");

  const titles = {
    dashboard: ["لوحة التحكم", "نظرة عامة على مستودعك الشخصي وحزم التثبيت أوفلاين"],
    catalog: ["الكتالوج الشامل", "كل مشاريعك ونماذجك وبرامجك وفهرسها المحلي"],
    projects: ["مشاريعي", "المشاريع والأعمال البرمجية ومصادرها"],
    models: ["نماذجي", "نماذج الذكاء الاصطناعي والأصول ثلاثية الأبعاد"],
    programs: ["برامجي والأدوات", "البرامج المثبتة والمحمولة وأدوات النظام"],
    languages: ["لغات البرمجة ومواقعها", "مكتبة تعلم ومشاريع وأفكار وأدوات المطورين V1"],
    lab: ["مختبر الأفكار", "استكشف الأفكار وحوّلها إلى مشاريع قابلة للتنفيذ"],
    forum: ["منتدى عالم التقنية", "ناقش المشاريع والأدوات واحصل على المساعدة من المجتمع"],
    packs: ["استوديو الحزم", "تجميع وبناء وتشغيل حزم ISO أوفلاين"],
    scanner: ["الماسح وبصمة SHA-256", "فحص الملفات ومطابقة سلامتها وتوثيقها"]
  };
  if (titles[viewName]) {
    $("#viewTitle").textContent = titles[viewName][0];
    $("#viewSubtitle").textContent = titles[viewName][1];
  }

  if (viewName === "projects" || viewName === "models" || viewName === "programs") {
    state.catalogCategory = viewName === "projects" ? "project" : viewName === "models" ? "model" : "program";
    $$("#categoryPills [data-cat]").forEach(button => button.classList.toggle("active", button.dataset.cat === state.catalogCategory));
    renderCatalog();
  }

  if (viewName === "packs") renderPacks();
  if (viewName === "scanner") renderVerifyTargets();
  if (viewName === "languages") renderLanguagesHub();
  if (viewName === "lab") renderLab();
  if (viewName === "forum") renderForum();
  closeSidebar();
}

function closeSidebar() {
  $("#sidebar")?.classList.remove("open");
  $("#sidebarBackdrop")?.classList.remove("open");
}

function renderLanguagesHub() {
  renderLanguagesGrid();
  renderLanguageResources();
  renderLanguageIdeas();
  renderDeveloperTools();
}

function renderLanguagesGrid() {
  const grid = $("#languagesGrid");
  if (!grid) return;
  const search = (state.languageSearch || "").trim().toLowerCase();
  const filtered = programmingLanguages.filter(language =>
    (state.languageCategory === "all" || language.category === state.languageCategory) &&
    (!search || `${language.name} ${language.level} ${language.tools} ${language.projects.join(" ")}`.toLowerCase().includes(search))
  );

  grid.innerHTML = filtered.length ? filtered.map(language => `
    <article class="language-card" style="--language-color:${language.color}">
      <div class="language-card-head">
        <div class="language-logo">${escapeHtml(language.symbol)}</div>
        <div>
          <h3>${escapeHtml(language.name)}</h3>
          <span>${escapeHtml(language.level)}</span>
        </div>
        <button class="language-favorite" type="button" data-language-name="${escapeHtml(language.name)}" title="حفظ ضمن اقتراحات المكتبة">☆</button>
      </div>
      <p><strong>الأدوات والإطارات:</strong> ${escapeHtml(language.tools)}</p>
      <div class="language-projects">
        ${language.projects.map(project => `<span>${escapeHtml(project)}</span>`).join("")}
      </div>
      <button class="btn-ghost btn-sm language-details-btn" type="button" data-language-details="${language.id}">استكشف اللغة والمشاريع ←</button>
    </article>
  `).join("") : `<div class="empty-state" style="grid-column:1/-1"><strong>لا توجد لغة مطابقة</strong><p>جرّب فئة أو كلمة بحث أخرى.</p></div>`;
}

function renderLanguageResources() {
  const list = $("#languageResourcesList");
  if (!list) return;
  list.innerHTML = languageResources.map(resource => `
    <article class="resource-item">
      <div class="resource-logo">${escapeHtml(resource.icon)}</div>
      <div class="resource-copy">
        <h4>${escapeHtml(resource.name)}</h4>
        <span>${escapeHtml(resource.for)}</span>
        <p>${escapeHtml(resource.description)}</p>
      </div>
      <a class="resource-link" href="https://${resource.link}" target="_blank" rel="noopener noreferrer" title="فتح الموقع">↗</a>
    </article>
  `).join("");
}

function renderLanguageIdeas() {
  const list = $("#languageIdeasList");
  if (!list) return;
  list.innerHTML = languageIdeas.map(idea => `
    <article class="idea-item">
      <div class="idea-icon">${idea.icon}</div>
      <div>
        <div class="idea-head"><h4>${escapeHtml(idea.title)}</h4><span>${escapeHtml(idea.level)}</span></div>
        <small>${escapeHtml(idea.language)}</small>
        <p>${escapeHtml(idea.text)}</p>
      </div>
    </article>
  `).join("");
}

function renderDeveloperTools() {
  const list = $("#developerToolsList");
  if (!list) return;
  list.innerHTML = developerTools.map(tool => `
    <article class="tool-item">
      <div class="tool-logo">${escapeHtml(tool.icon)}</div>
      <div class="tool-copy">
        <h4>${escapeHtml(tool.name)}</h4>
        <span>${escapeHtml(tool.category)}</span>
        <p>${escapeHtml(tool.detail)}</p>
      </div>
    </article>
  `).join("");
}

function renderForum() {
  const list = $("#forumThreadList");
  if (!list) return;
  const search = state.forumSearch.trim().toLowerCase();
  let threads = state.forumThreads.filter(thread =>
    (state.forumCategory === "all" || thread.category === state.forumCategory) &&
    (!search || `${thread.title} ${thread.body} ${thread.author} ${thread.tag}`.toLowerCase().includes(search))
  );

  if (state.forumSort === "latest") {
    threads = [...threads].reverse();
  } else if (state.forumSort === "unanswered") {
    threads = threads.filter(thread => !thread.comments);
  } else {
    threads = [...threads].sort((a, b) => (b.hot || 0) - (a.hot || 0));
  }

  if ($("#forumAllCount")) $("#forumAllCount").textContent = state.forumThreads.length;

  list.innerHTML = threads.length ? threads.map(thread => `
    <article class="forum-thread-card ${thread.unread ? "unread" : ""}" data-thread-id="${thread.id}">
      <div class="forum-author-avatar">${escapeHtml(thread.initials)}</div>
      <div class="forum-thread-main">
        <div class="forum-thread-meta">
          <strong>${escapeHtml(thread.author)}</strong>
          <span>${escapeHtml(thread.role)}</span>
          <i></i>
          <small>${escapeHtml(thread.time)}</small>
        </div>
        <h3>${escapeHtml(thread.title)}</h3>
        <p>${escapeHtml(thread.body)}</p>
        <div class="forum-thread-footer">
          <button class="forum-tag" type="button">#${escapeHtml(thread.tag.replace(/^#/, ""))}</button>
          <div class="forum-thread-actions">
            <button type="button" data-forum-like="${thread.id}" title="إعجاب">♡ <span>${thread.likes}</span></button>
            <button type="button" title="الردود">◉ <span>${thread.comments}</span></button>
            <span title="المشاهدات">◌ ${thread.views}</span>
          </div>
        </div>
      </div>
    </article>
  `).join("") : `<div class="empty-state"><strong>لا توجد موضوعات مطابقة</strong><p>جرّب كلمة بحث أخرى أو أنشئ موضوعًا جديدًا.</p></div>`;
}

function likeForumThread(threadId) {
  const thread = state.forumThreads.find(entry => entry.id === threadId);
  if (!thread) return;
  thread.likes = (Number(thread.likes) || 0) + 1;
  saveState();
  renderForum();
  toast("تم تسجيل إعجابك بالموضوع.");
}

function submitForumThread(event) {
  event.preventDefault();
  const title = $("#forumThreadTitle").value.trim();
  const body = $("#forumThreadBody").value.trim();
  if (!title || !body) return;
  let tag = $("#forumThreadTag").value.trim() || "Discussion";
  if (!tag.startsWith("#")) tag = `#${tag}`;
  const thread = {
    id: `thread-${Date.now()}`,
    category: $("#forumThreadCategory").value,
    title,
    author: "مستودع التقني",
    initials: "م",
    role: "عضو المجتمع",
    time: "الآن",
    tag,
    body,
    likes: 0,
    comments: 0,
    views: 1,
    hot: 1,
    unread: true
  };
  state.forumThreads.unshift(thread);
  saveState();
  closeModal("forumThreadModal");
  $("#forumThreadForm").reset();
  addActivity(`تم نشر موضوع منتدى: ${title}`);
  renderForum();
  toast("تم نشر موضوعك في المنتدى.");
}

function renderLab() {
  const grid = $("#labGrid");
  if (!grid) return;
  if ($("#labIdeaCount")) $("#labIdeaCount").textContent = labIdeas.length;

  let ideas = labIdeas.filter(idea => {
    const categoryMatch = state.labCategory === "all" || idea.category === state.labCategory;
    const difficultyMatch = state.labDifficulty === "all" || idea.difficulty === state.labDifficulty;
    const favoriteMatch = !state.labFavoriteOnly || state.labFavoriteIds.has(idea.id);
    return categoryMatch && difficultyMatch && favoriteMatch;
  });

  if (state.labSort === "easy") {
    const order = { "مبتدئ": 0, "متوسط": 1, "متقدم": 2 };
    ideas = [...ideas].sort((a, b) => order[a.difficulty] - order[b.difficulty]);
  } else if (state.labSort === "name") {
    ideas = [...ideas].sort((a, b) => a.title.localeCompare(b.title, "ar"));
  }

  if ($("#labResultCount")) $("#labResultCount").textContent = `${ideas.length} فكرة`;

  grid.innerHTML = ideas.length ? ideas.map(idea => `
    <article class="lab-card" data-lab-card="${idea.id}">
      <div class="lab-card-head">
        <div class="lab-icon">${idea.icon}</div>
        <button class="lab-favorite ${state.labFavoriteIds.has(idea.id) ? "active" : ""}" type="button" data-toggle-lab-favorite="${idea.id}" title="${state.labFavoriteIds.has(idea.id) ? "إزالة من المفضلة" : "إضافة للمفضلة"}">${state.labFavoriteIds.has(idea.id) ? "★" : "☆"}</button>
      </div>
      <div class="lab-card-meta">
        <span>${escapeHtml(idea.category)}</span>
        <span class="difficulty-${idea.difficulty}">${escapeHtml(idea.difficulty)}</span>
      </div>
      <h3>${escapeHtml(idea.title)}</h3>
      <p>${escapeHtml(idea.description)}</p>
      <div class="lab-card-facts">
        <span>⏱ ${escapeHtml(idea.duration)}</span>
        <span>⌁ ${escapeHtml(idea.language)}</span>
      </div>
      <div class="lab-card-actions">
        <button class="btn-ghost btn-sm" type="button" data-lab-details="${idea.id}">تفاصيل الخطة</button>
        <button class="btn-primary btn-sm" type="button" data-create-lab-project="${idea.id}">تحويل إلى مشروع</button>
      </div>
    </article>
  `).join("") : `<div class="empty-state" style="grid-column:1/-1"><strong>لا توجد أفكار مطابقة</strong><p>جرّب تغيير الفئة أو مستوى الصعوبة.</p></div>`;
}

function toggleLabFavorite(ideaId) {
  if (state.labFavoriteIds.has(ideaId)) {
    state.labFavoriteIds.delete(ideaId);
  } else {
    state.labFavoriteIds.add(ideaId);
  }
  saveState();
  renderLab();
  toast(state.labFavoriteIds.has(ideaId) ? "تمت إضافة الفكرة للمفضلة." : "تمت إزالة الفكرة من المفضلة.");
}

function openLabDetails(ideaId) {
  const idea = labIdeas.find(entry => entry.id === ideaId);
  if (!idea) return;
  $("#detailBadge").textContent = `${idea.icon} فكرة مشروع`;
  $("#detailBadge").className = "cat-badge model";
  $("#detailTitle").textContent = idea.title;
  $("#detailBody").innerHTML = `
    <div class="lab-detail-lead">
      <span class="lab-detail-icon">${idea.icon}</span>
      <p>${escapeHtml(idea.description)}</p>
    </div>
    <div class="detail-kv-grid">
      <div class="detail-kv"><span>اللغة</span><strong>${escapeHtml(idea.language)}</strong></div>
      <div class="detail-kv"><span>الصعوبة والمدة</span><strong>${escapeHtml(idea.difficulty)} • ${escapeHtml(idea.duration)}</strong></div>
    </div>
    <h4 style="margin:12px 0 7px">الأدوات والتقنيات</h4>
    <div class="tags-row">${idea.tools.map(tool => `<span class="tag-chip">${escapeHtml(tool)}</span>`).join("")}</div>
    <h4 style="margin:14px 0 7px">خطة التنفيذ</h4>
    <ol class="lab-stage-list">${idea.stages.map((stage, index) => `<li><span>${index + 1}</span><strong>${escapeHtml(stage)}</strong></li>`).join("")}</ol>
    <div class="modal-footer">
      <button class="btn-secondary" type="button" data-export-lab-idea="${idea.id}" data-format="json">تصدير JSON</button>
      <button class="btn-secondary" type="button" data-export-lab-idea="${idea.id}" data-format="markdown">تصدير Markdown</button>
      <button class="btn-primary" type="button" data-create-lab-project="${idea.id}">تحويل إلى مشروع</button>
    </div>`;
  openModal("detailModal");
}

function createLabProject(ideaId) {
  const idea = labIdeas.find(entry => entry.id === ideaId);
  if (!idea) return;
  closeModal("detailModal");
  openItemModal();
  $("#itemCategory").value = "project";
  $("#itemName").value = idea.title;
  $("#itemPlatform").value = idea.language;
  $("#itemTags").value = `${idea.category}, مشروع مختبري, ${idea.language}`;
  $("#itemNotes").value = `${idea.description}\n\nالخطة:\n${idea.stages.map((stage, index) => `${index + 1}. ${stage}`).join("\n")}`;
  $("#itemPriority").value = "5";
  addActivity(`تم تجهيز مشروع من فكرة مختبر: ${idea.title}`);
  toast("تم تحويل الفكرة إلى مشروع قابل للتعديل.");
}

function buildLabIdeaExport(idea, format) {
  if (format === "markdown") {
    return `# ${idea.title}\n\n${idea.description}\n\n- التصنيف: ${idea.category}\n- اللغة: ${idea.language}\n- الصعوبة: ${idea.difficulty}\n- المدة المتوقعة: ${idea.duration}\n\n## الأدوات والتقنيات\n\n${idea.tools.map(tool => `- ${tool}`).join("\n")}\n\n## خطة التنفيذ\n\n${idea.stages.map((stage, index) => `${index + 1}. ${stage}`).join("\n")}\n`;
  }
  return JSON.stringify({
    title: idea.title,
    category: idea.category,
    icon: idea.icon,
    language: idea.language,
    difficulty: idea.difficulty,
    duration: idea.duration,
    description: idea.description,
    tools: idea.tools,
    stages: idea.stages
  }, null, 2);
}

function exportLabIdea(ideaId, format) {
  const idea = labIdeas.find(entry => entry.id === ideaId);
  if (!idea) return;
  const content = buildLabIdeaExport(idea, format);
  downloadTextFile(`${sanitizeFileName(idea.title)}.${format === "markdown" ? "md" : "json"}`, content, format === "json" ? "application/json" : "text/markdown");
  toast(format === "markdown" ? "تم تصدير خطة Markdown." : "تم تصدير خطة JSON.");
}

function downloadTextFile(fileName, content, type) {
  const blob = new Blob([content], { type: `${type};charset=utf-8` });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(link.href);
}

function exportLabFavorites() {
  const favorites = labIdeas.filter(idea => state.labFavoriteIds.has(idea.id));
  const content = JSON.stringify({ name: "VaultISO V1 - Idea Lab Favorites", exportedAt: new Date().toISOString(), ideas: favorites }, null, 2);
  downloadTextFile("VaultISO-V1-Idea-Lab-Favorites.json", content, "application/json");
  toast("تم تصدير الأفكار المفضلة.");
}

function openLanguageDetails(languageId) {
  const language = programmingLanguages.find(item => item.id === languageId);
  if (!language) return;
  const detailModal = $("#detailModal");
  $("#detailBadge").textContent = `${language.symbol} لغة برمجة`;
  $("#detailBadge").className = "cat-badge model";
  $("#detailTitle").textContent = language.name;
  $("#detailBody").innerHTML = `
    <div class="detail-kv-grid">
      <div class="detail-kv"><span>مجال الاستخدام</span><strong>${escapeHtml(language.level)}</strong></div>
      <div class="detail-kv"><span>الأدوات والإطارات</span><strong>${escapeHtml(language.tools)}</strong></div>
    </div>
    <h4 style="margin:8px 0">مشاريع مقترحة بهذه اللغة</h4>
    <div class="tags-row">${language.projects.map(project => `<span class="tag-chip">${escapeHtml(project)}</span>`).join("")}</div>
    <div class="modal-footer">
      <button class="btn-primary" type="button" data-add-language-project="${language.id}">إنشاء مشروع بهذه اللغة</button>
      <button class="btn-secondary" type="button" data-close-modal="detailModal">إغلاق</button>
    </div>`;
  openModal("detailModal");
}

function createLanguageProject(languageId) {
  const language = programmingLanguages.find(item => item.id === languageId);
  if (!language) return;
  const suggestedName = language.projects[0] || `مشروع ${language.name}`;
  closeModal("detailModal");
  openItemModal();
  $("#itemCategory").value = "project";
  $("#itemName").value = suggestedName;
  $("#itemPlatform").value = language.name;
  $("#itemTags").value = `${language.name}, مشروع مقترح`;
  $("#itemNotes").value = `مشروع عملي مقترح بلغة ${language.name}. الأدوات المقترحة: ${language.tools}.`;
  toast(`تم تجهيز نموذج مشروع ${language.name}.`);
}

function renderDashboard() {
  const items = state.items;
  const packs = state.packs;
  const projectCount = items.filter(item => item.category === "project").length;
  const modelCount = items.filter(item => item.category === "model").length;
  const programCount = items.filter(item => item.category === "program").length;
  const totalMB = items.reduce((sum, item) => sum + (Number(item.sizeMB) || 0), 0);
  const verifiedCount = items.filter(item => item.sha256?.trim()).length;
  const verifiedPct = items.length ? Math.round((verifiedCount / items.length) * 100) : 0;

  if ($("#kpiTotalItems")) $("#kpiTotalItems").textContent = items.length;
  if ($("#kpiBreakdownText")) $("#kpiBreakdownText").textContent = `${projectCount} مشروع • ${modelCount} نموذج • ${programCount} برنامج`;
  if ($("#kpiTotalSize")) $("#kpiTotalSize").textContent = formatBytesFromMB(totalMB);
  if ($("#kpiTotalPacks")) $("#kpiTotalPacks").textContent = packs.length;
  if ($("#kpiVerifiedCount")) $("#kpiVerifiedCount").textContent = verifiedCount;
  if ($("#kpiVerifiedPct")) $("#kpiVerifiedPct").textContent = `${verifiedPct}%`;
  if ($("#railVerifiedProgress")) $("#railVerifiedProgress").style.width = `${verifiedPct}%`;
  if ($("#sidebarTotalSize")) $("#sidebarTotalSize").textContent = formatBytesFromMB(totalMB);
  if ($("#sidebarVerifiedMeter")) $("#sidebarVerifiedMeter").style.width = `${verifiedPct}%`;
  if ($("#sidebarVerifiedText")) $("#sidebarVerifiedText").textContent = `${verifiedPct}% موثق ببصمة SHA-256`;
  if ($("#dashboardAllCount")) $("#dashboardAllCount").textContent = items.length;

  ["badge-all", "badge-project", "badge-model", "badge-program", "badge-packs"].forEach(id => {
    const element = document.getElementById(id);
    if (!element) return;
    if (id === "badge-all") element.textContent = items.length;
    if (id === "badge-project") element.textContent = projectCount;
    if (id === "badge-model") element.textContent = modelCount;
    if (id === "badge-program") element.textContent = programCount;
    if (id === "badge-packs") element.textContent = packs.length;
  });

  const groups = [
    { key: "project", name: "المشاريع", color: "#8b5cf6", value: items.filter(i => i.category === "project").reduce((sum, i) => sum + (Number(i.sizeMB) || 0), 0) },
    { key: "model", name: "النماذج", color: "#06b6d4", value: items.filter(i => i.category === "model").reduce((sum, i) => sum + (Number(i.sizeMB) || 0), 0) },
    { key: "program", name: "البرامج", color: "#f59e0b", value: items.filter(i => i.category === "program").reduce((sum, i) => sum + (Number(i.sizeMB) || 0), 0) }
  ];
  const storageBar = $("#storageBar");
  if (storageBar) {
    storageBar.innerHTML = groups.map(group => {
      const pct = totalMB ? (group.value / totalMB) * 100 : 0;
      return `<span class="storage-seg" style="width:${pct}%;background:${group.color}"></span>`;
    }).join("");
  }
  const storageLegend = $("#storageLegend");
  if (storageLegend) {
    storageLegend.innerHTML = groups.map(group =>
      `<div class="legend-item"><div class="legend-item-head"><i class="legend-dot" style="background:${group.color}"></i>${group.name}</div><strong>${formatBytesFromMB(group.value)}</strong><small>${items.filter(i => i.category === group.key).length} عنصر</small></div>`
    ).join("");
  }

  const packsList = $("#dashboardPacksList");
  if (packsList) {
    packsList.innerHTML = packs.length ? packs.slice(0, 4).map(pack => {
      const packItems = state.items.filter(item => pack.itemIds.includes(item.id));
      const size = packItems.reduce((sum, item) => sum + (Number(item.sizeMB) || 0), 0);
      return `<button class="mini-row" type="button" data-open-pack="${pack.id}"><div class="mini-row-title"><span class="mini-pack-dot">💿</span><div><strong>${escapeHtml(pack.name)}</strong><small>${packItems.length} عناصر • ${formatBytesFromMB(size)}</small></div></div><span>‹</span></button>`;
    }).join("") : `<div class="empty-state" style="padding:18px">لا توجد حزم بعد.</div>`;
  }

  const activityList = $("#dashboardActivityList");
  if (activityList) {
    activityList.innerHTML = state.activities.length ? state.activities.slice(0, 5).map(activity =>
      `<div class="activity-item"><span>${escapeHtml(activity.text)}</span><small>${escapeHtml(activity.time)}</small></div>`
    ).join("") : `<div class="empty-state" style="padding:18px">لا توجد نشاطات مسجلة.</div>`;
  }

  renderDashboardCards();
}

function previewClass(category) {
  return category === "project" ? "preview-analytics" : category === "model" ? "preview-ai" : "preview-tools";
}

function renderDashboardCards() {
  const container = $("#dashboardRecentList");
  if (!container) return;
  let filtered = [...state.items];
  if (state.dashboardCategory === "favorite") {
    filtered = filtered.filter(item => item.favorite);
  } else if (state.dashboardCategory !== "all") {
    filtered = filtered.filter(item => item.category === state.dashboardCategory);
  }
  filtered = filtered.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).slice(0, 6);

  if (!filtered.length) {
    container.innerHTML = `<div class="empty-state" style="grid-column:1/-1">لا توجد عناصر في هذا التصنيف.</div>`;
    return;
  }

  container.innerHTML = filtered.map(item => {
    const meta = categoryMeta(item.category);
    const verified = item.sha256?.trim();
    return `<article class="project-card" data-item-card="${item.id}">
      <div class="project-preview ${previewClass(item.category)}"><span>${escapeHtml(meta.icon)}</span><i></i><i></i><b></b><button class="card-favorite ${item.favorite ? "active" : ""}" type="button" data-toggle-favorite="${item.id}" title="${item.favorite ? "إزالة من المفضلة" : "إضافة للمفضلة"}">${item.favorite ? "★" : "☆"}</button></div>
      <div class="project-card-copy">
        <div><h3>${escapeHtml(item.name)}</h3><span class="project-type">${meta.name} · ${escapeHtml(item.platform || item.installType)}</span></div>
        <span class="project-status ${verified ? "status-done" : "status-progress"}">${verified ? "موثق" : "قيد التنظيم"}</span>
      </div>
      <div class="project-card-foot"><span>${formatBytesFromMB(item.sizeMB)} · ${escapeHtml(item.version || "بدون إصدار")}</span><span class="project-card-more" data-item-detail="${item.id}" title="عرض التفاصيل">•••</span></div>
    </article>`;
  }).join("");
}

function renderCatalog() {
  const container = $("#catalogContainer");
  if (!container) return;
  const search = ($("#globalSearch")?.value || "").trim().toLowerCase();
  const installType = $("#filterInstallType")?.value || "all";
  const verify = $("#filterVerify")?.value || "all";
  const sort = $("#sortSelect")?.value || "newest";

  let items = state.items.filter(item => {
    const categoryMatch = state.catalogCategory === "all" || item.category === state.catalogCategory;
    const installMatch = installType === "all" || item.installType === installType;
    const verifyMatch = verify === "all" || (verify === "verified" ? !!item.sha256?.trim() : !item.sha256?.trim());
    const favoriteOnly = $("#filterFavorite")?.value === "favorite";
    const favoriteMatch = !favoriteOnly || item.favorite;
    const haystack = `${item.name} ${item.version} ${item.platform} ${item.tags?.join(" ")} ${item.sha256}`.toLowerCase();
    return categoryMatch && installMatch && verifyMatch && favoriteMatch && (!search || haystack.includes(search));
  });

  items.sort((a, b) => {
    if (sort === "name") return a.name.localeCompare(b.name, "ar");
    if (sort === "size-desc") return (b.sizeMB || 0) - (a.sizeMB || 0);
    if (sort === "size-asc") return (a.sizeMB || 0) - (b.sizeMB || 0);
    if (sort === "rating") return (b.priority || 0) - (a.priority || 0);
    return (b.createdAt || 0) - (a.createdAt || 0);
  });

  $("#catalogResultCount").textContent = `${items.length} عنصر`;
  if (!items.length) {
    container.innerHTML = `<div class="empty-state"><strong>لا توجد عناصر مطابقة</strong><p>جرّب تغيير كلمات البحث أو التصفية.</p></div>`;
    return;
  }

  if (state.catalogView === "table") {
    container.innerHTML = `<div class="catalog-table-wrap"><table class="catalog-table"><thead><tr><th><input type="checkbox" id="tableSelectAll" /></th><th>الاسم</th><th>التصنيف</th><th>الإصدار</th><th>الحجم</th><th>النوع</th><th>التوثيق</th><th>إجراء</th></tr></thead><tbody>${items.map(item => {
      const meta = categoryMeta(item.category);
      return `<tr><td><input type="checkbox" class="catalog-check" data-item-id="${item.id}" ${state.selectedIds.has(item.id) ? "checked" : ""}></td><td><strong>${escapeHtml(item.name)}</strong></td><td>${meta.icon} ${meta.name}</td><td>${escapeHtml(item.version || "-")}</td><td>${formatBytesFromMB(item.sizeMB)}</td><td>${escapeHtml(item.installType)}</td><td>${item.sha256?.trim() ? "✓ موثق" : "غير موثق"}</td><td><button class="btn-ghost btn-sm" type="button" data-item-detail="${item.id}">عرض</button></td></tr>`;
    }).join("")}</tbody></table></div>`;
  } else {
    container.innerHTML = `<div class="catalog-grid">${items.map(item => {
      const meta = categoryMeta(item.category);
      const selected = state.selectedIds.has(item.id);
      const tags = item.tags?.length ? item.tags.slice(0, 3).map(tag => `<span class="tag-chip">${escapeHtml(tag)}</span>`).join("") : "";
      return `<article class="item-card ${selected ? "selected" : ""}">
        <div class="item-card-top"><div class="item-check-wrap"><input type="checkbox" class="catalog-check" data-item-id="${item.id}" ${selected ? "checked" : ""}><span class="cat-badge ${meta.className}">${meta.icon} ${meta.name}</span></div><button class="card-favorite ${item.favorite ? "active" : ""}" type="button" data-toggle-favorite="${item.id}" title="${item.favorite ? "إزالة من المفضلة" : "إضافة للمفضلة"}">${item.favorite ? "★" : "☆"}</button></div>
        <h3 class="item-title" data-item-detail="${item.id}">${escapeHtml(item.name)}</h3>
        <div class="item-sub"><span class="mono-chip">${escapeHtml(item.version || "بدون إصدار")}</span><span>${formatBytesFromMB(item.sizeMB)}</span>${item.sha256?.trim() ? `<span class="verified-badge">✓ SHA-256</span>` : ""}</div>
        <p class="item-desc">${escapeHtml(item.notes || "لا توجد ملاحظات إضافية.")}</p>
        <div class="tags-row">${tags}</div>
        <div class="item-card-footer"><span class="mono-chip">${escapeHtml(item.platform || item.installType)}</span><div class="item-card-actions"><button class="btn-ghost btn-sm" type="button" data-item-detail="${item.id}">تفاصيل</button><button class="btn-ghost btn-sm" type="button" data-edit-item="${item.id}">تعديل</button><button class="btn-ghost btn-sm" type="button" data-duplicate-item="${item.id}" title="نسخ العنصر">نسخ</button></div></div>
      </article>`;
    }).join("")}</div>`;
  }
  updateSelectionBar();
}

function updateSelectionBar() {
  const bar = $("#selectionBar");
  if (!bar) return;
  const count = state.selectedIds.size;
  const size = state.items.filter(item => state.selectedIds.has(item.id)).reduce((sum, item) => sum + (Number(item.sizeMB) || 0), 0);
  bar.classList.toggle("hidden", count === 0);
  if ($("#selectionCountText")) $("#selectionCountText").textContent = `${count} عنصر محدد`;
  if ($("#selectionSizeText")) $("#selectionSizeText").textContent = `(${formatBytesFromMB(size)})`;
}

function openItemModal(itemId = null) {
  const form = $("#itemForm");
  form?.reset();
  $("#itemId").value = itemId || "";
  $("#itemModalTitle").textContent = itemId ? "تعديل عنصر المستودع" : "إضافة عنصر جديد للمستودع";
  if (itemId) {
    const item = state.items.find(entry => entry.id === itemId);
    if (!item) return;
    $("#itemCategory").value = item.category;
    $("#itemName").value = item.name || "";
    $("#itemVersion").value = item.version || "";
    $("#itemSizeValue").value = item.sizeMB || 0;
    $("#itemSizeUnit").value = "MB";
    $("#itemInstallType").value = item.installType || "portable";
    $("#itemPlatform").value = item.platform || "";
    $("#itemPath").value = item.path || "";
    $("#itemCommand").value = item.command || "";
    $("#itemSha256").value = item.sha256 || "";
    $("#itemTags").value = item.tags?.join(", ") || "";
    $("#itemPriority").value = String(item.priority || 4);
    $("#itemNotes").value = item.notes || "";
  }
  openModal("itemModal");
}

function saveItem(event) {
  event.preventDefault();
  const id = $("#itemId").value;
  let sizeMB = Number($("#itemSizeValue").value) || 0;
  const unit = $("#itemSizeUnit").value;
  if (unit === "GB") sizeMB *= 1024;
  if (unit === "KB") sizeMB /= 1024;

  const item = {
    id: id || `item-${Date.now()}`,
    category: $("#itemCategory").value,
    name: $("#itemName").value.trim(),
    version: $("#itemVersion").value.trim(),
    sizeMB,
    installType: $("#itemInstallType").value,
    platform: $("#itemPlatform").value.trim(),
    path: $("#itemPath").value.trim(),
    command: $("#itemCommand").value.trim(),
    sha256: $("#itemSha256").value.trim(),
    tags: $("#itemTags").value.split(",").map(tag => tag.trim()).filter(Boolean),
    priority: Number($("#itemPriority").value),
    favorite: id ? (state.items.find(entry => entry.id === id)?.favorite || false) : false,
    notes: $("#itemNotes").value.trim(),
    createdAt: id ? (state.items.find(entry => entry.id === id)?.createdAt || Date.now()) : Date.now()
  };

  if (id) {
    state.items = state.items.map(entry => entry.id === id ? item : entry);
  } else {
    state.items.unshift(item);
  }
  saveState();
  closeModal("itemModal");
  addActivity(id ? `تم تعديل العنصر ${item.name}` : `تمت إضافة العنصر ${item.name}`);
  renderDashboard();
  renderCatalog();
  toast(id ? "تم حفظ التعديلات." : "تمت إضافة العنصر للمستودع.");
}

function openItemDetail(itemId) {
  const item = state.items.find(entry => entry.id === itemId);
  if (!item) return;
  const meta = categoryMeta(item.category);
  $("#detailBadge").textContent = `${meta.icon} ${meta.name}`;
  $("#detailBadge").className = `cat-badge ${meta.className}`;
  $("#detailTitle").textContent = item.name;
  $("#detailBody").innerHTML = `
    <div class="detail-kv-grid">
      <div class="detail-kv"><span>الإصدار</span><strong>${escapeHtml(item.version || "-")}</strong></div>
      <div class="detail-kv"><span>الحجم</span><strong>${formatBytesFromMB(item.sizeMB)}</strong></div>
      <div class="detail-kv"><span>النوع</span><strong>${escapeHtml(item.installType)}</strong></div>
      <div class="detail-kv"><span>البيئة</span><strong>${escapeHtml(item.platform || "-")}</strong></div>
      <div class="detail-kv span-2"><span>المسار المحلي أو المصدر</span><code>${escapeHtml(item.path || "-")}</code></div>
      <div class="detail-kv span-2"><span>أمر التثبيت أو التشغيل</span><code>${escapeHtml(item.command || "-")}</code></div>
      <div class="detail-kv span-2"><span>SHA-256</span><code>${escapeHtml(item.sha256 || "لم يتم حساب البصمة بعد")}</code></div>
    </div>
    <p>${escapeHtml(item.notes || "لا توجد ملاحظات.")}</p>
    <div class="modal-footer"><button class="btn-danger" type="button" id="deleteItemBtn" data-delete-item="${item.id}">حذف العنصر</button><button class="btn-secondary" type="button" data-toggle-favorite="${item.id}">${item.favorite ? "★ إزالة من المفضلة" : "☆ إضافة للمفضلة"}</button><button class="btn-secondary" type="button" data-duplicate-item="${item.id}">نسخ العنصر</button><button class="btn-secondary" type="button" data-edit-item="${item.id}">تعديل</button><button class="btn-primary" type="button" data-close-modal="detailModal">إغلاق</button></div>`;
  openModal("detailModal");
}

function deleteItem(itemId) {
  const item = state.items.find(entry => entry.id === itemId);
  if (!item || !confirm(`حذف العنصر "${item.name}" من المستودع؟`)) return;
  state.items = state.items.filter(entry => entry.id !== itemId);
  state.packs.forEach(pack => pack.itemIds = pack.itemIds.filter(id => id !== itemId));
  state.selectedIds.delete(itemId);
  saveState();
  closeModal("detailModal");
  addActivity(`تم حذف العنصر ${item.name}`);
  renderDashboard();
  renderCatalog();
  toast("تم حذف العنصر.");
}

function toggleFavorite(itemId) {
  const item = state.items.find(entry => entry.id === itemId);
  if (!item) return;
  item.favorite = !item.favorite;
  saveState();
  addActivity(`${item.favorite ? "تمت إضافة" : "تمت إزالة"} ${item.name} ${item.favorite ? "إلى المفضلة" : "من المفضلة"}`);
  renderDashboard();
  renderCatalog();
  toast(item.favorite ? "تمت الإضافة للمفضلة." : "تمت الإزالة من المفضلة.");
  if (!$("#detailModal")?.classList.contains("hidden")) openItemDetail(itemId);
}

function duplicateItem(itemId) {
  const item = state.items.find(entry => entry.id === itemId);
  if (!item) return;
  const copy = {
    ...item,
    id: `item-${Date.now()}`,
    name: `${item.name} — نسخة`,
    favorite: false,
    createdAt: Date.now()
  };
  state.items.unshift(copy);
  saveState();
  closeModal("detailModal");
  addActivity(`تم نسخ العنصر ${item.name}`);
  renderDashboard();
  renderCatalog();
  toast("تم نسخ العنصر بنجاح.");
}

function renderPacks() {
  const grid = $("#packsGrid");
  if (!grid) return;
  if (!state.packs.length) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1"><strong>لا توجد حزم ISO بعد</strong><p>استخدم زر إنشاء حزمة أو اختر عناصر من الكتالوج ثم اجمعها في حزمة.</p></div>`;
    return;
  }
  grid.innerHTML = state.packs.map(pack => {
    const items = state.items.filter(item => pack.itemIds.includes(item.id));
    const size = items.reduce((sum, item) => sum + (Number(item.sizeMB) || 0), 0);
    const rows = items.slice(0, 4).map(item => `<div class="pack-preview-row"><span>${escapeHtml(item.name)}</span><span>${formatBytesFromMB(item.sizeMB)}</span></div>`).join("");
    return `<article class="pack-card theme-${pack.theme}">
      <div class="pack-card-head"><div><span class="cat-badge model">💿 ${escapeHtml(pack.targetOs)}</span><h3 style="margin:8px 0 2px">${escapeHtml(pack.name)}</h3><p style="margin:0;color:var(--text-muted);font-size:.78rem">${escapeHtml(pack.version)} · ${items.length} عنصر · ${formatBytesFromMB(size)}</p></div><div class="pack-disc-mini"></div></div>
      <p style="margin:0;color:var(--text-muted);font-size:.82rem">${escapeHtml(pack.description || "حزمة أوفلاين مخصصة.")}</p>
      <div class="pack-items-preview">${rows || "<span>الحزمة فارغة حاليًا.</span>"}</div>
      <div class="pack-card-actions"><button class="btn-primary btn-sm" type="button" data-export-pack="${pack.id}">تصدير وبناء الحزمة</button><button class="btn-secondary btn-sm" type="button" data-edit-pack="${pack.id}">تعديل</button><button class="btn-ghost btn-sm" type="button" data-delete-pack="${pack.id}">حذف</button></div>
    </article>`;
  }).join("");
}

function openPackModal(packId = null, preselectedIds = []) {
  const form = $("#packForm");
  form?.reset();
  state.editingPackId = packId;
  $("#packId").value = packId || "";
  $("#packModalTitle").textContent = packId ? "تعديل حزمة ISO" : "إنشاء حزمة ISO جديدة";

  let pack = null;
  if (packId) {
    pack = state.packs.find(entry => entry.id === packId);
    if (!pack) return;
    $("#packName").value = pack.name;
    $("#packVersion").value = pack.version;
    $("#packTargetOs").value = pack.targetOs;
    $("#packTheme").value = pack.theme;
    $("#packDesc").value = pack.description;
  } else {
    $("#packVersion").value = "v1.0";
  }
  const selected = new Set(pack ? pack.itemIds : preselectedIds);
  renderPackPicker(selected);
  openModal("packModal");
}

function renderPackPicker(selected = new Set()) {
  const search = ($("#packItemSearch")?.value || "").trim().toLowerCase();
  const list = $("#packPickerList");
  if (!list) return;
  const items = state.items.filter(item => `${item.name} ${item.tags?.join(" ")}`.toLowerCase().includes(search));
  list.innerHTML = items.map(item => `<label class="picker-item"><span><input type="checkbox" class="pack-picker-check" data-pack-item-id="${item.id}" ${selected.has(item.id) ? "checked" : ""}> ${escapeHtml(item.name)}</span><span>${formatBytesFromMB(item.sizeMB)}</span></label>`).join("") || `<div class="empty-state" style="padding:18px">لا توجد عناصر مطابقة.</div>`;
  updatePackPickerMeta(selected);
}

function updatePackPickerMeta(selected) {
  const size = state.items.filter(item => selected.has(item.id)).reduce((sum, item) => sum + (Number(item.sizeMB) || 0), 0);
  if ($("#packSelectedCount")) $("#packSelectedCount").textContent = selected.size;
  if ($("#packSelectedSize")) $("#packSelectedSize").textContent = formatBytesFromMB(size);
}

function savePack(event) {
  event.preventDefault();
  const packId = $("#packId").value;
  const selected = new Set($$(".pack-picker-check:checked").map(input => input.dataset.packItemId));
  const name = $("#packName").value.trim();
  if (!name) return;
  const pack = {
    id: packId || `pack-${Date.now()}`,
    name,
    version: $("#packVersion").value.trim() || "v1.0",
    targetOs: $("#packTargetOs").value,
    theme: $("#packTheme").value,
    description: $("#packDesc").value.trim(),
    itemIds: [...selected],
    createdAt: packId ? (state.packs.find(entry => entry.id === packId)?.createdAt || Date.now()) : Date.now()
  };
  if (packId) state.packs = state.packs.map(entry => entry.id === packId ? pack : entry);
  else state.packs.unshift(pack);
  saveState();
  closeModal("packModal");
  addActivity(packId ? `تم تعديل الحزمة ${pack.name}` : `تم إنشاء الحزمة ${pack.name}`);
  renderPacks();
  renderDashboard();
  toast(packId ? "تم تحديث الحزمة." : "تم إنشاء حزمة ISO جديدة.");
}

function deletePack(packId) {
  const pack = state.packs.find(entry => entry.id === packId);
  if (!pack || !confirm(`حذف الحزمة "${pack.name}"؟`)) return;
  state.packs = state.packs.filter(entry => entry.id !== packId);
  saveState();
  addActivity(`تم حذف الحزمة ${pack.name}`);
  renderPacks();
  renderDashboard();
  toast("تم حذف الحزمة.");
}

function sanitizeFileName(value) {
  return String(value).replace(/[<>:"/\\|?*\u0000-\u001F]/g, "-").trim() || "Vault-Pack";
}

function buildPackExport(pack, tab) {
  const items = state.items.filter(item => pack.itemIds.includes(item.id));
  const manifest = {
    name: pack.name,
    version: pack.version,
    targetOs: pack.targetOs,
    createdAt: new Date().toISOString(),
    itemCount: items.length,
    items: items.map(item => ({
      name: item.name,
      version: item.version,
      category: item.category,
      sizeMB: item.sizeMB,
      platform: item.platform,
      path: item.path,
      command: item.command,
      sha256: item.sha256
    }))
  };

  if (tab === "manifest") return JSON.stringify(manifest, null, 2);
  if (tab === "html") return buildOfflineHtml(pack, items);
  if (tab === "bat") {
    return `@echo off\r\nchcp 65001 >nul\r\ntitle ${pack.name}\r\nset "ROOT=%~dp0"\r\necho ==================================================\r\necho  ${pack.name} - ${pack.version}\r\necho ==================================================\r\necho.\r\n:MENU\r\nset /p choice="اضغط رقم العنصر للتشغيل أو X للخروج: "\r\n${items.map((item, index) => `if "%choice%"=="${index + 1}" start "" "${item.path || item.name}"`).join("\r\n")}\r\nif /i "%choice%"=="X" exit\r\ngoto MENU\r\n`;
  }
  if (tab === "iso") {
    return `# Build-ISO.ps1 - requires oscdimg.exe or Windows ADK\r\n$ErrorActionPreference = "Stop"\r\n$packName = "${pack.name.replace(/"/g, '`"')}"\r\n$source = Join-Path $PSScriptRoot "ISO_FILES"\r\n$destination = Join-Path $PSScriptRoot "${sanitizeFileName(pack.name)}-${pack.version}.iso"\r\n$oscdimg = "C:\\Program Files (x86)\\Windows Kits\\10\\Assessment and Deployment Kit\\Deployment Tools\\amd64\\Oscdimg\\oscdimg.exe"\r\nif (-not (Test-Path $oscdimg)) { throw "oscdimg.exe not found. Install Windows ADK." }\r\n& $oscdimg -b"$source\\boot\\etfsboot.com" -u2 -udfver102 "$source" "$destination"\r\nWrite-Host "ISO created: $destination"\r\n`;
  }
  return `# Install-Pack.ps1 - Offline package runner\r\n$ErrorActionPreference = "Stop"\r\nWrite-Host "Preparing ${pack.name} (${pack.version})..." -ForegroundColor Cyan\r\n$root = Split-Path -Parent $MyInvocation.MyCommand.Path\r\n${items.map(item => `$item = Join-Path $root "${item.path ? item.path.replace(/^.*[\\\\/]/, "") : item.name}"\r\n# ${item.name}: ${item.command || "Open or run manually"}\r\nif (Test-Path $item) { Write-Host "Found: ${item.name}" }`).join("\r\n")}\r\nWrite-Host "Package content verified locally." -ForegroundColor Green\r\n`;
}

function buildOfflineHtml(pack, items) {
  const cards = items.map(item => `<article class="card"><h3>${escapeHtml(item.name)}</h3><p>${escapeHtml(item.version || "")} · ${formatBytesFromMB(item.sizeMB)}</p><code>${escapeHtml(item.path || "-")}</code><p>${escapeHtml(item.notes || "")}</p></article>`).join("");
  return `<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><title>${escapeHtml(pack.name)}</title><style>body{font-family:Tahoma,sans-serif;background:#0b1020;color:#e8edf7;padding:32px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px}.card{background:#171d2b;border:1px solid #29324a;border-radius:12px;padding:16px}code{direction:ltr;display:block;word-break:break-all;color:#67e8f9}</style><h1>${escapeHtml(pack.name)}</h1><p>${escapeHtml(pack.description || "")}</p><div class="grid">${cards}</div></html>`;
}

function openExportPack(packId, tab = "ps1") {
  const pack = state.packs.find(entry => entry.id === packId);
  if (!pack) return;
  state.exportPackId = packId;
  state.exportTab = tab;
  $("#exportPackTitle").textContent = `مركز التصدير: ${pack.name}`;
  $("#exportPackSubtitle").textContent = `${pack.version} • ${pack.targetOs} • ${pack.itemIds.length} عنصر`;
  $$("#exportTabs [data-tab]").forEach(button => button.classList.toggle("active", button.dataset.tab === tab));
  updateExportPreview();
  openModal("exportPackModal");
}

function updateExportPreview() {
  const pack = state.packs.find(entry => entry.id === state.exportPackId);
  if (!pack) return;
  const items = state.items.filter(item => pack.itemIds.includes(item.id));
  const size = items.reduce((sum, item) => sum + (Number(item.sizeMB) || 0), 0);
  const code = buildPackExport(pack, state.exportTab);
  $("#exportMetaInfo").textContent = `${items.length} ملف/عنصر • ${formatBytesFromMB(size)} • التصدير متاح أوفلاين`;
  $("#exportCodePreview").textContent = code;
}

function downloadCurrentExport() {
  const pack = state.packs.find(entry => entry.id === state.exportPackId);
  if (!pack) return;
  const extensions = { ps1: "ps1", bat: "bat", iso: "ps1", manifest: "json", html: "html" };
  const code = buildPackExport(pack, state.exportTab);
  const blob = new Blob([code], { type: "text/plain;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `${sanitizeFileName(pack.name)}-${state.exportTab}.${extensions[state.exportTab] || "txt"}`;
  link.click();
  URL.revokeObjectURL(link.href);
  addActivity(`تم تصدير ملف حزمة ${pack.name}`);
  toast("تم تنزيل ملف الحزمة.");
}

async function sha256File(file) {
  if (!window.crypto?.subtle) throw new Error("SHA-256 غير مدعوم في هذا المتصفح.");
  const buffer = await file.arrayBuffer();
  const hash = await crypto.subtle.digest("SHA-256", buffer);
  return [...new Uint8Array(hash)].map(byte => byte.toString(16).padStart(2, "0")).join("");
}

function inferCategory(fileName) {
  const name = fileName.toLowerCase();
  if (/\.gguf$|\.safetensors$|\.onnx$|\.bin$/.test(name)) return "model";
  if (/\.exe$|\.msi$|\.iso$|\.zip$|\.7z$|\.apk$|\.dmg$/.test(name)) return "program";
  return "project";
}

function inferInstallType(fileName) {
  const ext = fileName.toLowerCase();
  if (ext.endsWith(".exe") || ext.endsWith(".msi")) return "installer";
  if (ext.endsWith(".iso") || ext.endsWith(".7z") || ext.endsWith(".zip")) return "iso";
  if (ext.endsWith(".gguf") || ext.endsWith(".safetensors") || ext.endsWith(".onnx")) return "gguf";
  if (/\.js$|\.ts$|\.html$|\.py$/.test(ext)) return "source";
  return "portable";
}

let scannedFiles = [];

async function scanSelectedFiles(fileList) {
  const files = [...fileList];
  if (!files.length) return;
  scannedFiles = [];
  $("#scannerResultsWrap")?.classList.remove("hidden");
  $("#scannerSummary").textContent = `جارٍ فحص ${files.length} ملف...`;
  $("#scannerList").innerHTML = `<div class="empty-state" style="padding:18px">جاري الحساب وتوثيق الملفات...</div>`;
  const computeHash = $("#computeHashToggle")?.checked;

  for (const file of files) {
    let sha256 = "";
    if (computeHash) {
      try {
        sha256 = await sha256File(file);
      } catch (error) {
        console.warn(error);
      }
    }
    scannedFiles.push({
      id: `scan-${Date.now()}-${scannedFiles.length}`,
      name: file.name,
      sizeMB: file.size / (1024 * 1024),
      category: inferCategory(file.name),
      installType: inferInstallType(file.name),
      platform: file.type || "ملف محلي",
      path: file.webkitRelativePath || file.name,
      sha256,
      selected: true,
      checked: true
    });
  }
  renderScannerList();
  $("#scannerSummary").textContent = `تم فحص ${scannedFiles.length} ملف • ${formatBytesFromMB(scannedFiles.reduce((sum, file) => sum + file.sizeMB, 0))}`;
  toast("اكتمل المسح المحلي.");
}

function renderScannerList() {
  const list = $("#scannerList");
  if (!list) return;
  list.innerHTML = scannedFiles.map(file => `<div class="scanner-row"><div class="scanner-row-left"><input type="checkbox" class="scan-check" data-scanned-id="${file.id}" ${file.selected ? "checked" : ""}><div><strong>${escapeHtml(file.name)}</strong><small>${file.sha256 ? file.sha256 : "بدون SHA-256"}</small></div></div><span>${formatBytesFromMB(file.sizeMB)}</span></div>`).join("");
}

function importScannedFiles() {
  const selected = scannedFiles.filter(file => $(`.scan-check[data-scanned-id="${file.id}"]`)?.checked);
  if (!selected.length) {
    toast("اختر ملفاً واحداً على الأقل للاستيراد.");
    return;
  }
  selected.forEach(file => {
    state.items.unshift({
      id: `item-${Date.now()}-${Math.random().toString(16).slice(2)}`,
      category: file.category,
      name: file.name,
      version: "",
      sizeMB: file.sizeMB,
      installType: file.installType,
      platform: file.platform,
      path: file.path,
      command: "",
      sha256: file.sha256,
      tags: ["مسح محلي"],
      priority: 3,
      notes: "تمت إضافته من ماسح المجلدات المحلي.",
      createdAt: Date.now()
    });
  });
  saveState();
  addActivity(`تم استيراد ${selected.length} ملف من الماسح المحلي`);
  renderDashboard();
  renderCatalog();
  toast(`تمت إضافة ${selected.length} عنصر للكتالوج.`);
}

function renderVerifyTargets() {
  const select = $("#verifyTargetSelect");
  if (!select) return;
  select.innerHTML = `<option value="">-- مقارنة يدوية مع بصمة لصق --</option>` + state.items.map(item => `<option value="${item.id}">${escapeHtml(item.name)}</option>`).join("");
}

async function verifySelectedFile() {
  const file = $("#verifyFileInput")?.files?.[0];
  const result = $("#verifyResult");
  if (!file || !result) return;
  result.className = "verify-result";
  result.textContent = "جاري حساب بصمة SHA-256...";
  try {
    const actual = await sha256File(file);
    const targetId = $("#verifyTargetSelect")?.value;
    const targetHash = targetId ? state.items.find(item => item.id === targetId)?.sha256 : $("#expectedHashInput")?.value.trim();
    const expected = (targetHash || "").trim().toLowerCase().replace(/^sha256\s*[:=]\s*/i, "");
    result.innerHTML = `<strong>البصمة المحسوبة:</strong><br><code>${actual}</code>${expected ? `<br><br>${actual === expected ? "✓ تطابق كامل — الملف أصلي ولم يتغير." : "× عدم تطابق — الملف قد يكون متغيراً أو مختلَفاً."}` : "<br><br>تم حساب البصمة. الصق البصمة المتوقعة للمقارنة."}`;
    result.classList.add(expected ? (actual === expected ? "match" : "mismatch") : "");
  } catch (error) {
    result.className = "verify-result mismatch";
    result.textContent = `تعذر حساب البصمة: ${error.message}`;
  }
}

function exportVault() {
  const payload = JSON.stringify({
    app: "VaultISO",
    version: "1",
    exportedAt: new Date().toISOString(),
    items: state.items,
    packs: state.packs,
    activities: state.activities,
    labFavoriteIds: [...state.labFavoriteIds],
    forumThreads: state.forumThreads
  }, null, 2);
  const blob = new Blob([payload], { type: "application/json;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `VaultISO-Backup-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(link.href);
  toast("تم تصدير نسخة المستودع.");
}

function importVault(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const payload = JSON.parse(reader.result);
      if (!Array.isArray(payload.items) || !Array.isArray(payload.packs)) throw new Error("صيغة نسخة الاحتياط غير صالحة.");
      state.items = payload.items;
      state.packs = payload.packs;
      state.activities = Array.isArray(payload.activities) ? payload.activities : state.activities;
      state.labFavoriteIds = Array.isArray(payload.labFavoriteIds)
        ? new Set(payload.labFavoriteIds)
        : state.labFavoriteIds;
      state.forumThreads = Array.isArray(payload.forumThreads)
        ? payload.forumThreads
        : state.forumThreads;
      saveState();
      renderAll();
      toast("تم استيراد نسخة المستودع بنجاح.");
    } catch (error) {
      toast(`تعذر الاستيراد: ${error.message}`);
    }
  };
  reader.readAsText(file);
}

function renderAll() {
  renderDashboard();
  renderCatalog();
  renderPacks();
  renderVerifyTargets();
  renderLab();
  renderForum();
  updateSelectionBar();
}

function initLoadingScreen() {
  const screen = $("#techLoadingScreen");
  if (!screen) return;
  const bar = $("#loadingProgressBar");
  const percent = $("#loadingPercent");
  const status = $("#loadingStatusText");
  const steps = [
    [18, "تهيئة الخزنة الرقمية المحلية..."],
    [43, "تحميل عناصر المستودع..."],
    [67, "تحليل أصناف البرامج والنماذج والمشاريع..."],
    [88, "التحقق من سجل البصمات الرقمية..."],
    [100, "المستودع جاهز — مرحبًا بك"]
  ];
  let value = 0;
  let step = 0;

  const timer = setInterval(() => {
    const nextValue = steps[step]?.[0] ?? 100;
    value = Math.min(nextValue, value + 2);
    if (bar) bar.style.width = `${value}%`;
    if (percent) percent.textContent = `${value}%`;

    if (value >= nextValue) {
      if (status) status.textContent = steps[step]?.[1] || "المستودع جاهز";
      step += 1;
    }

    if (value >= 100) {
      clearInterval(timer);
      document.body.classList.add("app-ready");
      setTimeout(() => screen.classList.add("finished"), 420);
    }
  }, 42);
}

function bindEvents() {
  $$(".nav-item").forEach(button => button.addEventListener("click", () => switchView(button.dataset.view)));
  $$("[data-goto]").forEach(button => button.addEventListener("click", () => switchView(button.dataset.goto)));

  $("#mobileMenuBtn")?.addEventListener("click", () => {
    $("#sidebar")?.classList.add("open");
    $("#sidebarBackdrop")?.classList.add("open");
  });
  $("#mobileCloseBtn")?.addEventListener("click", closeSidebar);
  $("#sidebarBackdrop")?.addEventListener("click", closeSidebar);

  $("#themeToggleBtn")?.addEventListener("click", () => {
    const root = document.documentElement;
    const next = root.dataset.theme === "light" ? "dark" : "light";
    root.dataset.theme = next;
    localStorage.setItem("vaultIsoTheme", next);
  });

  $("#quickAddItemBtn")?.addEventListener("click", () => openItemModal());
  $("#dashboardCreateProjectBtn")?.addEventListener("click", () => openItemModal());
  $("#quickNewPackBtn")?.addEventListener("click", () => openPackModal(null, [...state.selectedIds]));
  $("#createPackViewBtn")?.addEventListener("click", () => openPackModal());
  $("#queueCreatePackBtn")?.addEventListener("click", () => openPackModal(null, [...state.selectedIds]));
  $("#itemForm")?.addEventListener("submit", saveItem);
  $("#packForm")?.addEventListener("submit", savePack);

  $$("[data-close-modal]").forEach(button => button.addEventListener("click", () => closeModal(button.dataset.closeModal)));
  $$(".modal-backdrop").forEach(modal => modal.addEventListener("click", event => {
    if (event.target === modal) closeModal(modal);
  }));

  $("#categoryPills")?.addEventListener("click", event => {
    const button = event.target.closest("[data-cat]");
    if (!button) return;
    state.catalogCategory = button.dataset.cat;
    $$("#categoryPills [data-cat]").forEach(item => item.classList.toggle("active", item === button));
    renderCatalog();
  });

  $("#dashboardCategoryPills")?.addEventListener("click", event => {
    const button = event.target.closest("[data-dashboard-cat]");
    if (!button) return;
    state.dashboardCategory = button.dataset.dashboardCat;
    $$("#dashboardCategoryPills [data-dashboard-cat]").forEach(item => item.classList.toggle("active", item === button));
    renderDashboardCards();
  });

  $("#languagePills")?.addEventListener("click", event => {
    const button = event.target.closest("[data-language-filter]");
    if (!button) return;
    state.languageCategory = button.dataset.languageFilter;
    $$("#languagePills [data-language-filter]").forEach(item => item.classList.toggle("active", item === button));
    renderLanguagesGrid();
  });

  $("#languageSearch")?.addEventListener("input", event => {
    state.languageSearch = event.target.value;
    renderLanguagesGrid();
  });

  $("#openLanguageGuideBtn")?.addEventListener("click", () => {
    openItemModal();
    $("#itemCategory").value = "project";
    $("#itemName").value = "مشروع برمجي جديد";
  });

  $("#roadmapOptions")?.addEventListener("click", event => {
    const button = event.target.closest("[data-roadmap]");
    if (!button) return;
    $$("#roadmapOptions [data-roadmap]").forEach(item => item.classList.toggle("active", item === button));
    const roadmaps = {
      web: ["HTML + CSS", "JavaScript + DOM", "React أو Vue", "Node.js أو Laravel", "مشروع ختامي: متجر أو لوحة إدارة PWA"],
      ai: ["Python الأساسي", "Pandas + NumPy", "PyTorch أو TensorFlow", "Ollama وRAG", "مشروع ختامي: مساعد أوفلاين خاص بملفاتك"],
      games: ["مبادئ البرمجة", "GDScript أو C#", "Godot أو Unity", "رسوم وصوت ومشاهد", "مشروع ختامي: لعبة منصات كاملة"],
      mobile: ["Dart وFlutter أو Kotlin", "واجهات الشاشات", "حالة التطبيق والتخزين", "Firebase أو قاعدة SQLite", "مشروع ختامي: تطبيق مهام أو صور أوفلاين"],
      systems: ["C أو C++", "الأرشفة والعمليات", "الشبكات والأمان", "Rust أو Go", "مشروع ختامي: ماسح أو خادم أو منظم نظام آمن"]
    };
    const steps = roadmaps[button.dataset.roadmap] || [];
    $("#roadmapOutput").innerHTML = `<ol>${steps.map(step => `<li>${escapeHtml(step)}</li>`).join("")}</ol>`;
  });

  $("#labFilters")?.addEventListener("click", event => {
    const button = event.target.closest("[data-lab-category]");
    if (!button) return;
    state.labCategory = button.dataset.labCategory;
    $$("#labFilters [data-lab-category]").forEach(item => item.classList.toggle("active", item === button));
    renderLab();
  });

  $("#labDifficultyFilter")?.addEventListener("change", event => {
    state.labDifficulty = event.target.value;
    renderLab();
  });

  $("#labSort")?.addEventListener("change", event => {
    state.labSort = event.target.value;
    renderLab();
  });

  $("#labFavoriteOnlyBtn")?.addEventListener("click", event => {
    state.labFavoriteOnly = !state.labFavoriteOnly;
    event.currentTarget.classList.toggle("active", state.labFavoriteOnly);
    event.currentTarget.textContent = state.labFavoriteOnly ? "★ عرض الكل" : "★ المفضلة فقط";
    renderLab();
  });

  $("#randomIdeaBtn")?.addEventListener("click", () => {
    const idea = labIdeas[Math.floor(Math.random() * labIdeas.length)];
    openLabDetails(idea.id);
  });

  $("#exportLabFavoritesBtn")?.addEventListener("click", exportLabFavorites);

  $("#openForumBtn")?.addEventListener("click", () => switchView("forum"));
  $("#topbarForumBtn")?.addEventListener("click", () => switchView("forum"));

  $("#newForumThreadBtn")?.addEventListener("click", () => openModal("forumThreadModal"));
  $("#forumThreadForm")?.addEventListener("submit", submitForumThread);

  $("#forumCategoryList")?.addEventListener("click", event => {
    const button = event.target.closest("[data-forum-category]");
    if (!button) return;
    state.forumCategory = button.dataset.forumCategory;
    $$("#forumCategoryList [data-forum-category]").forEach(item => item.classList.toggle("active", item === button));
    renderForum();
  });

  $("#forumTabs")?.addEventListener("click", event => {
    const button = event.target.closest("[data-forum-sort]");
    if (!button) return;
    state.forumSort = button.dataset.forumSort;
    $$("#forumTabs [data-forum-sort]").forEach(item => item.classList.toggle("active", item === button));
    renderForum();
  });

  $("#forumSearch")?.addEventListener("input", event => {
    state.forumSearch = event.target.value;
    renderForum();
  });

  $("#labMyProjectsBtn")?.addEventListener("click", () => switchView("projects"));

  $("#labNewProjectBtn")?.addEventListener("click", () => {
    openItemModal();
    $("#itemCategory").value = "project";
    $("#itemName").value = "";
    $("#itemNotes").value = "مشروع جديد تم إنشاءه من زر مختبر الأفكار.";
  });

  $("#filterInstallType")?.addEventListener("change", renderCatalog);
  $("#filterVerify")?.addEventListener("change", renderCatalog);
  $("#filterFavorite")?.addEventListener("change", renderCatalog);
  $("#sortSelect")?.addEventListener("change", renderCatalog);
  $("#globalSearch")?.addEventListener("input", renderCatalog);
  $("#globalSearch")?.addEventListener("keydown", event => {
    if (event.key === "Enter") {
      switchView("catalog");
    }
  });
  document.addEventListener("keydown", event => {
    if (event.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) {
      event.preventDefault();
      $("#globalSearch")?.focus();
    }
  });

  $("#modeGridBtn")?.addEventListener("click", () => {
    state.catalogView = "grid";
    $("#modeGridBtn").classList.add("active");
    $("#modeTableBtn")?.classList.remove("active");
    renderCatalog();
  });
  $("#modeTableBtn")?.addEventListener("click", () => {
    state.catalogView = "table";
    $("#modeTableBtn").classList.add("active");
    $("#modeGridBtn")?.classList.remove("active");
    renderCatalog();
  });

  document.addEventListener("change", event => {
    if (event.target.classList.contains("catalog-check")) {
      const id = event.target.dataset.itemId;
      if (event.target.checked) state.selectedIds.add(id);
      else state.selectedIds.delete(id);
      renderCatalog();
    }
    if (event.target.classList.contains("pack-picker-check")) {
      const modal = $("#packModal");
      const selected = new Set($$(".pack-picker-check:checked", modal).map(input => input.dataset.packItemId));
      updatePackPickerMeta(selected);
    }
  });

  document.addEventListener("click", event => {
    const detail = event.target.closest("[data-item-detail]");
    if (detail) openItemDetail(detail.dataset.itemDetail);

    const forumLike = event.target.closest("[data-forum-like]");
    if (forumLike) likeForumThread(forumLike.dataset.forumLike);

    const languageDetails = event.target.closest("[data-language-details]");
    if (languageDetails) openLanguageDetails(languageDetails.dataset.languageDetails);

    const addLanguageProject = event.target.closest("[data-add-language-project]");
    if (addLanguageProject) createLanguageProject(addLanguageProject.dataset.addLanguageProject);

    const labFavoriteButton = event.target.closest("[data-toggle-lab-favorite]");
    if (labFavoriteButton) toggleLabFavorite(labFavoriteButton.dataset.toggleLabFavorite);

    const labDetails = event.target.closest("[data-lab-details]");
    if (labDetails) openLabDetails(labDetails.dataset.labDetails);

    const createProjectButton = event.target.closest("[data-create-lab-project]");
    if (createProjectButton) createLabProject(createProjectButton.dataset.createLabProject);

    const exportIdeaButton = event.target.closest("[data-export-lab-idea]");
    if (exportIdeaButton) exportLabIdea(exportIdeaButton.dataset.exportLabIdea, exportIdeaButton.dataset.format);

    const languageFavorite = event.target.closest("[data-language-name]");
    if (languageFavorite) {
      languageFavorite.classList.toggle("active");
      languageFavorite.textContent = languageFavorite.classList.contains("active") ? "★" : "☆";
      toast(`تم حفظ اقتراح لغة ${languageFavorite.dataset.languageName}.`);
    }

    const favorite = event.target.closest("[data-toggle-favorite]");
    if (favorite) toggleFavorite(favorite.dataset.toggleFavorite);

    const duplicate = event.target.closest("[data-duplicate-item]");
    if (duplicate) duplicateItem(duplicate.dataset.duplicateItem);

    const edit = event.target.closest("[data-edit-item]");
    if (edit) {
      closeModal("detailModal");
      openItemModal(edit.dataset.editItem);
    }

    const remove = event.target.closest("[data-delete-item]");
    if (remove) deleteItem(remove.dataset.deleteItem);

    const exportPack = event.target.closest("[data-export-pack]");
    if (exportPack) openExportPack(exportPack.dataset.exportPack);

    const openPack = event.target.closest("[data-open-pack]");
    if (openPack) openExportPack(openPack.dataset.openPack);

    const editPack = event.target.closest("[data-edit-pack]");
    if (editPack) openPackModal(editPack.dataset.editPack);

    const deletePackButton = event.target.closest("[data-delete-pack]");
    if (deletePackButton) deletePack(deletePackButton.dataset.deletePack);

    const tab = event.target.closest("[data-tab]");
    if (tab) {
      state.exportTab = tab.dataset.tab;
      $$("#exportTabs [data-tab]").forEach(button => button.classList.toggle("active", button === tab));
      updateExportPreview();
    }
  });

  $("#queueClearBtn")?.addEventListener("click", () => {
    state.selectedIds.clear();
    renderCatalog();
  });
  $("#selectAllVisibleBtn")?.addEventListener("click", () => {
    $$(".catalog-check").forEach(input => {
      state.selectedIds.add(input.dataset.itemId);
      input.checked = true;
    });
    renderCatalog();
  });

  $("#exportVaultBtn")?.addEventListener("click", exportVault);
  $("#importVaultBtn")?.addEventListener("click", () => $("#importVaultInput")?.click());
  $("#importVaultInput")?.addEventListener("change", event => importVault(event.target.files?.[0]));

  $("#resetDemoBtn")?.addEventListener("click", () => {
    if (!confirm("استعادة بيانات المثال ستستبدل عناصر المستودع الحالية؟")) return;
    state.items = JSON.parse(JSON.stringify(seedItems));
    state.packs = JSON.parse(JSON.stringify(seedPacks));
    saveState();
    renderAll();
    toast("تمت استعادة بيانات المثال.");
  });
  $("#clearActivityBtn")?.addEventListener("click", () => {
    state.activities = [];
    saveState();
    renderDashboard();
  });

  $("#quickScanBtn")?.addEventListener("click", () => switchView("scanner"));
  $("#quickScanBtn")?.addEventListener("dblclick", () => $("#folderInput")?.click());
  $("#folderInput")?.addEventListener("change", event => scanSelectedFiles(event.target.files));
  $("#filesInput")?.addEventListener("change", event => scanSelectedFiles(event.target.files));
  $("#scannerImportBtn")?.addEventListener("click", importScannedFiles);

  const dropzone = $("#scannerDropzone");
  if (dropzone) {
    ["dragenter", "dragover"].forEach(type => dropzone.addEventListener(type, event => {
      event.preventDefault();
      dropzone.classList.add("dragover");
    }));
    ["dragleave", "drop"].forEach(type => dropzone.addEventListener(type, event => {
      event.preventDefault();
      dropzone.classList.remove("dragover");
    }));
    dropzone.addEventListener("drop", event => scanSelectedFiles(event.dataTransfer?.files));
  }

  $("#verifyTargetSelect")?.addEventListener("change", () => {
    const targetId = $("#verifyTargetSelect").value;
    const target = state.items.find(item => item.id === targetId);
    if (target?.sha256) $("#expectedHashInput").value = target.sha256;
  });
  $("#verifyFileInput")?.addEventListener("change", verifySelectedFile);
  $("#expectedHashInput")?.addEventListener("input", () => {
    if ($("#verifyFileInput")?.files?.length) verifySelectedFile();
  });

  $("#packItemSearch")?.addEventListener("input", () => {
    const selected = new Set($$(".pack-picker-check:checked").map(input => input.dataset.packItemId));
    renderPackPicker(selected);
  });
  $("#copyExportBtn")?.addEventListener("click", async () => {
    const text = $("#exportCodePreview")?.textContent || "";
    try {
      await navigator.clipboard.writeText(text);
      toast("تم نسخ محتوى التصدير.");
    } catch {
      toast("تعذر النسخ التلقائي؛ يمكنك تحديد النص يدويًا.");
    }
  });
  $("#downloadExportBtn")?.addEventListener("click", downloadCurrentExport);

  $("#queueAddToPackBtn")?.addEventListener("click", () => {
    if (!state.packs.length) {
      toast("لا توجد حزم حالية. أنشئ حزمة جديدة أولاً.");
      openPackModal(null, [...state.selectedIds]);
      return;
    }
    const container = $("#existingPackChoices");
    if (!container) return;
    container.innerHTML = state.packs.map(pack => `<button class="btn-secondary" type="button" data-add-selected-to-pack="${pack.id}" style="justify-content:space-between"><span>${escapeHtml(pack.name)}</span><span>＋</span></button>`).join("");
    openModal("addToPackModal");
  });
  document.addEventListener("click", event => {
    const button = event.target.closest("[data-add-selected-to-pack]");
    if (!button) return;
    const pack = state.packs.find(entry => entry.id === button.dataset.addSelectedToPack);
    if (!pack) return;
    pack.itemIds = [...new Set([...pack.itemIds, ...state.selectedIds])];
    saveState();
    closeModal("addToPackModal");
    addActivity(`تمت إضافة العناصر إلى الحزمة ${pack.name}`);
    renderPacks();
    toast("تمت إضافة العناصر للحزمة.");
  });
  $("#queueQuickScriptBtn")?.addEventListener("click", () => {
    if (!state.selectedIds.size) return;
    const selectedItems = state.items.filter(item => state.selectedIds.has(item.id));
    const content = `# Quick Vault Install Script\r\n${selectedItems.map(item => `# ${item.name}\r\n${item.command ? item.command : `# Path: ${item.path || "-"}`}`).join("\r\n")}`;
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "Vault-Quick-Install.ps1";
    link.click();
    URL.revokeObjectURL(link.href);
  });
}

async function init() {
  loadState();
  const indexedPayload = await loadVaultIndexedDB();
  if (indexedPayload?.items?.length) {
    state.items = indexedPayload.items;
    state.packs = Array.isArray(indexedPayload.packs) ? indexedPayload.packs : state.packs;
    state.activities = Array.isArray(indexedPayload.activities) ? indexedPayload.activities : state.activities;
    if (Array.isArray(indexedPayload.labFavoriteIds)) state.labFavoriteIds = new Set(indexedPayload.labFavoriteIds);
    if (Array.isArray(indexedPayload.forumThreads)) state.forumThreads = indexedPayload.forumThreads;
  }
  const theme = localStorage.getItem("vaultIsoTheme");
  if (theme) document.documentElement.dataset.theme = theme;
  bindEvents();
  renderAll();
  renderLanguagesHub();
  initLoadingScreen();

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch(error => {
      console.warn("تعذر تفعيل وضع التشغيل أوفلاين:", error);
    });
  }
}

document.addEventListener("DOMContentLoaded", init);