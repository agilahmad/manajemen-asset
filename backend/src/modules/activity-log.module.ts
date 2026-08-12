import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ActivityLog } from '../entities/user-activity-log.entity';
import { ActivityLogService } from '../services/activity-log.service';
import { ActivityLogInterceptor } from '../interceptors/activity-log.interceptor';


@Module({
  imports: [
    TypeOrmModule.forFeature([ActivityLog]),
  ],
  providers: [
    ActivityLogService,
    ActivityLogInterceptor,
  ],
  exports: [
    ActivityLogService,
  ],
})
export class ActivityLogModule {}
