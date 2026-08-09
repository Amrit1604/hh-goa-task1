'use client';

import type { ReactNode } from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import type { CropState, Mode } from '@/lib/card-renderer';
import { composeCanvas } from '@/lib/card-renderer';
import { buildBuilderTitle } from '@/lib/titlePools';
import { themeById, themes, type ThemeId } from '@/lib/themes';

const maxPhotos = 4;

export function GeneratorApp() {
  const previewRef = useRef<HTMLCanvasElement | null>(null);
  const renderLock = useRef(false);
  const [mode, setMode] = useState<Mode>('card');
  const [themeId, setThemeId] = useState<ThemeId>('official');

  // Live User Form State
  const [name, setName] = useState('Amrit Joshi');
  const [teamName, setTeamName] = useState('');
  const [stack, setStack] = useState('Full Stack & AI Engineer');
  const [shipping, setShipping] = useState('Building Autonomous AI');
  const [enableDuotone, setEnableDuotone] = useState(false);
  const [enableBgRemoval, setEnableBgRemoval] = useState(false);
  const [isRemovingBg, setIsRemovingBg] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const [files, setFiles] = useState<File[]>([]);
  const [photoUrls, setPhotoUrls] = useState<string[]>([]);
  const [rawImages, setRawImages] = useState<HTMLImageElement[]>([]);
  const [processedImages, setProcessedImages] = useState<HTMLImageElement[]>([]);
  const [activePhoto, setActivePhoto] = useState(0);
  const [cropStates, setCropStates] = useState<CropState[]>([]);
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('Collectible HH Goa 2026 builder pass.');
  const [shareUrl, setShareUrl] = useState('');
  const [status, setStatus] = useState('Less Noise. More Signal. Ready to build.');
  const [isGenerating, setIsGenerating] = useState(false);

  const theme = themeById[themeId];
  const builderTitle = useMemo(() => buildBuilderTitle(name, stack), [name, stack]);

  // Load sample avatar artwork on mount if no files uploaded yet
  useEffect(() => {
    if (rawImages.length === 0 && files.length === 0) {
      const sampleCanvas = document.createElement('canvas');
      sampleCanvas.width = 600;
      sampleCanvas.height = 600;
      const sCtx = sampleCanvas.getContext('2d');
      if (sCtx) {
        const grad = sCtx.createLinearGradient(0, 0, 600, 600);
        grad.addColorStop(0, '#0f4a2e');
        grad.addColorStop(1, '#07130e');
        sCtx.fillStyle = grad;
        sCtx.fillRect(0, 0, 600, 600);

        sCtx.fillStyle = '#f7cf3b';
        sCtx.beginPath();
        sCtx.arc(300, 240, 110, 0, Math.PI * 2);
        sCtx.fill();

        sCtx.fillStyle = '#e8177d';
        sCtx.beginPath();
        sCtx.ellipse(300, 520, 210, 170, 0, 0, Math.PI * 2);
        sCtx.fill();

        const img = new Image();
        img.onload = () => {
          setRawImages([img]);
          setProcessedImages([img]);
          setCropStates([{ x: 0, y: 0, scale: 0.9 }]);
        };
        img.src = sampleCanvas.toDataURL();
      }
    }
  }, [files.length, rawImages.length]);

  useEffect(() => {
    setTitle(builderTitle);
    setSubtitle(stack ? `Role: ${stack}` : 'HH Goa 2026 Builder Pass');
  }, [builderTitle, stack]);

  useEffect(() => {
    if (!files.length) return;
    const urls = files.map((file) => URL.createObjectURL(file));
    setPhotoUrls(urls);
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [files]);

  useEffect(() => {
    if (!photoUrls.length) return;
    let canceled = false;
    Promise.all(photoUrls.map((url) => loadImage(url))).then((loaded) => {
      if (!canceled) {
        setRawImages(loaded);
        setCropStates(loaded.map(() => ({ x: 0, y: 0, scale: 0.9 })));
      }
    });
    return () => {
      canceled = true;
    };
  }, [photoUrls]);

  // AI Background Removal via @imgly/background-removal
  useEffect(() => {
    if (!enableBgRemoval || files.length === 0) {
      setProcessedImages(rawImages);
      return;
    }

    let canceled = false;
    setIsRemovingBg(true);
    setStatus('⚡ AI removing photo background...');

    async function processAllBgRemoval() {
      try {
        const bgRemovalModule = await import('@imgly/background-removal');
        const removeBg = bgRemovalModule.removeBackground;

        const processedList: HTMLImageElement[] = [];
        for (let i = 0; i < files.length; i += 1) {
          if (canceled) return;
          const transparentBlob = await removeBg(files[i], {
            output: { format: 'image/png' }
          });
          const transparentUrl = URL.createObjectURL(transparentBlob);
          const transparentImg = await loadImage(transparentUrl);
          processedList.push(transparentImg);
        }

        if (!canceled) {
          setProcessedImages(processedList);
          setStatus('Subject isolated on transparent background.');
        }
      } catch (err) {
        console.warn('Background removal fallback to raw image:', err);
        if (!canceled) {
          setProcessedImages(rawImages);
          setStatus('AI background removal fallback ready.');
        }
      } finally {
        if (!canceled) {
          setIsRemovingBg(false);
        }
      }
    }

    void processAllBgRemoval();

    return () => {
      canceled = true;
    };
  }, [enableBgRemoval, files, rawImages]);

  const activeImages = enableBgRemoval && processedImages.length === rawImages.length ? processedImages : rawImages;

  useEffect(() => {
    if (!previewRef.current || renderLock.current) return;
    renderLock.current = true;
    void composeCanvas({
      canvas: previewRef.current,
      mode,
      theme,
      title,
      subtitle,
      name,
      teamName,
      stack,
      shipping,
      enableDuotone,
      isFastPreview: isDragging,
      photos: activeImages.map((image, index) => ({ image, crop: cropStates[index] ?? { x: 0, y: 0, scale: 0.9 } }))
    });
    renderLock.current = false;
  }, [activeImages, cropStates, mode, name, teamName, stack, shipping, enableDuotone, isDragging, subtitle, theme, title]);

  async function handleFiles(inputFiles: FileList | File[]) {
    const picked = Array.from(inputFiles).slice(0, maxPhotos);
    const converted: File[] = [];
    for (const file of picked) {
      const result = await normalizeImageFile(file);
      converted.push(result);
    }
    setFiles(converted);
    setActivePhoto(0);
    setStatus(`${converted.length} photo${converted.length > 1 ? 's' : ''} loaded.`);
  }

  async function handleDownload() {
    if (!previewRef.current) return;
    setIsGenerating(true);
    const blob = await canvasToBlob(previewRef.current);
    if (!blob) {
      setIsGenerating(false);
      return;
    }
    const file = new File([blob], `${themeId}-${mode}.png`, { type: 'image/png' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = file.name;
    link.click();
    URL.revokeObjectURL(link.href);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('mode', mode);
      formData.append('theme', themeId);
      formData.append('name', name);
      const response = await fetch('/api/upload', { method: 'POST', body: formData });
      if (response.ok) {
        const payload = (await response.json()) as { id: string; url: string };
        setShareUrl(payload.url);
        setStatus('Collectible card saved. Share link ready.');
      }
    } catch {
      setStatus('Saved locally to downloads.');
    }

    confetti({ particleCount: 100, spread: 72, origin: { y: 0.7 } });
    setIsGenerating(false);
  }

  async function handleShare() {
    const cardUrl = shareUrl
      ? new URL(shareUrl, window.location.origin).href
      : window.location.href;
    const caption = `${name} — ${title} | HACKER HOUSE GOA 2026 #FrameInGoa`;

    if (previewRef.current) {
      try {
        const blob = await new Promise<Blob | null>((res) => previewRef.current?.toBlob(res, 'image/png'));
        if (blob) {
          // 1. Mobile Web Share with actual PNG photo attachment
          const file = new File([blob], `${name.replace(/\s+/g, '-').toLowerCase()}-pass.png`, { type: 'image/png' });
          if (navigator.share && typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
            await navigator.share({
              title: 'HACKER HOUSE GOA 2026',
              text: caption,
              url: cardUrl,
              files: [file]
            });
            return;
          }

          // 2. Desktop: Copy PNG image to Clipboard so user can Ctrl+V into Twitter
          if (navigator.clipboard && typeof ClipboardItem !== 'undefined') {
            try {
              await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
              setStatus('📸 Card image copied to clipboard! Paste (Ctrl+V) directly into Twitter.');
            } catch {
              // fallback
            }
          }

          // 3. Auto-download PNG image for quick Twitter upload
          const link = document.createElement('a');
          link.download = `${name.replace(/\s+/g, '-').toLowerCase()}-pass.png`;
          link.href = URL.createObjectURL(blob);
          link.click();
          URL.revokeObjectURL(link.href);
        }
      } catch {
        // Continue to Twitter intent
      }
    }

    const intent = `https://twitter.com/intent/tweet?text=${encodeURIComponent(caption)}&url=${encodeURIComponent(cardUrl)}`;
    window.open(intent, '_blank', 'noopener,noreferrer');
  }

  function updateCrop(next: Partial<CropState>) {
    setCropStates((current) => current.map((crop, index) => index === activePhoto ? { ...crop, ...next } : crop));
  }

  const currentCrop = cropStates[activePhoto] ?? { x: 0, y: 0, scale: 0.9 };

  return (
    <main className="relative min-h-screen bg-[#0f4a2e] text-[#f7cf3b] overflow-x-hidden">
      {/* Left Tree Sidebar Frame */}
      <div className="pointer-events-none fixed bottom-0 left-0 top-0 hidden w-[260px] xl:w-[340px] 2xl:w-[420px] lg:block z-0 overflow-hidden">
        <div className="relative h-full w-full">
          <img
            src="/trees.png"
            alt="Left Palm Trees"
            className="h-full w-full object-cover object-left opacity-85 transition-opacity duration-500"
          />
          {/* Gradient blend into center background */}
          <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-r from-transparent via-[#0f4a2e]/60 to-[#0f4a2e]" />
          <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#0f4a2e] via-[#0f4a2e]/60 to-transparent" />
        </div>
      </div>

      {/* Right Tree Sidebar Frame */}
      <div className="pointer-events-none fixed bottom-0 right-0 top-0 hidden w-[260px] xl:w-[340px] 2xl:w-[420px] lg:block z-0 overflow-hidden">
        <div className="relative h-full w-full">
          <img
            src="/trees.png"
            alt="Right Palm Trees"
            className="h-full w-full object-cover object-right opacity-85 transition-opacity duration-500"
          />
          {/* Gradient blend into center background */}
          <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-l from-transparent via-[#0f4a2e]/60 to-[#0f4a2e]" />
          <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#0f4a2e] via-[#0f4a2e]/60 to-transparent" />
        </div>
      </div>

      <section className="relative z-10 mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8 lg:px-8">
        
        {/* Header Hero Section */}
        <header className="relative overflow-hidden rounded-[2.5rem] border-4 border-[#f7cf3b] bg-[#07130e] p-6 shadow-poster md:p-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-3xl">
              <div className="flex flex-wrap gap-2 text-xs font-bold uppercase tracking-[0.25em] font-mono-metadata">
                <span className="ticket-edge bg-[#e8177d] px-3 py-1 text-white">500 ELITE BUILDERS</span>
                <span className="ticket-edge bg-[#f7cf3b] px-3 py-1 text-[#07130e]">OCT 28–31, 2026</span>
                <span className="ticket-edge bg-[#f7cf3b] px-3 py-1 text-[#07130e]">GOA, INDIA</span>
              </div>

              <h1 className="mt-4 font-serif-headline text-4xl font-black leading-none tracking-tight text-[#f7cf3b] md:text-6xl lg:text-7xl">
                HACKER HOUSE <span className="text-[#e8177d]">गोवा</span>
              </h1>
              
              <p className="mt-3 text-lg font-bold text-[#f7cf3b] font-mono-metadata">
                Less Noise. More Signal. — Collectible Frame & Builder Pass Generator
              </p>
            </div>

            <div className="ticket-edge bg-[#f7cf3b] p-4 text-[#07130e] shadow-poster">
              <div className="font-mono-metadata text-xs font-extrabold uppercase tracking-widest text-[#e8177d]">Status</div>
              <div className="mt-1 font-sans text-sm font-bold">{status}</div>
              <div className="mt-3 flex items-center gap-2 border-t border-[#07130e]/20 pt-2 font-mono-metadata text-xs uppercase">
                <span className="font-extrabold">{theme.label}</span>
              </div>
            </div>
          </div>
        </header>

        <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
          <aside className="space-y-6">
            
            {/* Live Form Inputs Panel - 100% Solid Solid Fill */}
            <Panel title="✦ BUILDER DETAILS (REAL-TIME BINDING) ✦">
              <div className="grid gap-4 md:grid-cols-2">
                <LabelField label="Builder Name">
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl border-2 border-[#f7cf3b] bg-[#07130e] px-4 py-3 font-mono-metadata text-sm font-bold text-[#f7cf3b] outline-none focus:border-[#e8177d]"
                    placeholder="Enter your name"
                  />
                </LabelField>

                <LabelField label="Team / Squad Name (Optional)">
                  <input
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    className="w-full rounded-xl border-2 border-[#f7cf3b] bg-[#07130e] px-4 py-3 font-mono-metadata text-sm font-bold text-[#f7cf3b] outline-none focus:border-[#e8177d]"
                    placeholder="e.g. Cyber Pirates / Team Alpha"
                  />
                </LabelField>

                <LabelField label="Role / Stack">
                  <input
                    value={stack}
                    onChange={(e) => setStack(e.target.value)}
                    className="w-full rounded-xl border-2 border-[#f7cf3b] bg-[#07130e] px-4 py-3 font-mono-metadata text-sm font-bold text-[#f7cf3b] outline-none focus:border-[#e8177d]"
                    placeholder="Full Stack / AI / Design"
                  />
                </LabelField>

                <div className="md:col-span-2">
                  <LabelField label="Currently Shipping">
                    <input
                      value={shipping}
                      onChange={(e) => setShipping(e.target.value)}
                      className="w-full rounded-xl border-2 border-[#f7cf3b] bg-[#07130e] px-4 py-3 font-mono-metadata text-sm font-bold text-[#f7cf3b] outline-none focus:border-[#e8177d]"
                      placeholder="What are you building?"
                    />
                  </LabelField>
                </div>

                <LabelField label="Card Format">
                  <div className="grid grid-cols-2 gap-2">
                    {(['card', 'pfp'] as Mode[]).map((v) => (
                      <button
                        key={v}
                        onClick={() => setMode(v)}
                        className={`ticket-edge py-3 text-xs font-black uppercase tracking-wider font-mono-metadata transition ${
                          mode === v ? 'bg-[#e8177d] text-white' : 'bg-[#0f4a2e] text-[#f7cf3b] hover:bg-[#146b3a]'
                        }`}
                      >
                        {v === 'card' ? 'ID Pass' : 'PFP Ring'}
                      </button>
                    ))}
                  </div>
                </LabelField>

                <LabelField label="Poster Theme">
                  <select
                    value={themeId}
                    onChange={(e) => setThemeId(e.target.value as ThemeId)}
                    className="w-full rounded-xl border-2 border-[#f7cf3b] bg-[#07130e] px-4 py-3 font-mono-metadata text-sm font-bold text-[#f7cf3b] outline-none focus:border-[#e8177d]"
                  >
                    {themes.map((t) => (
                      <option key={t.id} value={t.id}>{t.label}</option>
                    ))}
                  </select>
                </LabelField>
              </div>
            </Panel>

            {/* Upload Section - 100% Solid Solid Fill */}
            <Panel title="✦ PHOTO UPLOAD & SQUAD SELECTION ✦">
              <UploadDropzone onPick={handleFiles} onClear={() => { setFiles([]); setRawImages([]); setProcessedImages([]); }} />
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {files.map((file, idx) => (
                  <button
                    key={`${file.name}-${idx}`}
                    onClick={() => setActivePhoto(idx)}
                    className={`overflow-hidden rounded-2xl border-2 p-1 transition ${
                      activePhoto === idx ? 'border-[#e8177d] bg-[#e8177d]/20' : 'border-[#f7cf3b] bg-[#07130e]'
                    }`}
                  >
                    <img src={photoUrls[idx]} alt={file.name} className="aspect-square w-full rounded-xl object-cover" />
                    <div className="mt-1 truncate px-1 text-left font-mono-metadata text-[11px] text-[#f7cf3b]">Photo {idx + 1}</div>
                  </button>
                ))}
              </div>
            </Panel>

            {/* AI Photo Processing Filters */}
            <Panel title="✦ AI PHOTO PIPELINE & DUOTONE FILTER ✦">
              <div className="grid gap-3">
                <div className="flex items-center justify-between rounded-xl border-2 border-[#f7cf3b] bg-[#07130e] p-3">
                  <div>
                    <div className="font-sans text-sm font-bold text-[#f7cf3b]">AI Background Removal (@imgly)</div>
                    <div className="font-mono-metadata text-xs text-[#f7cf3b]/70">Extracts clean subject on transparent bg</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEnableBgRemoval(!enableBgRemoval)}
                    disabled={isRemovingBg}
                    className={`ticket-edge px-4 py-2 font-mono-metadata text-xs font-black uppercase ${
                      enableBgRemoval ? 'bg-[#e8177d] text-white' : 'bg-[#f7cf3b] text-[#07130e]'
                    }`}
                  >
                    {isRemovingBg ? 'PROCESSSING...' : enableBgRemoval ? 'ACTIVE' : 'OFF'}
                  </button>
                </div>

                <div className="flex items-center justify-between rounded-xl border-2 border-[#f7cf3b] bg-[#07130e] p-3">
                  <div>
                    <div className="font-sans text-sm font-bold text-[#f7cf3b]">Duotone Silkscreen Filter</div>
                    <div className="font-mono-metadata text-xs text-[#f7cf3b]/70">2-3 tone posterize + Sobel line art</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEnableDuotone(!enableDuotone)}
                    className={`ticket-edge px-4 py-2 font-mono-metadata text-xs font-black uppercase ${
                      enableDuotone ? 'bg-[#e8177d] text-white' : 'bg-[#f7cf3b] text-[#07130e]'
                    }`}
                  >
                    {enableDuotone ? 'ACTIVE' : 'OFF'}
                  </button>
                </div>
              </div>

              {activeImages.length > 0 && (
                <>
                  <div className="mt-4 rounded-2xl border-2 border-[#f7cf3b] bg-[#07130e] p-3">
                    <div className="mb-3 flex items-center justify-between font-mono-metadata text-xs uppercase tracking-wider text-[#f7cf3b]">
                      <span>Interactive Crop & Alignment</span>
                      <span>Photo {activePhoto + 1} of {activeImages.length}</span>
                    </div>
                    <CropEditor image={activeImages[activePhoto]} crop={currentCrop} onChange={updateCrop} onDragChange={setIsDragging} />
                  </div>
                  <div className="mt-4 grid gap-3 sm:grid-cols-3">
                    <Slider label="Zoom" min={0.4} max={2.6} step={0.01} value={currentCrop.scale} onChange={(v) => updateCrop({ scale: v })} />
                    <Slider label="Pan X" min={-1} max={1} step={0.01} value={currentCrop.x} onChange={(v) => updateCrop({ x: v })} />
                    <Slider label="Pan Y" min={-1} max={1} step={0.01} value={currentCrop.y} onChange={(v) => updateCrop({ y: v })} />
                  </div>
                </>
              )}
            </Panel>

          </aside>

          {/* Canvas Live Preview Section */}
          <section className="space-y-6">
            <Panel title="✦ LIVE TRAVEL-POSTER CARD CANVAS ✦">
              <div className="overflow-hidden rounded-[2rem] border-4 border-[#f7cf3b] bg-[#07130e] p-3 shadow-poster">
                <canvas ref={previewRef} className="h-auto w-full rounded-[1.5rem]" />
              </div>

              <div className="mt-6 flex flex-col gap-4 sm:flex-row">
                <button
                  onClick={handleDownload}
                  disabled={isGenerating}
                  className="ticket-edge flex-1 bg-[#e8177d] py-4 text-center font-serif-headline text-lg font-black uppercase tracking-widest text-white shadow-poster-hover disabled:opacity-50"
                >
                  Download PNG Card
                </button>
                <button
                  onClick={handleShare}
                  className="ticket-edge flex-1 bg-[#07130e] py-4 text-center font-serif-headline text-lg font-black uppercase tracking-widest text-[#f7cf3b] shadow-poster-hover"
                >
                  Share to X
                </button>
              </div>

              <div className="mt-6 rounded-2xl border-2 border-[#f7cf3b] bg-[#07130e] p-4">
                <div className="font-mono-metadata text-xs font-bold uppercase tracking-widest text-[#e8177d]">Generated Title</div>
                <div className="mt-1 font-serif-headline text-2xl font-black text-[#f7cf3b]">{title}</div>
                <div className="mt-2 font-mono-metadata text-xs text-[#f7cf3b]/70">Event: OCT 28–31, 2026 • Goa, India</div>
              </div>
            </Panel>

            {/* Theme Presets */}
            <div className="grid gap-4 md:grid-cols-2">
              {themes.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setThemeId(t.id)}
                  className={`rounded-2xl border-2 p-5 text-left transition ${
                    themeId === t.id ? 'border-[#e8177d] bg-[#f7cf3b] text-[#07130e] shadow-poster' : 'border-[#f7cf3b] bg-[#07130e] text-[#f7cf3b] hover:bg-[#07130e]/80'
                  }`}
                >
                  <div className="font-mono-metadata text-xs font-extrabold uppercase tracking-widest text-[#e8177d]">{t.label}</div>
                  <div className="mt-2 font-serif-headline text-xl font-bold">{t.subtitle}</div>
                </button>
              ))}
            </div>
          </section>

        </div>
      </section>

      {/* Website Footer featuring goa.png blended seamlessly */}
      <footer className="relative mt-16 w-full overflow-hidden bg-[#0f4a2e]">
        <div className="relative z-20 mx-auto max-w-7xl px-4 pt-12 pb-6 text-center lg:px-8">
          <div className="ticket-edge inline-block bg-[#f7cf3b] px-6 py-2 font-mono-metadata text-xs font-black uppercase text-[#07130e] shadow-poster">
            ✦ HACKER HOUSE GOA 2026 • OCT 28–31, 2026 ✦
          </div>

          <h2 className="mt-6 font-serif-headline text-4xl font-black tracking-tight text-[#f7cf3b] md:text-6xl">
            HACKER HOUSE <span className="text-[#e8177d]">गोवा</span>
          </h2>

          <p className="mt-2 font-mono-metadata text-sm font-bold text-[#f7cf3b]">
            Less Noise. More Signal. • Build in Goa • Ship from Paradise
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-4 font-mono-metadata text-xs font-bold uppercase text-[#f7cf3b]">
            <a
              href="https://hh-goa-task1.vercel.app"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border-2 border-[#f7cf3b] bg-[#07130e] px-5 py-2 hover:bg-[#f7cf3b] hover:text-[#07130e] transition"
            >
              hh-goa-task1.vercel.app
            </a>
            <span className="rounded-full border-2 border-[#e8177d] bg-[#e8177d]/20 px-5 py-2 text-[#ff8dc5]">
              #FrameInGoa
            </span>
            <span className="rounded-full border-2 border-[#f7cf3b] bg-[#07130e] px-5 py-2">
              500 Elite Builders
            </span>
          </div>
        </div>

        <div className="relative w-full overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#0f4a2e] via-[#0f4a2e]/90 to-transparent z-10 pointer-events-none" />
          <img
            src="/goa.png"
            alt="HH Goa Beach Sunset Illustration"
            className="w-full object-cover object-bottom max-h-[700px] min-h-[400px]"
          />
        </div>
      </footer>
    </main>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-[2.25rem] border-4 border-[#f7cf3b] bg-[#f7cf3b] p-6 text-[#07130e] shadow-poster">
      <div className="font-mono-metadata text-xs font-extrabold uppercase tracking-[0.25em] text-[#e8177d]">{title}</div>
      <div className="mt-4">{children}</div>
    </div>
  );
}

function LabelField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-2 block font-mono-metadata text-xs font-extrabold uppercase tracking-wider text-[#07130e]">{label}</span>
      {children}
    </label>
  );
}

function Slider({ label, min, max, step, value, onChange }: { label: string; min: number; max: number; step: number; value: number; onChange: (v: number) => void }) {
  return (
    <label className="block rounded-xl border-2 border-[#f7cf3b] bg-[#07130e] p-3">
      <div className="mb-2 flex justify-between font-mono-metadata text-xs uppercase text-[#f7cf3b]">
        <span>{label}</span>
        <span>{value.toFixed(2)}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-[#f7cf3b]" />
    </label>
  );
}

function CropEditor({ image, crop, onChange, onDragChange }: { image?: HTMLImageElement; crop: CropState; onChange: (n: Partial<CropState>) => void; onDragChange: (d: boolean) => void }) {
  const drag = useRef<{ startX: number; startY: number; cropX: number; cropY: number } | null>(null);

  if (!image) return <div className="aspect-[4/3] rounded-xl bg-[#07130e]" />;

  return (
    <div
      className="relative aspect-[4/3] overflow-hidden rounded-xl border-2 border-[#f7cf3b] bg-[#07130e] touch-none cursor-move"
      onPointerDown={(e) => {
        (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
        drag.current = { startX: e.clientX, startY: e.clientY, cropX: crop.x, cropY: crop.y };
        onDragChange(true);
      }}
      onPointerMove={(e) => {
        if (!drag.current) return;
        const deltaX = (e.clientX - drag.current.startX) / 220;
        const deltaY = (e.clientY - drag.current.startY) / 220;
        onChange({ x: clamp(drag.current.cropX + deltaX, -1, 1), y: clamp(drag.current.cropY + deltaY, -1, 1) });
      }}
      onPointerUp={() => { drag.current = null; onDragChange(false); }}
      onPointerCancel={() => { drag.current = null; onDragChange(false); }}
      onWheel={(e) => {
        e.preventDefault();
        onChange({ scale: clamp(crop.scale - e.deltaY * 0.0015, 0.4, 2.6) });
      }}
    >
      <img src={image.src} alt="Crop preview" className="absolute inset-0 h-full w-full object-contain" style={{ transform: `translate(${crop.x * 12}%, ${crop.y * 12}%) scale(${crop.scale})` }} />
      <div className="absolute left-3 top-3 rounded-full bg-[#07130e]/80 px-3 py-1 font-mono-metadata text-[10px] uppercase text-[#f7cf3b]">Drag to Pan</div>
    </div>
  );
}

function UploadDropzone({ onPick, onClear }: { onPick: (files: FileList | File[]) => Promise<void>; onClear: () => void }) {
  return (
    <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#07130e] bg-[#07130e]/10 px-5 py-8 text-center transition hover:bg-[#07130e]/20">
      <input type="file" accept="image/*,.heic,.heif" multiple className="hidden" onChange={(e) => {
        if (e.target.files) void onPick(e.target.files);
      }} />
      <div className="font-serif-headline text-lg font-black uppercase text-[#07130e]">Tap or Drop Photo(s)</div>
      <div className="mt-1 font-mono-metadata text-xs text-[#07130e]/80">JPG, PNG, HEIC captured on phone. Up to 4 photos for Squad mode.</div>
      <div className="mt-4 flex gap-3">
        <span className="ticket-edge bg-[#e8177d] px-3 py-1 font-mono-metadata text-[11px] text-white">Mobile Ready</span>
        <button type="button" onClick={(e) => { e.preventDefault(); onClear(); }} className="ticket-edge bg-[#07130e] px-3 py-1 font-mono-metadata text-[11px] text-[#f7cf3b]">Clear</button>
      </div>
    </label>
  );
}

async function normalizeImageFile(file: File) {
  const isHeic = /heic|heif/i.test(file.type) || /\.heic$/i.test(file.name) || /\.heif$/i.test(file.name);
  if (!isHeic) return file;
  const converter = await import('heic2any');
  const converted = await converter.default({ blob: file, toType: 'image/jpeg', quality: 0.94 }) as Blob | Blob[];
  const blob = Array.isArray(converted) ? converted[0] : converted;
  return new File([blob], file.name.replace(/\.heic$/i, '.jpg').replace(/\.heif$/i, '.jpg'), { type: 'image/jpeg' });
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}

async function canvasToBlob(canvas: HTMLCanvasElement) {
  return await new Promise<Blob | null>((resolve) => canvas.toBlob((blob) => resolve(blob), 'image/png', 1));
}

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}
