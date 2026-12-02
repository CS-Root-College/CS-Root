
import type { Request, Response, NextFunction } from "express";
import { RateLimiterRedis, RateLimiterRes } from "rate-limiter-flexible";

import redis from "../config/redis";
import apiError from "../utils/apiError";

type RateLimitKeyMode = "ip" | "identity";

export const createRateLimiter = (
  points: number,
  keyPrefix: string,
  keyMode: RateLimitKeyMode = "identity",
) => {
  const limiter = new RateLimiterRedis({
    storeClient: redis,
    keyPrefix,
    points,
    duration: 60,
    blockDuration: 60,
  });

  return async (req: Request, res: Response, next: NextFunction) => {
    if (req.method === "OPTIONS") {
      return next();
    }

    const authenticatedReq = req as Request & {
      user?: { _id?: string };
    };

    const ip = req.ip || req.socket.remoteAddress || "unknown";

    const key =
      keyMode === "ip"
        ? `ip:${ip}`
        : authenticatedReq.user?._id
          ? `user:${authenticatedReq.user._id}`
          : `ip:${ip}`;

    try {
      await limiter.consume(key);
      return next();
    } catch (error) {
      if (error instanceof RateLimiterRes) {
        const retryAfter = Math.ceil(
          error.msBeforeNext / 1000,
        );

        res.setHeader("Retry-After", retryAfter);

        return next(
          new apiError(
            429,
            "Too many requests. Please try again later.",
          ),
        );
      }

      // Fail closed if Redis is unavailable.
      return next(
        new apiError(
          503,
          "Rate limiting service unavailable.",
        ),
      );
    }
  };
};

export const globalApiLimiter = createRateLimiter(
  30,
  "global-api",
  "ip",
);

export const registerLimiter = createRateLimiter(
  5,
  "register",
);

export const verifyEmailLimiter = createRateLimiter(
  5,
  "verify-email",
);

export const loginLimiter = createRateLimiter(
  5,
  "login",
);

export const twoStepLimiter = createRateLimiter(
  5,
  "two-step",
);

export const meLimiter = createRateLimiter(
  30,
  "me",
);

export const profilePictureLimiter = createRateLimiter(
  10,
  "profile-picture",
);
