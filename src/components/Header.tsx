import React from 'react';

const AlchematrixIcon = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="inline-block mr-2 text-primary">
    <path d="M12 2L2 7V17L12 22L22 17V7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M12 12L22 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M12 12V22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M12 12L2 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M7 4.5L17 9.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);


export function Header() {
  return (
    <header className="w-full text-center mb-4 sm:mb-6">
      <h1 className="text-4xl sm:text-5xl font-bold font-headline text-primary-foreground flex items-center justify-center">
        <AlchematrixIcon />
        <span>Alchematrix</span>
      </h1>
      <p className="text-muted-foreground mt-1">A Sudoku-like game with a chemical twist.</p>
    </header>
  );
}
