import { Module } from '@nestjs/common';
import { StorageController } from './controllers/storage.controller.js';
import { R2StorageService } from './services/r2-storage.service.js';

@Module({
    controllers: [StorageController],
    providers: [R2StorageService],
    exports: [R2StorageService],
})
export class StorageModule { }
