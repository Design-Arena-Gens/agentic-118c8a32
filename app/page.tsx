"use client";

import { useCallback, useEffect, useRef, useState } from 'react';

const CANVAS_WIDTH = 960;
const CANVAS_HEIGHT = 540;

type RecorderState = 'idle' | 'recording' | 'processing' | 'done' | 'error';

export default function Page() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [recorderState, setRecorderState] = useState<RecorderState>('idle');
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const drawFrame = useCallback((ctx: CanvasRenderingContext2D, t: number) => {
    // Background
    ctx.fillStyle = '#0b1020';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Stars
    const seed = Math.floor(t * 0.05);
    for (let i = 0; i < 120; i++) {
      const x = (i * 73 + seed * 29) % CANVAS_WIDTH;
      const y = (i * 157 + seed * 47) % CANVAS_HEIGHT;
      const r = ((i * 19 + seed) % 3) + 1;
      ctx.fillStyle = i % 7 === 0 ? '#9ad1ff' : '#fff8';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ground
    ctx.fillStyle = '#1b2a41';
    ctx.fillRect(0, CANVAS_HEIGHT - 90, CANVAS_WIDTH, 90);

    // Alien properties
    const alienX = 100 + Math.min(t * 2.4, CANVAS_WIDTH - 200);
    const alienY = CANVAS_HEIGHT - 120;

    // Humans chasing
    const chaserBaseX = Math.max(alienX - 220, 40);

    // Draw alien (green with antenna, big eyes)
    const drawAlien = () => {
      // Body
      ctx.fillStyle = '#3ad07a';
      ctx.beginPath();
      ctx.ellipse(alienX, alienY, 38, 48, 0, 0, Math.PI * 2);
      ctx.fill();

      // Head
      ctx.beginPath();
      ctx.ellipse(alienX, alienY - 40, 32, 28, 0, 0, Math.PI * 2);
      ctx.fill();

      // Antenna
      ctx.strokeStyle = '#9fffb7';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(alienX, alienY - 60);
      ctx.quadraticCurveTo(alienX + 10, alienY - 80, alienX + 4, alienY - 95);
      ctx.stroke();
      ctx.fillStyle = '#9fffb7';
      ctx.beginPath();
      ctx.arc(alienX + 4, alienY - 95, 5, 0, Math.PI * 2);
      ctx.fill();

      // Eyes
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(alienX - 10, alienY - 44, 7, 9, 0, 0, Math.PI * 2);
      ctx.ellipse(alienX + 10, alienY - 44, 7, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#082d3a';
      ctx.beginPath();
      ctx.arc(alienX - 10, alienY - 44, 3, 0, Math.PI * 2);
      ctx.arc(alienX + 10, alienY - 44, 3, 0, Math.PI * 2);
      ctx.fill();

      // Tears (crying)
      const tearPhase = t % 20;
      if (tearPhase > 2) {
        const dropCount = 3;
        for (let i = 0; i < dropCount; i++) {
          const dx = i === 0 ? -10 : i === 1 ? 10 : 0;
          const seed = (i * 37 + t) % 1000;
          const dy = ((t * 3 + i * 15) % 30);
          ctx.fillStyle = '#5bc0ff';
          ctx.beginPath();
          ctx.ellipse(alienX + dx, alienY - 32 + dy, 3, 5, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Legs animation
      const stride = Math.sin(t * 0.3);
      ctx.strokeStyle = '#1a9f57';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(alienX - 12, alienY + 28);
      ctx.lineTo(alienX - 22, alienY + 40 + stride * 6);
      ctx.moveTo(alienX + 12, alienY + 28);
      ctx.lineTo(alienX + 22, alienY + 40 - stride * 6);
      ctx.stroke();
    };

    // Draw a human chaser (stick figure with baton)
    const drawChaser = (x: number, paceOffset: number) => {
      const y = CANVAS_HEIGHT - 115;
      const bob = Math.sin((t + paceOffset) * 0.35);

      // Body
      ctx.strokeStyle = '#d8d8d8';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y - 28);
      ctx.moveTo(x, y - 28);
      ctx.lineTo(x - 12, y - 44);
      ctx.moveTo(x, y - 28);
      ctx.lineTo(x + 12, y - 44);
      ctx.stroke();

      // Legs
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 10, y + 20 + bob * 4);
      ctx.moveTo(x, y);
      ctx.lineTo(x + 10, y + 20 - bob * 4);
      ctx.stroke();

      // Head
      ctx.fillStyle = '#f2e3d5';
      ctx.beginPath();
      ctx.arc(x, y - 38, 8, 0, Math.PI * 2);
      ctx.fill();

      // Baton/axe-like stick (non-graphic)
      ctx.strokeStyle = '#b07b3b';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x + 16, y - 36);
      ctx.lineTo(x + 36, y - 20);
      ctx.stroke();

      // Simple axe head hint
      ctx.fillStyle = '#bbb';
      ctx.beginPath();
      ctx.moveTo(x + 36, y - 22);
      ctx.lineTo(x + 44, y - 16);
      ctx.lineTo(x + 36, y - 14);
      ctx.closePath();
      ctx.fill();
    };

    drawAlien();

    // Three chasers staggered behind
    drawChaser(chaserBaseX, 0);
    drawChaser(chaserBaseX - 80, 3);
    drawChaser(chaserBaseX - 160, 6);

    // Motion lines
    ctx.strokeStyle = '#8bd4ff55';
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const lx = alienX - 50 - i * 16 - (t % 10);
      const ly = alienY - 20 + (i % 3) * 8;
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(lx - 12, ly);
      ctx.stroke();
    }

    // Title text in Hindi/Urdu transliteration
    ctx.fillStyle = '#e6f7ff';
    ctx.font = '600 22px ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Ubuntu';
    ctx.fillText('Alien bhaag raha hai ? piche insaan aare hain ? alien ro raha hai', 28, 40);
  }, []);

  useEffect(() => {
    let raf = 0;
    let start = 0;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const loop = (ts: number) => {
      if (start === 0) start = ts;
      const t = (ts - start) / 16.6667; // ~frames
      drawFrame(ctx, t);
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [drawFrame]);

  const record = async () => {
    setError(null);
    setVideoUrl(null);
    setRecorderState('recording');

    const canvas = canvasRef.current;
    if (!canvas) {
      setError('Canvas not ready');
      setRecorderState('error');
      return;
    }

    const stream = canvas.captureStream(30);
    const chunks: BlobPart[] = [];
    const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
      ? 'video/webm;codecs=vp9'
      : 'video/webm;codecs=vp8';

    const mediaRecorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 4_000_000 });

    mediaRecorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };

    mediaRecorder.onerror = (e) => {
      console.error(e);
      setError('Recording failed');
      setRecorderState('error');
    };

    const DURATION_MS = 8000; // 8 seconds

    const stopped: Promise<void> = new Promise((resolve) => {
      mediaRecorder.onstop = () => resolve();
    });

    mediaRecorder.start();

    setTimeout(() => {
      if (mediaRecorder.state !== 'inactive') mediaRecorder.stop();
    }, DURATION_MS);

    await stopped;

    setRecorderState('processing');
    const blob = new Blob(chunks, { type: mime });
    const url = URL.createObjectURL(blob);
    setVideoUrl(url);
    setRecorderState('done');
  };

  const onGenerateClick = () => {
    if (recorderState === 'recording' || recorderState === 'processing') return;
    record();
  };

  return (
    <main className="container">
      <h1 className="title">AI Video: Alien Chase</h1>
      <p className="subtitle">"Alien bhaag raha hai, piche insaan aare hain, aur alien ro raha hai"</p>

      <div className="canvasWrap">
        <canvas ref={canvasRef} width={CANVAS_WIDTH} height={CANVAS_HEIGHT} />
      </div>

      <div className="controls">
        <button className="button" onClick={onGenerateClick} disabled={recorderState === 'recording' || recorderState === 'processing'}>
          {recorderState === 'idle' && 'Generate 8s Video'}
          {recorderState === 'recording' && 'Recording?'}
          {recorderState === 'processing' && 'Processing?'}
          {recorderState === 'done' && 'Record Again'}
        </button>
        {videoUrl && (
          <a className="link" href={videoUrl} download={`alien-chase-${Date.now()}.webm`}>Download Video (WebM)</a>
        )}
      </div>

      {error && <p className="error">{error}</p>}

      <style jsx>{`
        .container { max-width: 1040px; margin: 40px auto; padding: 0 16px; }
        .title { font-size: 28px; font-weight: 700; color: #e6f7ff; margin-bottom: 8px; }
        .subtitle { color: #b8dfff; margin-bottom: 20px; }
        .canvasWrap { border-radius: 12px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.35); border: 1px solid #2a3b5a; }
        canvas { display: block; width: 100%; height: auto; background: #0b1020; }
        .controls { display: flex; align-items: center; gap: 16px; margin-top: 16px; }
        .button { background: linear-gradient(135deg, #1a8cff, #25d5a0); border: none; color: #04131a; font-weight: 700; padding: 12px 16px; border-radius: 10px; cursor: pointer; }
        .button:disabled { opacity: 0.6; cursor: not-allowed; }
        .link { color: #7ad1ff; text-decoration: underline; }
        .error { color: #ff8b8b; }
      `}</style>
    </main>
  );
}
