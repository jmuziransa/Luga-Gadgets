// Turns what a customer typed as "contact" into a WhatsApp or email link.
export function replyLink(contact: string, text: string) {
  const value = contact.trim();
  if (value.includes("@")) {
    if (!/^[^\s@?&]+@[^\s@?&]+\.[^\s@?&]{2,}$/.test(value)) return null;
    const query = `subject=${encodeURIComponent("Your enquiry to Luga Gadgets")}&body=${encodeURIComponent(text)}`;
    return { via: "email", to: value, url: `mailto:${value}?${query}` };
  }
  if (!/^\+?[\d\s().-]+$/.test(value)) return null;
  let n = value.replace(/\D/g, "");
  const international = value.startsWith("+") || n.startsWith("00");
  n = n.replace(/^00/, "");
  if (!international && /^0\d{9}$/.test(n)) n = "256" + n.slice(1);
  else if (!international && /^7\d{8}$/.test(n)) n = "256" + n; // the 0 was left out
  n = n.replace(/^2560/, "256");
  const valid = n.startsWith("256") ? /^256[2-9]\d{8}$/.test(n) : international && /^[1-9]\d{8,14}$/.test(n);
  return valid ? { via: "WhatsApp", to: `+${n}`, url: `https://wa.me/${n}?text=${encodeURIComponent(text)}` } : null;
}
