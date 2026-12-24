"use client";

import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import Link from "next/link";
import NextImage from "next/image";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Building,
  Home,
  Briefcase,
  Trees,
  LayoutDashboard,
} from "lucide-react";
import { useRef, useState, useEffect, useCallback } from "react";

const services = [
  {
    id: "plots",
    title: "Plots",
    icon: <Trees size={32} />,
    description: "Prime land for future growth.",
    href: "/services/plots",
    image:
      "https://res.cloudinary.com/dtmqv7oqq/image/upload/v1782719021/PLOT_oe0aaf.jpg",
  },
  {
    id: "farmhouse",
    title: "Farmhouses",
    icon: <Home size={32} />,
    description: "Serene country estates & managed farm plots.",
    href: "/services/farmhouse",
    image:
      "https://res.cloudinary.com/dtmqv7oqq/image/upload/v1782718966/Farmhouse_kypp7j.jpg",
  },
  {
    id: "townships",
    title: "Townships",
    icon: <LayoutDashboard size={32} />,
    description: "Planned communities for modern living.",
    href: "/services/township",
    image:
      "https://res.cloudinary.com/dtmqv7oqq/image/upload/v1782557955/TOWNSHIP_qf8nyk.jpg",
  },
  {
    id: "apartments",
    title: "Apartments",
    icon: <Building size={32} />,
    description: "Smart homes for urban lifestyles.",
    href: "/services/apartment",
    image: "/images/services/apartments.png",
  },
  {
    id: "duplex",
    title: "Duplexes",
    icon: <Home size={32} />,
    description: "Spacious homes with private comfort.",
    href: "/services/duplex",
    image:
      "https://res.cloudinary.com/dtmqv7oqq/image/upload/v1782718967/Duplex_cd1fra.jpg",
  },
  {
    id: "simplex",
    title: "Simplexes",
    icon: <MapPin size={32} />,
    description: "Elegant single-floor living.",
    href: "/services/simplex",
    image:
      "https://res.cloudinary.com/dtmqv7oqq/image/upload/v1782719021/Simplex_nfrotp.jpg",
  },
  {
    id: "commercial",
    title: "Commercial",
    icon: <Briefcase size={32} />,
    description: "Spaces built for business success.",
    href: "/services/commercial",
    image:
      "https://res.cloudinary.com/dtmqv7oqq/image/upload/v1782718967/Commercial_d1fivx.jpg",
  },
];

