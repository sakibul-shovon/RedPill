import React, { useState, useEffect } from 'react';

export default function TypewriterEffect({ text, onComplete }) {
  const [displayedText, setDisplayedText] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    if (!text) return;
    let isMounted = true;

    setIsTyping(true);
    setDisplayedText('');
    setCurrentIndex(0);

    const timer = setInterval(() => {
      if (!isMounted) return;

      setCurrentIndex(prevIndex => {
        if (prevIndex >= text.length) {
          clearInterval(timer);
          setIsTyping(false);
          onComplete?.();
          return prevIndex;
        }
        setDisplayedText(text.slice(0, prevIndex + 1));
        return prevIndex + 1;
      });
    }, 30);

    return () => {
      isMounted = false;
      clearInterval(timer);
      setIsTyping(false);
    };
  }, [text, onComplete]);

  return (
    <div className="relative inline">
      <span className="text-gray-700 dark:text-gray-200">{displayedText}</span>
      {isTyping && (
        <span className="inline-block w-0.5 h-5 -mb-0.5 bg-indigo-500 dark:bg-indigo-400 animate-[blink_1s_infinite]" />
      )}
    </div>
  );
}