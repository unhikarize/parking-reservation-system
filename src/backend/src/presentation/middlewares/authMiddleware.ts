import { HTTP_STATUS } from "@/shared/constants/httpStatus";
import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

export interface AuthRequest extends Request {
  user?: {
    userId: number;
    role: string;
  };
}

/**
 * JWT認証を行うミドルウェア
 *
 * AuthorizationヘッダのBearerトークンを検証し、
 * 正常な場合は次の処理へ進める
 *
 * @param req HTTPリクエスト
 * @param res HTTPレスポンス
 * @param next 次のミドルウェア
 * @returns void
 *
 * @throws 401 トークンが存在しない、または不正な場合
 */
export const authMiddleware = (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): void => {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) {
    res.status(HTTP_STATUS.UNAUTHORIZED).json({ message: "Unauthorized" });
    return;
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    res
      .status(HTTP_STATUS.INTERNAL_SERVER_ERROR)
      .json({ message: "JWT_SECRET is not configured" });
    return;
  }

  try {
    const payload = jwt.verify(token, secret) as {
      userId: number;
      role: string;
    };

    if (!payload || typeof payload.userId !== "number") {
      res.status(HTTP_STATUS.UNAUTHORIZED).json({ message: "Unauthorized" });
      return;
    }

    req.user = {
      userId: payload.userId,
      role: payload.role || "USER",
    };

    next();
  } catch (error) {
    console.error("JWT verification error:", error instanceof Error ? error.message : error);
    console.error("Token:", token);
    console.error("Secret:", secret);
    res.status(HTTP_STATUS.UNAUTHORIZED).json({ message: "Unauthorized" });
  }
};