export default function ServicesScroller() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);
  const hasDraggedRef = useRef(false);
  const startXRef = useRef(0);
  const scrollLeftRef = useRef(0);

  const [isDragging, setIsDragging] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);

  const updateScrollState = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;

    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 8);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 8);

    // Determine closest card index for dot indicators
    const firstCard = el.querySelector<HTMLElement>("[data-service-card]");
    if (firstCard) {
      const style = window.getComputedStyle(el.firstElementChild as HTMLElement);
      const gap = parseFloat(style.columnGap || style.gap || "24") || 24;
      const step = firstCard.offsetWidth + gap;
      if (step > 0) {
        const idx = Math.round(scrollLeft / step);
        setActiveIndex(Math.max(0, Math.min(services.length - 1, idx)));
      }
    }
  }, []);

  useEffect(() => {
    updateScrollState();
    window.addEventListener("resize", updateScrollState);
    return () => window.removeEventListener("resize", updateScrollState);
  }, [updateScrollState]);

  const scrollByDirection = (direction: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;

    const firstCard = el.querySelector<HTMLElement>("[data-service-card]");
    const step = firstCard ? firstCard.offsetWidth + 32 : 352;

    el.scrollBy({
      left: direction === "left" ? -step : step,
      behavior: "smooth",
    });
  };

  const scrollToIndex = (index: number) => {
    const el = scrollRef.current;
    if (!el) return;

    const firstCard = el.querySelector<HTMLElement>("[data-service-card]");
    const track = el.firstElementChild as HTMLElement | null;
    const gap = track
      ? parseFloat(window.getComputedStyle(track).columnGap || "24") || 24
      : 24;
    const step = firstCard ? firstCard.offsetWidth + gap : 352;

    el.scrollTo({
      left: index * step,
      behavior: "smooth",
    });
  };

  // Mouse drag-to-scroll handlers for desktop friendliness
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (!el) return;
    isDraggingRef.current = true;
    hasDraggedRef.current = false;
    setIsDragging(true);
    startXRef.current = e.pageX - el.offsetLeft;
    scrollLeftRef.current = el.scrollLeft;
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || !scrollRef.current) return;
    const x = e.pageX - scrollRef.current.offsetLeft;
    const walk = x - startXRef.current;
    if (Math.abs(walk) > 6) {
      hasDraggedRef.current = true;
    }
    if (hasDraggedRef.current) {
      e.preventDefault();
      scrollRef.current.scrollLeft = scrollLeftRef.current - walk * 1.25;
    }
  };

  const stopDragging = () => {
    isDraggingRef.current = false;
    setIsDragging(false);
    // Reset hasDraggedRef shortly after click event fires
    setTimeout(() => {
      hasDraggedRef.current = false;
    }, 50);
  };

  return (
    <section className="relative w-full py-14 md:py-20 overflow-hidden bg-[#FDFCFB]">
      <div className="max-w-7xl mx-auto px-6 text-center mb-8 md:mb-10">
        {/* HEADING */}
        <motion.h2
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: false }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-clagio text-black tracking-wide overflow-hidden"
        >
          <span className="inline-block overflow-hidden">
            <motion.span
              initial={{ y: "100%" }}
              whileInView={{ y: "0%" }}
              viewport={{ once: false }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="inline-block"
            >
              THE OMVIK COLLECTION
            </motion.span>
          </span>
        </motion.h2>

        {/* PARAGRAPH */}
        <motion.p
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          transition={{ staggerChildren: 0.04 }}
          className="mt-4 text-black/60 text-base sm:text-lg max-w-3xl mx-auto leading-normal"
        >
          {`At OMVIK, every space is thoughtfully envisioned to reflect purpose and long-term value. From residential communities to commercial landmarks, our developments are designed to enhance lifestyles while offering enduring investment potential.`
            .split(" ")
            .map((word, i) => (
              <motion.span
                key={i}
                variants={{
                  hidden: { opacity: 0, y: 10 },
                  visible: { opacity: 1, y: 0 },
                }}
                transition={{ duration: 0.4 }}
                className="inline-block mr-1"
              >
                {word}
              </motion.span>
            ))}
        </motion.p>
      </div>

      {/* CONTROLS BAR */}
      <div className="max-w-7xl mx-auto px-6 mb-4 flex items-center justify-between gap-4">
        {/* Quick category pills on larger screens, counter on mobile */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
          {services.map((s, idx) => {
            const isActive = activeIndex === idx;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => scrollToIndex(idx)}
                className={`px-3.5 py-1.5 rounded-full text-xs uppercase tracking-wider font-medium whitespace-nowrap transition-all duration-300 cursor-pointer ${
                  isActive
                    ? "bg-[#1A1A1A] text-white shadow-sm"
                    : "bg-stone-100 text-stone-600 hover:bg-stone-200 hover:text-stone-900"
                }`}
              >
                {s.title}
              </button>
            );
          })}
        </div>

        {/* Left / Right Arrow Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => scrollByDirection("left")}
            disabled={!canScrollLeft}
            aria-label="Scroll services left"
            className={`w-11 h-11 rounded-full border flex items-center justify-center transition-all duration-300 ${
              canScrollLeft
                ? "border-stone-300 bg-white text-stone-900 hover:bg-[#1A1A1A] hover:text-white hover:border-[#1A1A1A] shadow-sm cursor-pointer"
                : "border-stone-200 bg-stone-50 text-stone-300 cursor-not-allowed"
            }`}
          >
            <ChevronLeft size={20} />
          </button>
          <button
            type="button"
            onClick={() => scrollByDirection("right")}
            disabled={!canScrollRight}
            aria-label="Scroll services right"
            className={`w-11 h-11 rounded-full border flex items-center justify-center transition-all duration-300 ${
              canScrollRight
                ? "border-stone-300 bg-white text-stone-900 hover:bg-[#1A1A1A] hover:text-white hover:border-[#1A1A1A] shadow-sm cursor-pointer"
                : "border-stone-200 bg-stone-50 text-stone-300 cursor-not-allowed"
            }`}
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      {/* MANUAL HORIZONTAL SCROLLER */}
      <div className="relative">
        <div
          ref={scrollRef}
          onScroll={updateScrollState}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={stopDragging}
          onMouseLeave={stopDragging}
          className={`overflow-x-auto no-scrollbar px-6 md:px-12 lg:px-20 py-6 select-none ${
            isDragging
              ? "cursor-grabbing snap-none"
              : "cursor-grab snap-x snap-mandatory scroll-smooth"
          }`}
        >
          <div className="flex gap-6 md:gap-8 w-max mx-auto">
            {services.map((service) => (
              <Card
                key={service.id}
                service={service}
                hasDraggedRef={hasDraggedRef}
              />
            ))}
          </div>
        </div>
      </div>

      {/* BOTTOM DOTS & HELPFUL HINT */}
      <div className="max-w-7xl mx-auto px-6 mt-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-xs uppercase tracking-[0.2em] text-stone-400">
          Swipe, drag, or use arrows to explore ({activeIndex + 1} / {services.length})
        </p>

        <div className="flex items-center gap-2" role="tablist" aria-label="Service slides">
          {services.map((service, idx) => (
            <button
              key={service.id}
              type="button"
              onClick={() => scrollToIndex(idx)}
              aria-label={`Go to ${service.title}`}
              aria-selected={activeIndex === idx}
              className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                activeIndex === idx
                  ? "w-8 bg-[#C5A059]"
                  : "w-2 bg-stone-300 hover:bg-stone-400"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function Card({
  service,
  hasDraggedRef,
}: {
  service: (typeof services)[0];
  hasDraggedRef: React.MutableRefObject<boolean>;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothX = useSpring(mouseX, { stiffness: 80, damping: 15 });
  const smoothY = useSpring(mouseY, { stiffness: 80, damping: 15 });

  const rotateX = useTransform(smoothY, [-150, 150], [8, -8]);
  const rotateY = useTransform(smoothX, [-150, 150], [-8, 8]);
  const imgX = useTransform(smoothX, [-150, 150], [-10, 10]);
  const imgY = useTransform(smoothY, [-150, 150], [-10, 10]);

  function handleMouseMove(e: React.MouseEvent) {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;

    mouseX.set(e.clientX - rect.left - rect.width / 2);
    mouseY.set(e.clientY - rect.top - rect.height / 2);
  }

  function handleLeave() {
    mouseX.set(0);
    mouseY.set(0);
  }

  function handleClick(e: React.MouseEvent) {
    if (hasDraggedRef.current) {
      e.preventDefault();
    }
  }

  return (
    <Link
      href={service.href}
      onClick={handleClick}
      draggable={false}
      data-service-card
      className="snap-start shrink-0 block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A059] rounded-3xl"
    >
      <motion.div
        ref={ref}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleLeave}
        style={{ rotateX, rotateY }}
        whileHover={{ scale: 1.04 }}
        transition={{ type: "spring", stiffness: 140, damping: 15 }}
        className="relative w-[280px] sm:w-[320px] h-[350px] sm:h-[390px] rounded-3xl overflow-hidden group shadow-md hover:shadow-xl transition-shadow duration-300"
      >
        {/* IMAGE */}
        <motion.div
          style={{
            translateX: imgX,
            translateY: imgY,
          }}
          className="absolute inset-0"
        >
          <NextImage
            src={service.image}
            alt={service.title}
            fill
            draggable={false}
            sizes="(max-width: 640px) 280px, 320px"
            className="object-cover scale-110 group-hover:scale-105 transition duration-[1400ms]"
          />
        </motion.div>

        {/* OVERLAY */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />

        {/* CONTENT */}
        <motion.div
          style={{
            translateX: useTransform(smoothX, [-100, 100], [-8, 8]),
            translateY: useTransform(smoothY, [-100, 100], [-8, 8]),
          }}
          className="relative z-10 h-full flex flex-col justify-end items-center text-center p-8"
        >
          <motion.div
            whileHover={{ scale: 1.2, rotate: 6 }}
            className="text-white mb-4"
          >
            {service.icon}
          </motion.div>

          {/* TITLE */}
          <h3 className="text-3xl text-white font-clagio mb-2 tracking-wide">
            {service.title}
          </h3>

          <p className="text-white/75 text-sm mt-2 mb-6">
            {service.description}
          </p>

          <div className="flex items-center text-xs tracking-[0.3em] uppercase text-white/70 group-hover:text-white transition-colors">
            Explore
            <ArrowRight
              className="ml-2 group-hover:translate-x-1.5 transition-transform duration-300"
              size={14}
            />
          </div>
        </motion.div>

        {/* BORDER GLOW */}
        <div className="absolute inset-0 rounded-3xl border border-white/15 pointer-events-none" />
      </motion.div>
    </Link>
  );
}
