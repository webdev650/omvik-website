"use client";

import { useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight, Plus, Minus, Star } from "lucide-react";

interface Testimonial {
  text: string;
  name: string;
  role: string;
  location: string;
  rating: number;
  highlight?: string;
}

interface FAQ {
  question: string;
  answer: string;
}

const testimonials: Testimonial[] = [
  {
    text: "Partnering with OMVIK transformed our ancestral land in Patia into a thriving premium commercial space. Their legal transparency, end to end execution, and timely joint venture returns exceeded all our expectations.",
    name: "Ramesh Patnaik",
    role: "Landowner",
    location: "Patia, Bhubaneswar",
    rating: 5,
    highlight: "Unlocked True Land Potential"
  },
  {
    text: "As an investor, transparency and regulatory compliance are non negotiable. OMVIK delivered flawless execution from clear legal documentation to high end project delivery. Absolutely reliable partners.",
    name: "Sunita Dash",
    role: "Real Estate Investor",
    location: "Bhubaneswar",
    rating: 5,
    highlight: "Unmatched Professionalism & Trust"
  },
  {
    text: "OMVIK handled every aspect of development, architectural planning, approvals, and quality construction without any upfront cost to us. They truly respect the landowner's long term interest.",
    name: "Anil Kumar Mohanty",
    role: "Property Owner",
    location: "Cuttack",
    rating: 5,
    highlight: "Hassle Free Joint Venture"
  },
  {
    text: "They truly understand the heritage of our family estate. Their development vision seamlessly combined modern architectural excellence with maximum market valuation while keeping legalities crystal clear.",
    name: "Dr. Soumya Mishra",
    role: "Estate Owner",
    location: "Puri Road, Odisha",
    rating: 5,
    highlight: "Preserved Value & Premium Growth"
  },
  {
    text: "Managing property development from overseas used to be stressful. OMVIK’s digitized reporting, transparent legal agreements, and regular video updates gave me 100% peace of mind from Singapore.",
    name: "Vikram Singh",
    role: "NRI Investor",
    location: "Singapore / Odisha",
    rating: 5,
    highlight: "Seamless Remote Partnership"
  },
  {
    text: "OMVIK's strategic location planning and high grade construction quality turned our underutilized commercial parcel into a landmark destination with exceptional, recurring yields.",
    name: "Anita Rao",
    role: "Commercial Partner",
    location: "Jaydev Vihar",
    rating: 5,
    highlight: "Maximised Market Yields"
  },
  {
    text: "From day one, the revenue sharing model and construction milestones were explicitly documented and strictly followed. OMVIK is easily the most trustworthy land developer in Odisha.",
    name: "Rajesh Sahu",
    role: "Agricultural Landowner",
    location: "Khandagiri",
    rating: 5,
    highlight: "Transparent & Ethical Dealings"
  },
  {
    text: "Their legal and regulatory team navigated complex municipal and title approvals effortlessly. We did not face a single administrative obstacle during the entire development lifecycle.",
    name: "Niharika Pradhan",
    role: "Business Owner",
    location: "Infocity Corridor",
    rating: 5,
    highlight: "Effortless Clearances & Approvals"
  },
];

