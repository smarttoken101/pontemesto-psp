import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHealth() {
    return {
      status: 'ok',
      service: 'pontemesto-api',
      timestamp: new Date().toISOString(),
    };
  }
}

