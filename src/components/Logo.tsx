import React from 'react';

interface LogoProps {
  className?: string;
}

export default function Logo({ className }: LogoProps) {
  return (
    <svg 
      viewBox="0 0 100 100" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Exact Blue Arcs from the shared logo */}
      <path 
        d="M10 52C10 29.9086 27.9086 12 50 12C72.0914 12 90 29.9086 90 52" 
        stroke="#05A9CE" 
        strokeWidth="8" 
        strokeLinecap="round"
      />
      <path 
        d="M23 52C23 37.0883 35.0883 25 50 25C64.9117 25 77 37.0883 77 52" 
        stroke="#05A9CE" 
        strokeWidth="8" 
        strokeLinecap="round"
      />
      <path 
        d="M36 52C36 44.268 42.268 38 50 38C57.732 38 64 44.268 64 52" 
        stroke="#05A9CE" 
        strokeWidth="8" 
        strokeLinecap="round"
      />
      
      {/* Exact Central Figure from the shared logo */}
      <circle cx="50" cy="56" r="6" stroke="#001F2D" strokeWidth="8"/>
      <path 
        d="M32 58C32 70 40 78 50 78C60 78 68 70 68 58" 
        stroke="#001F2D" 
        strokeWidth="8" 
        strokeLinecap="round"
      />
      <path 
        d="M44 78V96" 
        stroke="#001F2D" 
        strokeWidth="8" 
        strokeLinecap="round"
      />
      <path 
        d="M56 78V96" 
        stroke="#001F2D" 
        strokeWidth="8" 
        strokeLinecap="round"
      />
    </svg>
  );
}
