"use client";

import Image from "next/image";
import { useMemo, useState } from "react";

type HeroInteractiveMediaProps = {
  imageSrc?: string;
  imageAlt: string;
  videoSrc?: string;
  posterSrc?: string;
  className?: string;
  compact?: boolean;
};

const moleculeOffsets = [
  { top: "5%", left: "4%", size: "1.08rem", delay: "0s", duration: "8.2s", dx1: "10px", dy1: "-18px", dx2: "-12px", dy2: "8px" },
  { top: "11%", left: "14%", size: "0.58rem", delay: "0.7s", duration: "6.8s", dx1: "-8px", dy1: "12px", dx2: "14px", dy2: "-9px" },
  { top: "23%", left: "-2%", size: "0.86rem", delay: "1.1s", duration: "7.9s", dx1: "18px", dy1: "-10px", dx2: "-6px", dy2: "16px" },
  { top: "35%", left: "8%", size: "0.5rem", delay: "1.5s", duration: "6.4s", dx1: "-10px", dy1: "-15px", dx2: "9px", dy2: "11px" },
  { top: "56%", left: "-1%", size: "0.9rem", delay: "0.5s", duration: "8.6s", dx1: "16px", dy1: "-14px", dx2: "-10px", dy2: "10px" },
  { bottom: "17%", left: "7%", size: "0.66rem", delay: "1.4s", duration: "7.2s", dx1: "-12px", dy1: "10px", dx2: "8px", dy2: "-16px" },
  { bottom: "6%", left: "22%", size: "0.74rem", delay: "0.9s", duration: "7.8s", dx1: "12px", dy1: "-8px", dx2: "-14px", dy2: "14px" },
  { top: "10%", right: "8%", size: "0.95rem", delay: "1.1s", duration: "7.5s", dx1: "-10px", dy1: "-13px", dx2: "12px", dy2: "9px" },
  { top: "24%", right: "2%", size: "0.58rem", delay: "1.8s", duration: "6.6s", dx1: "7px", dy1: "14px", dx2: "-11px", dy2: "-8px" },
  { bottom: "8%", right: "9%", size: "1.1rem", delay: "0.2s", duration: "8.1s", dx1: "-14px", dy1: "-10px", dx2: "10px", dy2: "16px" },
  { bottom: "18%", right: "23%", size: "0.56rem", delay: "0.95s", duration: "6.9s", dx1: "8px", dy1: "-16px", dx2: "-9px", dy2: "10px" },
];

const orbitOffsets = [
  { top: "10%", left: "-3%", size: "8.5rem", delay: "0s", duration: "18s" },
  { top: "42%", left: "-7%", size: "6.2rem", delay: "1.8s", duration: "15s" },
  { bottom: "6%", left: "14%", size: "7.1rem", delay: "0.9s", duration: "17s" },
];

export function HeroInteractiveMedia({
  imageSrc,
  imageAlt,
  videoSrc,
  posterSrc,
  className = "",
  compact = false,
}: HeroInteractiveMediaProps) {
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, shineX: 50, shineY: 50 });

  const cardHeightClass = compact
    ? "h-[240px] sm:h-[300px] lg:h-[380px]"
    : "h-[280px] sm:h-[390px] lg:h-[520px]";

  const interactiveStyle = useMemo(
    () => ({
      transform: `perspective(1400px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
    }),
    [tilt.rotateX, tilt.rotateY],
  );

  const shineStyle = useMemo(
    () => ({
      background: `radial-gradient(circle at ${tilt.shineX}% ${tilt.shineY}%, rgba(255,255,255,0.38), rgba(255,255,255,0) 42%)`,
    }),
    [tilt.shineX, tilt.shineY],
  );

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;

    setTilt({
      rotateX: (0.5 - y) * 10,
      rotateY: (x - 0.5) * 12,
      shineX: x * 100,
      shineY: y * 100,
    });
  }

  function resetTilt() {
    setTilt({ rotateX: 0, rotateY: 0, shineX: 50, shineY: 50 });
  }

  return (
    <div
      className={`hero-card-shell relative ${className}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
    >
      <div className="hero-card-molecules" aria-hidden="true">
        {orbitOffsets.map((item, index) => (
          <span
            key={`orbit-${index}`}
            className="hero-molecule-orbit"
            style={{
              top: item.top,
              left: item.left,
              bottom: item.bottom,
              width: item.size,
              height: item.size,
              animationDelay: item.delay,
              animationDuration: item.duration,
            }}
          >
            <span className="hero-molecule-orbit-dot" />
          </span>
        ))}
        {moleculeOffsets.map((item, index) => (
          <span
            key={index}
            className="hero-molecule-node"
            style={{
              top: item.top,
              left: item.left,
              right: item.right,
              bottom: item.bottom,
              width: item.size,
              height: item.size,
              animationDelay: item.delay,
              animationDuration: `${item.duration}, 3.4s`,
              ["--drift-x-1" as string]: item.dx1,
              ["--drift-y-1" as string]: item.dy1,
              ["--drift-x-2" as string]: item.dx2,
              ["--drift-y-2" as string]: item.dy2,
            }}
          />
        ))}
        <span className="hero-molecule-line hero-molecule-line-a" />
        <span className="hero-molecule-line hero-molecule-line-b" />
        <span className="hero-molecule-line hero-molecule-line-c" />
      </div>

      <div
        className="glass-frame relative overflow-hidden rounded-[2.5rem] border border-white/10 bg-white/6 p-3 shadow-[0_24px_80px_rgba(0,0,0,0.34)] transition-transform duration-150 ease-out"
        style={interactiveStyle}
      >
        <div className="glass-shine" aria-hidden="true" />
        <div className="hero-card-pointer-shine" aria-hidden="true" style={shineStyle} />
        <div className="banner-fade overflow-hidden rounded-[2rem] border border-white/10 bg-[#08131d]">
          {videoSrc ? (
            <video
              className={`${cardHeightClass} w-full object-cover`}
              autoPlay
              loop
              muted
              playsInline
              preload="metadata"
              poster={posterSrc || imageSrc}
            >
              <source src={videoSrc} type="video/mp4" />
            </video>
          ) : imageSrc ? (
            <Image
              src={imageSrc}
              alt={imageAlt}
              width={1600}
              height={900}
              className={`${cardHeightClass} w-full scale-[1.02] object-cover`}
              priority
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}
