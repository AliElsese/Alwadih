import { CanActivate, ExecutionContext, Injectable, Optional, UnauthorizedException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { JwtService } from "@nestjs/jwt";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { User } from "../schemas/user.schema.js";
import { UserRole } from "../enums/auth.enum.js";
import { parseLanguage } from "../../common/i18n/language.decorator.js";
import { getMessages } from "../../common/i18n/messages.js";
import { AppCacheService, CACHE_PREFIX, CACHE_TTL_MS } from "../../common/cache/app-cache.service.js";

@Injectable()
export class JwtAuthGuard implements CanActivate {
    constructor(
        private jwtService: JwtService,
        private reflector: Reflector,
        @InjectModel(User.name) private userModel: Model<User>,
        @Optional() private readonly cache?: AppCacheService,
    ) { }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest();

        // Check if the route is public, and if so, allow access
        const isPublic = this.reflector.getAllAndOverride<boolean>('isPublic', [
            context.getHandler(),
            context.getClass(),
        ]);

        if (isPublic) {
            return true;
        }

        // Extract access token from Authorization header
        const token = this.extractTokenFromHeader(request);
        if (!token) {
            throw new UnauthorizedException("No access token provided in headers");
        }

        // Verify the token
        const tokenPayload = await this.verifyToken(token, request);
        request.user = tokenPayload;

        return true;
    }

    private extractTokenFromHeader(request: any): string | undefined {
        const authHeader = request.headers?.authorization;
        if (!authHeader) {
            return undefined;
        }

        const [type, token] = authHeader.split(' ');
        if (type === 'Bearer' && token) {
            return token;
        }

        return token || authHeader;
    }

    private async verifyToken(token: string, request: any): Promise<any> {
        let payload: any;
        try {
            payload = this.jwtService.verify(token);
        } catch {
            throw new UnauthorizedException("Invalid or expired token");
        }

        // Validate tokenVersion and active status for regular users to enforce logout, deactivation, and token invalidation
        if (payload.role === UserRole.USER && payload.userId) {
            const userId = String(payload.userId);
            const cacheKey = `${CACHE_PREFIX.TOKEN_VERSION}${userId}`;
            let cachedState = this.cache?.get<{ tokenVersion: number; isActive: boolean }>(cacheKey);

            if (cachedState === undefined) {
                const user = await this.userModel
                    .findById(userId)
                    .select('tokenVersion isActive')
                    .lean()
                    .exec();
                if (!user) {
                    const msg = getMessages(parseLanguage(request.headers?.['accept-language']));
                    throw new UnauthorizedException(msg.accountNotFound);
                }
                cachedState = {
                    tokenVersion: user.tokenVersion ?? 0,
                    isActive: user.isActive !== false,
                };
                this.cache?.set(cacheKey, cachedState, CACHE_TTL_MS.TOKEN_VERSION);
            }

            if (cachedState.isActive === false) {
                const msg = getMessages(parseLanguage(request.headers?.['accept-language']));
                throw new UnauthorizedException(msg.accountDeactivated);
            }

            const tokenVersion = payload.tokenVersion ?? 0;
            if (cachedState.tokenVersion !== tokenVersion) {
                const msg = getMessages(parseLanguage(request.headers?.['accept-language']));
                throw new UnauthorizedException(msg.tokenInvalidated);
            }
        }

        return payload;
    }
}