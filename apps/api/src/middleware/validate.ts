import type { NextFunction, Request, Response } from 'express';
import type { ZodType } from 'zod';

type ValidationTarget = 'body' | 'query' | 'params';

export function validate(schema: ZodType, target: ValidationTarget = 'body') {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const parsed = schema.parse(req[target]);
    if (target === 'body') {
      req.body = parsed;
    } else if (target === 'query') {
      Object.assign(req.query, parsed);
    } else if (target === 'params') {
      Object.assign(req.params, parsed);
    }
    next();
  };
}
