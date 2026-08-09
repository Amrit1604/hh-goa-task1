import { NextResponse } from 'next/server';
import { mkdir, writeFile } from 'fs/promises';
import path from 'path';
import { randomUUID } from 'crypto';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  const formData = await request.formData();
  const file = formData.get('file');
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'Missing file' }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const id = randomUUID();
  const directory = path.join(process.cwd(), 'public', 'generated');
  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, `${id}.png`), buffer);

  return NextResponse.json({ id, url: `/card/${id}` });
}
