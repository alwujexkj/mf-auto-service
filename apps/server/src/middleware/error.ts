import { Request, Response, NextFunction } from 'express';

export class AppError extends Error {
  statusCode: number;
  code?: string;

  constructor(message: string, statusCode: number, code?: string) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  constructor(message: string) {
    super(message, 400, 'VALIDATION_ERROR');
  }
}

export class UnauthorizedError extends AppError {
  constructor(message: string = '未授权访问') {
    super(message, 401, 'UNAUTHORIZED');
  }
}

export class ForbiddenError extends AppError {
  constructor(message: string = '没有权限访问') {
    super(message, 403, 'FORBIDDEN');
  }
}

export class NotFoundError extends AppError {
  constructor(message: string = '资源不存在') {
    super(message, 404, 'NOT_FOUND');
  }
}

export class ConflictError extends AppError {
  constructor(message: string) {
    super(message, 409, 'CONFLICT');
  }
}

// 错误处理中间件
export const errorHandler = (
  error: Error | AppError,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  console.error('Error:', error);

  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      code: 0,
      message: error.message,
      data: null,
    });
  }

  // Prisma 错误处理
  if (error.constructor.name === 'PrismaClientKnownRequestError') {
    return res.status(400).json({
      code: 0,
      message: '数据库操作失败',
      data: null,
    });
  }

  // 默认错误
  return res.status(500).json({
    code: 0,
    message: process.env.NODE_ENV === 'production' ? '服务器错误' : error.message,
    data: null,
  });
};

// 404处理
export const notFoundHandler = (req: Request, res: Response) => {
  res.status(404).json({
    code: 0,
    message: '接口不存在',
    data: null,
  });
};