"use client";

import React, { useEffect, useRef } from "react";
import { useTheme } from "@/context/ThemeContext";

const StarField = ({ isDark }: { isDark: boolean }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let stars: {
      x: number;
      y: number;
      size: number;
      speed: number;
      opacity: number;
      pulse: number;
    }[] = [];

    const initStars = () => {
      stars = [];
      const count = isDark ? 110 : 50;
      for (let i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          size: Math.random() * 1.6 + 0.4,
          speed: Math.random() * 0.22 + 0.06,
          opacity: Math.random() * 0.6 + 0.2,
          pulse: Math.random() * Math.PI * 2,
        });
      }
    };

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initStars();
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      stars.forEach((star) => {
        star.pulse += 0.012;
        const flicker = 0.55 + Math.sin(star.pulse) * 0.45;
        ctx.fillStyle = isDark
          ? `rgba(147, 197, 253, ${star.opacity * flicker * 0.55})`
          : `rgba(59, 130, 246, ${star.opacity * flicker * 0.18})`;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();
        star.y -= star.speed;
        if (star.y < 0) star.y = canvas.height;
      });
      animationFrameId = window.requestAnimationFrame(draw);
    };

    window.addEventListener("resize", resize);
    resize();
    draw();

    return () => {
      window.removeEventListener("resize", resize);
      window.cancelAnimationFrame(animationFrameId);
    };
  }, [isDark]);

  return <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" />;
};

export default function AmbientBackground() {
  const { theme, mounted } = useTheme();
  const isDark = mounted ? theme === "dark" : false;

  return (
    <div className="fixed inset-0 -z-10 pointer-events-none bg-gradient-to-br from-[#e8f0fe] via-[#f3f6fc] to-[#e6f7f1] dark:from-[#020617] dark:via-[#060d1f] dark:to-[#021019] transition-colors duration-700">
      {/* Top Hero Aurora Spotlight */}
      <div className="absolute top-[-18%] left-1/2 -translate-x-1/2 w-[1100px] h-[620px] rounded-full bg-gradient-to-b from-blue-400/35 via-indigo-300/25 to-transparent dark:from-blue-500/25 dark:via-indigo-500/15 dark:to-transparent blur-[110px]" />

      {/* Dynamic Fluid Mesh Orbs */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-[12%] -left-[10%] w-[62%] h-[62%] rounded-full bg-sky-400/30 dark:bg-blue-600/22 blur-[120px] animate-fluid-mesh" />
        <div className="absolute top-[22%] -right-[12%] w-[55%] h-[55%] rounded-full bg-indigo-400/25 dark:bg-indigo-600/20 blur-[125px] animate-fluid-mesh [animation-delay:4s]" />
        <div className="absolute -bottom-[15%] left-[12%] w-[60%] h-[60%] rounded-full bg-emerald-400/25 dark:bg-emerald-500/18 blur-[125px] animate-fluid-mesh [animation-delay:2s]" />
        <div className="absolute bottom-[18%] right-[18%] w-[40%] h-[40%] rounded-full bg-cyan-300/25 dark:bg-cyan-500/15 blur-[110px] animate-fluid-mesh [animation-delay:6s]" />
      </div>

      {/* Subtle Architectural Grid with Radial Fade */}
      <div
        className="absolute inset-0 opacity-[0.35] dark:opacity-[0.16]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(59, 130, 246, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(59, 130, 246, 0.08) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage: "radial-gradient(ellipse 80% 70% at 50% 25%, #000 40%, transparent 100%)",
          WebkitMaskImage: "radial-gradient(ellipse 80% 70% at 50% 25%, #000 40%, transparent 100%)",
        }}
      />

      <StarField isDark={isDark} />
    </div>
  );
}
