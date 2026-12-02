import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AppService } from './app.service.js';
import { AppLanguage, Language } from './common/i18n/language.decorator.js';
import { ApiLanguageHeader, ApiProtectedAuth } from './common/swagger/swagger.decorators.js';

@ApiTags('Health')
@ApiLanguageHeader()
@ApiProtectedAuth()
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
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
