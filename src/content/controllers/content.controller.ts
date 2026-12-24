import { Controller, Get, Header, Query } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ContentService } from '../services/content.service.js';
import { ContentQueryDto, FaqQueryDto } from '../dtos/content-query.dto.js';
import { AppLanguage, Language } from '../../common/i18n/language.decorator.js';
import { Public } from '../../auth/decorators/public.decorator.js';
import {
    ApiErrorResponse,
    ApiLanguageHeader,
    ApiValidationErrorResponse,
} from '../../common/swagger/swagger.decorators.js';

@ApiTags('Public Content')
@ApiLanguageHeader()
@Public()
@Controller('v1/content')
export class ContentController {
    constructor(private readonly contentService: ContentService) { }

    @Get('faq')
    @Header('Cache-Control', 'public, max-age=300, stale-while-revalidate=600')
    @Header('Vary', 'Accept-Language')
    @ApiOperation({
        summary: 'Get published FAQs',
        description: 'Public endpoint returning published FAQ entries ordered by displayOrder for the requested locale.',
    })
    @ApiResponse({
        status: 200,
        description: 'FAQs retrieved successfully.',
        schema: {
            example: {
                message: 'FAQs retrieved successfully.',
                locale: 'ar',
                count: 2,
                items: [
                    {
                        id: 'faq-alwadih-overview-01',
                        question: 'ما هي منصة الواضح؟',
                        answer: 'منصة الواضح هي تطبيق إسلامي متخصص في تلاوة القرآن الكريم وتعلم أحكامه.',
                        links: [{ label: 'موقع المنصة', url: 'https://alwadih.com' }],
                        order: 1,
                    },
                ],
            },
        },
    })
    @ApiValidationErrorResponse(['Unsupported locale. Supported locales are "ar" and "en".'])
    async getFaqs(
        @Query() query: FaqQueryDto,
        @Language() headerLang: AppLanguage,
    ) {
        const locale = query.locale ?? headerLang ?? AppLanguage.AR;
        return this.contentService.getFaqs(locale, query);
    }

    @Get('privacy-policy')
    @Header('Cache-Control', 'public, max-age=300, stale-while-revalidate=600')
    @Header('Vary', 'Accept-Language')
    @ApiOperation({
        summary: 'Get published Privacy Policy',
        description: 'Public endpoint returning the latest published Privacy Policy document for the requested locale.',
    })
    @ApiResponse({
        status: 200,
        description: 'Privacy policy retrieved successfully.',
        schema: {
            example: {
                message: 'Privacy policy retrieved successfully.',
                locale: 'ar',
                policy: {
                    id: 'privacy-policy-v1-ar',
                    version: '1.0.0',
                    effectiveDate: '2026-01-01T00:00:00.000Z',
                    title: 'سياسة الخصوصية',
                    summary: 'نلتزم بحماية بياناتك الشخصية.',
                    sections: [
                        {
                            title: 'جمع البيانات',
                            content: 'نجمع فقط البيانات اللازمة لتشغيل التطبيق.',
                            links: [],
                        },
                    ],
                },
            },
        },
    })
    @ApiValidationErrorResponse(['Unsupported locale. Supported locales are "ar" and "en".'])
    @ApiErrorResponse(404, 'No published privacy policy found for locale.', 'Privacy policy not found.', 'Not Found')
    async getPrivacyPolicy(
        @Query() query: ContentQueryDto,
        @Language() headerLang: AppLanguage,
    ) {
        const locale = query.locale ?? headerLang ?? AppLanguage.AR;
        return this.contentService.getPrivacyPolicy(locale);
    }
}

