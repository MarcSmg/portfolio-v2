'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

interface BlurTextEffectProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
}

/** Splits a plain string into word/char spans, matching the original markup. */
const splitText = (text: string, counter: { n: number }): React.ReactNode => {
  const words = text.split(' ');
  return words.map((word, wi) => (
    <span key={`w-${counter.n++}`} className="inline-block whitespace-nowrap">
      {word.split('').map((char) => (
        <span key={`c-${counter.n++}`} className="char inline-block" style={{ opacity: 0 }}>{char}</span>
      ))}
      {wi < words.length - 1 && (
        <span key={`s-${counter.n++}`} className="char inline-block" style={{ opacity: 0 }}>&nbsp;</span>
      )}
    </span>
  ));
};

/** Walks the children tree, replacing every text node with animated char spans
 *  while preserving the surrounding layout (elements, classNames, nesting). */
const renderNodes = (node: React.ReactNode, counter: { n: number }): React.ReactNode => {
  if (typeof node === 'string' || typeof node === 'number') {
    return splitText(String(node), counter);
  }

  if (Array.isArray(node)) {
    return node.map((child, i) => (
      <React.Fragment key={`f-${i}`}>{renderNodes(child, counter)}</React.Fragment>
    ));
  }

  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return React.cloneElement(node, undefined, renderNodes(node.props.children, counter));
  }

  return node;
};

export const BlurTextEffect: React.FC<BlurTextEffectProps> = ({ children, className = '', delay = 0, duration = 0.1 }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const chars = el.querySelectorAll<HTMLSpanElement>('span.char');
    const tween = gsap.fromTo(chars, { opacity: 0, y: 8 }, {
      opacity: 1,
      y: 0,
      duration,
      ease: 'power2.out',
      stagger: 0.012,
      delay,
    });
    return () => { tween.kill(); };
  }, [children, delay, duration]);

  return (
    <div className={className} ref={containerRef}>
      {renderNodes(children, { n: 0 })}
    </div>
  );
};
