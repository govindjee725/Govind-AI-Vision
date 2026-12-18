import type {
  VercelRequest,
  VercelResponse
} from '@vercel/node';

import { timingSafeEqual } from 'node:crypto';

const BASE_URL =
  'https://api.govindcloud.space/apps/ai-ml/govind-ai-vision';

const MAX_BODY = 4 * 1024 * 1024;

const endpoints: Record<string, string> = {
  health: 'GET',
  gpu: 'GET',
  model: 'GET',
  predict: 'POST'
};

function authorized(
  supplied: string,
  expected: string
): boolean {
  const a = Buffer.from(supplied);
  const b = Buffer.from(expected);

  return a.length === b.length &&
    timingSafeEqual(a, b);
}

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
) {
  res.setHeader('Cache-Control', 'no-store');

  const endpoint = req.query.endpoint;

  if (
    typeof endpoint !== 'string' ||
    !Object.hasOwn(endpoints, endpoint)
  ) {
    return res.status(404).json({
      detail: 'Endpoint not found'
    });
  }

  if (req.method !== endpoints[endpoint]) {
    return res.status(405).json({
      detail: 'Method not allowed'
    });
  }

  const clientId = process.env.CF_ACCESS_CLIENT_ID;
  const clientSecret = process.env.CF_ACCESS_CLIENT_SECRET;
  const demoPassword = process.env.DEMO_ACCESS_PASSWORD;

  if (!clientId || !clientSecret || !demoPassword) {
    return res.status(503).json({
      detail: 'Cloud configuration unavailable'
    });
  }

  const supplied = req.headers['x-demo-password'];

  if (
    typeof supplied !== 'string' ||
    !authorized(supplied, demoPassword)
  ) {
    return res.status(401).json({
      detail: 'Invalid demo access password'
    });
  }

  const headers: Record<string, string> = {
    'CF-Access-Client-Id': clientId,
    'CF-Access-Client-Secret': clientSecret,
    'Accept': 'application/json'
  };

  try {
    let body: Buffer | undefined;

    if (req.method === 'POST') {
      const contentType = req.headers['content-type'];

      if (
        !contentType ||
        !contentType.startsWith('multipart/form-data;')
      ) {
        return res.status(415).json({
          detail: 'Multipart image upload required'
        });
      }

      headers['Content-Type'] = contentType;

      const chunks: Buffer[] = [];
      let total = 0;

      for await (const chunk of req) {
        const buffer = Buffer.from(chunk);
        total += buffer.length;

        if (total > MAX_BODY) {
          return res.status(413).json({
            detail: 'Upload too large'
          });
        }

        chunks.push(buffer);
      }

      body = Buffer.concat(chunks);
    }

    const upstream = await fetch(
      `${BASE_URL}/${endpoint}`,
      {
        method: req.method,
        headers,
        body: body as BodyInit | undefined,
        redirect: 'manual',
        signal: AbortSignal.timeout(55000)
      }
    );

    const type =
      upstream.headers.get('content-type') || '';

    if (!type.includes('application/json')) {
      return res.status(502).json({
        detail: 'GPU cloud returned an invalid response'
      });
    }

    const data = await upstream.json();

    return res.status(upstream.status).json(data);

  } catch {
    return res.status(503).json({
      detail: 'GPU cloud is offline or unavailable'
    });
  }
}
