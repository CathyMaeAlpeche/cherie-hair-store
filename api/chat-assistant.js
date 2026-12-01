export default async function handler(req, res) {
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { message, products = [] } = req.body;
  const geminiKey = process.env.GEMINI_API_KEY;

  if (geminiKey) {
    try {
      const catalogContext = products.map(p => `${p.name} (₱${p.price} - ${p.category})`).join(", ");
      const prompt = `You are Chérie, the warm, chic Parisian-Filipino virtual hair stylist for CHÉRIE HAIR. 
      Available catalog: ${catalogContext}. 
      Shipping: Free nationwide over ₱999, ₱85 standard Metro Manila & provincial via J&T/LBC. 
      Payments: GCash, Maya, GrabPay, and Credit/Debit cards via PayMongo.
      Answer concisely in 2-3 sentences: ${message}`;

      const aiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
        }
      );
      const aiData = await aiRes.json();
      const reply = aiData?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (reply) return res.status(200).json({ reply });
    } catch (e) {
      // Fall through to built-in smart stylist engine
    }
  }

  const q = (message || "").toLowerCase();
  let reply = "Bonjour! I'm Chérie, your personal hair stylist. Ask me for accessory recommendations by hair type, shipping rates, or order tracking!";

  if (q.includes("thick") || q.includes("long") || q.includes("claw")) {
    reply = "For thick or long hair, I recommend our Étoile Pearl Claw Clip (₱349) or Aurore Tortoiseshell Barrette (₱310)—both use high-tension French springs that hold all day without slipping.";
  } else if (q.includes("frizz") || q.includes("sleep") || q.includes("scrunchie") || q.includes("curly")) {
    reply = "Our Velours Silk Scrunchie Trio (₱420) is crafted from 100% Mulberry silk to prevent breakage, frizz, and hair creases overnight.";
  } else if (q.includes("wedding") || q.includes("bridal") || q.includes("event") || q.includes("party")) {
    reply = "For formal events or weddings, pair the Céleste Crystal Hairpins (₱299) with an updo, or wear the Margaux Padded Velvet Headband (₱480) for effortless elegance.";
  } else if (q.includes("pay") || q.includes("gcash") || q.includes("maya") || q.includes("cod")) {
    reply = "We accept instant, secure payments via GCash, Maya, GrabPay, and Visa/Mastercard through our PayMongo Checkout!";
  } else if (q.includes("ship") || q.includes("delivery") || q.includes("fee")) {
    reply = "Standard nationwide shipping is ₱85 (1–3 days Metro Manila, 3–5 days provincial), and orders over ₱999 enjoy FREE shipping!";
  }

  return res.status(200).json({ reply });
}
