const asyncHandler = require('express-async-handler');
const Visitor = require('../models/Visitor');
const syncToSheet = require('../utils/syncToSheet');

/**
 * Format current timestamp in Indian Standard Time (Asia/Kolkata)
 * Example: 26/12/2026 17:35:10
 */
function getISTTimestamp(date = new Date()) {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })
    .format(date)
    .replace(',', '');
}

// @desc    Track an anonymous consented visitor page/project view
// @route   POST /api/visitors/track
// @access  Public
const trackVisitor = asyncHandler(async (req, res) => {
  const {
    visitorId,
    page,
    project,
    deviceType,
    trafficSource,
    isNewSession,
  } = req.body;

  if (!visitorId || typeof visitorId !== 'string' || visitorId.length > 100) {
    res.status(400);
    throw new Error('Valid visitorId is required');
  }

  const now = new Date();
  const istNow = getISTTimestamp(now);
  const cleanPage = typeof page === 'string' ? page.slice(0, 120) : '/';
  const cleanProject =
    typeof project === 'string' && project.trim() ? project.trim().slice(0, 100) : '';
  const cleanDevice = ['mobile', 'desktop', 'tablet'].includes(deviceType)
    ? deviceType
    : 'desktop';
  const cleanSource =
    typeof trafficSource === 'string' && trafficSource.trim()
      ? trafficSource.trim().slice(0, 60)
      : 'Direct';

  let visitor = await Visitor.findOne({ visitorId });

  if (!visitor) {
    visitor = await Visitor.create({
      visitorId,
      firstVisitIST: istNow,
      lastVisitIST: istNow,
      firstVisitAt: now,
      lastVisitAt: now,
      visitCount: 1,
      pagesVisited: cleanPage ? [cleanPage] : [],
      projectsViewed: cleanProject ? [cleanProject] : [],
      deviceType: cleanDevice,
      trafficSource: cleanSource,
      enquirySubmitted: false,
      siteVisitBooked: false,
    });
  } else {
    visitor.lastVisitIST = istNow;
    visitor.lastVisitAt = now;
    if (isNewSession) {
      visitor.visitCount = (visitor.visitCount || 1) + 1;
    }
    if (cleanPage && !visitor.pagesVisited.includes(cleanPage)) {
      visitor.pagesVisited = [...visitor.pagesVisited, cleanPage].slice(-30);
    }
    if (cleanProject && !visitor.projectsViewed.includes(cleanProject)) {
      visitor.projectsViewed = [...visitor.projectsViewed, cleanProject].slice(-20);
    }
    if (cleanDevice) {
      visitor.deviceType = cleanDevice;
    }
    if (!visitor.trafficSource || visitor.trafficSource === 'Direct') {
      visitor.trafficSource = cleanSource;
    }
    await visitor.save();
  }

  // Sync to Google Sheets Website_Visitors tab in the background
  syncToSheet({
    type: 'visitor',
    visitorId: visitor.visitorId,
    firstVisitIST: visitor.firstVisitIST,
    lastVisitIST: visitor.lastVisitIST,
    visitCount: visitor.visitCount,
    pagesVisited: visitor.pagesVisited.join(', '),
    projectsViewed: visitor.projectsViewed.join(', '),
    deviceType: visitor.deviceType,
    trafficSource: visitor.trafficSource,
    enquirySubmitted: visitor.enquirySubmitted ? 'Yes' : 'No',
    siteVisitBooked: visitor.siteVisitBooked ? 'Yes' : 'No',
  });

  res.status(200).json({
    success: true,
    visitCount: visitor.visitCount,
  });
});

// @desc    Get aggregated visitor analytics report for Admin
// @route   GET /api/visitors/report
// @access  Private/Admin
const getVisitorReport = asyncHandler(async (req, res) => {
  const visitors = await Visitor.find({})
    .sort({ lastVisitAt: -1 })
    .lean();

  const totalVisitors = visitors.length;
  const repeatVisitors = visitors.filter((v) => (v.visitCount || 1) > 1).length;
  const totalVisits = visitors.reduce((sum, v) => sum + (v.visitCount || 1), 0);
  const enquiriesCount = visitors.filter((v) => v.enquirySubmitted).length;
  const siteVisitsCount = visitors.filter((v) => v.siteVisitBooked).length;

  const projectCounts = {};
  const pageCounts = {};
  const deviceBreakdown = { mobile: 0, desktop: 0, tablet: 0 };
  const sourceCounts = {};

  visitors.forEach((v) => {
    (v.projectsViewed || []).forEach((proj) => {
      projectCounts[proj] = (projectCounts[proj] || 0) + 1;
    });
    (v.pagesVisited || []).forEach((pg) => {
      pageCounts[pg] = (pageCounts[pg] || 0) + 1;
    });
    const dev = v.deviceType || 'desktop';
    deviceBreakdown[dev] = (deviceBreakdown[dev] || 0) + 1;
    const src = v.trafficSource || 'Direct';
    sourceCounts[src] = (sourceCounts[src] || 0) + 1;
  });

  const popularProjects = Object.entries(projectCounts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  const pageVisits = Object.entries(pageCounts)
    .map(([path, count]) => ({ path, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 15);

  const trafficSources = Object.entries(sourceCounts)
    .map(([source, count]) => ({ source, count }))
    .sort((a, b) => b.count - a.count);

  res.json({
    summary: {
      totalVisitors,
      repeatVisitors,
      totalVisits,
      enquiriesCount,
      siteVisitsCount,
    },
    popularProjects,
    pageVisits,
    deviceBreakdown,
    trafficSources,
    recentVisitors: visitors.slice(0, 50),
  });
});

module.exports = {
  trackVisitor,
  getVisitorReport,
  getISTTimestamp,
};
