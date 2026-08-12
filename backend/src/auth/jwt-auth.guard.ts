import { Injectable, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from './public.decorator';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private reflector: Reflector) {
    super();
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;
   
    const isPublic = this.reflector.getAllAndOverride<boolean>(
      IS_PUBLIC_KEY,
      [context.getHandler(), context.getClass()],
    );

    console.log('🔓 Is Public?', isPublic);

    if (isPublic) {
      console.log('✅ Public endpoint - skip auth');
      return true; 
    }

    console.log('🔐 Protected endpoint - validating JWT...');
    
    try {
      const result = await super.canActivate(context);
      console.log('✅ JWT validation result:', result);
      return result as boolean;
    } catch (error) {
      console.log('💥 JWT validation ERROR:', error.message);
      console.log('💥 Error name:', error.name);
      console.log('💥 Error stack:', error.stack);
      throw error;
    }
  }

  handleRequest(err, user, info, context) {
    console.log('');
    console.log('='.repeat(60));
    console.log('🔍 handleRequest CALLED');
    console.log('  ❌ err:', err);
    console.log('  👤 user:', user);
    console.log('  ℹ️ info:', info);
    console.log('  ℹ️ info.name:', info?.name);
    console.log('  ℹ️ info.message:', info?.message);
    console.log('='.repeat(60));
    console.log('');
    
    if (err) {
      console.log('💥 Throwing error from handleRequest:', err.message);
      throw err;
    }
    
    if (info) {
      console.log('⚠️ JWT Info detected:', info);
      if (info.name === 'JsonWebTokenError') {
        throw new UnauthorizedException('Invalid token');
      }
      if (info.name === 'TokenExpiredError') {
        throw new UnauthorizedException('Token expired');
      }
      if (info.message) {
        throw new UnauthorizedException(info.message);
      }
    }
    
    if (!user) {
      console.log('❌ No user found - throwing Unauthorized');
      throw new UnauthorizedException('Unauthorized - no user');
    }
    
    console.log('✅ User authenticated successfully:', user);
    return user;
  }
}