import type { ApiError } from "../types";

export function isApiError(response: unknown): response is ApiError
{
    return typeof response === 'object' && response !== null && 'error' in response;
}