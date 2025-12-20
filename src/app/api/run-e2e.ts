import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end('Method Not Allowed');

  try {
    const githubToken = process.env.GH_E2E_TOKEN;
    if (!githubToken) return res.status(500).json({ error: 'GH_E2E_TOKEN missing' });

    const resp = await fetch(
      'https://api.github.com/repos/sandeepmiriyala03/VajasaneyaSandhya/actions/workflows/main.yml/dispatches',
      {
        method: 'POST',
        headers: {
          Accept: 'application/vnd.github+json',
          Authorization: `Bearer ${githubToken}`,
          'X-GitHub-Api-Version': '2022-11-28',
        },
        body: JSON.stringify({ ref: 'main' }),
      }
    );

    if (!resp.ok) {
      const text = await resp.text();
      return res.status(500).json({ error: 'GitHub API failed', details: text });
    }

    return res.status(200).json({ ok: true });
  } catch (e: any) {
    return res.status(500).json({ error: e.message ?? 'Unknown error' });
  }
}
