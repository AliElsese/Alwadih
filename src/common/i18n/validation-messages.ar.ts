/**
 * Arabic localization for class-validator DTO errors, NestJS ValidationPipe errors,
 * and step-layout.validator.ts errors when `Accept-Language: ar` is requested.
 */

const HAS_ARABIC_REGEX = /[\u0600-\u06FF]/;

const EXACT_VALIDATION_TRANSLATIONS: Readonly<Record<string, string>> = {
    // ─── Arrays & Collections ─────────────────────────────────────────────────
    'dayPhases must be an array.': 'يجب أن تكون المراحل (dayPhases) مصفوفة.',
    'dayPhases must contain at least one phase.': 'يجب أن تحتوي المراحل (dayPhases) على مرحلة واحدة على الأقل.',
    'dayPhases cannot contain duplicate values.': 'لا يمكن أن تحتوي المراحل (dayPhases) على قيم مكررة.',
    'Each phase in dayPhases must be LEARNING, EXAMPLES, or TRAINING.':
        'يجب أن تكون كل مرحلة في المراحل واحدة من: LEARNING أو EXAMPLES أو TRAINING.',
    'steps must be an array.': 'يجب أن تكون الخطوات (steps) مصفوفة.',
    'steps must contain at least one step.': 'يجب أن تحتوي الخطوات (steps) على خطوة واحدة على الأقل.',

    // ─── Arabic-only / English-only text ──────────────────────────────────────
    'Arabic part name must contain Arabic text only.':
        'يجب أن يحتوي اسم الجزء بالعربية على نص عربي فقط.',
    'English part name must contain English text only.':
        'يجب أن يحتوي اسم الجزء بالإنجليزية على نص إنجليزي فقط.',
    'Arabic name must contain Arabic text only.':
        'يجب أن يحتوي الاسم بالعربية على نص عربي فقط.',
    'English name must contain English text only.':
        'يجب أن يحتوي الاسم بالإنجليزية على نص إنجليزي فقط.',
    'Arabic lesson name must contain Arabic text only.':
        'يجب أن يحتوي اسم الدرس بالعربية على نص عربي فقط.',
    'English lesson name must contain English text only.':
        'يجب أن يحتوي اسم الدرس بالإنجليزية على نص إنجليزي فقط.',
    'Arabic day name must contain Arabic text only.':
        'يجب أن يحتوي اسم اليوم بالعربية على نص عربي فقط.',
    'English day name must contain English text only.':
        'يجب أن يحتوي اسم اليوم بالإنجليزية على نص إنجليزي فقط.',
    'Arabic hint must contain Arabic text only.':
        'يجب أن يحتوي التلميح بالعربية على نص عربي فقط.',
    'English hint must contain English text only.':
        'يجب أن يحتوي التلميح بالإنجليزية على نص إنجليزي فقط.',
    'Arabic header text must contain Arabic text only.':
        'يجب أن يحتوي نص العنوان بالعربية على نص عربي فقط.',
    'English header text must contain English text only.':
        'يجب أن يحتوي نص العنوان بالإنجليزية على نص إنجليزي فقط.',
    'Arabic purpose must contain Arabic text only.':
        'يجب أن يحتوي الهدف بالعربية على نص عربي فقط.',
    'English purpose must contain English text only.':
        'يجب أن يحتوي الهدف بالإنجليزية على نص إنجليزي فقط.',
    'Arabic tab name must contain Arabic text only.':
        'يجب أن يحتوي اسم التبويب بالعربية على نص عربي فقط.',
    'English tab name must contain English text only.':
        'يجب أن يحتوي اسم التبويب بالإنجليزية على نص إنجليزي فقط.',
    'tabNameAr must contain Arabic text only.':
        'يجب أن يحتوي اسم التبويب بالعربية (tabNameAr) على نص عربي فقط.',
    'tabNameEn must contain English text only.':
        'يجب أن يحتوي اسم التبويب بالإنجليزية (tabNameEn) على نص إنجليزي فقط.',

    // ─── Required & Non-Empty String Fields ───────────────────────────────────
    'Part name is required.': 'اسم الجزء مطلوب.',
    'Part name must be a valid string.': 'يجب أن يكون اسم الجزء نصاً صحيحاً.',
    'Arabic part name cannot be empty.': 'لا يمكن أن يكون اسم الجزء بالعربية فارغاً.',
    'Arabic part name must be a valid string.': 'يجب أن يكون اسم الجزء بالعربية نصاً صحيحاً.',
    'English part name cannot be empty.': 'لا يمكن أن يكون اسم الجزء بالإنجليزية فارغاً.',
    'English part name must be a valid string.': 'يجب أن يكون اسم الجزء بالإنجليزية نصاً صحيحاً.',

    'Arabic name is required.': 'الاسم بالعربية مطلوب.',
    'Arabic name cannot be empty.': 'لا يمكن أن يكون الاسم بالعربية فارغاً.',
    'Arabic name must be a valid string.': 'يجب أن يكون الاسم بالعربية نصاً صحيحاً.',
    'English name is required.': 'الاسم بالإنجليزية مطلوب.',
    'English name cannot be empty.': 'لا يمكن أن يكون الاسم بالإنجليزية فارغاً.',
    'English name must be a valid string.': 'يجب أن يكون الاسم بالإنجليزية نصاً صحيحاً.',

    'Arabic lesson name is required.': 'اسم الدرس بالعربية مطلوب.',
    'Arabic lesson name cannot be empty.': 'لا يمكن أن يكون اسم الدرس بالعربية فارغاً.',
    'Arabic lesson name must be a valid string.': 'يجب أن يكون اسم الدرس بالعربية نصاً صحيحاً.',
    'English lesson name is required.': 'اسم الدرس بالإنجليزية مطلوب.',
    'English lesson name cannot be empty.': 'لا يمكن أن يكون اسم الدرس بالإنجليزية فارغاً.',
    'English lesson name must be a valid string.': 'يجب أن يكون اسم الدرس بالإنجليزية نصاً صحيحاً.',

    'Arabic day name is required.': 'اسم اليوم بالعربية مطلوب.',
    'Arabic day name cannot be empty.': 'لا يمكن أن يكون اسم اليوم بالعربية فارغاً.',
    'Arabic day name must be a valid string.': 'يجب أن يكون اسم اليوم بالعربية نصاً صحيحاً.',
    'English day name is required.': 'اسم اليوم بالإنجليزية مطلوب.',
    'English day name cannot be empty.': 'لا يمكن أن يكون اسم اليوم بالإنجليزية فارغاً.',
    'English day name must be a valid string.': 'يجب أن يكون اسم اليوم بالإنجليزية نصاً صحيحاً.',

    'Arabic hint is required.': 'التلميح بالعربية مطلوب.',
    'Arabic hint cannot be empty.': 'لا يمكن أن يكون التلميح بالعربية فارغاً.',
    'Arabic hint must be a valid string.': 'يجب أن يكون التلميح بالعربية نصاً صحيحاً.',
    'English hint is required.': 'التلميح بالإنجليزية مطلوب.',
    'English hint cannot be empty.': 'لا يمكن أن يكون التلميح بالإنجليزية فارغاً.',
    'English hint must be a valid string.': 'يجب أن يكون التلميح بالإنجليزية نصاً صحيحاً.',

    'Arabic header text is required.': 'نص العنوان بالعربية مطلوب.',
    'Arabic header text cannot be empty.': 'لا يمكن أن يكون نص العنوان بالعربية فارغاً.',
    'Arabic header text must be a valid string.': 'يجب أن يكون نص العنوان بالعربية نصاً صحيحاً.',
    'English header text is required.': 'نص العنوان بالإنجليزية مطلوب.',
    'English header text cannot be empty.': 'لا يمكن أن يكون نص العنوان بالإنجليزية فارغاً.',
    'English header text must be a valid string.': 'يجب أن يكون نص العنوان بالإنجليزية نصاً صحيحاً.',

    'Arabic purpose is required.': 'الهدف بالعربية مطلوب.',
    'Arabic purpose cannot be empty.': 'لا يمكن أن يكون الهدف بالعربية فارغاً.',
    'Arabic purpose must be a valid string.': 'يجب أن يكون الهدف بالعربية نصاً صحيحاً.',
    'English purpose is required.': 'الهدف بالإنجليزية مطلوب.',
    'English purpose cannot be empty.': 'لا يمكن أن يكون الهدف بالإنجليزية فارغاً.',
    'English purpose must be a valid string.': 'يجب أن يكون الهدف بالإنجليزية نصاً صحيحاً.',

    'Arabic tab name cannot be empty.': 'لا يمكن أن يكون اسم التبويب بالعربية فارغاً.',
    'Arabic tab name must be a valid string.': 'يجب أن يكون اسم التبويب بالعربية نصاً صحيحاً.',
    'English tab name cannot be empty.': 'لا يمكن أن يكون اسم التبويب بالإنجليزية فارغاً.',
    'English tab name must be a valid string.': 'يجب أن يكون اسم التبويب بالإنجليزية نصاً صحيحاً.',
    'tabNameAr must be a string.': 'يجب أن يكون اسم التبويب بالعربية (tabNameAr) نصاً.',
    'tabNameEn must be a string.': 'يجب أن يكون اسم التبويب بالإنجليزية (tabNameEn) نصاً.',

    // ─── Auth, Profile, Preferences, Support ──────────────────────────────────
    'Please provide a valid email address.': 'يرجى إدخال بريد إلكتروني صحيح.',
    'Name is required.': 'الاسم مطلوب.',
    'Name cannot be empty.': 'لا يمكن أن يكون الاسم فارغاً.',
    'Name must be a valid string.': 'يجب أن يكون الاسم نصاً صحيحاً.',
    'Password is required.': 'كلمة المرور مطلوبة.',
    'Password cannot be empty.': 'لا يمكن أن تكون كلمة المرور فارغة.',
    'Password must be at least 10 characters long.': 'يجب أن تتكون كلمة المرور من 10 أحرف على الأقل.',
    'Password must contain at least one letter, one number, and one special character.':
        'يجب أن تحتوي كلمة المرور على حرف واحد ورقم واحد ورمز خاص واحد على الأقل.',
    'New password is required.': 'كلمة المرور الجديدة مطلوبة.',
    'New password cannot be empty.': 'لا يمكن أن تكون كلمة المرور الجديدة فارغة.',
    'Verification code is required.': 'رمز التحقق مطلوب.',
    'Verification code must be a string.': 'يجب أن يكون رمز التحقق نصاً.',
    'Verification code must be exactly 4 digits.': 'يجب أن يتكون رمز التحقق من 4 أرقام بالضبط.',
    'Reset token must be a string.': 'يجب أن يكون رمز إعادة التعيين نصاً.',
    'Token must be a string.': 'يجب أن يكون الرمز (token) نصاً.',
    'idToken must be a string.': 'يجب أن يكون رمز الهوية (idToken) نصاً.',
    'Credential must be a string.': 'يجب أن تكون بيانات الاعتماد (credential) نصاً.',
    'Category is required.': 'الفئة مطلوبة.',
    'Category must be one of: suggestion, technical_issue, note.':
        'يجب أن تكون الفئة واحدة من: suggestion أو technical_issue أو note.',
    'Message cannot be empty.': 'لا يمكن أن تكون الرسالة فارغة.',
    'Message must be a string.': 'يجب أن تكون الرسالة نصاً.',
    'Idempotency key must be a string.': 'يجب أن يكون مفتاح عدم التكرار (idempotencyKey) نصاً.',
    'appearance must be one of: system, dark, light': 'يجب أن يكون المظهر واحداً من: system أو dark أو light.',
    'fontSize must be one of: small, medium, large, extra large':
        'يجب أن يكون حجم الخط واحداً من: small أو medium أو large أو extra large.',
    'language must be one of: ar, en': 'يجب أن تكون اللغة واحدة من: ar أو en.',
    'sound must be a boolean value': 'يجب أن تكون قيمة الصوت منطقية (true أو false).',
    'haptics must be a boolean value': 'يجب أن تكون قيمة الاهتزاز منطقية (true أو false).',
    'Unsupported locale. Supported locales are "ar" and "en".': 'اللغة غير مدعومة. اللغات المدعومة هي "ar" و "en".',

    // ─── Curriculum IDs, Numbers, Booleans, Enums, URLs ───────────────────────
    'Part ID is required.': 'معرّف الجزء مطلوب.',
    'Part ID must be a valid MongoDB ObjectId.': 'يجب أن يكون معرّف الجزء معرّف MongoDB صحيحاً.',
    'Unit ID is required.': 'معرّف الوحدة مطلوب.',
    'Unit ID must be a valid MongoDB ObjectId.': 'يجب أن يكون معرّف الوحدة معرّف MongoDB صحيحاً.',
    'Lesson ID is required.': 'معرّف الدرس مطلوب.',
    'Lesson ID must be a valid MongoDB ObjectId.': 'يجب أن يكون معرّف الدرس معرّف MongoDB صحيحاً.',
    'Day ID is required.': 'معرّف اليوم مطلوب.',
    'Day ID must be a valid MongoDB ObjectId.': 'يجب أن يكون معرّف اليوم معرّف MongoDB صحيحاً.',
    'Step id must be a valid MongoDB ObjectId when provided.':
        'يجب أن يكون معرّف الخطوة معرّف MongoDB صحيحاً عند إدخاله.',

    'Order must be an integer.': 'يجب أن يكون الترتيب رقماً صحيحاً.',
    'Order must be at least 1.': 'يجب أن يكون الترتيب 1 على الأقل.',
    'order must be an integer.': 'يجب أن يكون الترتيب (order) رقماً صحيحاً.',
    'order must be at least 1.': 'يجب أن يكون الترتيب (order) 1 على الأقل.',
    'fromPage must be an integer.': 'يجب أن يكون رقم صفحة البداية (fromPage) رقماً صحيحاً.',
    'fromPage must be at least 1.': 'يجب أن يكون رقم صفحة البداية (fromPage) 1 على الأقل.',
    'toPage must be an integer.': 'يجب أن يكون رقم صفحة النهاية (toPage) رقماً صحيحاً.',
    'toPage must be at least 1.': 'يجب أن يكون رقم صفحة النهاية (toPage) 1 على الأقل.',
    'Expected time in minutes must be an integer.': 'يجب أن يكون الوقت المتوقع بالدقائق رقماً صحيحاً.',
    'Expected time in minutes must be at least 1.': 'يجب أن يكون الوقت المتوقع بالدقائق 1 على الأقل.',
    'page must be an integer.': 'يجب أن يكون رقم الصفحة (page) رقماً صحيحاً.',
    'page must be at least 1.': 'يجب أن يكون رقم الصفحة (page) 1 على الأقل.',
    'limit must be an integer.': 'يجب أن يكون الحد الأقصى للعناصر (limit) رقماً صحيحاً.',
    'limit must be at least 1.': 'يجب أن يكون الحد الأقصى للعناصر (limit) 1 على الأقل.',
    'limit must not exceed 100.': 'يجب ألا يتجاوز الحد الأقصى للعناصر (limit) 100.',

    'isPublished must be a boolean value.': 'يجب أن تكون قيمة النشر (isPublished) منطقية (true أو false).',
    'Part color is required.': 'لون الجزء مطلوب.',
    'Part color must be one of: GREEN, RED, BLUE.': 'يجب أن يكون لون الجزء واحداً من: GREEN أو RED أو BLUE.',

    'Day pattern is required.': 'نمط اليوم مطلوب.',
    'Pattern must be a valid DayPattern (PATTERN_1 through PATTERN_16).':
        'يجب أن يكون النمط صحيحاً (من PATTERN_1 إلى PATTERN_16).',
    'Phase type is required.': 'نوع المرحلة مطلوب.',
    'phaseType is required.': 'نوع المرحلة (phaseType) مطلوب.',
    'Phase type must be LEARNING, EXAMPLES, or TRAINING.':
        'يجب أن يكون نوع المرحلة واحداً من: LEARNING أو EXAMPLES أو TRAINING.',
    'phaseType must be one of: LEARNING, EXAMPLES, TRAINING.':
        'يجب أن يكون نوع المرحلة (phaseType) واحداً من: LEARNING أو EXAMPLES أو TRAINING.',
    'Layout type is required.': 'نوع التخطيط (layoutType) مطلوب.',
    'layoutType must be a valid StepLayoutType.': 'يجب أن يكون نوع التخطيط (layoutType) صحيحاً.',

    'Data is required.': 'البيانات (data) مطلوبة.',
    'data is required.': 'البيانات (data) مطلوبة.',
    'Data must be a valid object.': 'يجب أن تكون البيانات (data) كائناً (object) صحيحاً.',
    'data must be a JSON object.': 'يجب أن تكون البيانات (data) كائن JSON صحيحاً.',
    'Audio URL must be a valid string.': 'يجب أن يكون رابط الصوت نصاً صحيحاً.',
    'Audio URL must be a valid URL format.': 'يجب أن يكون رابط الصوت بصيغة URL صحيحة.',

    // ─── Step Layout Validator Static Messages ────────────────────────────────
    'Step data must be a non-null object.': 'يجب أن تكون بيانات الخطوة كائناً غير فارغ.',
    'data.subtitle is not supported for QURAN-EXAMPLES; use data.title instead.':
        'الحقل data.subtitle غير مدعوم في QURAN-EXAMPLES؛ استخدم data.title بدلاً منه.',
    'LETTER-FORMS-WORD-BUILDER must contain either "sections" or ("letterForms" and "examples").':
        'يجب أن يحتوي تخطيط LETTER-FORMS-WORD-BUILDER على "sections" أو ("letterForms" و "examples").',
    'RULE-CARD requires at least one of term, definition, letters, facts, or points.':
        'يتطلب تخطيط RULE-CARD وجود واحد على الأقل من: term أو definition أو letters أو facts أو points.',
    'data.blocks is required and must be a non-empty array for BLOCKS layout.':
        'يجب إضافة بلوك واحد على الأقل داخل الخطوة.',
    'Duplicate step id in payload.': 'معرّف الخطوة مكرر في الطلب.',
    'Invalid empty audio file placeholder "file:".':
        'اسم الملف الصوتي المرفق غير صالح ("file:" فارغ).',
    'R2 storage service is unavailable.':
        'خدمة تخزين الملفات الصوتية (R2) غير متاحة حالياً.',
    'data.items must be an array for GRID layout types.':
        'يجب أن يكون الحقل data.items مصفوفة لتخطيطات GRID.',
    'data.sections must be an array for LETTER-FORMS-WORD-BUILDER.':
        'يجب أن يكون الحقل data.sections مصفوفة لتخطيط LETTER-FORMS-WORD-BUILDER.',
    'data.audioUrl is required for BANNER variant SOUND_ONLY.':
        'الحقل data.audioUrl مطلوب لنوع البانر SOUND_ONLY.',
    'data.audioUrl is required for BANNER variant SOUND_WITH_DESCRIPTION.':
        'الحقل data.audioUrl مطلوب لنوع البانر SOUND_WITH_DESCRIPTION.',
    'data.descriptionAr is required for BANNER variant DESCRIPTION_ONLY.':
        'الحقل data.descriptionAr مطلوب لنوع البانر DESCRIPTION_ONLY.',
    'data.descriptionAr is required for BANNER variant DESCRIPTION_MESSAGE.':
        'الحقل data.descriptionAr مطلوب لنوع البانر DESCRIPTION_MESSAGE.',
    'data.descriptionAr is required for BANNER variant SOUND_WITH_DESCRIPTION.':
        'الحقل data.descriptionAr مطلوب لنوع البانر SOUND_WITH_DESCRIPTION.',
    'data.messageAr is required for BANNER variant DESCRIPTION_MESSAGE.':
        'الحقل data.messageAr مطلوب لنوع البانر DESCRIPTION_MESSAGE.',
    'data.messageAr is required for BANNER variant MESSAGE_ONLY.':
        'الحقل data.messageAr مطلوب لنوع البانر MESSAGE_ONLY.',
};

