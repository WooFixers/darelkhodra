type B2bEmailParams = {
  businessName: string;
  contactName?: string;
  phone: string;
  businessType: string;
  message: string;
  locale: "ar" | "fr";
};

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function sendB2bNotificationEmail(
  params: B2bEmailParams
): Promise<void> {
  const apiKey = process.env.BREVO_API_KEY?.trim();
  const fromEmail = process.env.BREVO_FROM_EMAIL?.trim();
  const toEmail = process.env.BREVO_TO_EMAIL?.trim();

  if (!apiKey || !fromEmail || !toEmail) {
    return;
  }

  const subject = `[Dar El Khodra B2B] ${params.businessName} (${params.businessType})`;

  const textLines = [
    `Nouvelle demande B2B (${params.locale.toUpperCase()})`,
    `Établissement : ${params.businessName}`,
    `Type : ${params.businessType}`,
    params.contactName ? `Contact : ${params.contactName}` : null,
    `Téléphone : ${params.phone}`,
    "",
    "Message :",
    params.message,
  ].filter((l): l is string => l !== null);

  const htmlContent = `
    <h2>Nouvelle demande B2B — Dar El Khodra</h2>
    <p><strong>Établissement :</strong> ${escapeHtml(params.businessName)}</p>
    <p><strong>Type :</strong> ${escapeHtml(params.businessType)}</p>
    ${
      params.contactName
        ? `<p><strong>Contact :</strong> ${escapeHtml(params.contactName)}</p>`
        : ""
    }
    <p><strong>Téléphone :</strong> <a href="tel:${escapeHtml(params.phone)}">${escapeHtml(params.phone)}</a></p>
    <p><strong>Langue :</strong> ${escapeHtml(params.locale.toUpperCase())}</p>
    <hr />
    <p><strong>Message :</strong></p>
    <p style="white-space:pre-line">${escapeHtml(params.message)}</p>
  `;

  try {
    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "api-key": apiKey,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        sender: { name: "Dar El Khodra", email: fromEmail },
        to: [{ email: toEmail }],
        subject,
        textContent: textLines.join("\n"),
        htmlContent,
      }),
    });

    if (!res.ok) {
      console.error("Brevo B2B email failed:", res.status, await res.text());
    }
  } catch (err) {
    console.error("Brevo B2B email error:", err);
  }
}
