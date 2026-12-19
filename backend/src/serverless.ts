import { NestFactory } from '@nestjs/core';
import { ExpressAdapter } from '@nestjs/platform-express';
import type { Express, Request, Response } from 'express';
import { AppModule } from './app.module';
import { configureApp } from './configure-app';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const express = require('express') as () => Express;

let cachedExpressApp: Express | null = null;
let initPromise: Promise<Express> | null = null;

async function getExpressApp(): Promise<Express> {
  if (cachedExpressApp) return cachedExpressApp;
  if (!initPromise) {
    initPromise = (async () => {
      const expressInstance = express();
      const app = await NestFactory.create(
        AppModule,
        new ExpressAdapter(expressInstance),
      );
      configureApp(app);
      await app.init();
      cachedExpressApp = expressInstance;
      return expressInstance;
    })();
  }
  return initPromise;
}

export default async function handler(req: Request, res: Response) {
  const expressApp = await getExpressApp();
  return expressApp(req, res);
}
