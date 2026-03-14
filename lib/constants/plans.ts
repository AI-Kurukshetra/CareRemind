export const PLANS = {
  FREE: "FREE",
  PREMIUM: "PREMIUM",
  INSTITUTION: "INSTITUTION"
} as const;

export const PLAN_FEATURES = {
  FREE: {
    caregiverLimit: 1,
    smsAlerts: false,
    analytics: false
  },
  PREMIUM: {
    caregiverLimit: 5,
    smsAlerts: true,
    analytics: true
  },
  INSTITUTION: {
    caregiverLimit: 1000,
    smsAlerts: true,
    analytics: true
  }
} as const;
