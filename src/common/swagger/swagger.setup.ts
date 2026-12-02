import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { Express, Request, Response } from 'express';

const SWAGGER_UI_VERSION = '5.36.0';
const SWAGGER_CDN_BASE = `https://cdn.jsdelivr.net/npm/swagger-ui-dist@${SWAGGER_UI_VERSION}`;

function buildSwaggerHtml(jsonSpecUrl: string): string {
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Alwadih API Documentation</title>
  <link rel="stylesheet" href="${SWAGGER_CDN_BASE}/swagger-ui.css" />
  <link rel="icon" type="image/png" href="${SWAGGER_CDN_BASE}/favicon-32x32.png" sizes="32x32" />
  <style>
    html { box-sizing: border-box; overflow-y: scroll; }
    *, *:before, *:after { box-sizing: inherit; }
    body { margin: 0; background: #fafafa; }
  </style>
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="${SWAGGER_CDN_BASE}/swagger-ui-bundle.js"></script>
  <script src="${SWAGGER_CDN_BASE}/swagger-ui-standalone-preset.js"></script>
  <script>
    window.onload = function () {
      window.ui = SwaggerUIBundle({
        url: '${jsonSpecUrl}',
        dom_id: '#swagger-ui',
        deepLinking: true,
        persistAuthorization: true,
        docExpansion: 'none',
        filter: true,
        tagsSorter: 'alpha',
        presets: [
          SwaggerUIBundle.presets.apis,
          SwaggerUIStandalonePreset,
        ],
        plugins: [
          SwaggerUIBundle.plugins.DownloadUrl,
        ],
        layout: 'StandaloneLayout',
      });
    };
  </script>
</body>
</html>`;
}

/**
 * Configures OpenAPI JSON/YAML endpoints and serves a serverless-safe CDN Swagger UI at /docs.
 */
export function setupSwagger(app: INestApplication, server: Express): void {
    const swaggerConfig = new DocumentBuilder()
        .setTitle('Alwadih API')
        .setDescription(
            'Complete REST API documentation for the Alwadih Quranic learning platform.\n\n' +
            '### Authentication\n' +
            '- Use **User Auth** or **Admin Auth** endpoints to obtain a JWT token.\n' +
            '- Click **Authorize** and paste your JWT token to test protected endpoints.\n\n' +
            '### Localization\n' +
            '- Send `Accept-Language: ar` or `Accept-Language: en` in request headers to receive localized messages.',
        )
        .setVersion('1.0.0')
        .addBearerAuth(
            {
                type: 'http',
                scheme: 'bearer',
                bearerFormat: 'JWT',
                name: 'Authorization',
                description: 'Enter your JWT Bearer token',
                in: 'header',
            },
            'JWT-auth',
        )
        .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);

    // Register /docs-json and /docs-yaml in memory without local swagger-ui-dist filesystem lookups (Vercel-safe)
    SwaggerModule.setup('docs', app, document, {
        ui: false,
        raw: true,
    });

    const html = buildSwaggerHtml('/docs-json');
    server.get(['/docs', '/docs/'], (_req: Request, res: Response) => {
        res.type('text/html').send(html);
    });
}