interface PatternRule {
    regex: RegExp;
    translate: (match: RegExpMatchArray) => string;
}

const EXACT_FIELD_LABELS_AR: Readonly<Record<string, string>> = {
    'data.blocks': 'البلوكات',
    'data.items': 'العناصر',
    'data.examples': 'الأمثلة',
    'data.words': 'الكلمات',
    'data.rows': 'الصفوف',
    'data.columns': 'الأعمدة',
    'data.pages': 'الصفحات',
    'data.groups': 'المجموعات',
    'data.pairs': 'الأزواج',
    'data.sections': 'الأقسام',
    'data.letterForms': 'أشكال الحروف',
    'data.descriptionAr': 'الوصف بالعربية',
    'data.descriptionEn': 'الوصف بالإنجليزية',
    'data.messageAr': 'الرسالة بالعربية',
    'data.messageEn': 'الرسالة بالإنجليزية',
    'data.labelAr': 'التسمية بالعربية',
    'data.labelEn': 'التسمية بالإنجليزية',
    'data.audioUrl': 'الملف الصوتي',
    'data.title': 'العنوان',
    'data.heading': 'العنوان الرئيسي',
    'data.subtitle': 'العنوان الفرعي',
    'data.type': 'النوع',
};

function formatFieldPathAr(path: string): string {
    const exact = EXACT_FIELD_LABELS_AR[path];
    if (exact) return exact;

    let m: RegExpMatchArray | null;
    if ((m = path.match(/^data\.items\[(\d+)\]\.text$/))) return `النص في العنصر ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.items\[(\d+)\]\.audioUrl$/))) return `الصوت في العنصر ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.examples\[(\d+)\]\.text$/))) return `النص في المثال ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.examples\[(\d+)\]\.surah$/))) return `رقم السورة في المثال ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.examples\[(\d+)\]\.ayah$/))) return `رقم الآية في المثال ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.blocks\[(\d+)\]\.tabNameAr$/))) return `اسم التبويب بالعربية في البلوك ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.blocks\[(\d+)\]\.tabNameEn$/))) return `اسم التبويب بالإنجليزية في البلوك ${Number(m[1]) + 1}`;
    return `الحقل (${path})`;
}

