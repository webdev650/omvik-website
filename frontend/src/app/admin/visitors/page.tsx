"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Loader2,
  Users,
  Repeat,
  Building2,
  FileText,
  Smartphone,
  Monitor,
  Tablet,
  Search,
  CheckCircle2,
} from "lucide-react";
import api from "@/utils/api";
import { toast } from "react-hot-toast";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface VisitorRecord {
  _id: string;
  visitorId: string;
  firstVisitIST: string;
  lastVisitIST: string;
  visitCount: number;
  pagesVisited: string[];
  projectsViewed: string[];
  deviceType: "mobile" | "desktop" | "tablet";
  trafficSource: string;
  enquirySubmitted: boolean;
  siteVisitBooked: boolean;
}

interface VisitorReport {
  summary: {
    totalVisitors: number;
    repeatVisitors: number;
    totalVisits: number;
    enquiriesCount: number;
    siteVisitsCount: number;
  };
  popularProjects: { name: string; count: number }[];
  pageVisits: { path: string; count: number }[];
  deviceBreakdown: { mobile: number; desktop: number; tablet: number };
  trafficSources: { source: string; count: number }[];
  recentVisitors: VisitorRecord[];
}

interface ApiError {
  response?: {
    data?: { message?: string };
    status?: number;
  };
}

