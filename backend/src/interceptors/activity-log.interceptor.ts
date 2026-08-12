import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable, tap, catchError } from 'rxjs';
import { ActivityLogService } from '../services/activity-log.service';
import { SKIP_ACTIVITY_LOG, LOG_ACTIVITY_KEY } from '../decorators/skip-activity-log.decorator';

@Injectable()
export class ActivityLogInterceptor implements NestInterceptor {
  private readonly logger = new Logger(ActivityLogInterceptor.name);

  constructor(
    private readonly reflector: Reflector,
    private readonly activityLogService: ActivityLogService,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const skip = this.reflector.getAllAndOverride<boolean>(
      SKIP_ACTIVITY_LOG,
      [context.getHandler(), context.getClass()],
    );

    if (skip) {
      return next.handle();
    }

    const req = context.switchToHttp().getRequest();
    const method = req.method;
    const url = req.originalUrl;

    const isLogin = url.includes('/users/login');
    const isLogout = url.includes('/users/logout');
    const isRegister = url.includes('/users/register');

    const shouldLog =
      ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method) ||
      isLogin ||
      isLogout ||
      isRegister;

    if (!shouldLog) {
      return next.handle();
    }

    const actionMeta = this.reflector.getAllAndOverride<string | boolean>(
      LOG_ACTIVITY_KEY,
      [context.getHandler(), context.getClass()],
    );

    const startTime = Date.now();

    return next.handle().pipe(
      tap({
        next: async (response) => {
          try {
            let user = req.user;
            
            if (isLogin && response?.user) {
              user = response.user;
            }

            if (!user) {
              this.logger.warn(`⚠️ No user found for logging: ${method} ${url}`);
              return;
            }

            const actionMap: Record<string, string> = {
              'POST': 'CREATE',
              'PUT': 'UPDATE',
              'PATCH': 'UPDATE',
              'DELETE': 'DELETE',
            };

            let action = typeof actionMeta === 'string' 
              ? actionMeta 
              : actionMap[method] || method;

            if (isLogin) action = 'LOGIN';
            if (isLogout) action = 'LOGOUT';
            if (isRegister) action = 'REGISTER';

            const resourceName = context
              .getClass()
              .name.replace('Controller', '')
              .toLowerCase();

            const logData = {
              action,
              resource: resourceName,
              resourceId: req.params?.id ?? null,
              description: `${action} ${url}`,
              ipAddress: req.ip || req.connection?.remoteAddress || null,
              userAgent: req.headers['user-agent'] || null,
              user,
            };

            const duration = Date.now() - startTime;
            this.logger.debug(`📝 Logging activity: ${action} on ${resourceName} (${duration}ms)`);

            await this.activityLogService.log(logData);

          } catch (error) {
            this.logger.error(`❌ Failed to log activity: ${error.message}`, error.stack);
          }
        },
        error: (error) => {
          this.logger.warn(`⚠️ Request failed, logging error activity: ${error.message}`);
          
          if (req.user) {
            const action = `${method}_ERROR`;
            const resourceName = context.getClass().name.replace('Controller', '').toLowerCase();
            
            this.activityLogService.log({
              action,
              resource: resourceName,
              resourceId: req.params?.id ?? null,
              description: `Failed: ${method} ${url} - ${error.message}`,
              ipAddress: req.ip || req.connection?.remoteAddress || null,
              userAgent: req.headers['user-agent'] || null,
              user: req.user,
            }).catch(err => {
              this.logger.error(`Failed to log error activity: ${err.message}`);
            });
          }
        },
      }),
      catchError((error) => {
        throw error;
      }),
    );
  }
}