const PATTERN_VALIDATION_TRANSLATIONS: readonly PatternRule[] = [
    // DayService bracket step prefix: e.g. "steps[0]: data.blocks[0] (GRID-2): ..."
    {
        regex: /^steps\[(\d+)\]:\s*(.+)$/,
        translate: (m) => `الخطوة ${Number(m[1]) + 1}: ${translateValidationMessageToArabic(m[2])}`,
    },
    // DayService step id prefix: e.g. "steps[0].id (674...): Duplicate step id in payload."
    {
        regex: /^steps\[(\d+)\]\.id\s*\([^)]+\):\s*(.+)$/,
        translate: (m) => `الخطوة ${Number(m[1]) + 1}: ${translateValidationMessageToArabic(m[2])}`,
    },
    // Nested ValidationPipe prefix: e.g. "steps.0.Arabic tab name must contain..."
    {
        regex: /^steps\.(\d+)\.(.+)$/,
        translate: (m) => `الخطوة ${Number(m[1]) + 1}: ${translateValidationMessageToArabic(m[2])}`,
    },
    // Bulk DayService step prefix: e.g. "Step #1: data.blocks[0] ..."
    {
        regex: /^Step #(\d+):\s*(.+)$/,
        translate: (m) => `الخطوة ${m[1]}: ${translateValidationMessageToArabic(m[2])}`,
    },
    // Nested BLOCKS prefix: e.g. "data.blocks[0] (BANNER): data.descriptionAr ..."
    {
        regex: /^data\.blocks\[(\d+)\]\s*\(([^)]+)\):\s*(.+)$/,
        translate: (m) => `البلوك ${Number(m[1]) + 1} (${m[2]}): ${translateValidationMessageToArabic(m[3])}`,
    },
    // Inline audio placeholder missing file
    {
        regex: /^Missing uploaded audio file for placeholder "file:(.+)"\.$/,
        translate: (m) => `الملف الصوتي المرفق مفقود للمفتاح "${m[1]}".`,
    },
    // Pattern allowed layouts suffix: e.g. "... (PATTERN_1 allows: BLOCKS)"
    {
        regex: /^(.+)\s*\((PATTERN_\d+)\s+allows:\s*(.+)\)$/,
        translate: (m) => `${translateValidationMessageToArabic(m[1])} (${m[2]} يسمح بـ: ${m[3]})`,
    },
    // forbidNonWhitelisted from NestJS ValidationPipe
    {
        regex: /^property (.+) should not exist$/,
        translate: (m) => `الحقل (${m[1]}) غير مسموح به.`,
    },
    // Arabic-only / English-only dynamic paths (e.g. data.descriptionAr, data.blocks[0].tabNameAr)
    {
        regex: /^(.+) must contain Arabic text only\.$/,
        translate: (m) => `يجب أن يحتوي ${formatFieldPathAr(m[1])} على نص عربي فقط.`,
    },
    {
        regex: /^(.+) must contain English text only\.$/,
        translate: (m) => `يجب أن يحتوي ${formatFieldPathAr(m[1])} على نص إنجليزي فقط.`,
    },
    // Support message length limits
    {
        regex: /^Message cannot exceed (\d+) characters\.$/,
        translate: (m) => `لا يمكن أن تتجاوز الرسالة ${m[1]} حرفاً.`,
    },
    {
        regex: /^Message must be at least (\d+) characters long\.$/,
        translate: (m) => `يجب أن تتكون الرسالة من ${m[1]} أحرف على الأقل.`,
    },
    // Enum lists
    {
        regex: /^Layout type must be one of: (.+)\.$/,
        translate: (m) => `يجب أن يكون نوع التخطيط واحداً من: ${m[1]}.`,
    },
    {
        regex: /^type must be one of: (.+)\.$/,
        translate: (m) => `يجب أن يكون النوع (type) واحداً من: ${m[1]}.`,
    },
    {
        regex: /^data\.variant must be one of: (.+)\.$/,
        translate: (m) => `يجب أن يكون نوع البانر (data.variant) واحداً من: ${m[1]}.`,
    },
    {
        regex: /^data\.facts\[(\d+)\]\.tone must be POSITIVE, NEGATIVE, or NEUTRAL\.$/,
        translate: (m) => `يجب أن تكون نبرة الحقل (data.facts[${m[1]}].tone) واحدة من: POSITIVE أو NEGATIVE أو NEUTRAL.`,
    },
    // Step layout validator dynamic field rules
    {
        regex: /^No data validator defined for layoutType "(.+)"\.$/,
        translate: (m) => `لا يوجد محقق بيانات معرّف لنوع التخطيط "${m[1]}".`,
    },
    {
        regex: /^(.+) cannot exceed nested BLOCKS depth of 1\.$/,
        translate: (m) => `لا يمكن أن يتجاوز الحقل (${m[1]}) مستوى تداخل واحد لـ BLOCKS.`,
    },
    {
        regex: /^(.+) must be a valid StepLayoutType\.$/,
        translate: (m) => `يجب أن يكون الحقل (${m[1]}) نوع تخطيط (StepLayoutType) صحيحاً.`,
    },
    {
        regex: /^(.+) is required and must be a non-empty string \(Arabic letter\)\.$/,
        translate: (m) => `${formatFieldPathAr(m[1])} مطلوب ويجب أن يكون نصاً غير فارغ.`,
    },
    {
        regex: /^(.+) is required and must be a non-empty string\.$/,
        translate: (m) => `${formatFieldPathAr(m[1])} مطلوب ويجب أن يكون نصاً غير فارغ.`,
    },
    {
        regex: /^(.+) must be a non-empty string when provided\.$/,
        translate: (m) => `يجب أن يكون ${formatFieldPathAr(m[1])} نصاً غير فارغ عند إدخاله.`,
    },
    {
        regex: /^(.+) must be a non-empty string\.$/,
        translate: (m) => `يجب أن يكون ${formatFieldPathAr(m[1])} نصاً غير فارغ.`,
    },
    {
        regex: /^(.+) is required and must be a non-empty array of strings\.$/,
        translate: (m) => `${formatFieldPathAr(m[1])} مطلوب ويجب أن يكون مصفوفة نصوص غير فارغة.`,
    },
    {
        regex: /^(.+) is required and must be a non-empty array\.$/,
        translate: (m) => `${formatFieldPathAr(m[1])} مطلوب ويجب أن يكون مصفوفة غير فارغة.`,
    },
    {
        regex: /^(.+) must be a non-empty array when provided\.$/,
        translate: (m) => `يجب أن يكون ${formatFieldPathAr(m[1])} مصفوفة غير فارغة عند إدخاله.`,
    },
    {
        regex: /^(.+) must be a boolean when provided\.$/,
        translate: (m) => `يجب أن يكون ${formatFieldPathAr(m[1])} قيمة منطقية (true أو false) عند إدخاله.`,
    },
    {
        regex: /^(.+) must be a non-negative integer when provided\.$/,
        translate: (m) => `يجب أن يكون ${formatFieldPathAr(m[1])} رقماً صحيحاً غير سالب عند إدخاله.`,
    },
    {
        regex: /^(.+) must be an integer >= 1\.$/,
        translate: (m) => `يجب أن يكون ${formatFieldPathAr(m[1])} رقماً صحيحاً أكبر من أو يساوي 1.`,
    },
    {
        regex: /^(.+) must be a non-null object\.$/,
        translate: (m) => `يجب أن يكون الحقل (${m[1]}) كائناً غير فارغ.`,
    },
    {
        regex: /^(.+) must be an object\.$/,
        translate: (m) => `يجب أن يكون الحقل (${m[1]}) كائناً (object).`,
    },
    {
        regex: /^(.+) must be an array\.$/,
        translate: (m) => `يجب أن يكون الحقل (${m[1]}) مصفوفة.`,
    },
    {
        regex: /^(.+) must contain at least one item\.$/,
        translate: (m) => `يجب أن يحتوي الحقل (${m[1]}) على عنصر واحد على الأقل.`,
    },
    {
        regex: /^(.+) must contain at least one example\.$/,
        translate: (m) => `يجب أن يحتوي الحقل (${m[1]}) على مثال واحد على الأقل.`,
    },
    {
        regex: /^(.+) must contain at least one section\.$/,
        translate: (m) => `يجب أن يحتوي الحقل (${m[1]}) على قسم واحد على الأقل.`,
    },
    // Generic class-validator default fallbacks
    {
        regex: /^(.+) should not be empty$/,
        translate: (m) => `لا يمكن أن يكون الحقل (${m[1]}) فارغاً.`,
    },
    {
        regex: /^(.+) must be a string$/,
        translate: (m) => `يجب أن يكون الحقل (${m[1]}) نصاً.`,
    },
    {
        regex: /^(.+) must be an integer number$/,
        translate: (m) => `يجب أن يكون الحقل (${m[1]}) رقماً صحيحاً.`,
    },
    {
        regex: /^(.+) must be a boolean value$/,
        translate: (m) => `يجب أن يكون الحقل (${m[1]}) قيمة منطقية (true أو false).`,
    },
    {
        regex: /^(.+) must be a mongodb id$/,
        translate: (m) => `يجب أن يكون الحقل (${m[1]}) معرّف MongoDB صحيحاً.`,
    },
];

/**
 * Translates an English validation error message into Arabic.
 * Messages that are already in Arabic (and do not have an English path prefix) are returned as-is.
 */
export function translateValidationMessageToArabic(message: string): string {
    if (!message || typeof message !== 'string') {
        return message;
    }

    const trimmed = message.trim();

    const exact = EXACT_VALIDATION_TRANSLATIONS[trimmed];
    if (exact) {
        return exact;
    }

    for (const rule of PATTERN_VALIDATION_TRANSLATIONS) {
        const match = trimmed.match(rule.regex);
        if (match) {
            return rule.translate(match);
        }
    }

    // Already Arabic or unrecognized custom message — return unchanged
    if (HAS_ARABIC_REGEX.test(trimmed)) {
        return trimmed;
    }

    return trimmed;
}