const faqs: FAQ[] = [
  {
    question: "What types of land does OMVIK partner with?",
    answer: "OMVIK works with a wide range of land parcels including agricultural land, ancestral estates, urban plots, and commercial land across Odisha. Whether your land is in the heart of Bhubaneswar or in a developing corridor, we evaluate its potential and tailor a development strategy to maximise its value.",
  },
  {
    question: "How does the joint venture process work?",
    answer: "Our joint venture model is simple and landowner friendly. Once we assess your land, we structure a legally sound partnership agreement that clearly defines revenue sharing, development timelines, and each party's responsibilities. You retain ownership throughout the process while we handle all planning, construction, and marketing.",
  },
  {
    question: "Is there any upfront cost for landowners?",
    answer: "No. Landowners do not bear any development cost. OMVIK invests the capital required for design, approvals, construction, and sales. Your contribution is the land itself, we handle everything else and share returns upon project completion.",
  },
  {
    question: "How long does a typical development project take?",
    answer: "Project timelines vary based on land size, type, and regulatory approvals. Residential plotted developments typically take 12 to 24 months, while larger mixed use or commercial projects may take 24 to 48 months. We provide a transparent timeline at the outset and keep you updated at every milestone.",
  },
  {
    question: "How are profits shared between OMVIK and the landowner?",
    answer: "Profit-sharing ratios are negotiated based on land location, size, and market potential. We ensure the agreement is fair, legally documented, and registered. Our goal is a mutually rewarding partnership, and our track record reflects the returns we have delivered to our landowner partners.",
  },
  {
    question: "Can NRIs or landowners outside Odisha partner with OMVIK?",
    answer: "Absolutely. We work with NRIs and landowners across India and abroad. All documentation, approvals, and communication can be managed digitally and through authorised representatives. We ensure full compliance with FEMA and other applicable regulations for NRI partnerships.",
  },
  {
    question: "How does OMVIK ensure legal transparency?",
    answer: "Every agreement is drafted by qualified legal professionals, duly stamped, and registered with relevant authorities. We conduct a thorough title due diligence before entering any partnership, and landowners receive clear documentation of all approvals, encumbrances, and transactions at every stage.",
  },
];

