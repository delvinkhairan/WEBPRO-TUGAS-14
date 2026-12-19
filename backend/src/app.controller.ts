import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { PrismaService } from './prisma/prisma.service';

@ApiTags('health')
@Controller()
export class AppController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @ApiOperation({ summary: 'Informasi dasar layanan PustakaHub API' })
  root() {
    return {
      service: 'PustakaHub REST API + AI Integration',
      version: '1.4.0',
      status: 'running',
      docs: '/api',
      health: '/health',
    };
  }

  @Get('health')
  @ApiOperation({
    summary: 'Health check aplikasi & konektivitas database PostgreSQL',
  })
  async health() {
    await this.prisma.$queryRaw`SELECT 1`;
    return {
      status: 'ok',
      service: 'pustakahub-api',
      environment: process.env.NODE_ENV || 'development',
      database: 'connected',
      timestamp: new Date().toISOString(),
    };
  }
}
