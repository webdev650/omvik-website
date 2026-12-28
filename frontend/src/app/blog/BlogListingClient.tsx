"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { CalendarDays, RotateCcw } from "lucide-react";
import { BLOG_CATEGORIES, getBlogsByCategory, BlogPost } from "@/data/blogs";

interface MonthOption {
  key: string; // e.g. "2026-11"
  shortMonth: string; // e.g. "Nov"
  fullMonth: string; // e.g. "November"
  year: number;
  count: number;
}

function getMonthMeta(dateStr: string): {
  key: string;
  shortMonth: string;
  fullMonth: string;
  year: number;
} {
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) {
    return { key: "unknown", shortMonth: "—", fullMonth: "Unknown", year: 2026 };
  }
  const year = parsed.getFullYear();
  const monthIdx = parsed.getMonth();
  const key = `${year}-${String(monthIdx + 1).padStart(2, "0")}`;
  const shortMonth = parsed.toLocaleString("en-US", { month: "short" });
  const fullMonth = parsed.toLocaleString("en-US", { month: "long" });
  return { key, shortMonth, fullMonth, year };
}

export default function BlogListingClient() {
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [activeMonth, setActiveMonth] = useState<string>("All");

  const allSortedBlogs: BlogPost[] = useMemo(
    () => getBlogsByCategory("All"),
    []
  );

  // Build calendar-style month options sorted newest first
  const monthOptions: MonthOption[] = useMemo(() => {
    const map = new Map<string, MonthOption>();
    for (const blog of allSortedBlogs) {
      const meta = getMonthMeta(blog.date);
      const existing = map.get(meta.key);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(meta.key, {
          ...meta,
          count: 1,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => b.key.localeCompare(a.key));
  }, [allSortedBlogs]);

  // Filter by both category and selected calendar month
  const filteredBlogs: BlogPost[] = useMemo(() => {
    const byCategory = getBlogsByCategory(activeCategory);
    if (activeMonth === "All") return byCategory;
    return byCategory.filter(
      (blog) => getMonthMeta(blog.date).key === activeMonth
    );
  }, [activeCategory, activeMonth]);

  // Count how many posts exist per category within the currently selected month
  const categoryCountsInMonth = useMemo(() => {
    const base =
      activeMonth === "All"
        ? allSortedBlogs
        : allSortedBlogs.filter(
            (b) => getMonthMeta(b.date).key === activeMonth
          );
    const counts: Record<string, number> = { All: base.length };
    for (const blog of base) {
      const key = blog.category.toLowerCase();
      counts[key] = (counts[key] || 0) + 1;
    }
    return counts;
  }, [allSortedBlogs, activeMonth]);

  const activeMonthObj = monthOptions.find((m) => m.key === activeMonth);
  const sectionHeading = activeMonthObj
    ? `${activeMonthObj.fullMonth} ${activeMonthObj.year} • ${activeCategory}`
    : activeCategory;

  const postCountText = `${filteredBlogs.length} ${
    filteredBlogs.length === 1 ? "POST" : "POSTS"
  }`;

  return (
    <div className="min-h-screen bg-[#fbfaf8] text-stone-900 pt-28 pb-24 font-sans">
      {/* ── HERO BANNER ── */}
      <section className="px-6 md:px-12 max-w-7xl mx-auto pt-8 pb-10 text-center">
        <span className="inline-block text-[#e8692b] font-medium text-xs sm:text-sm tracking-[0.3em] uppercase mb-4 bg-[#e8692b]/10 px-4 py-1.5 rounded-full">
          OMVIK Realcon Insights
        </span>
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-light uppercase tracking-[0.25em] text-stone-900 mb-5">
          Blog
        </h1>
        <p className="text-stone-600 font-light text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
          Stay informed with expert property guides, Bhubaneswar locality analysis, market trends, and company updates.
        </p>
      </section>

      {/* ── STICKY CATEGORY FILTER BAR ── */}
      <div className="sticky top-[70px] z-30 bg-[#fbfaf8]/95 backdrop-blur-md border-y border-stone-200/80 py-3.5 px-6 md:px-12 transition-all">
        <div className="max-w-7xl mx-auto flex items-center justify-start sm:justify-center gap-2.5 overflow-x-auto no-scrollbar pb-1 pt-1">
          {BLOG_CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.name;
            const count =
              cat.name === "All"
                ? categoryCountsInMonth["All"] ?? 0
                : categoryCountsInMonth[cat.name.toLowerCase()] ?? 0;

            return (
              <button
                key={cat.name}
                type="button"
                onClick={() => setActiveCategory(cat.name)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-medium tracking-wide transition-all duration-300 whitespace-nowrap cursor-pointer focus-visible:ring-2 focus-visible:ring-[#e8692b] focus-visible:outline-none ${
                  isActive
                    ? "bg-[#e8692b] text-white shadow-md shadow-[#e8692b]/30 scale-[1.02]"
                    : "bg-white text-stone-700 border border-stone-200/90 hover:border-[#e8692b]/50 hover:text-[#e8692b] hover:bg-stone-50"
                }`}
                aria-pressed={isActive}
              >
                <span>{cat.icon}</span>
                <span>{cat.name}</span>
                <span
                  className={`text-[11px] px-1.5 py-0.5 rounded-full ${
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-stone-100 text-stone-500"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── CONTENT CONTAINER ── */}
      <main className="px-6 md:px-12 max-w-7xl mx-auto pt-8">
        {/* ── CALENDAR-STYLE MONTHLY ARCHIVE PICKER ── */}
        <section
          aria-label="Monthly Blog Calendar"
          className="mb-10 bg-white rounded-2xl border border-stone-200/80 p-5 sm:p-6 shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#e8692b]/10 text-[#e8692b] flex items-center justify-center">
                <CalendarDays size={18} />
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-semibold uppercase tracking-[0.15em] text-stone-900">
                  Monthly Blog Calendar
                </h2>
                <p className="text-xs text-stone-500">
                  Select a month to view all blogs published in that month, then filter by category.
                </p>
              </div>
            </div>

            {(activeMonth !== "All" || activeCategory !== "All") && (
              <button
                type="button"
                onClick={() => {
                  setActiveMonth("All");
                  setActiveCategory("All");
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-600 hover:text-[#e8692b] px-3 py-1.5 rounded-full border border-stone-200 hover:border-[#e8692b]/40 transition-colors cursor-pointer"
              >
                <RotateCcw size={13} />
                <span>Reset Filters</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
            {/* All Months Tile */}
            <button
              type="button"
              onClick={() => setActiveMonth("All")}
              className={`group rounded-xl border text-left overflow-hidden transition-all duration-200 cursor-pointer ${
                activeMonth === "All"
                  ? "border-[#e8692b] ring-2 ring-[#e8692b]/20 bg-[#e8692b]/5"
                  : "border-stone-200 bg-stone-50/60 hover:border-[#e8692b]/50 hover:bg-white"
              }`}
            >
              <div
                className={`px-3 py-1 text-[10px] font-semibold uppercase tracking-widest ${
                  activeMonth === "All"
                    ? "bg-[#e8692b] text-white"
                    : "bg-stone-200/70 text-stone-600 group-hover:bg-[#e8692b]/15 group-hover:text-[#e8692b]"
                }`}
              >
                All Time
              </div>
              <div className="p-3">
                <div className="text-sm font-semibold text-stone-900">
                  All Months
                </div>
                <div className="text-xs text-stone-500 mt-0.5">
                  {allSortedBlogs.length}{" "}
                  {allSortedBlogs.length === 1 ? "post" : "posts"}
                </div>
              </div>
            </button>

            {/* Individual Month Calendar Tiles */}
            {monthOptions.map((m) => {
              const isSelected = activeMonth === m.key;
              return (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => setActiveMonth(m.key)}
                  className={`group rounded-xl border text-left overflow-hidden transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? "border-[#e8692b] ring-2 ring-[#e8692b]/20 bg-[#e8692b]/5"
                      : "border-stone-200 bg-white hover:border-[#e8692b]/50 hover:shadow-sm"
                  }`}
                >
                  <div
                    className={`px-3 py-1 text-[10px] font-semibold uppercase tracking-widest flex items-center justify-between ${
                      isSelected
                        ? "bg-[#e8692b] text-white"
                        : "bg-stone-100 text-stone-600 group-hover:bg-[#e8692b]/15 group-hover:text-[#e8692b]"
                    }`}
                  >
                    <span>{m.year}</span>
                    <span>📅</span>
                  </div>
                  <div className="p-3">
                    <div className="text-sm font-semibold text-stone-900">
                      {m.fullMonth}
                    </div>
                    <div className="text-xs text-stone-500 mt-0.5">
                      {m.count} {m.count === 1 ? "blog" : "blogs"}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Category + Month Header & Count */}
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-stone-200 pb-4 mb-10">
          <h2 className="text-2xl sm:text-3xl font-light uppercase tracking-[0.2em] text-stone-900">
            {sectionHeading}
          </h2>
          <span className="text-xs sm:text-sm font-medium tracking-widest text-[#e8692b] uppercase bg-[#e8692b]/10 px-3 py-1 rounded-full self-start sm:self-auto">
            {postCountText}
          </span>
        </div>

        {/* Responsive Grid */}
        {filteredBlogs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredBlogs.map((blog) => (
              <article
                key={blog.slug}
                className="group bg-white rounded-2xl border border-stone-200/70 overflow-hidden shadow-sm hover:shadow-xl hover:shadow-stone-200/80 hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  {/* Main Cover Image (16:10 ratio) */}
                  <Link
                    href={`/blog/${blog.slug}`}
                    className="block relative aspect-[16/10] overflow-hidden bg-stone-100 focus-visible:ring-2 focus-visible:ring-[#e8692b] focus-visible:outline-none"
                    tabIndex={0}
                  >
                    <Image
                      src={blog.coverImage}
                      alt={blog.title}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                    <div className="absolute top-4 left-4">
                      <span className="bg-white/90 backdrop-blur-md text-[#e8692b] font-semibold text-[11px] uppercase tracking-wider px-3 py-1 rounded-full border border-stone-200/50 shadow-sm">
                        {blog.category}
                      </span>
                    </div>
                  </Link>

                  {/* Card Content */}
                  <div className="p-6">
                    <div className="flex items-center gap-3 text-xs text-stone-400 font-medium mb-3">
                      <span>{blog.date}</span>
                      {blog.readTime && (
                        <>
                          <span>•</span>
                          <span>{blog.readTime}</span>
                        </>
                      )}
                    </div>

                    <h3 className="text-xl font-medium text-stone-900 group-hover:text-[#e8692b] transition-colors leading-snug mb-3">
                      <Link href={`/blog/${blog.slug}`}>{blog.title}</Link>
                    </h3>

                    <p className="text-stone-600 text-sm leading-relaxed line-clamp-2 mb-6">
                      {blog.excerpt}
                    </p>
                  </div>
                </div>

                {/* Footer Button */}
                <div className="px-6 pb-6 pt-0">
                  <Link
                    href={`/blog/${blog.slug}`}
                    className="inline-flex items-center gap-2 bg-[#e8692b] hover:bg-[#d5581b] text-white text-xs font-semibold uppercase tracking-wider px-6 py-2.5 rounded-full transition-all duration-300 shadow-sm hover:shadow-md hover:shadow-[#e8692b]/30 group-hover:translate-x-1 focus-visible:ring-2 focus-visible:ring-[#e8692b] focus-visible:ring-offset-2 focus-visible:outline-none"
                  >
                    <span>READ MORE</span>
                    <span className="text-sm">→</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="border-2 border-dashed border-stone-300 bg-white rounded-3xl p-12 text-center max-w-lg mx-auto my-12 shadow-sm">
            <div className="text-5xl mb-4">📅</div>
            <h3 className="text-xl font-light uppercase tracking-widest text-stone-900 mb-2">
              NO POSTS FOUND
            </h3>
            <p className="text-stone-500 text-sm leading-relaxed mb-6">
              No blogs found in{" "}
              <span className="font-semibold text-stone-700">
                {activeCategory}
              </span>
              {activeMonthObj
                ? ` for ${activeMonthObj.fullMonth} ${activeMonthObj.year}`
                : ""}
              .
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveMonth("All");
                setActiveCategory("All");
              }}
              className="inline-flex items-center gap-2 bg-[#e8692b] hover:bg-[#d5581b] text-white text-xs font-semibold uppercase tracking-wider px-6 py-2.5 rounded-full transition-all cursor-pointer"
            >
              Show All Blogs
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
