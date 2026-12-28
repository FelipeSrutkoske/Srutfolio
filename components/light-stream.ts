// Coordinates follow the illuminated part of signal.webp. The mobile artwork
// is a tighter crop of the same curve.
const width = 1120;
const height = 900;
const strands = 32;

function wave(x: number, strand: number, time: number) {
  const phase = strand / strands;
  const crest = 6.8 * x - time * 0.78;
  const bend = Math.sin(crest + phase * 3.5);
  const ripple = Math.sin(11 * x + time * 0.56 + phase * 5);
  return (
    770 -
    385 * x -
    64 * Math.sin(x * 7.3) +
    65 * bend +
    29 * ripple +
    56 * (phase - 0.5)
  );
}

export function createLightStream(ctx: CanvasRenderingContext2D) {
  const { canvas } = ctx;
  const particles = Array.from({ length: 220 }, (_, i) => ({
    strand: i % strands,
    start: Math.random(),
    speed: 0.036 + Math.random() * 0.088,
    offset: (Math.random() - 0.5) * 94,
    radius: i % 13 === 0 ? 2.4 : 0.55 + Math.random() * 0.95,
  }));

  const ink = ctx.createLinearGradient(0, 0, width, 0);
  ink.addColorStop(0, "transparent");
  ink.addColorStop(0.19, "#9473ff");
  ink.addColorStop(0.36, "#ffadf2");
  ink.addColorStop(0.62, "#af94ff");
  ink.addColorStop(0.88, "#94eeff");
  ink.addColorStop(1, "#b4c5ff");

  function resize(mobile: boolean) {
    const dpr = Math.min(devicePixelRatio, 1.5);
    canvas.width = Math.min(Math.round(canvas.clientWidth * dpr), 1600);
    canvas.height = Math.min(Math.round(canvas.clientHeight * dpr), 1000);
    const scale = canvas.width / (mobile ? 810 : width);
    ctx.setTransform(
      scale,
      0,
      0,
      canvas.height / height,
      mobile ? -216 * scale : 0,
      0,
    );
    ctx.globalCompositeOperation = "lighter";
    ctx.strokeStyle = ink;
  }

  function draw(time: number) {
    ctx.clearRect(0, 0, width, height);
    for (let strand = 0; strand < strands; strand++) {
      ctx.beginPath();
      for (let i = 0; i <= 96; i++) {
        const x = i / 96;
        ctx.lineTo(x * width, wave(x, strand, time));
      }
      const bright = strand % 8 === 0;
      if (bright) {
        ctx.globalAlpha = 0.055;
        ctx.lineWidth = 13;
        ctx.stroke();
      }
      ctx.globalAlpha = bright ? 0.55 : 0.15;
      ctx.lineWidth = bright ? 1.6 : 0.8;
      ctx.stroke();
    }

    for (const p of particles) {
      const x = (p.start + time * p.speed) % 1;
      const y = wave(x, p.strand, time) + p.offset;
      const pulse = 0.65 + 0.35 * Math.sin(time * 3 + p.strand);
      const strength = pulse * Math.min(x * 5, 1);
      if (p.radius > 2) {
        // Short, fading tails stay on their strand as the wave bends.
        ctx.fillStyle = x < 0.5 ? "#ffbaff" : "#acecff";
        for (let i = 1; i <= 6; i++) {
          const trail = x - i * 0.002;
          ctx.globalAlpha = strength * (1 - i / 7) * 0.45;
          ctx.beginPath();
          ctx.arc(
            trail * width,
            wave(trail, p.strand, time) + p.offset,
            1.6,
            0,
            Math.PI * 2,
          );
          ctx.fill();
        }
        ctx.globalAlpha = strength * 0.24;
        ctx.beginPath();
        ctx.arc(x * width, y, 7 * pulse, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = strength;
      ctx.fillStyle = "#f8f5ff";
      ctx.beginPath();
      ctx.arc(x * width, y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  return { resize, draw };
}
