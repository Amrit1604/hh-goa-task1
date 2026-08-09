import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import path from 'path';
import { access } from 'fs/promises';
import { Card3DViewer } from '@/components/Card3DViewer';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://hh-goa-task1.vercel.app';
const metadataBase = new URL(SITE_URL);

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const { id } = params;
  const imagePath = `${SITE_URL}/generated/${id}.png`;
  return {
    metadataBase,
    title: `HACKER HOUSE GOA 2026 Pass #${id}`,
    description: 'Official Collectible Builder Pass for Hacker House Goa 2026 • Oct 28–31, 2026',
    openGraph: {
      title: 'HACKER HOUSE GOA 2026 Collectible Pass',
      description: 'Official Collectible Builder Pass for Hacker House Goa 2026 • Oct 28–31, 2026',
      url: `${SITE_URL}/card/${id}`,
      siteName: 'Hacker House Goa',
      images: [
        {
          url: imagePath,
          width: 1080,
          height: 1350,
          alt: 'Hacker House Goa Builder Pass'
        }
      ],
      type: 'website'
    },
    twitter: {
      card: 'summary_large_image',
      title: 'HACKER HOUSE GOA 2026 Collectible Pass',
      description: 'Official Collectible Builder Pass for Hacker House Goa 2026 • Oct 28–31, 2026',
      images: [imagePath]
    }
  };
}

export default async function SharePage({ params }: { params: { id: string } }) {
  const { id } = params;
  const filePath = path.join(process.cwd(), 'public', 'generated', `${id}.png`);
  try {
    await access(filePath);
  } catch {
    notFound();
  }

  const image = `/generated/${id}.png`;
  const shareText = 'Created my collectible HACKER गोवा HOUSE 2026 builder card for OCT 28–31! #FrameInGoa';
  const shareUrl = new URL(`/card/${id}`, metadataBase).href;

  return (
    <main className="min-h-screen bg-[#0f4a2e] px-4 py-10 text-[#f2c230]">
      <section className="mx-auto max-w-4xl rounded-[2.5rem] border-4 border-[#f2c230] bg-[#f2c230] p-6 text-[#07130e] shadow-poster md:p-10">
        <div className="flex flex-wrap items-center justify-between gap-3 font-mono-metadata">
          <span className="ticket-edge bg-[#e8177d] px-4 py-1 text-xs font-black uppercase text-white">OCT 28–31, 2026 • GOA, INDIA</span>
          <span className="ticket-edge bg-[#07130e] px-4 py-1 text-xs font-black uppercase text-[#f2c230]">Collectible Pass</span>
        </div>

        <h1 className="mt-4 font-serif-headline text-3xl font-black md:text-5xl text-[#07130e]">Your HACKER <span className="text-[#e8177d]">गोवा</span> HOUSE graphic is live.</h1>
        <p className="mt-2 font-mono-metadata text-sm text-[#07130e]/80">Less Noise. More Signal. Interactive 3D preview below.</p>

        <Card3DViewer image={image} id={id} />

        <div className="mt-6 flex flex-col gap-4 sm:flex-row">
          <a
            href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="ticket-edge flex-1 bg-[#e8177d] py-4 text-center font-serif-headline text-lg font-black uppercase tracking-widest text-white shadow-poster-hover"
          >
            Share to X
          </a>
          <a
            href="/"
            className="ticket-edge flex-1 bg-[#07130e] py-4 text-center font-serif-headline text-lg font-black uppercase tracking-widest text-[#f2c230] shadow-poster-hover"
          >
            Make Another Card
          </a>
        </div>
      </section>
    </main>
  );
}
