import { siteConfig, type Locale } from "@/config/site";
import { formatQuantity } from "./format";

export type WhatsAppOrderItem = {
  name_ar: string;
  name_fr: string;
  unit: "kg" | "piece";
  qty: number;
};

export type BuildOrderMessageParams = {
  items: WhatsAppOrderItem[];
  name: string;
  address: string;
  note?: string;
  locale: Locale;
};

const UNIT_LABELS: Record<Locale, Record<"kg" | "piece", string>> = {
  ar: { kg: "كلغ", piece: "حبة" },
  fr: { kg: "kg", piece: "pièce" },
};

export function buildOrderMessage({
  items,
  name,
  address,
  note,
  locale,
}: BuildOrderMessageParams): string {
  const cleanName = name.trim();
  const cleanAddress = address.trim();
  const cleanNote = note?.trim() ?? "";

  if (locale === "fr") {
    const lines = [
      `Bonjour ${siteConfig.name.fr}, je souhaite commander :`,
      ...items.map((item) => {
        const qtyStr = formatQuantity(item.qty, "fr");
        return `- ${item.name_fr} : ${qtyStr} ${UNIT_LABELS.fr[item.unit]}`;
      }),
      `Nom : ${cleanName}`,
      `Adresse : ${cleanAddress}`,
    ];
    if (cleanNote) {
      lines.push(`Note : ${cleanNote}`);
    }
    return lines.join("\n");
  }

  const lines = [
    `السلام عليكم ${siteConfig.name.ar}، بغيت نطلب:`,
    ...items.map((item) => {
      const qtyStr = formatQuantity(item.qty, "ar");
      return `- ${item.name_ar}: ${qtyStr} ${UNIT_LABELS.ar[item.unit]}`;
    }),
    `السمية: ${cleanName}`,
    `العنوان: ${cleanAddress}`,
  ];
  if (cleanNote) {
    lines.push(`ملاحظة: ${cleanNote}`);
  }
  return lines.join("\n");
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
