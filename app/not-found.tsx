import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#07130e] text-[#f7cf3b] p-4 text-center">
      <h2 className="font-serif-headline text-4xl font-black">404 - Page Not Found</h2>
      <p className="mt-2 text-sm font-mono-metadata text-[#e8177d]">The requested Hacker House Goa page does not exist.</p>
      <Link href="/" className="mt-6 rounded-lg bg-[#e8177d] px-6 py-2 font-bold text-white shadow-lg transition-transform hover:scale-105">
        Return Home
      </Link>
    </div>
  );
}
