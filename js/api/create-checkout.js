export default async function handler(req, res) {
  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const secretKey = process.env.PAYMONGO_SECRET_KEY;
  if (!secretKey) {
    return res.status(500).json({ error: "PayMongo secret key not configured on Vercel." });
  }

  try {
    const { items, customer, orderId, originUrl } = req.body;

    if (!items || !items.length) {
      return res.status(400).json({ error: "Cart is empty." });
    }

    const lineItems = items.map((item) => ({
      currency: "PHP",
      amount: Math.round(Number(item.price) * 100),
      description: item.description || "CHÉRIE HAIR Luxury Accessory",
      name: item.name,
      quantity: Number(item.qty)
    }));

    const encodedAuth = Buffer.from(`${secretKey}:`).toString("base64");

    const response = await fetch("https://api.paymongo.com/v1/checkout_sessions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Basic ${encodedAuth}`
      },
      body: JSON.stringify({
        data: {
          attributes: {
            billing: {
              name: customer.name,
              email: customer.email,
              phone: customer.phone
            },
            send_email_receipt: true,
            show_description: true,
            show_line_items: true,
            description: `CHÉRIE HAIR Order #${orderId}`,
            line_items: lineItems,
            payment_method_types: ["gcash", "paymaya", "grab_pay", "card"],
            reference_number: orderId,
            success_url: `${originUrl}/products.html?payment=success&orderId=${orderId}`,
            cancel_url: `${originUrl}/products.html?payment=cancelled&orderId=${orderId}`
          }
        }
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.errors ? data.errors[0].detail : "PayMongo checkout error"
      });
    }

    return res.status(200).json({
      checkoutUrl: data.data.attributes.checkout_url,
      sessionId: data.data.id
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
