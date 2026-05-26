import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { join } from 'node:path';
import XLSXTransformStream from 'xlsx-write-stream';

type CustomerRow = {
  name: string;
  country: string;
  company: string;
  representative: string;
};

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine();

app.use(express.json({ limit: '1mb' }));

app.post('/api/export/current-page', (req, res) => {
  const rows = Array.isArray(req.body?.rows) ? (req.body.rows as CustomerRow[]) : [];

  res.setHeader(
    'Content-Type',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  );
  res.setHeader('Content-Disposition', 'attachment; filename="customers-current-page.xlsx"');

  const workbookStream = new XLSXTransformStream();

  workbookStream.on('error', (error: unknown) => {
    console.error('Failed to generate workbook stream', error);
    if (!res.headersSent) {
      res.status(500).json({ message: 'Failed to generate export' });
    }
  });

  workbookStream.pipe(res);
  workbookStream.write(['Name', 'Country', 'Company', 'Representative']);

  for (const row of rows) {
    workbookStream.write([
      String(row.name ?? ''),
      String(row.country ?? ''),
      String(row.company ?? ''),
      String(row.representative ?? ''),
    ]);
  }

  workbookStream.end();
});

/**
 * Example Express Rest API endpoints can be defined here.
 * Uncomment and define endpoints as necessary.
 *
 * Example:
 * ```ts
 * app.get('/api/{*splat}', (req, res) => {
 *   // Handle API request
 * });
 * ```
 */

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

/**
 * Start the server if this module is the main entry point, or it is ran via PM2.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);
