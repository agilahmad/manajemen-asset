import { SetMetadata } from '@nestjs/common';

export const SKIP_ACTIVITY_LOG = 'SKIP_ACTIVITY_LOG';
export const SkipActivityLog = () => SetMetadata(SKIP_ACTIVITY_LOG, true);

export const LOG_ACTIVITY_KEY = 'logActivity';

export const LogActivity = (action?: string) =>
  SetMetadata(LOG_ACTIVITY_KEY, action || true);
