import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, OpenAPIObject, SwaggerModule } from '@nestjs/swagger';
import { Express, Request, Response } from 'express';

const SWAGGER_UI_VERSION = '5.36.0';
const SWAGGER_CDN_BASE = `https://cdn.jsdelivr.net/npm/swagger-ui-dist@${SWAGGER_UI_VERSION}`;
const DEFAULT_API_BASE_URL = 'https://api.alwadih.org';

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

function resolveRequestBaseUrl(req: Request): string | null {
    const rawHost = (req.headers['x-forwarded-host'] ?? req.headers.host) as string | undefined;
    if (!rawHost) {
        return null;
    }

    const host = rawHost.split(',')[0].trim();
    const rawProto = (req.headers['x-forwarded-proto'] as string | undefined)?.split(',')[0].trim();
    const proto = rawProto || (host.startsWith('localhost') || host.startsWith('127.0.0.1') ? 'http' : 'https');

    return `${proto}://${host}`;
}

/**
 * Configures OpenAPI JSON/YAML endpoints and serves a serverless-safe CDN Swagger UI at /docs.
 */
export function setupSwagger(app: INestApplication, server: Express): void {
    const configuredBaseUrl =
        process.env.API_BASE_URL?.trim().replace(/\/+$/, '') || DEFAULT_API_BASE_URL;

    const swaggerConfig = new DocumentBuilder()
        .setTitle('Alwadih API')
        .setDescription(
            'Complete REST API documentation for the Alwadih Quranic learning platform.\n\n' +
            `### Base URL\n\`${configuredBaseUrl}\`\n\n` +
            '### Authentication\n' +
            '- Use **User Auth** or **Admin Auth** endpoints to obtain a JWT token.\n' +
            '- Click **Authorize** and paste your JWT token to test protected endpoints.\n\n' +
            '### Localization\n' +
            '- Send `Accept-Language: ar` or `Accept-Language: en` in request headers to receive localized messages.',
        )
        .setVersion('1.0.0')
        .addServer(configuredBaseUrl, 'Production API Server')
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
        patchDocumentOnRequest: (req: unknown, _res: unknown, doc: OpenAPIObject) => {
            const servers: NonNullable<OpenAPIObject['servers']> = [...(doc.servers ?? [])];
            const requestUrl = resolveRequestBaseUrl(req as Request);

            if (requestUrl && !servers.some((s) => s.url === requestUrl)) {
                servers.push({ url: requestUrl, description: 'Current Request Server' });
            }

            return {
                ...doc,
                servers,
            };
        },
    });

    const html = buildSwaggerHtml('/docs-json');
    server.get(['/docs', '/docs/'], (_req: Request, res: Response) => {
        res.type('text/html').send(html);
    });
}
