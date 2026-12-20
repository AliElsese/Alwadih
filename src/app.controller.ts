import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AppService } from './app.service.js';
import { AppLanguage, Language } from './common/i18n/language.decorator.js';
import { ApiLanguageHeader, ApiProtectedAuth } from './common/swagger/swagger.decorators.js';
import { Public } from './auth/decorators/public.decorator.js';

@ApiTags('Health')
@ApiLanguageHeader()
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Public()
  @Get('health')
  @ApiOperation({
    summary: 'Public health check',
    description: 'Returns HTTP 200 confirming the server process is up (used by hosting health checks).',
  })
  @ApiResponse({
    status: 200,
    description: 'Server is healthy and reachable.',
    schema: {
      type: 'object',
      properties: {
        status: { type: 'string', example: 'ok' },
      },
    },
  })
  getHealth(): { status: string } {
    return { status: 'ok' };
  }

  @Get()
  @ApiProtectedAuth()
  @ApiOperation({
    summary: 'Health check',
    description: 'Returns a simple localized greeting confirming the API server is running.',
  })
  @ApiResponse({
    status: 200,
    description: 'Server is healthy and reachable.',
    schema: { type: 'string', example: 'Hello World!' },
  })
  getHello(@Language() lang: AppLanguage): string {
    return this.appService.getHello(lang);
  }
}
