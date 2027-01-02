/**
 * Arabic localization for class-validator DTO errors, NestJS ValidationPipe errors,
 * and step-layout.validator.ts errors when `Accept-Language: ar` is requested.
 *
 * All user-facing Arabic messages are pure Arabic (only block/layout names such as
 * BANNER, GRID-2, RULE-CARD, BLOCKS, etc. remain in English).
 */

const HAS_ARABIC_REGEX = /[\u0600-\u06FF]/;

const EXACT_VALIDATION_TRANSLATIONS: Readonly<Record<string, string>> = {
    // ─── Arrays & Collections ─────────────────────────────────────────────────
    'dayPhases must be an array.': 'يجب أن تكون المراحل قائمة صحيحة.',
    'dayPhases must contain at least one phase.': 'يجب أن تحتوي المراحل على مرحلة واحدة على الأقل.',
    'dayPhases cannot contain duplicate values.': 'لا يمكن أن تحتوي المراحل على قيم مكررة.',
    'Each phase in dayPhases must be LEARNING, EXAMPLES, or TRAINING.':
        'يجب أن تكون كل مرحلة واحدة من: التعلم أو الأمثلة أو التدريب.',
    'steps must be an array.': 'يجب أن تكون الخطوات قائمة صحيحة.',
    'steps must contain at least one step.': 'يجب أن تحتوي الخطوات على خطوة واحدة على الأقل.',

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
        'يجب أن يحتوي اسم التبويب بالعربية على نص عربي فقط.',
    'tabNameEn must contain English text only.':
        'يجب أن يحتوي اسم التبويب بالإنجليزية على نص إنجليزي فقط.',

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
    'tabNameAr must be a string.': 'يجب أن يكون اسم التبويب بالعربية نصاً صحيحاً.',
    'tabNameEn must be a string.': 'يجب أن يكون اسم التبويب بالإنجليزية نصاً صحيحاً.',

    // ─── Auth, Profile, Preferences, Support ──────────────────────────────────
    'Please provide a valid email address.': 'يرجى إدخال بريد إلكتروني صحيح.',
    'Name is required.': 'الاسم مطلوب.',
    'Name cannot be empty.': 'لا يمكن أن يكون الاسم فارغاً.',
    'Name must be a valid string.': 'يجب أن يكون الاسم نصاً صحيحاً.',
    'Password is required.': 'كلمة المرور مطلوبة.',
    'Password cannot be empty.': 'لا يمكن أن تكون كلمة المرور فارغة.',
    'Password must be at least 8 characters long.': 'يجب أن تتكون كلمة المرور من 8 أحرف على الأقل.',
    'Password must contain at least one uppercase letter (A-Z) and one special character (%$#@!).':
        'يجب أن تحتوي كلمة المرور على حرف إنجليزي كبير واحد على الأقل (A-Z) ورمز خاص واحد على الأقل من (%$#@!).',
    'Password must be at least 10 characters long.': 'يجب أن تتكون كلمة المرور من 10 أحرف على الأقل.',
    'Password must contain at least one letter, one number, and one special character.':
        'يجب أن تحتوي كلمة المرور على حرف واحد ورقم واحد ورمز خاص واحد على الأقل.',
    'New password is required.': 'كلمة المرور الجديدة مطلوبة.',
    'New password cannot be empty.': 'لا يمكن أن تكون كلمة المرور الجديدة فارغة.',
    'Verification code is required.': 'رمز التحقق مطلوب.',
    'Verification code must be a string.': 'يجب أن يكون رمز التحقق نصاً.',
    'Verification code must be exactly 4 digits.': 'يجب أن يتكون رمز التحقق من 4 أرقام بالضبط.',
    'Reset token must be a string.': 'يجب أن يكون رمز إعادة التعيين نصاً.',
    'Token must be a string.': 'يجب أن يكون الرمز نصاً صحيحاً.',
    'idToken must be a string.': 'يجب أن يكون رمز الهوية نصاً صحيحاً.',
    'Credential must be a string.': 'يجب أن تكون بيانات الاعتماد نصاً صحيحاً.',
    'Category is required.': 'الفئة مطلوبة.',
    'Category must be one of: suggestion, technical_issue, note.':
        'يجب أن تكون الفئة واحدة من: اقتراح أو مشكلة تقنية أو ملاحظة.',
    'Message cannot be empty.': 'لا يمكن أن تكون الرسالة فارغة.',
    'Message must be a string.': 'يجب أن تكون الرسالة نصاً.',
    'Idempotency key must be a string.': 'يجب أن يكون مفتاح عدم التكرار نصاً صحيحاً.',
    'appearance must be one of: system, dark, light': 'يجب أن يكون المظهر واحداً من: النظام أو داكن أو فاتح.',
    'fontSize must be one of: small, medium, large, extra large':
        'يجب أن يكون حجم الخط واحداً من: صغير أو متوسط أو كبير أو كبير جداً.',
    'language must be one of: ar, en': 'يجب أن تكون اللغة واحدة من: العربية أو الإنجليزية.',
    'sound must be a boolean value': 'يجب أن تكون قيمة الصوت صحيحة (نعم أو لا).',
    'haptics must be a boolean value': 'يجب أن تكون قيمة الاهتزاز صحيحة (نعم أو لا).',
    'Unsupported locale. Supported locales are "ar" and "en".': 'اللغة غير مدعومة. اللغات المدعومة هي العربية والإنجليزية.',

    // ─── Curriculum IDs, Numbers, Booleans, Enums, URLs ───────────────────────
    'Part ID is required.': 'معرّف الجزء مطلوب.',
    'Part ID must be a valid MongoDB ObjectId.': 'معرّف الجزء غير صحيح.',
    'Unit ID is required.': 'معرّف الوحدة مطلوب.',
    'Unit ID must be a valid MongoDB ObjectId.': 'معرّف الوحدة غير صحيح.',
    'Lesson ID is required.': 'معرّف الدرس مطلوب.',
    'Lesson ID must be a valid MongoDB ObjectId.': 'معرّف الدرس غير صحيح.',
    'Day ID is required.': 'معرّف اليوم مطلوب.',
    'Day ID must be a valid MongoDB ObjectId.': 'معرّف اليوم غير صحيح.',
    'Step id must be a valid MongoDB ObjectId when provided.': 'معرّف الخطوة غير صحيح.',

    'Order must be an integer.': 'يجب أن يكون الترتيب رقماً صحيحاً.',
    'Order must be at least 1.': 'يجب أن يكون الترتيب 1 على الأقل.',
    'order must be an integer.': 'يجب أن يكون الترتيب رقماً صحيحاً.',
    'order must be at least 1.': 'يجب أن يكون الترتيب 1 على الأقل.',
    'fromPage must be an integer.': 'يجب أن يكون رقم صفحة البداية رقماً صحيحاً.',
    'fromPage must be at least 1.': 'يجب أن يكون رقم صفحة البداية 1 على الأقل.',
    'toPage must be an integer.': 'يجب أن يكون رقم صفحة النهاية رقماً صحيحاً.',
    'toPage must be at least 1.': 'يجب أن يكون رقم صفحة النهاية 1 على الأقل.',
    'Expected time in minutes must be an integer.': 'يجب أن يكون الوقت المتوقع بالدقائق رقماً صحيحاً.',
    'Expected time in minutes must be at least 1.': 'يجب أن يكون الوقت المتوقع بالدقائق 1 على الأقل.',
    'page must be an integer.': 'يجب أن يكون رقم الصفحة رقماً صحيحاً.',
    'page must be at least 1.': 'يجب أن يكون رقم الصفحة 1 على الأقل.',
    'limit must be an integer.': 'يجب أن يكون الحد الأقصى للعناصر رقماً صحيحاً.',
    'limit must be at least 1.': 'يجب أن يكون الحد الأقصى للعناصر 1 على الأقل.',
    'limit must not exceed 100.': 'يجب ألا يتجاوز الحد الأقصى للعناصر 100.',

    'isPublished must be a boolean value.': 'يجب أن تكون حالة النشر صحيحة (نعم أو لا).',
    'Part color is required.': 'لون الجزء مطلوب.',
    'Part color must be one of: GREEN, RED, BLUE.': 'يجب أن يكون لون الجزء واحداً من: الأخضر أو الأحمر أو الأزرق.',

    'Day pattern is required.': 'نمط اليوم مطلوب.',
    'Pattern must be a valid DayPattern (PATTERN_1 through PATTERN_18).':
        'يجب اختيار نمط يوم صحيح (من النمط 1 إلى النمط 18).',
    'Pattern must be a valid DayPattern (PATTERN_1 through PATTERN_16).':
        'يجب اختيار نمط يوم صحيح (من النمط 1 إلى النمط 16).',
    'data.position must be one of: START, MIDDLE, END.':
        'يجب أن يكون موضع الحرف واحداً من: البداية (START) أو الوسط (MIDDLE) أو النهاية (END).',
    'Phase type is required.': 'نوع المرحلة مطلوب.',
    'phaseType is required.': 'نوع المرحلة مطلوب.',
    'Phase type must be LEARNING, EXAMPLES, or TRAINING.':
        'يجب أن يكون نوع المرحلة واحداً من: التعلم أو الأمثلة أو التدريب.',
    'phaseType must be one of: LEARNING, EXAMPLES, TRAINING.':
        'يجب أن يكون نوع المرحلة واحداً من: التعلم أو الأمثلة أو التدريب.',
    'Layout type is required.': 'نوع التخطيط مطلوب.',
    'layoutType must be a valid StepLayoutType.': 'نوع التخطيط غير صحيح.',

    'Data is required.': 'البيانات مطلوبة.',
    'data is required.': 'البيانات مطلوبة.',
    'Data must be a valid object.': 'يجب أن تكون البيانات صالحة.',
    'data must be a JSON object.': 'يجب أن تكون البيانات صالحة.',
    'Audio URL must be a valid string.': 'يجب أن يكون رابط الصوت نصاً صحيحاً.',
    'Audio URL must be a valid URL format.': 'يجب أن يكون رابط الصوت بصيغة رابط صحيحة.',
    'lat must be a valid number.': 'يجب أن يكون خط العرض رقماً صحيحاً.',
    'lat must be between -90 and 90.': 'يجب أن يكون خط العرض بين -90 و 90.',
    'lng must be a valid number.': 'يجب أن يكون خط الطول رقماً صحيحاً.',
    'lng must be between -180 and 180.': 'يجب أن يكون خط الطول بين -180 و 180.',
    'timeZone must be a valid string.': 'يجب أن تكون المنطقة الزمنية نصاً صحيحاً.',
    'timeZone is required.': 'المنطقة الزمنية مطلوبة.',
    'date must be a valid string.': 'يجب أن يكون التاريخ نصاً صحيحاً.',
    'date must be in YYYY-MM-DD format.': 'يجب أن يكون التاريخ بصيغة YYYY-MM-DD.',
    'mode is required.': 'نوع التذكير مطلوب.',
    'mode must be PRAYER or CUSTOM.': 'يجب أن يكون نوع التذكير حسب الصلاة أو وقت مخصص.',
    'enabled must be a boolean value.': 'يجب أن تكون حالة التفعيل صحيحة (نعم أو لا).',
    'prayer must be one of: FAJR, DHUHR, ASR, MAGHRIB, ISHA.': 'يجب اختيار صلاة واحدة صحيحة (الفجر أو الظهر أو العصر أو المغرب أو العشاء).',
    'offsetMinutes must be 0 or 10.': 'يجب أن يكون توقيت التنبيه مع وقت الصلاة أو بعد 10 دقائق.',
    'time must be a valid string.': 'يجب أن يكون الوقت نصاً صحيحاً.',
    'time must be in HH:mm (24-hour) format.': 'يجب أن يكون الوقت بصيغة 24 ساعة صحيحة.',
    'recurrence must be DAILY.': 'التكرار المدعوم هو يومياً فقط.',
    'name must be a valid string.': 'يجب أن يكون اسم التذكير نصاً صحيحاً.',
    'name cannot exceed 80 characters.': 'لا يمكن أن يتجاوز اسم التذكير 80 حرفاً.',
    'Location label must be a valid string.': 'يجب أن يكون اسم الموقع نصاً صحيحاً.',
    'Location label cannot exceed 120 characters.': 'لا يمكن أن يتجاوز اسم الموقع 120 حرفاً.',
    'reminders must be an array.': 'يجب أن تكون التذكيرات قائمة صحيحة.',
    'Reminder id must be a valid MongoDB ObjectId when provided.': 'معرّف التذكير غير صحيح.',
    'deviceId is required.': 'معرّف الجهاز مطلوب.',
    'deviceId must be a valid string.': 'يجب أن يكون معرّف الجهاز نصاً صحيحاً.',
    'deviceId cannot exceed 200 characters.': 'معرّف الجهاز طويل جداً.',
    'platform is required.': 'نوع نظام الجهاز مطلوب.',
    'platform must be one of: ios, android, web.': 'نوع نظام الجهاز غير صحيح.',
    'pushToken must be a valid string.': 'رمز الإشعارات غير صحيح.',
    'notificationPermission is required.': 'حالة إذن الإشعارات مطلوبة.',
    'notificationPermission must be one of: GRANTED, DENIED, DEFERRED, UNKNOWN.': 'حالة إذن الإشعارات غير صحيحة.',

    // ─── Step Layout Validator Static Messages ────────────────────────────────
    'Step data must be a non-null object.': 'يجب أن تكون بيانات الخطوة صالحة وغير فارغة.',
    'data.subtitle is not supported for QURAN-EXAMPLES; use data.title instead.':
        'العنوان الفرعي غير مدعوم في QURAN-EXAMPLES؛ استخدم العنوان بدلاً منه.',
    'LETTER-FORMS-WORD-BUILDER must contain either "sections" or ("letterForms" and "examples").':
        'يجب أن يحتوي تخطيط LETTER-FORMS-WORD-BUILDER على أقسام أو (أشكال الحروف والأمثلة).',
    'RULE-CARD requires at least one of term, definition, letters, facts, or points.':
        'يتطلب تخطيط RULE-CARD إدخال عنصر واحد على الأقل من: المصطلح أو التعريف أو الحروف أو الحقائق أو النقاط.',
    'data.blocks is required and must be a non-empty array for BLOCKS layout.':
        'يجب إضافة بلوك واحد على الأقل داخل الخطوة.',
    'Duplicate step id in payload.': 'معرّف الخطوة مكرر في الطلب.',
    'Invalid empty audio file placeholder "file:".': 'اسم الملف الصوتي المرفق غير صالح.',
    'R2 storage service is unavailable.': 'خدمة تخزين الملفات الصوتية غير متاحة حالياً.',
    'data.items must be an array for GRID layout types.':
        'يجب أن تكون العناصر قائمة صحيحة في تخطيط GRID.',
    'data.sections must be an array for LETTER-FORMS-WORD-BUILDER.':
        'يجب أن تكون الأقسام قائمة صحيحة في تخطيط LETTER-FORMS-WORD-BUILDER.',
    'data.audioUrl is required for BANNER variant SOUND_ONLY.':
        'الملف الصوتي مطلوب لهذا النوع من BANNER.',
    'data.audioUrl is required for BANNER variant SOUND_WITH_DESCRIPTION.':
        'الملف الصوتي مطلوب لهذا النوع من BANNER.',
    'data.descriptionAr is required for BANNER variant DESCRIPTION_ONLY.':
        'الوصف بالعربية مطلوب لهذا النوع من BANNER.',
    'data.descriptionAr is required for BANNER variant DESCRIPTION_MESSAGE.':
        'الوصف بالعربية مطلوب لهذا النوع من BANNER.',
    'data.descriptionAr is required for BANNER variant SOUND_WITH_DESCRIPTION.':
        'الوصف بالعربية مطلوب لهذا النوع من BANNER.',
    'data.messageAr is required for BANNER variant DESCRIPTION_MESSAGE.':
        'الرسالة بالعربية مطلوبة لهذا النوع من BANNER.',
    'data.messageAr is required for BANNER variant MESSAGE_ONLY.':
        'الرسالة بالعربية مطلوبة لهذا النوع من BANNER.',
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
    'data.letters': 'الحروف',
    'data.facts': 'الحقائق',
    'data.points': 'النقاط',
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
    'data.description': 'الوصف',
    'data.caption': 'التعليق التوضيحي',
    'data.type': 'النوع',
    'data.kind': 'التصنيف',
    'data.tag': 'الوسم',
    'data.term': 'المصطلح',
    'data.definition': 'التعريف',
    'data.numbered': 'الترقيم',
    'data.arrows': 'الأسهم',
    'data.resultColumn': 'عمود النتيجة',
    'data.revealLabel': 'عنوان الإظهار',
    'data.hangingPoints': 'النقاط المعلقة',
    'data.syllableLabel': 'عنوان المقطع',
    'data.wordLabel': 'عنوان الكلمة',
    'data.table': 'عرض الجدول',
    'data.text': 'النص',
    'data.imageUrl': 'رابط الصورة',
    'data.position': 'موضع الحرف',
};

