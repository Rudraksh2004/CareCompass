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
    <div className="fixed inset-0 -z-10 pointer-events-none bg-gradient-to-b from-[#f4f7fb] via-[#f8fafc] to-[#eef6f3] dark:from-[#030712] dark:via-[#050b18] dark:to-[#030c14] transition-colors duration-700">
      {/* Top Hero Aurora Spotlight */}
      <div className="absolute top-[-22%] left-1/2 -translate-x-1/2 w-[1150px] h-[640px] rounded-full bg-gradient-to-b from-blue-400/25 via-indigo-300/18 to-transparent dark:from-blue-500/20 dark:via-indigo-500/12 dark:to-transparent blur-[120px]" />

      {/* Dynamic Fluid Mesh Orbs */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-[14%] -left-[10%] w-[56%] h-[56%] rounded-full bg-sky-400/20 dark:bg-blue-600/16 blur-[130px] animate-fluid-mesh" />
        <div className="absolute top-[20%] -right-[12%] w-[50%] h-[50%] rounded-full bg-indigo-400/18 dark:bg-indigo-600/14 blur-[130px] animate-fluid-mesh [animation-delay:4s]" />
        <div className="absolute -bottom-[16%] left-[12%] w-[55%] h-[55%] rounded-full bg-emerald-400/18 dark:bg-emerald-500/12 blur-[130px] animate-fluid-mesh [animation-delay:2s]" />
        <div className="absolute bottom-[18%] right-[18%] w-[38%] h-[38%] rounded-full bg-cyan-300/18 dark:bg-cyan-500/10 blur-[110px] animate-fluid-mesh [animation-delay:6s]" />
      </div>

      {/* Crisp Architectural Grid with Radial Fade */}
      <div
        className="absolute inset-0 opacity-[0.38] dark:opacity-[0.18]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(59, 130, 246, 0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(59, 130, 246, 0.07) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          maskImage: "radial-gradient(ellipse 85% 65% at 50% 20%, #000 35%, transparent 100%)",
          WebkitMaskImage: "radial-gradient(ellipse 85% 65% at 50% 20%, #000 35%, transparent 100%)",
        }}
      />

      <StarField isDark={isDark} />
    </div>
  );
}
