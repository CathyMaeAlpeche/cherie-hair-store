const CHERIE_CONFIG = {
  STORE_NAME: "CHÉRIE HAIR",
  CURRENCY: "₱",
  // Replace with your deployed Google Apps Script Web App URL:
  GAS_WEB_APP_URL: "https://script.google.com/macros/s/AKfycbzAOYYFY2T1SJraOEh4EsjKHfl5BZ4kCUaACNMsS6B5ZeLMeAokmh15-EX4YwvaoOnA/exec",
  // Vercel Serverless API routes (relative paths work automatically on Vercel):
  PAYMONGO_CHECKOUT_API: "/api/create-checkout",
  AI_ASSISTANT_API: "/api/chat-assistant",
  FREE_SHIPPING_THRESHOLD: 999,
  STANDARD_SHIPPING_FEE: 85
};

// Built-in resilient fallback catalog if GAS URL is not yet configured
const FALLBACK_PRODUCTS = [
  {
    id: "ch-001",
    name: "Étoile Pearl Claw Clip",
    category: "Claw Clips",
    price: 349,
    stock: 25,
    image: "https://images.unsplash.com/photo-1617127365659-c47fa864d8bc?auto=format&fit=crop&w=800&q=80",
    description: "Hand-set freshwater faux pearls on durable cellulose acetate with a non-slip grip."
  },
  {
    id: "ch-002",
    name: "Velours Silk Scrunchie Trio",
    category: "Scrunchies",
    price: 420,
    stock: 40,
    image: "https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?auto=format&fit=crop&w=800&q=80",
    description: "100% Mulberry silk scrunchies in Champagne, Rose Quartz, and Espresso to prevent hair breakage."
  },
  {
    id: "ch-003",
    name: "Céleste Crystal Hairpins (Set of 4)",
    category: "Hairpins",
    price: 299,
    stock: 30,
    image: "https://images.unsplash.com/photo-1596944924616-7b38e7cfac36?auto=format&fit=crop&w=800&q=80",
    description: "18k gold-plated brass pins encrusted with faceted cubic zirconia for bridal or evening styling."
  },
  {
    id: "ch-004",
    name: "Margaux Padded Velvet Headband",
    category: "Headbands",
    price: 480,
    stock: 18,
    image: "https://images.unsplash.com/photo-1589782182703-2aaa69037b5b?auto=format&fit=crop&w=800&q=80",
    description: "Cushioned Parisian-style headband wrapped in plush blush velvet with flexible comfort ends."
  }
];
