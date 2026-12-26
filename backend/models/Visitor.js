const mongoose = require('mongoose');

const visitorSchema = mongoose.Schema(
  {
    visitorId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    firstVisitIST: {
      type: String,
      required: true,
    },
    lastVisitIST: {
      type: String,
      required: true,
    },
    firstVisitAt: {
      type: Date,
      default: Date.now,
    },
    lastVisitAt: {
      type: Date,
      default: Date.now,
    },
    visitCount: {
      type: Number,
      default: 1,
    },
    pagesVisited: {
      type: [String],
      default: [],
    },
    projectsViewed: {
      type: [String],
      default: [],
    },
    deviceType: {
      type: String,
      enum: ['mobile', 'desktop', 'tablet'],
      default: 'desktop',
    },
    trafficSource: {
      type: String,
      default: 'Direct',
    },
    enquirySubmitted: {
      type: Boolean,
      default: false,
    },
    siteVisitBooked: {
      type: Boolean,
      default: false,
    },
    linkedLeadId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Contact',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Visitor', visitorSchema);