export default function AdminVisitorsPage() {
  const [report, setReport] = useState<VisitorReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const router = useRouter();

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const { data } = await api.get("/visitors/report");
        setReport(data);
      } catch (error: unknown) {
        const apiError = error as ApiError;
        toast.error(
          apiError.response?.data?.message || "Failed to fetch visitor report"
        );
        if (apiError.response?.status === 401) {
          router.push("/login");
        }
      } finally {
        setLoading(false);
      }
    };

    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
    } else {
      fetchReport();
    }
  }, [router]);

  const filteredVisitors = (report?.recentVisitors || []).filter((v) => {
    const q = searchTerm.toLowerCase();
    return (
      v.visitorId.toLowerCase().includes(q) ||
      v.trafficSource.toLowerCase().includes(q) ||
      v.deviceType.toLowerCase().includes(q) ||
      (v.projectsViewed || []).some((p) => p.toLowerCase().includes(q)) ||
      (v.pagesVisited || []).some((p) => p.toLowerCase().includes(q))
    );
  });

  return (
    <main className="w-full min-h-screen bg-[#FDFCFB]">
      <div className="pt-24 sm:pt-32 md:pt-40 lg:pt-48 pb-20 sm:pb-24 px-6 max-w-7xl mx-auto relative z-10">
        {/* Header & Admin Tabs */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-12 gap-6">
          <div>
            <div className="flex items-center gap-6 mb-6 border-b border-black/5 pb-2 overflow-x-auto">
              <Link
                href="/admin/leads"
                className="text-black/40 hover:text-black font-clagio font-medium tracking-wider text-sm transition-colors whitespace-nowrap"
              >
                GENERAL LEADS
              </Link>
              <Link
                href="/admin/properties"
                className="text-black/40 hover:text-black font-clagio font-medium tracking-wider text-sm transition-colors whitespace-nowrap"
              >
                PROPERTY REGISTRATIONS
              </Link>
              <Link
                href="/admin/visitors"
                className="text-black font-clagio font-medium tracking-wider text-sm border-b-2 border-black pb-2 -mb-[3px] whitespace-nowrap"
              >
                VISITOR REPORT
              </Link>
            </div>
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-3xl sm:text-4xl md:text-5xl font-clagio font-medium text-black tracking-[0.02em] leading-tight"
            >
              Visitor Analytics
            </motion.h1>
            <p className="text-black/50 mt-2 font-light">
              Privacy-conscious visitor insights synced with Website_Visitors (IST).
            </p>
          </div>

          <div className="relative w-full md:w-80">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-black/30"
              size={18}
            />
            <input
              type="text"
              placeholder="Search visitor, project, source..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-black/5 border border-black/10 rounded-xl py-3 pl-12 pr-4 outline-none focus:border-black/30 focus:bg-white transition-all text-sm font-light text-black placeholder:text-black/30"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-32">
            <Loader2 className="animate-spin text-black/40" size={40} />
          </div>
        ) : !report ? (
          <div className="glass-panel p-16 rounded-[2rem] text-center border border-black/5">
            <p className="text-black/40 font-light text-lg">
              Unable to load visitor report.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {/* KPI Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="glass-panel p-6 rounded-2xl border border-black/5">
                <div className="flex items-center justify-between text-black/50 mb-2">
                  <span className="text-xs uppercase tracking-widest">
                    Total Visitors
                  </span>
                  <Users size={18} className="text-[#C5A059]" />
                </div>
                <p className="text-3xl font-clagio text-black font-semibold">
                  {report.summary.totalVisitors}
                </p>
                <p className="text-xs text-black/45 mt-1">
                  {report.summary.totalVisits} total sessions
                </p>
              </div>

              <div className="glass-panel p-6 rounded-2xl border border-black/5">
                <div className="flex items-center justify-between text-black/50 mb-2">
                  <span className="text-xs uppercase tracking-widest">
                    Repeat Visitors
                  </span>
                  <Repeat size={18} className="text-[#C5A059]" />
                </div>
                <p className="text-3xl font-clagio text-black font-semibold">
                  {report.summary.repeatVisitors}
                </p>
                <p className="text-xs text-black/45 mt-1">
                  {report.summary.totalVisitors > 0
                    ? `${Math.round(
                        (report.summary.repeatVisitors /
                          report.summary.totalVisitors) *
                          100
                      )}% return rate`
                    : "0% return rate"}
                </p>
              </div>

              <div className="glass-panel p-6 rounded-2xl border border-black/5">
                <div className="flex items-center justify-between text-black/50 mb-2">
                  <span className="text-xs uppercase tracking-widest">
                    Enquiries Linked
                  </span>
                  <CheckCircle2 size={18} className="text-emerald-600" />
                </div>
                <p className="text-3xl font-clagio text-black font-semibold">
                  {report.summary.enquiriesCount}
                </p>
                <p className="text-xs text-black/45 mt-1">
                  {report.summary.siteVisitsCount} site visit bookings
                </p>
              </div>

              <div className="glass-panel p-6 rounded-2xl border border-black/5">
                <div className="flex items-center justify-between text-black/50 mb-2">
                  <span className="text-xs uppercase tracking-widest">
                    Devices
                  </span>
                  <Smartphone size={18} className="text-[#C5A059]" />
                </div>
                <div className="flex items-center gap-4 text-xs text-black/70 mt-2">
                  <span className="flex items-center gap-1">
                    <Smartphone size={14} /> {report.deviceBreakdown.mobile}
                  </span>
                  <span className="flex items-center gap-1">
                    <Monitor size={14} /> {report.deviceBreakdown.desktop}
                  </span>
                  <span className="flex items-center gap-1">
                    <Tablet size={14} /> {report.deviceBreakdown.tablet}
                  </span>
                </div>
                <p className="text-xs text-black/45 mt-2">
                  Top source: {report.trafficSources[0]?.source || "Direct"}
                </p>
              </div>
            </div>

            {/* Popular Projects & Page Visits */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="glass-panel p-6 rounded-2xl border border-black/5">
                <div className="flex items-center gap-2 mb-4">
                  <Building2 size={18} className="text-[#C5A059]" />
                  <h2 className="text-lg font-clagio font-medium text-black">
                    Popular Projects Viewed
                  </h2>
                </div>
                {report.popularProjects.length === 0 ? (
                  <p className="text-sm text-black/40 font-light">
                    No project views recorded yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {report.popularProjects.map((proj) => (
                      <div
                        key={proj.name}
                        className="flex items-center justify-between text-sm border-b border-black/5 pb-2 last:border-none"
                      >
                        <span className="text-black/80 font-medium">
                          {proj.name}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#C5A059]/15 text-[#8a6a2c] text-xs font-semibold">
                          {proj.count} visitors
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="glass-panel p-6 rounded-2xl border border-black/5">
                <div className="flex items-center gap-2 mb-4">
                  <FileText size={18} className="text-[#C5A059]" />
                  <h2 className="text-lg font-clagio font-medium text-black">
                    Top Page Visits
                  </h2>
                </div>
                {report.pageVisits.length === 0 ? (
                  <p className="text-sm text-black/40 font-light">
                    No page visits recorded yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {report.pageVisits.map((pg) => (
                      <div
                        key={pg.path}
                        className="flex items-center justify-between text-sm border-b border-black/5 pb-2 last:border-none"
                      >
                        <span className="text-black/75 font-mono text-xs">
                          {pg.path}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-black/5 text-black/70 text-xs font-semibold">
                          {pg.count} visitors
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Recent Visitors Table */}
            <div className="glass-panel p-6 rounded-2xl border border-black/5 overflow-x-auto">
              <h2 className="text-lg font-clagio font-medium text-black mb-4">
                Recent Visitors ({filteredVisitors.length})
              </h2>
              {filteredVisitors.length === 0 ? (
                <p className="text-sm text-black/40 font-light py-6 text-center">
                  No visitor records match your search.
                </p>
              ) : (
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-black/10 text-[11px] uppercase tracking-wider text-black/50">
                      <th className="py-3 pr-4">Visitor ID</th>
                      <th className="py-3 pr-4">First Visit (IST)</th>
                      <th className="py-3 pr-4">Last Visit (IST)</th>
                      <th className="py-3 pr-4">Visits</th>
                      <th className="py-3 pr-4">Device / Source</th>
                      <th className="py-3 pr-4">Projects Viewed</th>
                      <th className="py-3 pr-4">Pages</th>
                      <th className="py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/5">
                    {filteredVisitors.map((v) => (
                      <tr key={v._id} className="hover:bg-black/[0.02]">
                        <td className="py-3 pr-4 font-mono text-xs text-black/70">
                          {v.visitorId.slice(0, 14)}…
                        </td>
                        <td className="py-3 pr-4 text-black/60 whitespace-nowrap">
                          {v.firstVisitIST}
                        </td>
                        <td className="py-3 pr-4 text-black/60 whitespace-nowrap">
                          {v.lastVisitIST}
                        </td>
                        <td className="py-3 pr-4 font-semibold text-black">
                          {v.visitCount}
                        </td>
                        <td className="py-3 pr-4 text-black/70 capitalize">
                          {v.deviceType} • {v.trafficSource}
                        </td>
                        <td className="py-3 pr-4 text-black/70">
                          {(v.projectsViewed || []).join(", ") || "—"}
                        </td>
                        <td className="py-3 pr-4 text-black/55 max-w-[200px] truncate">
                          {(v.pagesVisited || []).join(", ")}
                        </td>
                        <td className="py-3 whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            {v.enquirySubmitted && (
                              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-medium">
                                Enquiry
                              </span>
                            )}
                            {v.siteVisitBooked && (
                              <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-medium">
                                Site Visit
                              </span>
                            )}
                            {!v.enquirySubmitted && !v.siteVisitBooked && (
                              <span className="text-black/35 text-xs">
                                Browsing
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
