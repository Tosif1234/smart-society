export const getContactPriority = () => {
  // Configurable options, can be loaded from env or backend settings in a real app
  return {
    supportRoute: null, // e.g., '/dashboard/support'
    societyPhone: null, // e.g., '+1 234 567 890'
    supportEmail: import.meta.env.VITE_SUPPORT_EMAIL || null,
    fallbackEmail: 'admin@smartsociety.com'
  };
};

export const handleContactAdmin = (navigate) => {
  const config = getContactPriority();

  // Priority 1: In-app support page
  if (config.supportRoute) {
    if (navigate) {
      navigate(config.supportRoute);
      return;
    }
  }

  // Priority 2: Society Contact Information (if we had a modal, we could return a specific action here)
  if (config.societyPhone) {
    window.location.href = `tel:${config.societyPhone}`;
    return;
  }

  // Priority 3 & 4: Configured Email or Fallback
  const emailToUse = config.supportEmail || config.fallbackEmail;
  window.location.href = `mailto:${emailToUse}?subject=Housing%20Assignment%20Inquiry`;
};
