/* ==========================================================================
   HAYCERAMICS — Central Site, Currency (NGN) & Channel Configuration
   Update official business telephone numbers, social profile URLs and
   showroom contact details here before production deployment.
   ========================================================================== */

window.HAY_CONFIG = {
  brandName: 'HAYCERAMICS',
  isDemoMode: true,
  currencySymbol: '₦',
  currencyCode: 'NGN',
  locale: 'en-NG',

  formatNGN: function (amount) {
    const val = Math.round(Number(amount) || 0);
    try {
      const formatted = new Intl.NumberFormat('en-NG', {
        style: 'currency',
        currency: 'NGN',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
      }).format(val);
      return formatted.replace(/^NGN\s*/i, '₦');
    } catch (e) {
      return '₦' + val.toLocaleString('en-US');
    }
  },

  /* Configurable Business WhatsApp Click-to-Chat (Placeholder Number) */
  whatsapp: {
    phoneE164Digits: '34000000000', // Placeholder — replace with official HAYCERAMICS WhatsApp business number (country code + digits, no + or spaces)
    displayNumber: '+34 000 000 000 (Placeholder)',
    defaultMessage: 'Hello HAYCERAMICS, I would like to enquire about your Spanish porcelain & ceramic collections.'
  },

  /* Configurable Social Media Accounts (Placeholder Base URLs until official handles supplied) */
  social: {
    instagram: 'https://www.instagram.com/',
    facebook: 'https://www.facebook.com/',
    pinterest: 'https://www.pinterest.com/',
    youtube: 'https://www.youtube.com/'
  },

  /* Configurable Showroom Contact Placeholders */
  contact: {
    address: 'Showroom Address To Be Confirmed (Placeholder)',
    phone: '+34 000 000 000 (Placeholder)',
    email: 'showroom@hayceramics-demo.example',
    hours: 'Mon–Fri: 09:30 – 18:30 · Sat: By Appointment (Placeholder)'
  },

  getWhatsAppUrl: function (customMessage) {
    const digits = (this.whatsapp.phoneE164Digits || '').replace(/\D/g, '');
    const msg = encodeURIComponent(customMessage || this.whatsapp.defaultMessage);
    return 'https://wa.me/' + digits + '?text=' + msg;
  }
};
