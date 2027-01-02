import { AppLanguage } from './language.decorator.js';

export const messages = {
  en: {
    // Signup & Verification
    accountAlreadyExists: 'An account with this email address already exists.',
    accountRegisteredSuccess: 'Account registered successfully. A verification code has been sent to your email.',
    accountNotFound: 'Account not found with the provided email.',
    accountAlreadyVerified: 'Account is already verified.',
    invalidOtp: 'Invalid verification code.',
    otpExpired: 'Verification code has expired. Please request a new one.',
    otpBlocked: 'Too many failed verification attempts. Your account is temporarily blocked from OTP verification for 1 hour.',
    otpResendCooldown: 'Please wait 15 minutes before requesting a new verification code.',
    accountVerifiedSuccess: 'Account verified successfully.',
    otpResentSuccess: 'A new verification code has been sent to your email.',
    otpResentNeutral: 'If an unverified account exists for this email, a new verification code has been sent.',
    otpEmailDeliveryFailed: 'Failed to send verification code email. Please try again later.',

    // Google Authentication
    googleTokenRequired: 'Google authentication token is required.',
    googleAuthFailed: 'Google authentication failed: token is invalid or expired.',
    googleAuthSuccess: 'Google authentication successful.',

    // Password Reset
    emailNotFound: 'No account found with this email address.',
    forgotPasswordOtpSent: 'Password reset code has been sent to your email.',
    forgotPasswordNeutral: 'If an account exists for this email, a password reset code has been sent.',
    resetOtpResent: 'A new password reset code has been sent to your email.',
    resetOtpVerified: 'Verification code verified successfully. You may now reset your password.',
    resetSessionExpired: 'Password reset session has expired or is invalid. Please request a new verification code.',
    invalidResetToken: 'Invalid or expired reset token.',
    passwordResetSuccess: 'Password has been reset successfully. You can now log in with your new password.',

    // Login
    invalidCredentials: 'Invalid email or password.',
    googleAccountNotice: 'This account was registered using Google. Please sign in with Google or reset your password.',
    accountNotVerified: 'Account is not verified. Please verify your email before logging in.',
    accountDeactivated: 'This account has been deactivated. Please contact support.',
    loginSuccess: 'Login successful.',
    logoutSuccess: 'Logged out successfully.',
    tokenInvalidated: 'Session expired or token invalidated. Please log in again.',
    adminLoginOtpSent: 'A verification code has been sent to your email to complete login.',
    adminAccessDenied: 'Access denied. Administrator privileges required.',

    // Support Requests
    supportAuthRequired: 'Authentication is required to submit a support request.',
    supportInvalidUserId: 'Invalid user identifier.',
    supportSubmittedSuccess: 'Support request submitted successfully.',
    supportDuplicateRetrieved: 'Previous support request retrieved successfully.',
    supportDuplicateDetected: 'Duplicate support request detected.',
    supportInvalidPayload: 'Invalid support request payload.',
    supportSaveFailed: 'An error occurred while saving your support request. Please try again later.',

    // User Preferences
    preferencesRetrievedSuccess: 'User preferences retrieved successfully.',
    preferencesUpdatedSuccess: 'User preferences updated successfully.',
    preferencesUserRequired: 'Authentication is required to access user preferences.',
    preferencesInvalidUserId: 'Invalid user identifier.',

    // User Profile
    profileRetrievedSuccess: 'User profile retrieved successfully.',
    profileUpdatedSuccess: 'User profile updated successfully.',

    // Content APIs (FAQ & Privacy Policy)
    faqRetrievedSuccess: 'FAQs retrieved successfully.',
    faqEmpty: 'No published FAQs found for the requested locale.',
    privacyPolicyRetrievedSuccess: 'Privacy policy retrieved successfully.',
    privacyPolicyNotFound: 'No published privacy policy found for the requested locale.',
    unsupportedLocale: 'Unsupported locale. Supported locales are "ar" and "en".',

    // Parts
    partCreatedSuccess: 'Part created successfully.',
    partsRetrievedSuccess: 'Parts retrieved successfully.',
    partRetrievedSuccess: 'Part retrieved successfully.',
    partUpdatedSuccess: 'Part updated successfully.',
    partDeletedSuccess: 'Part deleted successfully.',
    partNotFound: 'Part not found.',
    partAlreadyExists: 'A part with this Arabic or English name already exists.',
    partOrderAlreadyExists: 'A part with this order already exists.',
    invalidPartId: 'Invalid part identifier.',

    // Units
    unitCreatedSuccess: 'Unit created successfully.',
    unitsRetrievedSuccess: 'Units retrieved successfully.',
    unitRetrievedSuccess: 'Unit retrieved successfully.',
    unitUpdatedSuccess: 'Unit updated successfully.',
    unitDeletedSuccess: 'Unit deleted successfully.',
    unitNotFound: 'Unit not found.',
    unitAlreadyExists: 'A unit with this Arabic or English name already exists in this part.',
    unitOrderAlreadyExists: 'A unit with this order already exists in this part.',
    invalidUnitId: 'Invalid unit identifier.',

    // Lessons
    lessonCreatedSuccess: 'Lesson created successfully.',
    lessonsRetrievedSuccess: 'Lessons retrieved successfully.',
    lessonRetrievedSuccess: 'Lesson retrieved successfully.',
    lessonUpdatedSuccess: 'Lesson updated successfully.',
    lessonDeletedSuccess: 'Lesson deleted successfully.',
    lessonNotFound: 'Lesson not found.',
    lessonAlreadyExists: 'A lesson with this Arabic or English name already exists in this unit.',
    lessonOrderAlreadyExists: 'A lesson with this order already exists in this unit.',
    invalidLessonId: 'Invalid lesson identifier.',
    unitNotBelongsToPart: 'The selected unit does not belong to the specified part.',
    invalidLessonPageRange: 'End page (toPage) must be greater than or equal to start page (fromPage).',

    // Days
    dayCreatedSuccess: 'Day created successfully.',
    daysRetrievedSuccess: 'Days retrieved successfully.',
    dayRetrievedSuccess: 'Day retrieved successfully.',
    dayUpdatedSuccess: 'Day updated successfully.',
    dayDeletedSuccess: 'Day deleted successfully.',
    dayNotFound: 'Day not found.',
    dayAlreadyExists: 'A day with this Arabic or English name already exists in this lesson.',
    dayOrderAlreadyExists: 'A day with this order already exists in this lesson.',
    invalidDayId: 'Invalid day identifier.',
    invalidDayPageRange: 'End page (toPage) must be greater than or equal to start page (fromPage).',
    dayPatternsRetrievedSuccess: 'Day patterns retrieved successfully.',
    dayContentCreatedSuccess: 'Day content created successfully.',
    dayContentUpdatedSuccess: 'Day content updated successfully.',
    dayContentTemplateRetrievedSuccess: 'Day content structure retrieved successfully.',

    // Phases
    phaseCreatedSuccess: 'Phase created successfully.',
    phasesRetrievedSuccess: 'Phases retrieved successfully.',
    phaseRetrievedSuccess: 'Phase retrieved successfully.',
    phaseUpdatedSuccess: 'Phase updated successfully.',
    phaseDeletedSuccess: 'Phase deleted successfully.',
    phaseNotFound: 'Phase not found.',
    phaseAlreadyExists: 'A phase with this type already exists in this day.',
    phaseOrderAlreadyExists: 'A phase with this order already exists in this day.',
    invalidPhaseId: 'Invalid phase identifier.',

    // Steps
    stepCreatedSuccess: 'Step created successfully.',
    stepsRetrievedSuccess: 'Steps retrieved successfully.',
    stepRetrievedSuccess: 'Step retrieved successfully.',
    stepUpdatedSuccess: 'Step updated successfully.',
    stepDeletedSuccess: 'Step deleted successfully.',
    stepNotFound: 'Step not found.',
    stepOrderAlreadyExists: 'A step with this order already exists in this day.',
    invalidStepId: 'Invalid step identifier.',
    invalidStepData: 'Invalid step data for the given layout type.',
    layoutNotAllowedForDayPattern: 'This step layout is not allowed for the selected day pattern.',
    blockLayoutNotAllowedForDayPattern: 'One or more inner block layouts are not allowed for the selected day pattern.',
    phaseNotEnabledForDay: 'This phase is not enabled for the selected day.',

    // Journey
    journeyRetrievedSuccess: 'Learning journey retrieved successfully.',
    journeyProgressSummaryRetrievedSuccess: 'Learner progress summary retrieved successfully.',
    journeyProgressUpdatedSuccess: 'Learning journey progress updated successfully.',
    journeyProgressResetSuccess: 'Learning journey progress reset successfully.',
    lessonDaysRetrievedSuccess: 'Lesson days retrieved successfully.',
    dayProgressUpdatedSuccess: 'Day progress updated successfully.',
    phaseStepsRetrievedSuccess: 'Phase steps retrieved successfully.',
    dayStepsRetrievedSuccess: 'Day steps retrieved successfully.',
    dayLocked: 'This day is locked and cannot be accessed yet.',

    // Arabic Letters
    lettersRetrievedSuccess: 'Arabic letters retrieved successfully.',
    letterRetrievedSuccess: 'Arabic letter retrieved successfully.',
    letterNotFound: 'Arabic letter not found.',
    invalidLetterId: 'Invalid letter identifier.',
    letterAudioUpdatedSuccess: 'Letter audio clip updated successfully.',

    // Statistics
    statisticsRetrievedSuccess: 'Curriculum statistics retrieved successfully.',

    // Storage (Cloudflare R2)
    audioUploadedSuccess: 'Audio file uploaded successfully.',
    audioDeletedSuccess: 'Audio file deleted successfully.',
    audioFileRequired: 'Audio file is required.',
    invalidAudioFileType: 'Unsupported audio file format. Allowed formats: mp3, wav, m4a, ogg, aac, webm.',
    audioFileTooLarge: 'Audio file size exceeds the maximum allowed limit (4 MB).',
    imageFileRequired: 'Image file is required.',
    invalidImageFileType: 'Unsupported image file type. Allowed types: jpg, jpeg, png, webp, heic, heif.',
    imageFileTooLarge: 'Image file size exceeds the maximum allowed limit (4 MB).',
    storageNotConfigured: 'Cloudflare R2 storage is not configured on the server.',
    invalidAudioKey: 'A valid audio key or audioUrl is required.',

    // Prayer Times
    prayerTimesRetrievedSuccess: 'Prayer times retrieved successfully.',
    invalidLocationCoordinates: 'Valid latitude (-90 to 90) and longitude (-180 to 180) are required.',
    invalidTimeZone: 'Invalid IANA timezone identifier.',
    invalidPrayerDate: 'Invalid calendar date. Use YYYY-MM-DD format.',
    invalidPrayerMethod: 'Unsupported prayer calculation method.',
    invalidPrayerMadhab: 'Unsupported juristic madhab.',

    // Reminders
    remindersRetrievedSuccess: 'Reminders retrieved successfully.',
    reminderCreatedSuccess: 'Reminder created successfully.',
    remindersSavedSuccess: 'Reminders saved successfully.',
    reminderUpdatedSuccess: 'Reminder updated successfully.',
    reminderDeletedSuccess: 'Reminder deleted successfully.',
    deviceTokenUpdatedSuccess: 'Device notification settings updated successfully.',
    deviceDeactivatedSuccess: 'Device deactivated successfully.',
    invalidReminderId: 'Invalid reminder ID.',
    reminderNotFound: 'Reminder not found.',
    reminderDuplicateId: 'Duplicate reminder ID in payload.',
    reminderModeCannotChange: 'Cannot change reminder mode; create a new reminder instead.',
    reminderContradictoryFields: 'Reminder payload contains fields that do not belong to the selected mode.',
    reminderPrayerFieldsRequired: 'PRAYER reminder requires prayer, offsetMinutes (0 or 10), and valid location coordinates.',
    reminderCustomTimeRequired: 'CUSTOM reminder requires a valid local time in HH:mm format.',

    // Admin - Learners Management
    learnersSummaryRetrievedSuccess: 'Learners summary retrieved successfully.',
    learnersRetrievedSuccess: 'Learners retrieved successfully.',
    learnerRetrievedSuccess: 'Learner details retrieved successfully.',
    learnerUpdatedSuccess: 'Learner profile updated successfully.',
    learnerDeactivatedSuccess: 'Learner account deactivated successfully.',
    learnerReactivatedSuccess: 'Learner account reactivated successfully.',
    learnerNotFound: 'Learner account not found.',
    invalidLearnerId: 'Invalid learner ID.',
    learnerAlreadyDeactivated: 'Learner account is already deactivated.',
    learnerAlreadyActive: 'Learner account is already active.',
    learnerCannotModifyAdmin: 'This endpoint manages learner accounts only.',

    // Admin - Analytics & Reports
    analyticsOverviewRetrievedSuccess: 'Analytics overview retrieved successfully.',
    analyticsUsersRetrievedSuccess: 'Users analytics retrieved successfully.',
    invalidAnalyticsDateRange: 'Custom date range requires valid from and to dates where from is on or before to.',

    // General
    helloWorld: 'Hello World!',
  },
  ar: {
    // Signup & Verification
    accountAlreadyExists: 'يوجد حساب مسجل بالفعل بهذا البريد الإلكتروني.',
    accountRegisteredSuccess: 'تم تسجيل الحساب بنجاح. تم إرسال رمز التحقق إلى بريدك الإلكتروني.',
    accountNotFound: 'لم يتم العثور على حساب مسجل بهذا البريد الإلكتروني.',
    accountAlreadyVerified: 'هذا الحساب مفعل بالفعل.',
    invalidOtp: 'رمز التحقق غير صحيح.',
    otpExpired: 'انتهت صلاحية رمز التحقق. يرجى طلب رمز جديد.',
    otpBlocked: 'تم تجاوز الحد الأقصى لمحاولات التحقق الفاشلة. تم حظر التحقق مؤقتاً لمدة ساعة واحدة.',
    otpResendCooldown: 'يرجى الانتظار 15 دقيقة قبل طلب إرسال رمز تحقق جديد.',
    accountVerifiedSuccess: 'تم تفعيل الحساب بنجاح.',
    otpResentSuccess: 'تم إرسال رمز تحقق جديد إلى بريدك الإلكتروني.',
    otpResentNeutral: 'إذا كان هناك حساب غير مفعّل مرتبط بهذا البريد الإلكتروني، فقد تم إرسال رمز تحقق جديد.',
    otpEmailDeliveryFailed: 'تعذر إرسال رمز التحقق إلى بريدك الإلكتروني حالياً. يرجى المحاولة لاحقاً.',

    // Google Authentication
    googleTokenRequired: 'رمز مصادقة جوجل مطلوب.',
    googleAuthFailed: 'فشلت مصادقة جوجل: الرمز غير صالح أو منتهي الصلاحية.',
    googleAuthSuccess: 'تمت المصادقة عبر جوجل بنجاح.',

    // Password Reset
    emailNotFound: 'لم يتم العثور على أي حساب مسجل بهذا البريد الإلكتروني.',
    forgotPasswordOtpSent: 'تم إرسال رمز إعادة تعيين كلمة المرور إلى بريدك الإلكتروني.',
    forgotPasswordNeutral: 'إذا كان هناك حساب مسجل بهذا البريد الإلكتروني، فقد تم إرسال رمز إعادة تعيين كلمة المرور.',
    resetOtpResent: 'تم إرسال رمز جديد لإعادة تعيين كلمة المرور إلى بريدك الإلكتروني.',
    resetOtpVerified: 'تم التحقق من الرمز بنجاح. يمكنك الآن إعادة تعيين كلمة المرور.',
    resetSessionExpired: 'انتهت صلاحية جلسة إعادة تعيين كلمة المرور. يرجى طلب رمز تحقق جديد.',
    invalidResetToken: 'رمز إعادة التعيين غير صالح أو منتهي الصلاحية.',
    passwordResetSuccess: 'تمت إعادة تعيين كلمة المرور بنجاح. يمكنك الآن تسجيل الدخول بكلمة المرور الجديدة.',

    // Login
    invalidCredentials: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
    googleAccountNotice: 'تم تسجيل هذا الحساب عبر جوجل. يرجى تسجيل الدخول عبر جوجل أو طلب إعادة تعيين كلمة المرور.',
    accountNotVerified: 'الحساب غير مفعل. يرجى تأكيد بريدك الإلكتروني أولاً لتسجيل الدخول.',
    accountDeactivated: 'تم تعطيل هذا الحساب. يرجى التواصل مع الدعم الفني.',
    loginSuccess: 'تم تسجيل الدخول بنجاح.',
    logoutSuccess: 'تم تسجيل الخروج بنجاح.',
    tokenInvalidated: 'انتهت صلاحية الجلسة أو تم تسجيل الخروج. يرجى تسجيل الدخول مجدداً.',
    adminLoginOtpSent: 'تم إرسال رمز التحقق إلى بريدك الإلكتروني لإتمام تسجيل الدخول.',
    adminAccessDenied: 'تم رفض الوصول. يتطلب صلاحيات المشرف.',

    // Support Requests
    supportAuthRequired: 'يجب تسجيل الدخول لإرسال طلب الدعم.',
    supportInvalidUserId: 'معرف المستخدم غير صالح.',
    supportSubmittedSuccess: 'تم إرسال طلب الدعم بنجاح.',
    supportDuplicateRetrieved: 'تم استرجاع طلب الدعم السابق بنجاح.',
    supportDuplicateDetected: 'طلب دعم مكرر تم إرساله بالفعل.',
    supportInvalidPayload: 'بيانات طلب الدعم غير صالحة.',
    supportSaveFailed: 'حدث خطأ أثناء حفظ طلب الدعم. يرجى المحاولة لاحقاً.',

    // User Preferences
    preferencesRetrievedSuccess: 'تم استرجاع إعدادات المستخدم بنجاح.',
    preferencesUpdatedSuccess: 'تم تحديث إعدادات المستخدم بنجاح.',
    preferencesUserRequired: 'يجب تسجيل الدخول للوصول إلى إعدادات المستخدم.',
    preferencesInvalidUserId: 'معرف المستخدم غير صالح.',

    // User Profile
    profileRetrievedSuccess: 'تم استرجاع الملف الشخصي بنجاح.',
    profileUpdatedSuccess: 'تم تحديث الملف الشخصي بنجاح.',

    // Content APIs (FAQ & Privacy Policy)
    faqRetrievedSuccess: 'تم استرجاع الأسئلة الشائعة بنجاح.',
    faqEmpty: 'لم يتم العثور على أي أسئلة شائعة منشورة لهذه اللغة.',
    privacyPolicyRetrievedSuccess: 'تم استرجاع سياسة الخصوصية بنجاح.',
    privacyPolicyNotFound: 'لم يتم العثور على سياسة خصوصية منشورة لهذه اللغة.',
    unsupportedLocale: 'اللغة المطلوبة غير مدعومة. اللغات المدعومة هي "ar" و "en".',

    // Parts
    partCreatedSuccess: 'تم إضافة الجزء بنجاح.',
    partsRetrievedSuccess: 'تم استرجاع الأجزاء بنجاح.',
    partRetrievedSuccess: 'تم استرجاع الجزء بنجاح.',
    partUpdatedSuccess: 'تم تحديث الجزء بنجاح.',
    partDeletedSuccess: 'تم حذف الجزء بنجاح.',
    partNotFound: 'لم يتم العثور على الجزء المطلوب.',
    partAlreadyExists: 'يوجد جزء مسجل بالفعل بهذا الاسم العربي أو الإنجليزي.',
    partOrderAlreadyExists: 'يوجد جزء مسجل بالفعل بهذا الترتيب.',
    invalidPartId: 'معرف الجزء غير صالح.',

    // Units
    unitCreatedSuccess: 'تم إضافة الوحدة بنجاح.',
    unitsRetrievedSuccess: 'تم استرجاع الوحدات بنجاح.',
    unitRetrievedSuccess: 'تم استرجاع الوحدة بنجاح.',
    unitUpdatedSuccess: 'تم تحديث الوحدة بنجاح.',
    unitDeletedSuccess: 'تم حذف الوحدة بنجاح.',
    unitNotFound: 'لم يتم العثور على الوحدة المطلوبة.',
    unitAlreadyExists: 'توجد وحدة مسجلة بالفعل بهذا الاسم العربي أو الإنجليزي في هذا الجزء.',
    unitOrderAlreadyExists: 'توجد وحدة مسجلة بالفعل بهذا الترتيب في هذا الجزء.',
    invalidUnitId: 'معرف الوحدة غير صالح.',

    // Lessons
    lessonCreatedSuccess: 'تم إضافة الدرس بنجاح.',
    lessonsRetrievedSuccess: 'تم استرجاع الدروس بنجاح.',
    lessonRetrievedSuccess: 'تم استرجاع الدرس بنجاح.',
    lessonUpdatedSuccess: 'تم تحديث الدرس بنجاح.',
    lessonDeletedSuccess: 'تم حذف الدرس بنجاح.',
    lessonNotFound: 'لم يتم العثور على الدرس المطلوب.',
    lessonAlreadyExists: 'يوجد درس مسجل بالفعل بهذا الاسم العربي أو الإنجليزي في هذه الوحدة.',
    lessonOrderAlreadyExists: 'يوجد درس مسجل بالفعل بهذا الترتيب في هذه الوحدة.',
    invalidLessonId: 'معرف الدرس غير صالح.',
    unitNotBelongsToPart: 'الوحدة المحددة لا تتبع هذا الجزء.',
    invalidLessonPageRange: 'رقم صفحة النهاية (toPage) يجب أن يكون أكبر من أو يساوي رقم صفحة البداية (fromPage).',

    // Days
    dayCreatedSuccess: 'تم إضافة اليوم بنجاح.',
    daysRetrievedSuccess: 'تم استرجاع الأيام بنجاح.',
    dayRetrievedSuccess: 'تم استرجاع اليوم بنجاح.',
    dayUpdatedSuccess: 'تم تحديث اليوم بنجاح.',
    dayDeletedSuccess: 'تم حذف اليوم بنجاح.',
    dayNotFound: 'لم يتم العثور على اليوم المطلوب.',
    dayAlreadyExists: 'يوجد يوم مسجل بالفعل بهذا الاسم العربي أو الإنجليزي في هذا الدرس.',
    dayOrderAlreadyExists: 'يوجد يوم مسجل بالفعل بهذا الترتيب في هذا الدرس.',
    invalidDayId: 'معرف اليوم غير صالح.',
    invalidDayPageRange: 'رقم صفحة النهاية (toPage) يجب أن يكون أكبر من أو يساوي رقم صفحة البداية (fromPage).',
    dayPatternsRetrievedSuccess: 'تم استرجاع أنماط الأيام بنجاح.',
    dayContentCreatedSuccess: 'تم إضافة محتوى اليوم بنجاح.',
    dayContentUpdatedSuccess: 'تم تحديث محتوى اليوم بنجاح.',
    dayContentTemplateRetrievedSuccess: 'تم استرجاع هيكل محتوى اليوم بنجاح.',

    // Phases
    phaseCreatedSuccess: 'تم إضافة المرحلة بنجاح.',
    phasesRetrievedSuccess: 'تم استرجاع المراحل بنجاح.',
    phaseRetrievedSuccess: 'تم استرجاع المرحلة بنجاح.',
    phaseUpdatedSuccess: 'تم تحديث المرحلة بنجاح.',
    phaseDeletedSuccess: 'تم حذف المرحلة بنجاح.',
    phaseNotFound: 'لم يتم العثور على المرحلة المطلوبة.',
    phaseAlreadyExists: 'توجد مرحلة مسجلة بالفعل بهذا النوع في هذا اليوم.',
    phaseOrderAlreadyExists: 'توجد مرحلة مسجلة بالفعل بهذا الترتيب في هذا اليوم.',
    invalidPhaseId: 'معرف المرحلة غير صالح.',

    // Steps
    stepCreatedSuccess: 'تم إضافة الخطوة بنجاح.',
    stepsRetrievedSuccess: 'تم استرجاع الخطوات بنجاح.',
    stepRetrievedSuccess: 'تم استرجاع الخطوة بنجاح.',
    stepUpdatedSuccess: 'تم تحديث الخطوة بنجاح.',
    stepDeletedSuccess: 'تم حذف الخطوة بنجاح.',
    stepNotFound: 'لم يتم العثور على الخطوة المطلوبة.',
    stepOrderAlreadyExists: 'توجد خطوة مسجلة بالفعل بهذا الترتيب في هذا اليوم.',
    invalidStepId: 'معرف الخطوة غير صالح.',
    invalidStepData: 'بيانات الخطوة غير صالحة للنوع المحدد.',
    layoutNotAllowedForDayPattern: 'هذا الـ layout غير مسموح به لـ pattern هذا اليوم.',
    blockLayoutNotAllowedForDayPattern: 'يوجد layout داخلي داخل الـ BLOCKS غير مسموح به لـ pattern هذا اليوم.',
    phaseNotEnabledForDay: 'هذه المرحلة غير مفعلة لهذا اليوم.',

    // Journey
    journeyRetrievedSuccess: 'تم استرجاع الرحلة التعليمية بنجاح.',
    journeyProgressSummaryRetrievedSuccess: 'تم استرجاع ملخص تقدم المتعلم بنجاح.',
    journeyProgressUpdatedSuccess: 'تم تحديث تقدم الرحلة التعليمية بنجاح.',
    journeyProgressResetSuccess: 'تمت إعادة ضبط تقدم الرحلة التعليمية بنجاح.',
    lessonDaysRetrievedSuccess: 'تم استرجاع أيام الدرس بنجاح.',
    dayProgressUpdatedSuccess: 'تم تحديث تقدم اليوم بنجاح.',
    phaseStepsRetrievedSuccess: 'تم استرجاع خطوات المرحلة بنجاح.',
    dayStepsRetrievedSuccess: 'تم استرجاع خطوات اليوم بنجاح.',
    dayLocked: 'هذا اليوم مغلق ولا يمكن الوصول إليه حالياً.',

    // Arabic Letters
    lettersRetrievedSuccess: 'تم استرجاع حروف اللغة العربية بنجاح.',
    letterRetrievedSuccess: 'تم استرجاع الحرف العربي بنجاح.',
    letterNotFound: 'لم يتم العثور على الحرف المطلوب.',
    invalidLetterId: 'معرف الحرف غير صالح.',
    letterAudioUpdatedSuccess: 'تم تحديث المقطع الصوتي للحرف بنجاح.',

    // Statistics
    statisticsRetrievedSuccess: 'تم استرجاع إحصائيات المنهج بنجاح.',

    // Storage (Cloudflare R2)
    audioUploadedSuccess: 'تم رفع الملف الصوتي بنجاح.',
    audioDeletedSuccess: 'تم حذف الملف الصوتي بنجاح.',
    audioFileRequired: 'يرجى إرفاق ملف صوتي.',
    invalidAudioFileType: 'صيغة الملف الصوتي غير مدعومة. الصيغ المسموحة: mp3, wav, m4a, ogg, aac, webm.',
    audioFileTooLarge: 'حجم الملف الصوتي يتجاوز الحد الأقصى المسموح به (4 ميجابايت).',
    imageFileRequired: 'يرجى إرفاق ملف صورة.',
    invalidImageFileType: 'صيغة الصورة غير مدعومة. الصيغ المسموحة: jpg, jpeg, png, webp, heic, heif.',
    imageFileTooLarge: 'حجم الصورة يتجاوز الحد الأقصى المسموح به (4 ميجابايت).',
    storageNotConfigured: 'إعدادات تخزين Cloudflare R2 غير مكتملة على السيرفر.',
    invalidAudioKey: 'يرجى إرسال مفتاح الملف (key) أو رابط الصوت (audioUrl) بشكل صحيح.',

    // Prayer Times
    prayerTimesRetrievedSuccess: 'تم جلب مواقيت الصلاة بنجاح.',
    invalidLocationCoordinates: 'يرجى إدخال إحداثيات موقع صحيحة (خط العرض بين -90 و 90، وخط الطول بين -180 و 180).',
    invalidTimeZone: 'المنطقة الزمنية المدخلة غير صحيحة.',
    invalidPrayerDate: 'التاريخ المدخل غير صحيح. استخدم الصيغة YYYY-MM-DD.',
    invalidPrayerMethod: 'طريقة حساب مواقيت الصلاة غير مدعومة.',
    invalidPrayerMadhab: 'المذهب الفقهي المدخل غير مدعوم.',

    // Reminders
    remindersRetrievedSuccess: 'تم جلب التذكيرات بنجاح.',
    reminderCreatedSuccess: 'تم إضافة التذكير بنجاح.',
    remindersSavedSuccess: 'تم حفظ التذكيرات بنجاح.',
    reminderUpdatedSuccess: 'تم تحديث التذكير بنجاح.',
    reminderDeletedSuccess: 'تم حذف التذكير بنجاح.',
    deviceTokenUpdatedSuccess: 'تم تحديث إعدادات إشعارات الجهاز بنجاح.',
    deviceDeactivatedSuccess: 'تم تعطيل إشعارات الجهاز بنجاح.',
    invalidReminderId: 'معرّف التذكير غير صحيح.',
    reminderNotFound: 'التذكير غير موجود.',
    reminderDuplicateId: 'معرّف التذكير مكرر في الطلب.',
    reminderModeCannotChange: 'لا يمكن تغيير نوع التذكير؛ يرجى إنشاء تذكير جديد بدلاً من ذلك.',
    reminderContradictoryFields: 'البيانات المدخلة تحتوي على حقول لا تتوافق مع نوع التذكير المختار.',
    reminderPrayerFieldsRequired: 'تذكير الصلاة يتطلب اختيار الصلاة ووقت التنبيه (مع الصلاة أو بعد 10 دقائق) وإحداثيات الموقع.',
    reminderCustomTimeRequired: 'التذكير المخصص يتطلب وقتاً محلياً صحيحاً بصيغة HH:mm.',

    // Admin - Learners Management
    learnersSummaryRetrievedSuccess: 'تم استرجاع ملخص المتعلمين بنجاح.',
    learnersRetrievedSuccess: 'تم استرجاع قائمة المتعلمين بنجاح.',
    learnerRetrievedSuccess: 'تم استرجاع تفاصيل المتعلم بنجاح.',
    learnerUpdatedSuccess: 'تم تحديث بيانات المتعلم بنجاح.',
    learnerDeactivatedSuccess: 'تم تعطيل حساب المتعلم بنجاح مع الاحتفاظ بتقدمه وشهاداته.',
    learnerReactivatedSuccess: 'تم إعادة تفعيل حساب المتعلم بنجاح.',
    learnerNotFound: 'لم يتم العثور على حساب المتعلم.',
    invalidLearnerId: 'معرّف المتعلم غير صالح.',
    learnerAlreadyDeactivated: 'حساب المتعلم معطّل بالفعل.',
    learnerAlreadyActive: 'حساب المتعلم نشط بالفعل.',
    learnerCannotModifyAdmin: 'هذه العملية مخصصة لحسابات المتعلمين فقط.',

    // Admin - Analytics & Reports
    analyticsOverviewRetrievedSuccess: 'تم استرجاع نظرة عامة للتقارير بنجاح.',
    analyticsUsersRetrievedSuccess: 'تم استرجاع تحليلات المستخدمين بنجاح.',
    invalidAnalyticsDateRange: 'النطاق الزمني المخصص يتطلب تاريخ بداية ونهاية صحيحين بحيث يكون تاريخ البداية قبل أو مساوياً لتاريخ النهاية.',

    // General
    helloWorld: 'مرحباً بكم في منصة الواضح!',
  },
} as const;

export type MessageKey = keyof typeof messages.en;

export function getMessages(lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN) {
  return messages[lang as 'ar' | 'en'] ?? messages.en;
}