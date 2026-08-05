export const FEATURE_CONFIG = {
  "Visitor Management": {
    title: "Visitor Management",
    description: "This feature is currently unavailable because your housing assignment is still pending.",
    benefits: [
      "Pre-register guests",
      "Generate visitor invitation codes",
      "View visitor history",
      "Track visitor approvals"
    ]
  },
  "Complaints Management": {
    title: "Complaints Management",
    description: "This feature is currently unavailable because your housing assignment is still pending.",
    benefits: [
      "Report maintenance issues",
      "Track complaint progress",
      "View complaint history",
      "Communicate with society management"
    ]
  },
  "Billing & Invoices": {
    title: "Billing & Invoices",
    description: "This feature is currently unavailable because your housing assignment is still pending.",
    benefits: [
      "View maintenance invoices",
      "Pay bills online",
      "Download receipts",
      "Track payment history"
    ]
  },
  "Facility Bookings": {
    title: "Facility Bookings",
    description: "This feature is currently unavailable because your housing assignment is still pending.",
    benefits: [
      "Book clubhouse",
      "Reserve sports facilities",
      "View booking history",
      "Manage upcoming reservations"
    ]
  },
  "Notice Board": {
    title: "Notice Board",
    description: "This feature is currently unavailable because your housing assignment is still pending.",
    benefits: [
      "View society announcements",
      "Read official notices",
      "Download attachments"
    ]
  },
  "Polls & Voting": {
    title: "Polls & Voting",
    description: "This feature is currently unavailable because your housing assignment is still pending.",
    benefits: [
      "Participate in society voting",
      "View active polls",
      "Check voting results"
    ]
  },
  "Default": {
    title: "Society Services",
    description: "This feature is currently unavailable because your housing assignment is still pending.",
    benefits: [
      "Access all community features",
      "Engage with society management",
      "View housing-specific information"
    ]
  }
};

export const getFeatureConfig = (featureName) => {
  return FEATURE_CONFIG[featureName] || FEATURE_CONFIG["Default"];
};