const WORD_BUILDER_PART_LABELS_AR: Readonly<Record<string, string>> = {
    firstLetter: 'الحرف الأول',
    targetLetter: 'الحرف المستهدف',
    blendedPart: 'المقطع المدمج',
    remainingLetter: 'الحرف المتبقي',
    fullWord: 'الكلمة الكاملة',
};

function formatFieldPathAr(path: string): string {
    const exact = EXACT_FIELD_LABELS_AR[path];
    if (exact) return exact;

    let m: RegExpMatchArray | null;

    // BLOCKS
    if ((m = path.match(/^data\.blocks\[(\d+)\]\.heading$/))) return `العنوان في البلوك ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.blocks\[(\d+)\]\.tabNameAr$/))) return `اسم التبويب بالعربية في البلوك ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.blocks\[(\d+)\]\.tabNameEn$/))) return `اسم التبويب بالإنجليزية في البلوك ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.blocks\[(\d+)\]\.layoutType$/))) return `نوع التخطيط في البلوك ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.blocks\[(\d+)\]\.data$/))) return `بيانات البلوك ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.blocks\[(\d+)\]$/))) return `البلوك ${Number(m[1]) + 1}`;

    // GRID / NUMBERED-NOTES
    if ((m = path.match(/^data\.items\[(\d+)\]\.text$/))) return `النص في العنصر ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.items\[(\d+)\]\.audioUrl$/))) return `الصوت في العنصر ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.items\[(\d+)\]$/))) return `العنصر ${Number(m[1]) + 1}`;

    // RULE-CARD
    if ((m = path.match(/^data\.letters\[(\d+)\]\.text$/))) return `النص في الحرف ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.letters\[(\d+)\]\.audioUrl$/))) return `الصوت في الحرف ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.letters\[(\d+)\]$/))) return `الحرف ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.facts\[(\d+)\]\.text$/))) return `نص الحقيقة ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.facts\[(\d+)\]$/))) return `الحقيقة ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.points\[(\d+)\]\.text$/))) return `نص النقطة ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.points\[(\d+)\]\.label$/))) return `عنوان النقطة ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.points\[(\d+)\]\.marker$/))) return `علامة النقطة ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.points\[(\d+)\]\.example$/))) return `مثال النقطة ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.points\[(\d+)\]$/))) return `النقطة ${Number(m[1]) + 1}`;

    // QURAN-EXAMPLES
    if ((m = path.match(/^data\.items\[(\d+)\]\.labelAr$/))) return `العنوان بالعربية في العنصر ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.items\[(\d+)\]\.labelEn$/))) return `العنوان بالإنجليزية في العنصر ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.items\[(\d+)\]\.isCurrent$/))) return `تحديد الحرف الحالي في العنصر ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.items\[(\d+)\]\.position$/))) return `موضع الحرف في العنصر ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.examples\[(\d+)\]\.text$/))) return `النص في المثال ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.examples\[(\d+)\]\.surah$/))) return `رقم السورة في المثال ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.examples\[(\d+)\]\.ayah$/))) return `رقم الآية في المثال ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.examples\[(\d+)\]\.target$/))) return `الهدف في المثال ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.examples\[(\d+)\]\.audioUrl$/))) return `الصوت في المثال ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.examples\[(\d+)\]$/))) return `المثال ${Number(m[1]) + 1}`;

    // TRANSFORM-TABLE
    if ((m = path.match(/^data\.rows\[(\d+)\]\.cells\[(\d+)\]\.parts\[(\d+)\]\.text$/))) {
        return `نص الجزء ${Number(m[3]) + 1} في الصف ${Number(m[1]) + 1} العمود ${Number(m[2]) + 1}`;
    }
    if ((m = path.match(/^data\.rows\[(\d+)\]\.cells\[(\d+)\]\.parts\[(\d+)\]\.audioUrl$/))) {
        return `صوت الجزء ${Number(m[3]) + 1} في الصف ${Number(m[1]) + 1} العمود ${Number(m[2]) + 1}`;
    }
    if ((m = path.match(/^data\.rows\[(\d+)\]\.cells\[(\d+)\]\.parts$/))) {
        return `الأجزاء في الصف ${Number(m[1]) + 1} العمود ${Number(m[2]) + 1}`;
    }
    if ((m = path.match(/^data\.rows\[(\d+)\]\.cells\[(\d+)\]\.text$/))) {
        return `النص في الصف ${Number(m[1]) + 1} العمود ${Number(m[2]) + 1}`;
    }
    if ((m = path.match(/^data\.rows\[(\d+)\]\.cells\[(\d+)\]\.audioUrl$/))) {
        return `الصوت في الصف ${Number(m[1]) + 1} العمود ${Number(m[2]) + 1}`;
    }
    if ((m = path.match(/^data\.rows\[(\d+)\]\.cells\[(\d+)\]\.isTarget$/))) {
        return `تحديد الهدف في الصف ${Number(m[1]) + 1} العمود ${Number(m[2]) + 1}`;
    }
    if ((m = path.match(/^data\.rows\[(\d+)\]\.cells\[(\d+)\]$/))) {
        return `الخلية في الصف ${Number(m[1]) + 1} العمود ${Number(m[2]) + 1}`;
    }
    if ((m = path.match(/^data\.rows\[(\d+)\]\.cells$/))) return `خلايا الصف ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.rows\[(\d+)\]$/))) return `الصف ${Number(m[1]) + 1}`;

    // PARTS-TO-WORD
    if ((m = path.match(/^data\.words\[(\d+)\]\.parts\[(\d+)\]\.text$/))) return `نص الجزء ${Number(m[2]) + 1} في الكلمة ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.words\[(\d+)\]\.parts\[(\d+)\]\.audioUrl$/))) return `صوت الجزء ${Number(m[2]) + 1} في الكلمة ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.words\[(\d+)\]\.parts\[(\d+)\]\.isHighlighted$/))) return `تمييز الجزء ${Number(m[2]) + 1} في الكلمة ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.words\[(\d+)\]\.parts$/))) return `أجزاء الكلمة ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.words\[(\d+)\]\.word\.text$/))) return `نص الكلمة ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.words\[(\d+)\]\.word\.audioUrl$/))) return `صوت الكلمة ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.words\[(\d+)\]\.word$/))) return `الكلمة ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.words\[(\d+)\]$/))) return `الكلمة ${Number(m[1]) + 1}`;

    // NOTEBOOK-PAIRS
    if ((m = path.match(/^data\.pages\[(\d+)\]\.pairs\[(\d+)\]\.items\[(\d+)\]\.text$/))) {
        return `نص العنصر ${Number(m[3]) + 1} في الزوج ${Number(m[2]) + 1} بالصفحة ${Number(m[1]) + 1}`;
    }
    if ((m = path.match(/^data\.pages\[(\d+)\]\.pairs\[(\d+)\]\.items\[(\d+)\]\.audioUrl$/))) {
        return `صوت العنصر ${Number(m[3]) + 1} في الزوج ${Number(m[2]) + 1} بالصفحة ${Number(m[1]) + 1}`;
    }
    if ((m = path.match(/^data\.pages\[(\d+)\]\.pairs\[(\d+)\]\.items$/))) {
        return `عناصر الزوج ${Number(m[2]) + 1} بالصفحة ${Number(m[1]) + 1}`;
    }
    if ((m = path.match(/^data\.pages\[(\d+)\]\.pairs\[(\d+)\]\.hidden$/))) {
        return `إخفاء الزوج ${Number(m[2]) + 1} بالصفحة ${Number(m[1]) + 1}`;
    }
    if ((m = path.match(/^data\.pages\[(\d+)\]\.pairs\[(\d+)\]$/))) {
        return `الزوج ${Number(m[2]) + 1} بالصفحة ${Number(m[1]) + 1}`;
    }
    if ((m = path.match(/^data\.pages\[(\d+)\]\.pairs$/))) return `أزواج الصفحة ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.pages\[(\d+)\]$/))) return `الصفحة ${Number(m[1]) + 1}`;

    // NOTE-COLUMNS
    if ((m = path.match(/^data\.columns\[(\d+)\]\.items\[(\d+)\]$/))) return `العنصر ${Number(m[2]) + 1} في العمود ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.columns\[(\d+)\]\.items$/))) return `عناصر العمود ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.columns\[(\d+)\]\.heading$/))) return `عنوان العمود ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.columns\[(\d+)\]\.numbered$/))) return `ترقيم العمود ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.columns\[(\d+)\]$/))) return `العمود ${Number(m[1]) + 1}`;

    // TILE-GROUPS
    if ((m = path.match(/^data\.groups\[(\d+)\]\.items\[(\d+)\]\.text$/))) return `النص في العنصر ${Number(m[2]) + 1} بالمجموعة ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.groups\[(\d+)\]\.items\[(\d+)\]\.audioUrl$/))) return `الصوت في العنصر ${Number(m[2]) + 1} بالمجموعة ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.groups\[(\d+)\]\.items$/))) return `عناصر المجموعة ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.groups\[(\d+)\]\.label$/))) return `عنوان المجموعة ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.groups\[(\d+)\]$/))) return `المجموعة ${Number(m[1]) + 1}`;

    // SYLLABLE-WORD-PAIRS
    if ((m = path.match(/^data\.pairs\[(\d+)\]\.syllable\.text$/))) return `نص المقطع في الزوج ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.pairs\[(\d+)\]\.syllable\.audioUrl$/))) return `صوت المقطع في الزوج ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.pairs\[(\d+)\]\.syllable$/))) return `المقطع في الزوج ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.pairs\[(\d+)\]\.word\.text$/))) return `نص الكلمة في الزوج ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.pairs\[(\d+)\]\.word\.audioUrl$/))) return `صوت الكلمة في الزوج ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.pairs\[(\d+)\]\.word$/))) return `الكلمة في الزوج ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.pairs\[(\d+)\]$/))) return `الزوج ${Number(m[1]) + 1}`;

    // LETTER-FORMS-WORD-BUILDER (sections or top-level)
    if ((m = path.match(/^data\.sections\[(\d+)\]\.title$/))) return `عنوان القسم ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.sections\[(\d+)\]\.letterForms\[(\d+)\]\.text$/))) return `نص شكل الحرف ${Number(m[2]) + 1} في القسم ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.sections\[(\d+)\]\.letterForms\[(\d+)\]\.audioUrl$/))) return `صوت شكل الحرف ${Number(m[2]) + 1} في القسم ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.sections\[(\d+)\]\.letterForms\[(\d+)\]\.isTarget$/))) return `تحديد الهدف لشكل الحرف ${Number(m[2]) + 1} في القسم ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.sections\[(\d+)\]\.letterForms$/))) return `أشكال الحروف في القسم ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.sections\[(\d+)\]\.examples\[(\d+)\]\.(\w+)\.text$/))) {
        const partLabel = WORD_BUILDER_PART_LABELS_AR[m[3]] ?? 'الجزء';
        return `نص ${partLabel} في المثال ${Number(m[2]) + 1} بالقسم ${Number(m[1]) + 1}`;
    }
    if ((m = path.match(/^data\.sections\[(\d+)\]\.examples\[(\d+)\]\.(\w+)\.audioUrl$/))) {
        const partLabel = WORD_BUILDER_PART_LABELS_AR[m[3]] ?? 'الجزء';
        return `صوت ${partLabel} في المثال ${Number(m[2]) + 1} بالقسم ${Number(m[1]) + 1}`;
    }
    if ((m = path.match(/^data\.sections\[(\d+)\]\.examples\[(\d+)\]\.(\w+)$/))) {
        const partLabel = WORD_BUILDER_PART_LABELS_AR[m[3]] ?? 'الجزء';
        return `${partLabel} في المثال ${Number(m[2]) + 1} بالقسم ${Number(m[1]) + 1}`;
    }
    if ((m = path.match(/^data\.sections\[(\d+)\]\.examples$/))) return `الأمثلة في القسم ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.sections\[(\d+)\]$/))) return `القسم ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.letterForms\[(\d+)\]\.text$/))) return `نص شكل الحرف ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.letterForms\[(\d+)\]\.audioUrl$/))) return `صوت شكل الحرف ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.letterForms\[(\d+)\]\.isTarget$/))) return `تحديد الهدف لشكل الحرف ${Number(m[1]) + 1}`;
    if ((m = path.match(/^data\.examples\[(\d+)\]\.(\w+)\.text$/))) {
        const partLabel = WORD_BUILDER_PART_LABELS_AR[m[2]] ?? 'الجزء';
        return `نص ${partLabel} في المثال ${Number(m[1]) + 1}`;
    }
    if ((m = path.match(/^data\.examples\[(\d+)\]\.(\w+)\.audioUrl$/))) {
        const partLabel = WORD_BUILDER_PART_LABELS_AR[m[2]] ?? 'الجزء';
        return `صوت ${partLabel} في المثال ${Number(m[1]) + 1}`;
    }
    if ((m = path.match(/^data\.examples\[(\d+)\]\.(\w+)$/))) {
        const partLabel = WORD_BUILDER_PART_LABELS_AR[m[2]] ?? 'الجزء';
        return `${partLabel} في المثال ${Number(m[1]) + 1}`;
    }

    return 'أحد الحقول';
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
        translate: () => 'يرجى إرفاق الملف الصوتي المطلوب.',
    },
    // Pattern allowed layouts suffix: e.g. "... (PATTERN_1 allows: BLOCKS)"
    {
        regex: /^(.+)\s*\(PATTERN_\d+\s+allows:\s*(.+)\)$/,
        translate: (m) => `${translateValidationMessageToArabic(m[1])} (المسموح: ${m[2]})`,
    },
    // forbidNonWhitelisted from NestJS ValidationPipe
    {
        regex: /^property .+ should not exist$/,
        translate: () => 'تم إرسال حقل غير مسموح به في الطلب.',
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
        translate: () => 'قيمة النوع المدخلة غير صحيحة.',
    },
    {
        regex: /^method must be one of: (.+)\.$/,
        translate: () => 'طريقة حساب مواقيت الصلاة غير مدعومة.',
    },
    {
        regex: /^madhab must be one of: (.+)\.$/,
        translate: () => 'المذهب الفقهي المدخل غير مدعوم.',
    },
    {
        regex: /^data\.variant must be one of: (.+)\.$/,
        translate: () => 'نوع BANNER المختار غير صحيح.',
    },
    {
        regex: /^data\.facts\[(\d+)\]\.tone must be POSITIVE, NEGATIVE, or NEUTRAL\.$/,
        translate: (m) => `يجب أن تكون نبرة الحقيقة ${Number(m[1]) + 1} واحدة من: إيجابية أو سلبية أو محايدة.`,
    },
    // Step layout validator dynamic field rules
    {
        regex: /^No data validator defined for layoutType "(.+)"\.$/,
        translate: (m) => `نوع التخطيط (${m[1]}) غير مدعوم.`,
    },
    {
        regex: /^(.+) cannot exceed nested BLOCKS depth of 1\.$/,
        translate: () => 'لا يمكن تداخل بلوك BLOCKS أكثر من مستوى واحد.',
    },
    {
        regex: /^(.+) must be a valid StepLayoutType\.$/,
        translate: (m) => `${formatFieldPathAr(m[1])} غير صحيح.`,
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
        translate: (m) => `${formatFieldPathAr(m[1])} مطلوب ويجب أن يحتوي على نص واحد على الأقل.`,
    },
    {
        regex: /^(.+) is required and must be a non-empty array\.$/,
        translate: (m) => `${formatFieldPathAr(m[1])} مطلوب ويجب أن يحتوي على عنصر واحد على الأقل.`,
    },
    {
        regex: /^(.+) must be a non-empty array when provided\.$/,
        translate: (m) => `يجب أن يحتوي ${formatFieldPathAr(m[1])} على عنصر واحد على الأقل عند إدخاله.`,
    },
    {
        regex: /^(.+) must be a boolean when provided\.$/,
        translate: (m) => `يجب أن يكون ${formatFieldPathAr(m[1])} قيمة صحيحة (نعم أو لا).`,
    },
    {
        regex: /^(.+) must be a non-negative integer when provided\.$/,
        translate: (m) => `يجب أن يكون ${formatFieldPathAr(m[1])} رقماً صحيحاً أكبر من أو يساوي 0.`,
    },
    {
        regex: /^(.+) must be an integer >= 1\.$/,
        translate: (m) => `يجب أن يكون ${formatFieldPathAr(m[1])} رقماً صحيحاً أكبر من أو يساوي 1.`,
    },
    {
        regex: /^(.+) must be a non-null object\.$/,
        translate: (m) => `يجب أن تكون بيانات ${formatFieldPathAr(m[1])} صالحة وغير فارغة.`,
    },
    {
        regex: /^(.+) must be an object\.$/,
        translate: (m) => `يجب أن تكون بيانات ${formatFieldPathAr(m[1])} صالحة.`,
    },
    {
        regex: /^(.+) must be an array\.$/,
        translate: (m) => `يجب أن تكون ${formatFieldPathAr(m[1])} قائمة صحيحة.`,
    },
    {
        regex: /^(.+) must contain at least one item\.$/,
        translate: (m) => `يجب أن يحتوي ${formatFieldPathAr(m[1])} على عنصر واحد على الأقل.`,
    },
    {
        regex: /^(.+) must contain at least one example\.$/,
        translate: (m) => `يجب أن يحتوي ${formatFieldPathAr(m[1])} على مثال واحد على الأقل.`,
    },
    {
        regex: /^(.+) must contain at least one section\.$/,
        translate: (m) => `يجب أن يحتوي ${formatFieldPathAr(m[1])} على قسم واحد على الأقل.`,
    },
    // Generic class-validator default fallbacks
    {
        regex: /^(.+) should not be empty$/,
        translate: () => 'لا يمكن ترك هذا الحقل فارغاً.',
    },
    {
        regex: /^(.+) must be a string$/,
        translate: () => 'يجب أن تكون القيمة نصاً صحيحاً.',
    },
    {
        regex: /^(.+) must be an integer number$/,
        translate: () => 'يجب أن تكون القيمة رقماً صحيحاً.',
    },
    {
        regex: /^(.+) must be a boolean value$/,
        translate: () => 'يجب أن تكون القيمة صحيحة (نعم أو لا).',
    },
    {
        regex: /^(.+) must be a mongodb id$/,
        translate: () => 'المعرّف المدخل غير صحيح.',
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
