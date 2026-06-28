"use client";

import { useEffect } from "react";

const NODE_COUNT = 90;
const MAX_DIST = 150;
const SPEED = 0.3;

interface Node {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
}

export default function NetworkBackground() {
  useEffect(() => {
    // Create and attach canvas directly to body — no React stacking context issues
    const canvas = document.createElement("canvas");
    canvas.style.cssText =
      "position:fixed;top:0;left:0;z-index:0;pointer-events:none;display:block;";
    document.body.appendChild(canvas);

    const ctx = canvas.getContext("2d")!;
    let rafId: number;
    let nodes: Node[] = [];

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      nodes.forEach((n) => {
        n.x = Math.min(n.x, canvas.width);
        n.y = Math.min(n.y, canvas.height);
      });
    }

    function createNodes(): Node[] {
      return Array.from({ length: NODE_COUNT }, () => {
        const angle = Math.random() * Math.PI * 2;
        const speed = SPEED * (0.4 + Math.random() * 0.6);
        return {
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          r: 1 + Math.random() * 0.5,
        };
      });
    }

    function draw() {
      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      for (const n of nodes) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0)  { n.x = 0;  n.vx *= -1; }
        if (n.x > W)  { n.x = W;  n.vx *= -1; }
        if (n.y < 0)  { n.y = 0;  n.vy *= -1; }
        if (n.y > H)  { n.y = H;  n.vy *= -1; }
      }

      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i], b = nodes[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < MAX_DIST) {
            const alpha = (1 - dist / MAX_DIST) * 0.4;
            ctx.beginPath();
            ctx.strokeStyle = `rgba(100,100,100,${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.8;
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      for (const n of nodes) {
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(120,120,120,0.6)";
        ctx.fill();
      }

      rafId = requestAnimationFrame(draw);
    }

    resize();
    nodes = createNodes();
    draw();

    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      canvas.remove();
    };
  }, []);

  // Renders nothing into the React tree
  return null;
}
