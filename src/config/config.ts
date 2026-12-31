export default () => ({
    jwt: {
        secret: process.env.JWT_SECRET
    },
    database: {
        connectionString: process.env.MONGO_URL,
        MONGO_URL: process.env.MONGO_URL
    },
    mail: {
        host: process.env.EMAIL_HOST || 'smtp.gmail.com',
        port: parseInt(process.env.EMAIL_PORT || '587', 10),
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
        from: process.env.EMAIL_FROM || '"Alwadih" <no-reply@alwadih.com>',
        brevoApiKey: process.env.BREVO_API_KEY,
        resendApiKey: process.env.RESEND_API_KEY,
    },
    google: {
        clientId: process.env.GOOGLE_CLIENT_ID
    },
    r2: {
        accountId: process.env.R2_ACCOUNT_ID,
        accessKeyId: process.env.R2_ACCESS_KEY_ID,
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
        bucketName: process.env.R2_BUCKET_NAME,
        publicUrl: process.env.R2_PUBLIC_URL?.replace(/\/+$/, ''),
    },
    firebase: {
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    },
});