export default function Testimonials() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [animKey, setAnimKey] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const goTo = useCallback((index: number) => {
    setCurrentIndex(((index % testimonials.length) + testimonials.length) % testimonials.length);
    setAnimKey((k) => k + 1);
  }, []);

  const nextSlide = useCallback(() => goTo(currentIndex + 1), [currentIndex, goTo]);
  const prevSlide = () => goTo(currentIndex - 1);

  useEffect(() => {
    if (isHovered) return;
    const timer = setInterval(nextSlide, 4500);
    return () => clearInterval(timer);
  }, [nextSlide, isHovered]);

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  return (
    <>
      {/* ── Testimonials ─────────────────────────────────────── */}
      <section className="w-full py-10 md:py-14" style={{ background: "#F9F6F1" }}>
        <div className="max-w-4xl mx-auto px-6">

          {/* Header */}
          <div className="text-center mb-8">
            <p
              className="font-poppins text-[11px] uppercase tracking-[0.18em] mb-2"
              style={{ color: "#B8916A" }}
            >
              Client Testimonials
            </p>
            <h2
              className="font-playfair text-2xl sm:text-3xl md:text-4xl font-normal"
              style={{ color: "#1C1812" }}
            >
              Voices of{" "}
              <span className="italic" style={{ color: "#C5A059" }}>
                Trust
              </span>
            </h2>
            <div
              className="w-10 h-px mx-auto mt-3"
              style={{ background: "#C5A059", opacity: 0.5 }}
            />
          </div>

          {/* Card */}
          <div className="relative max-w-2xl mx-auto">
            <div
              key={animKey}
              className="relative bg-white rounded-2xl px-6 sm:px-10 py-7 md:py-8 text-center transition-shadow duration-300 hover:shadow-md"
              style={{ border: "1px solid rgba(197,160,89,0.18)", animation: "fadeUp 0.45s ease both" }}
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
            >
              <span
                className="font-playfair absolute top-1 left-5 leading-none select-none pointer-events-none"
                style={{ fontSize: 64, color: "#C5A059", opacity: 0.14 }}
              >
                &ldquo;
              </span>

              {/* Star Rating */}
              <div className="flex items-center justify-center gap-1 mb-2.5 relative z-10">
                {Array.from({ length: testimonials[currentIndex].rating || 5 }).map((_, i) => (
                  <Star key={i} size={13} fill="#C5A059" color="#C5A059" />
                ))}
              </div>

              {/* Highlight Tag line */}
              {testimonials[currentIndex].highlight && (
                <p
                  className="font-poppins text-[11px] font-semibold uppercase tracking-wider mb-2.5"
                  style={{ color: "#C5A059" }}
                >
                  &ldquo;{testimonials[currentIndex].highlight}&rdquo;
                </p>
              )}

              <p
                className="font-playfair italic text-base sm:text-lg leading-relaxed mb-5 relative z-10"
                style={{ color: "#2C2418" }}
              >
                {testimonials[currentIndex].text}
              </p>

              <div className="w-6 h-px mx-auto mb-3" style={{ background: "#C5A059" }} />
              <p
                className="font-poppins font-semibold text-xs sm:text-sm tracking-wide mb-0.5"
                style={{ color: "#1C1812" }}
              >
                {testimonials[currentIndex].name}
              </p>
              <p
                className="font-poppins text-[10px] uppercase tracking-widest"
                style={{ color: "#B8916A" }}
              >
                {testimonials[currentIndex].role} • {testimonials[currentIndex].location}
              </p>
            </div>

            {/* Navigation */}
            <div className="flex items-center justify-center gap-4 mt-5">
              <button
                onClick={prevSlide}
                aria-label="Previous"
                suppressHydrationWarning
                className="w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer"
                style={{ border: "1px solid rgba(197,160,89,0.35)", color: "#C5A059", background: "transparent" }}
                onMouseEnter={(e) => { const b = e.currentTarget as HTMLButtonElement; b.style.background = "#C5A059"; b.style.color = "#fff"; }}
                onMouseLeave={(e) => { const b = e.currentTarget as HTMLButtonElement; b.style.background = "transparent"; b.style.color = "#C5A059"; }}
              >
                <ChevronLeft size={14} strokeWidth={2} />
              </button>

              <div className="flex items-center gap-1.5">
                {testimonials.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => goTo(i)}
                    aria-label={`Slide ${i + 1}`}
                    suppressHydrationWarning
                    className="rounded-full transition-all duration-300"
                    style={{
                      height: 4,
                      width: i === currentIndex ? 18 : 4,
                      background: i === currentIndex ? "#C5A059" : "#D9CEBD",
                      border: "none",
                      cursor: "pointer",
                      padding: 0,
                    }}
                  />
                ))}
              </div>

              <button
                onClick={nextSlide}
                aria-label="Next"
                suppressHydrationWarning
                className="w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer"
                style={{ border: "1px solid rgba(197,160,89,0.35)", color: "#C5A059", background: "transparent" }}
                onMouseEnter={(e) => { const b = e.currentTarget as HTMLButtonElement; b.style.background = "#C5A059"; b.style.color = "#fff"; }}
                onMouseLeave={(e) => { const b = e.currentTarget as HTMLButtonElement; b.style.background = "transparent"; b.style.color = "#C5A059"; }}
              >
                <ChevronRight size={14} strokeWidth={2} />
              </button>
            </div>
          </div>

          {/* Name strip */}
          <div
            className="hidden md:grid mt-8"
            style={{
              gridTemplateColumns: `repeat(${testimonials.length}, 1fr)`,
              borderTop: "1px solid rgba(197,160,89,0.12)",
              borderBottom: "1px solid rgba(197,160,89,0.12)",
            }}
          >
            {testimonials.map((t, i) => (
              <button
                key={i}
                onClick={() => goTo(i)}
                className="py-3 px-2 text-center transition-colors duration-200 cursor-pointer"
                style={{
                  background: i === currentIndex ? "rgba(197,160,89,0.06)" : "transparent",
                  borderRight: i < testimonials.length - 1 ? "1px solid rgba(197,160,89,0.12)" : "none",
                  outline: "none",
                }}
              >
                <p className="font-poppins font-semibold text-[11px] mb-0.5" style={{ color: "#1C1812" }}>
                  {t.name.split(" ")[0]}
                </p>
                <p className="font-poppins text-[9px] uppercase tracking-wider" style={{ color: "#B8916A" }}>
                  {t.role.split(",")[0]}
                </p>
                <div
                  className="w-1 h-1 rounded-full mx-auto mt-1 transition-opacity duration-200"
                  style={{ background: "#C5A059", opacity: i === currentIndex ? 1 : 0 }}
                />
              </button>
            ))}
          </div>
        </div>

        <style jsx>{`
          @keyframes fadeUp {
            from { opacity: 0; transform: translateY(14px); }
            to   { opacity: 1; transform: translateY(0); }
          }
          @keyframes faqOpen {
            from { opacity: 0; transform: translateY(-6px); }
            to   { opacity: 1; transform: translateY(0); }
          }
        `}</style>
      </section>

      {/* ── FAQ ──────────────────────────────────────────────── */}
      <section className="w-full py-12 md:py-16" style={{ background: "#FFFFFF" }}>
        <div className="max-w-3xl mx-auto px-6">

          {/* Header */}
          <div className="text-center mb-10">
            <p
              className="font-poppins text-xs uppercase tracking-[0.18em] mb-3"
              style={{ color: "#B8916A" }}
            >
              Got Questions?
            </p>
            <h2
              className="font-playfair text-3xl md:text-4xl font-normal"
              style={{ color: "#1C1812" }}
            >
              Frequently Asked{" "}
              <span className="italic" style={{ color: "#C5A059" }}>
                Questions
              </span>
            </h2>
            <div
              className="w-12 h-px mx-auto mt-4"
              style={{ background: "#C5A059", opacity: 0.5 }}
            />
          </div>

          {/* Accordion */}
          <div className="flex flex-col gap-2.5">
            {faqs.map((faq, i) => (
              <div
                key={i}
                className="rounded-xl overflow-hidden transition-all duration-300"
                style={{
                  border: openFaq === i
                    ? "1px solid rgba(197,160,89,0.45)"
                    : "1px solid rgba(197,160,89,0.18)",
                  background: openFaq === i ? "rgba(197,160,89,0.04)" : "#FFFFFF",
                }}
              >
                {/* Question row */}
                <button
                  onClick={() => toggleFaq(i)}
                  className="w-full flex items-center justify-between gap-4 text-center px-6 py-4 transition-colors duration-200"
                  style={{ background: "transparent", outline: "none" }}
                >
                  <span
                    className="font-poppins font-semibold text-[15px] leading-snug"
                    style={{ color: "#1C1812" }}
                  >
                    {faq.question}
                  </span>
                  <span
                    className="flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center transition-all duration-300"
                    style={{
                      background: openFaq === i ? "#C5A059" : "transparent",
                      border: openFaq === i ? "1px solid #C5A059" : "1px solid rgba(197,160,89,0.35)",
                      color: openFaq === i ? "#FFFFFF" : "#C5A059",
                    }}
                  >
                    {openFaq === i
                      ? <Minus size={13} strokeWidth={2.5} />
                      : <Plus size={13} strokeWidth={2.5} />
                    }
                  </span>
                </button>

                {/* Answer */}
                {openFaq === i && (
                  <div
                    className="px-6 pb-5"
                    style={{ animation: "faqOpen 0.3s ease both" }}
                  >
                    <div
                      className="w-8 h-px mb-3 mx-auto"
                      style={{ background: "#C5A059", opacity: 0.4 }}
                    />
                    <p
                      className="font-poppins text-sm leading-normal text-center"
                      style={{ color: "#4A3F32" }}
                    >
                      {faq.answer}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Bottom CTA */}
          <div className="text-center mt-10">
            <p
              className="font-poppins text-sm mb-5"
              style={{ color: "#7A6A58" }}
            >
              Still have questions? We&rsquo;re happy to help.
            </p>
            <a
              href="/contact"
              className="inline-block font-poppins text-xs uppercase tracking-[0.18em] px-8 py-3 rounded-full transition-all duration-300"
              style={{
                border: "1px solid #C5A059",
                color: "#C5A059",
                background: "transparent",
                textDecoration: "none",
              }}
              onMouseEnter={(e) => {
                const el = e.currentTarget as HTMLAnchorElement;
                el.style.background = "#C5A059";
                el.style.color = "#FFFFFF";
              }}
              onMouseLeave={(e) => {
                const el = e.currentTarget as HTMLAnchorElement;
                el.style.background = "transparent";
                el.style.color = "#C5A059";
              }}
            >
              Contact Us
            </a>
          </div>
        </div>
      </section>
    </>
  );
}