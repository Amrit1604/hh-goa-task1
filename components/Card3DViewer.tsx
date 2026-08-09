'use client';

import { useState } from 'react';

export function Card3DViewer({ image, id }: { image: string; id: string }) {
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rY = ((x - centerX) / centerX) * 10;
    const rX = -((y - centerY) / centerY) * 10;

    setRotateX(rX);
    setRotateY(rY);
  }

  function handleMouseLeave() {
    setRotateX(0);
    setRotateY(0);
  }

  return (
    <div
      className="perspective-1000 relative my-8 cursor-pointer overflow-hidden rounded-[2.5rem] border-4 border-[#f2c230] bg-[#07130e] shadow-poster transition-transform duration-200 ease-out"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`
      }}
    >
      <img src={image} alt={`HH Goa Collectible Card ${id}`} className="relative z-0 h-auto w-full rounded-[2rem]" />
    </div>
  );
}
