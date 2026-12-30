export enum ReminderMode {
    PRAYER = 'PRAYER',
    CUSTOM = 'CUSTOM',
}

export enum ReminderRecurrence {
    DAILY = 'DAILY',
}

export enum ReminderScheduleStatus {
    SCHEDULED = 'SCHEDULED',
    DISABLED = 'DISABLED',
    PERMISSION_REQUIRED = 'PERMISSION_REQUIRED',
    NO_DEVICE_TOKEN = 'NO_DEVICE_TOKEN',
    PRAYER_TIME_UNAVAILABLE = 'PRAYER_TIME_UNAVAILABLE',
}

export enum DevicePlatform {
    IOS = 'ios',
    ANDROID = 'android',
    WEB = 'web',
}

export enum NotificationPermissionStatus {
    GRANTED = 'GRANTED',
    DENIED = 'DENIED',
    DEFERRED = 'DEFERRED',
    UNKNOWN = 'UNKNOWN',
}
