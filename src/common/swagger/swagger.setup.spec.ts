import { describe, it, expect, afterAll, beforeAll } from 'vitest';
import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { ExpressAdapter } from '@nestjs/platform-express';
import { JwtService } from '@nestjs/jwt';
import { getModelToken } from '@nestjs/mongoose';
import express from 'express';
import request from 'supertest';
import { setupSwagger } from './swagger.setup.js';
import { AppController } from '../../app.controller.js';
import { AppService } from '../../app.service.js';
import { AuthController } from '../../auth/controllers/auth.controller.js';
import { AdminAuthController } from '../../auth/controllers/admin-auth.controller.js';
import { AuthService } from '../../auth/services/auth.service.js';
import { AdminAuthService } from '../../auth/services/admin-auth.service.js';
import { ContentController } from '../../content/controllers/content.controller.js';
import { ContentService } from '../../content/services/content.service.js';
import { ProfileController } from '../../profile/controllers/profile.controller.js';
import { ProfileService } from '../../profile/services/profile.service.js';
import { PreferencesController } from '../../preferences/controllers/preferences.controller.js';
import { PreferencesService } from '../../preferences/services/preferences.service.js';
import { SupportController } from '../../support/controllers/support.controller.js';
import { SupportService } from '../../support/services/support.service.js';
import { PartController } from '../../parts/controllers/part.controller.js';
import { PartService } from '../../parts/services/part.service.js';
import { UnitController } from '../../units/controllers/unit.controller.js';
import { UnitService } from '../../units/services/unit.service.js';
import { LessonController } from '../../lessons/controllers/lesson.controller.js';
import { LessonService } from '../../lessons/services/lesson.service.js';
import { DayController } from '../../days/controllers/day.controller.js';
import { DayService } from '../../days/services/day.service.js';
import { PhaseController } from '../../phases/controllers/phase.controller.js';
import { PhaseService } from '../../phases/services/phase.service.js';
import { StepController } from '../../steps/controllers/step.controller.js';
import { StepService } from '../../steps/services/step.service.js';
import { LetterController } from '../../letters/controllers/letter.controller.js';
import { LetterService } from '../../letters/services/letter.service.js';
import { JourneyController } from '../../journey/controllers/journey.controller.js';
import { JourneyService } from '../../journey/services/journey.service.js';
import { StatisticsController } from '../../statistics/controllers/statistics.controller.js';
import { StatisticsService } from '../../statistics/services/statistics.service.js';
import { User } from '../../auth/schemas/user.schema.js';

describe('Swagger Documentation Setup', () => {
    let app: INestApplication;
    const server = express();

    beforeAll(async () => {
        const moduleRef = await Test.createTestingModule({
            controllers: [
                AppController,
                AuthController,
                AdminAuthController,
                ContentController,
                ProfileController,
                PreferencesController,
                SupportController,
                PartController,
                UnitController,
                LessonController,
                DayController,
                PhaseController,
                StepController,
                LetterController,
                JourneyController,
                StatisticsController,
            ],
            providers: [
                { provide: AppService, useValue: { getHello: () => 'Hello World!' } },
                { provide: AuthService, useValue: {} },
                { provide: AdminAuthService, useValue: {} },
                { provide: ContentService, useValue: {} },
                { provide: ProfileService, useValue: {} },
                { provide: PreferencesService, useValue: {} },
                { provide: SupportService, useValue: {} },
                { provide: PartService, useValue: {} },
                { provide: UnitService, useValue: {} },
                { provide: LessonService, useValue: {} },
                { provide: DayService, useValue: {} },
                { provide: PhaseService, useValue: {} },
                { provide: StepService, useValue: {} },
                { provide: LetterService, useValue: {} },
                { provide: JourneyService, useValue: {} },
                { provide: StatisticsService, useValue: {} },
                { provide: JwtService, useValue: {} },
                { provide: getModelToken(User.name), useValue: {} },
            ],
        }).compile();

        app = moduleRef.createNestApplication(new ExpressAdapter(server));
        setupSwagger(app, server);
        await app.init();
    });

    afterAll(async () => {
        await app?.close();
    });

    it('should serve Swagger UI HTML from CDN at /docs and /docs/', async () => {
        const res = await request(server).get('/docs').expect(200);
        expect(res.headers['content-type']).toContain('text/html');
        expect(res.text).toContain('swagger-ui-dist@5.36.0/swagger-ui-bundle.js');
        expect(res.text).toContain("url: '/docs-json'");

        const trailingRes = await request(server).get('/docs/').expect(200);
        expect(trailingRes.headers['content-type']).toContain('text/html');
    });

    it('should expose complete OpenAPI 3.0 JSON spec at /docs-json covering all endpoints', async () => {
        const res = await request(server)
            .get('/docs-json')
            .set('Host', 'localhost:3000')
            .expect(200);
        expect(res.body.openapi).toBe('3.0.0');
        expect(res.body.info?.title).toBe('Alwadih API');
        expect(res.body.info?.description).toContain('https://api.alwadih.org');
        expect(res.body.components?.securitySchemes?.['JWT-auth']).toBeDefined();
        expect(res.body.servers?.[0]?.url).toBe('https://api.alwadih.org');
        expect(res.body.servers?.some((s: { url: string }) => s.url === 'http://localhost:3000')).toBe(true);

        const paths = Object.keys(res.body.paths || {});
        expect(paths).toContain('/auth/signup');
        expect(paths).toContain('/auth/login');
        expect(paths).toContain('/auth/verify-login-otp');
        expect(paths).toContain('/auth/resend-login-otp');
        expect(paths).toContain('/auth/logout');
        expect(paths).toContain('/auth/admin/login');
        expect(paths).toContain('/parts');
        expect(paths).toContain('/units');
        expect(paths).toContain('/lessons');
        expect(paths).toContain('/days');
        expect(paths).toContain('/phases');
        expect(paths).toContain('/steps');
        expect(paths).toContain('/steps/layout-samples');
        expect(paths).toContain('/letters');
        expect(paths).toContain('/journey');
        expect(paths).toContain('/journey/days/{dayId}/steps');
        expect(paths).toContain('/statistics/parts');
        expect(paths).toContain('/v1/content/faq');
        expect(paths).toContain('/support/create');
        expect(paths).toContain('/profile');
        expect(paths).toContain('/preferences');
    });
});
