export default function NotFound() {
  return (
    <main className="min-h-screen bg-black px-4 py-10 text-white">
      <div className="mx-auto max-w-xl rounded-3xl border border-white/10 bg-white/5 p-8 text-center">
        <h1 className="text-3xl font-black">Card not found</h1>
        <p className="mt-3 text-white/70">The generated image was not available on this device or server instance.</p>
        <a href="/" className="mt-6 inline-flex rounded-2xl bg-[#f2c230] px-5 py-3 font-black text-black">Back to generator</a>
      </div>
    </main>
  );
}
