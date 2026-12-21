export const policies: Record<string, string> = {
  warranty: "Warranty Policy",
  shipping: "Shipping Policy",
  returns: "Returns & Refunds",
  privacy: "Privacy Policy",
  terms: "Terms & Conditions",
};
export const categories = ["Phones", "PCs", "Audio", "Accessories"];
export const initial = {
  phone: "",
  policies: {
    warranty:
      "Our warranty lasts six months from the date of purchase and applies to phones only. PCs, audio products and accessories are not covered.\n\nTo request support, contact Luga Gadgets with proof of purchase, your phone model and a description of the issue.",
    shipping:
      "Delivery is free in Kampala. Pay on delivery is available in Kampala only.\n\nFor locations outside Kampala, please confirm delivery availability, fees and timing with us on WhatsApp before ordering.",
    returns:
      "Contact us on WhatsApp if you received an incorrect or faulty item. Include your proof of purchase and a description of the issue. Please confirm the return arrangements with our team before sending an item back.",
    privacy:
      "Your shopping bag and wishlist are stored in your browser. When you order via WhatsApp, the products and total are included in a draft message. We use the information you send to respond to your request and arrange your purchase.",
    terms:
      "All prices are listed in Ugandan shillings. Other currencies are estimates. Sending an order request does not complete a purchase. Please confirm stock, final price, payment and delivery with Luga Gadgets via WhatsApp.",
  } as Record<string, string>,
  products: [
    [
      "sony",
      "Sony WH-1000XM5",
      "Audio",
      1294963,
      "Wireless noise-cancelling headphones.",
    ],
    [
      "iphone-13-pro",
      "iPhone 13 Pro",
      "Phones",
      2450000,
      "A15 Bionic chip and a ProMotion display.",
    ],
    [
      "apple-macbook-pro-14-inch-space-grey",
      "MacBook Pro 14″",
      "PCs",
      5200000,
      "A powerful laptop with a Liquid Retina XDR display.",
    ],
    [
      "apple-airpods",
      "Apple AirPods",
      "Audio",
      470000,
      "Wireless earbuds with charging case.",
    ],
    [
      "samsung-galaxy-s8",
      "Samsung Galaxy S8",
      "Phones",
      550000,
      "A compact phone with a Super AMOLED display.",
    ],
    [
      "apple-airpower-wireless-charger",
      "Wireless Charger",
      "Accessories",
      120000,
      "A wireless charging pad for compatible devices.",
    ],
    [
      "asus-zenbook-pro-dual-screen-laptop",
      "ASUS Zenbook Pro Duo",
      "PCs",
      4600000,
      "Dual-screen laptop for multitasking.",
    ],
  ].map(([id, name, category, price, description]) => ({
    id: String(id),
    name: String(name),
    category: String(category),
    price: Number(price),
    description: String(description),
    image: `/${id}.${id === "sony" ? "png" : "webp"}`,
  })),
};
export type Store = typeof initial;
export type Product = Store["products"][number];
