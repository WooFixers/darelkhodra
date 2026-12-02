import { describe, expect, it } from "vitest";
import { buildOrderMessage, buildWhatsAppUrl } from "./whatsapp";

const sampleItems = [
  { name_ar: "طماطم", name_fr: "Tomates", unit: "kg" as const, qty: 1.5 },
  {
    name_ar: "دجاج كامل",
    name_fr: "Poulet entier",
    unit: "piece" as const,
    qty: 1,
  },
];

describe("buildOrderMessage", () => {
  it("formats French order with decimal comma and note", () => {
    const msg = buildOrderMessage({
      items: sampleItems,
      name: "Amina",
      address: "12 rue Atlas, Gueliz",
      note: "livraison après 17h",
      locale: "fr",
    });

    expect(msg).toBe(
      [
        "Bonjour Dar El Khodra, je souhaite commander :",
        "- Tomates : 1,5 kg",
        "- Poulet entier : 1 pièce",
        "Nom : Amina",
        "Adresse : 12 rue Atlas, Gueliz",
        "Note : livraison après 17h",
      ].join("\n")
    );
  });

  it("formats Arabic order with dot decimal and omits empty note", () => {
    const msg = buildOrderMessage({
      items: sampleItems,
      name: "أمينة",
      address: "شارع محمد الخامس",
      note: "   ",
      locale: "ar",
    });

    expect(msg).toBe(
      [
        "السلام عليكم دار الخضرة، بغيت نطلب:",
        "- طماطم: 1.5 كلغ",
        "- دجاج كامل: 1 حبة",
        "السمية: أمينة",
        "العنوان: شارع محمد الخامس",
      ].join("\n")
    );
  });

  it("handles special characters and emojis in WhatsApp URL encoding", () => {
    const msg = buildOrderMessage({
      items: sampleItems,
      name: "Karim & Co",
      address: "Apt #4 (2ème étage) 🏡",
      note: "100% frais!",
      locale: "fr",
    });
    const url = buildWhatsAppUrl(msg);

    expect(url.startsWith("https://wa.me/212678019354?text=")).toBe(true);
    const decoded = decodeURIComponent(url.split("?text=")[1]);
    expect(decoded).toBe(msg);
  });
});
