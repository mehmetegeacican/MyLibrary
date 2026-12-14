import axios, { AxiosRequestConfig, AxiosResponse } from 'axios';
import { Request, Response } from 'express';
import { IncomingHttpHeaders } from 'http';

const hopByHopHeaders = new Set([
  'connection',
  'keep-alive',
  'proxy-authenticate',
  'proxy-authorization',
  'te',
  'trailer',
  'transfer-encoding',
  'upgrade',
]);

const forwardedHeaders = (
  headers: IncomingHttpHeaders,
): Record<string, string | string[]> => {
  const result: Record<string, string | string[]> = {};
  const connectionTokens = (headers.connection || '')
    .split(',')
    .map((header) => header.trim().toLowerCase())
    .filter(Boolean);

  for (const [name, value] of Object.entries(headers)) {
    const normalizedName = name.toLowerCase();
    if (
      value === undefined ||
      normalizedName === 'host' ||
      hopByHopHeaders.has(normalizedName) ||
      connectionTokens.includes(normalizedName)
    ) {
      continue;
    }
    result[name] = value;
  }

  return result;
};

const sendUpstreamResponse = (
  upstream: AxiosResponse<NodeJS.ReadableStream>,
  response: Response,
): void => {
  const connectionTokens = String(upstream.headers.connection || '')
    .split(',')
    .map((header) => header.trim().toLowerCase())
    .filter(Boolean);

  response.status(upstream.status);
  for (const [name, value] of Object.entries(upstream.headers)) {
    const normalizedName = name.toLowerCase();
    if (
      value !== undefined &&
      !hopByHopHeaders.has(normalizedName) &&
      !connectionTokens.includes(normalizedName)
    ) {
      response.setHeader(name, value);
    }
  }
  upstream.data.pipe(response);
};

export const createProxyController =
  (serviceUrl: string) =>
  async (request: Request, response: Response): Promise<void> => {
    const targetUrl = new URL(`${serviceUrl}${request.originalUrl}`);
    const config: AxiosRequestConfig = {
      url: targetUrl.toString(),
      method: request.method,
      headers: forwardedHeaders(request.headers),
      data: request,
      responseType: 'stream',
      maxRedirects: 0,
      maxBodyLength: Infinity,
      maxContentLength: Infinity,
      decompress: false,
      timeout: 15_000,
      validateStatus: () => true,
    };

    try {
      const upstream = await axios.request<NodeJS.ReadableStream>(config);
      sendUpstreamResponse(upstream, response);
    } catch (error) {
      if (response.headersSent) {
        response.destroy(error instanceof Error ? error : undefined);
        return;
      }

      const errorCode =
        typeof error === 'object' && error !== null && 'code' in error
          ? error.code
          : undefined;
      const status = errorCode === 'ECONNABORTED' || errorCode === 'ETIMEDOUT'
        ? 504
        : 502;
      response.status(status).json({
        message: status === 504
          ? 'The downstream service timed out'
          : 'The downstream service is unavailable',
      });
    }
  };
