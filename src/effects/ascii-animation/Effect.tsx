import { cancelFrame, frame } from 'motion';
import { useEffect, useRef } from 'react';
import creek from '../../media/creek.mp4';
import { useReducedMotion } from '../../lib/useReducedMotion';
import './Effect.css';

/** 60 by 48 characters. A character is taller than it is wide, so this fills a 3 by 4 box. */
const COLS = 60;
const ROWS = 48;
/** From empty to full. A brighter pixel gets a fuller character in the dark theme. */
const RAMP = ' .:-=+*#%@';
/** The still frame shows this moment of the clip. */
const STILL_SECONDS = 2.5;

/** Canvas has no CSS colors, so this reads the tokens from the page. */
function readColors(element: Element) {
  const style = getComputedStyle(element);
  return {
    ink: style.getPropertyValue('--color-text').trim(),
    paper: style.getPropertyValue('--color-surface').trim(),
  };
}

export function AsciiAnimation() {
  const reducedMotion = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    const sampler = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    if (!video || !canvas || !context || !sampler) return;
    sampler.canvas.width = COLS;
    sampler.canvas.height = ROWS;

    let colors = readColors(canvas);
    /** The last frame's brightness per character, so a theme change can draw it again. Empty until the clip has a frame. */
    let light: Float32Array | null = null;
    let lastTime = -1;
    let mounted = true;

    const sample = () => {
      // Before the clip has a frame, drawImage draws nothing and every pixel reads as black.
      if (video.readyState < 2) return;
      sampler.drawImage(video, 0, 0, COLS, ROWS);
      const { data } = sampler.getImageData(0, 0, COLS, ROWS);
      const next = new Float32Array(COLS * ROWS);
      for (let i = 0; i < next.length; i++) {
        next[i] = (0.2126 * data[i * 4]! + 0.7152 * data[i * 4 + 1]! + 0.0722 * data[i * 4 + 2]!) / 255;
      }
      light = next;
    };

    const draw = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const ratio = window.devicePixelRatio || 1;
      if (canvas.width !== Math.round(width * ratio)) {
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
      }
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.fillStyle = colors.paper;
      context.fillRect(0, 0, width, height);
      if (!light) return;
      const cellW = width / COLS;
      const cellH = height / ROWS;
      context.fillStyle = colors.ink;
      context.font = `${cellH}px 'Departure Mono', ui-monospace, monospace`;
      context.textBaseline = 'top';
      // Light text on a dark page shows bright pixels as full characters, and dark text
      // on a light page shows dark pixels as full characters.
      const dark = document.documentElement.dataset.theme === 'dark';
      for (let row = 0; row < ROWS; row++) {
        for (let col = 0; col < COLS; col++) {
          const value = light[row * COLS + col]!;
          const char = RAMP[Math.min(RAMP.length - 1, Math.floor((dark ? value : 1 - value) * RAMP.length))];
          if (char && char !== ' ') context.fillText(char, col * cellW, row * cellH);
        }
      }
    };

    const tick = () => {
      if (video.readyState < 2 || video.currentTime === lastTime) return;
      lastTime = video.currentTime;
      sample();
      draw();
    };

    const stop = () => cancelFrame(tick);
    const showStill = () => {
      sample();
      draw();
    };

    const theme = new MutationObserver(() => {
      colors = readColors(canvas);
      draw();
    });
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const resize = new ResizeObserver(() => draw());
    resize.observe(canvas);

    const seek = () => (video.currentTime = STILL_SECONDS);
    if (reducedMotion) {
      video.addEventListener('seeked', showStill, { once: true });
      if (video.readyState >= 1) seek();
      else video.addEventListener('loadedmetadata', seek, { once: true });
    } else {
      frame.update(tick, true);
      // When the clip ends it stays on its last frame, so the effect stops within 5 seconds.
      video.addEventListener('ended', stop, { once: true });
      // A browser that blocks playback still gets the first frame in text.
      video.play().catch(() => {
        // Unmounting pauses the clip, which also rejects play().
        if (!mounted) return;
        stop();
        if (video.readyState >= 2) showStill();
        else video.addEventListener('loadeddata', showStill, { once: true });
      });
    }

    return () => {
      mounted = false;
      stop();
      video.pause();
      theme.disconnect();
      resize.disconnect();
      video.removeEventListener('seeked', showStill);
      video.removeEventListener('ended', stop);
      video.removeEventListener('loadeddata', showStill);
      video.removeEventListener('loadedmetadata', seek);
    };
  }, [reducedMotion]);

  return (
    <div
      className="ascii-animation"
      role="img"
      aria-label="A walk along a creek in a green forest, drawn again in text characters"
    >
      <canvas ref={canvasRef} className="ascii-animation__canvas" />
      {/* The source of the frames. It is never shown, and the clip has no sound. */}
      <video ref={videoRef} className="ascii-animation__video" src={creek} muted playsInline preload="auto" />
    </div>
  );
}
