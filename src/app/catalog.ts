export const policies: Record<string, string> = {
  warranty: "Warranty Policy",
  shipping: "Shipping Policy",
  returns: "Returns & Refunds",
  privacy: "Privacy Policy",
  terms: "Terms & Conditions",
};
export const categories = [
  "Phones",
  "PCs & Laptops",
  "Audio",
  "Wearables",
  "Accessories",
];
export type Variant = {
  colour: string;
  size: string;
  ugx: number;
  stock: number;
};
export type Product = {
  id: string;
  name: string;
  category: string;
  detail: string;
  specs: string;
  image: string;
  featured: boolean;
  hidden: boolean;
  variants: Variant[];
};
const product = (
  id: string,
  name: string,
  category: string,
  detail: string,
  specs: string,
  featured: boolean,
  variants: [string, string, number, number][],
): Product => ({
  id,
  name,
  category,
  detail,
  specs,
  featured,
  hidden: false,
  image: `/${id}.jpg`,
  variants: variants.map(([colour, size, ugx, stock]) => ({
    colour,
    size,
    ugx,
    stock,
  })),
});
export const initial = {
  phone: "256779238211",
  email: "lugagadgets@gmail.com",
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
    product(
      "phones",
      "iPhone 16 Pro",
      "Phones",
      "6.3-inch Super Retina XDR display, A18 Pro chip and a 48 MP camera system.",
      `Display: 6.3″ Super Retina XDR OLED
Refresh rate: Up to 120 Hz
Chip: Apple A18 Pro
Rear cameras: 48 MP Fusion, 48 MP ultra wide, 12 MP telephoto
Optical zoom: 5× telephoto
Connector: USB-C
Water resistance: IP68`,
      true,
      [
        ["Desert Titanium", "128 GB", 3696300, 4],
        ["Desert Titanium", "256 GB", 4066300, 2],
        ["Black Titanium", "128 GB", 3696300, 0],
        ["Black Titanium", "256 GB", 4066300, 3],
      ],
    ),
    product(
      "pcs",
      "MacBook Pro 14″",
      "PCs & Laptops",
      "M4 chip, 16 GB unified memory and 512 GB SSD storage, with a Liquid Retina XDR display.",
      `Display: 14.2″ Liquid Retina XDR
Resolution: 3024 × 1964
Chip: Apple M4
Memory: 16 GB
Storage: 512 GB SSD
Ports: Thunderbolt 4, HDMI, SDXC, MagSafe 3`,
      true,
      [["", "", 5916300, 5]],
    ),
    product(
      "audio",
      "Sony WH-1000XM5",
      "Audio",
      "Wireless over-ear headphones with active noise cancellation, multipoint connection and up to 30 hours of battery life.",
      `Design: Closed-back, over-ear
Driver: 30 mm
Noise control: Active noise cancellation and ambient sound
Connectivity: Bluetooth 5.2, 3.5 mm wired
Battery: Up to 30 hours with ANC
Weight: Approx. 250 g`,
      true,
      [
        ["Black", "", 1294963, 3],
        ["Silver", "", 1294963, 0],
      ],
    ),
    product(
      "watch",
      "Apple Watch Ultra 2",
      "Wearables",
      "49 mm titanium case, precision dual-frequency GPS and an orange band for everyday adventures.",
      `Case: 49 mm titanium
Display: Always-On Retina OLED
Processor: Apple S9 SiP
Positioning: Dual-frequency GPS
Water resistance: 100 m
Battery: Up to 36 hours of normal use`,
      true,
      [["", "", 2956300, 5]],
    ),
    product(
      "accessories",
      "DualSense Controller",
      "Accessories",
      "Wireless controller with haptic feedback and adaptive triggers for PS5. Also compatible with PC.",
      `Feedback: Haptic vibration and adaptive triggers
Connection: Bluetooth and USB-C
Audio: Built-in microphone, 3.5 mm jack
Compatibility: PS5, PC (features vary by game)`,
      false,
      [["", "", 258963, 5]],
    ),
    product(
      "buds",
      "AirPods Pro 2",
      "Audio",
      "In-ear wireless earbuds with active noise cancellation, adaptive audio and a USB-C charging case.",
      `Chip: Apple H2
Noise control: ANC, transparency and adaptive audio
Connectivity: Bluetooth 5.3
Case: MagSafe with USB-C
Playback: Up to 6 hours per charge`,
      true,
      [["", "", 921300, 5]],
    ),
    product(
      "mouse",
      "Logitech MX Master 3S",
      "Accessories",
      "Ergonomic wireless mouse with quiet clicks, an 8,000 DPI optical sensor and fast magnetic scrolling.",
      `Sensor: Darkfield high precision
Sensitivity: 200–8,000 DPI
Buttons: 7
Connectivity: Bluetooth LE, Logi Bolt
Charging: USB-C`,
      false,
      [["", "", 369963, 5]],
    ),
    product(
      "galaxy",
      "Samsung Galaxy S24",
      "Phones",
      "Compact 6.2-inch AMOLED display, 50 MP wide camera and all-day performance.",
      `Display: 6.2″ Dynamic AMOLED 2X
Refresh rate: Up to 120 Hz
Cameras: 50 MP main, 12 MP ultra wide, 10 MP telephoto
Battery: 4,000 mAh typical
Water resistance: IP68`,
      false,
      [
        ["Cobalt Violet", "128 GB", 2959963, 2],
        ["Onyx Black", "128 GB", 2959963, 4],
        ["Onyx Black", "256 GB", 3181963, 1],
      ],
    ),
  ],
};
export type Store = typeof initial;
