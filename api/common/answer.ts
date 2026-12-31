import { type ArgumentsHost, Catch, type CallHandler, type ExceptionFilter, type ExecutionContext, Injectable, type NestInterceptor, NotFoundException } from "@nestjs/common";
import type { Request, Response } from "express";
import { map, type Observable } from "rxjs";
import { AppError } from "./errors";

/** What a route returns goes out as `{ ok: true, data }` (ADR-0006). */
@Injectable()
export class AnswerInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    context.switchToHttp().getResponse<Response>().status(200);
    return next.handle().pipe(map((data: unknown) => ({ ok: true, data: data ?? {} })));
  }
}

/** What a route refuses goes out as `{ ok: false, error }`. Nothing personal gets into the log. */
@Catch()
export class RefusalFilter implements ExceptionFilter {
  catch(problem: unknown, host: ArgumentsHost): void {
    const request = host.switchToHttp().getRequest<Request>();
    const response = host.switchToHttp().getResponse<Response>();
    const error = problem instanceof AppError ? problem : new AppError(problem instanceof NotFoundException ? "not_found" : "internal");
    if (error.code === "internal") console.error("Request failed:", request.method, request.path, problem instanceof Error ? problem.name : "unknown");
    if (response.headersSent) return void response.destroy();
    response.status(error.status).json({ ok: false, error: { code: error.code, ...(error.fields && { fields: error.fields }), ...error.extra } });
  }
}
