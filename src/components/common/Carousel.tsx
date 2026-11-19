import React, { useRef, useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

interface CarouselProps {
  title: string;
  subtitle?: string;
  viewAllLink?: string;
  children: React.ReactNode;
  cardWidth?: number; // approx card width in px
}

export const Carousel: React.FC<CarouselProps> = ({
  title,
  subtitle,
  viewAllLink,
  children,
  cardWidth = 340,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const scrollLeftRef = useRef(0);

  const checkScroll = () => {
    if (!containerRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = containerRef.current;
    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, [children]);

  const scroll = (direction: 'left' | 'right') => {
    if (!containerRef.current) return;
    const gap = 16;
    const cardStep = cardWidth + gap;
    const clientWidth = containerRef.current.clientWidth;
    // Scroll by 2 cards on desktop, 1 card on mobile
    const numCards = clientWidth > 768 ? 2 : 1;
    const scrollAmount = cardStep * numCards;

    containerRef.current.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  // Mouse Drag-to-Scroll handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    isDraggingRef.current = true;
    startXRef.current = e.pageX - containerRef.current.offsetLeft;
    scrollLeftRef.current = containerRef.current.scrollLeft;
    containerRef.current.classList.remove('scroll-smooth');
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current || !containerRef.current) return;
    e.preventDefault();
    const x = e.pageX - containerRef.current.offsetLeft;
    const walk = (x - startXRef.current) * 1.5;
    containerRef.current.scrollLeft = scrollLeftRef.current - walk;
    checkScroll();
  };

  const handleMouseUpOrLeave = () => {
    if (!containerRef.current) return;
    isDraggingRef.current = false;
    containerRef.current.classList.add('scroll-smooth');
    checkScroll();
  };

  return (
    <section className="py-6 my-2">
      {/* Header with Title, Subtitle, and Carousel Controls */}
      <div className="flex items-end justify-between mb-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 font-heading tracking-tight">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              {subtitle}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          {viewAllLink && (
            <Link
              to={viewAllLink}
              className="text-xs sm:text-sm font-semibold text-plum-700 hover:text-plum-900 mr-2 hover:underline"
            >
              See all
            </Link>
          )}

          <button
            onClick={() => scroll('left')}
            disabled={!canScrollLeft}
            aria-label={`Scroll ${title} carousel left`}
            className={`w-9 h-9 rounded-full border border-surface-border flex items-center justify-center transition-all ${canScrollLeft
                ? 'bg-white hover:bg-plum-50 hover:border-plum-300 text-slate-700 shadow-sm cursor-pointer'
                : 'bg-slate-50 text-slate-300 border-slate-100 cursor-not-allowed'
              }`}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <button
            onClick={() => scroll('right')}
            disabled={!canScrollRight}
            aria-label={`Scroll ${title} carousel right`}
            className={`w-9 h-9 rounded-full border border-surface-border flex items-center justify-center transition-all ${canScrollRight
                ? 'bg-white hover:bg-plum-50 hover:border-plum-300 text-slate-700 shadow-sm cursor-pointer'
                : 'bg-slate-50 text-slate-300 border-slate-100 cursor-not-allowed'
              }`}
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Scrollable Track with Drag & Snap */}
      <div
        ref={containerRef}
        onScroll={checkScroll}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUpOrLeave}
        onMouseLeave={handleMouseUpOrLeave}
        className="flex gap-4 overflow-x-auto no-scrollbar pb-3 pt-1 -mx-4 px-4 sm:mx-0 sm:px-0 scroll-smooth snap-x snap-mandatory cursor-grab active:cursor-grabbing"
      >
        {children}
      </div>
    </section>
  );
};
