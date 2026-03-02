export default async function handler(req, res) {
  try {
    if (req.method !== "POST") {
      return res.status(405).json({ error: "Method not allowed" });
    }

    const { formData, meta, actions } = req.body;

    // 1. SEND EMAIL (via Resend)
    if (actions.sendEmail && actions.emailTo) {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        },
        body: JSON.stringify({
          from: "Premium Form <onboarding@resend.dev>",
          to: actions.emailTo,
          subject: "New Form Submission",
          html: `
            <h2>New Submission</h2>
            <pre>${JSON.stringify(formData, null, 2)}</pre>
          `,
        }),
      });
    }

    // 2. GOOGLE SHEETS (Apps Script → Google Sheets)
    if (actions.saveToGoogleSheets && actions.googleAppsScriptURL) {
      await fetch(actions.googleAppsScriptURL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ formData, meta }),
      });
    }

    // 3. ZAPIER (Webhook forwarding)
    if (actions.forwardToZapier && actions.zapierWebhookURL) {
      await fetch(actions.zapierWebhookURL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ formData, meta }),
      });
    }

    return res.status(200).json({ success: true });
  } catch (err) {
    console.error("Backend error:", err);
    return res.status(500).json({ error: "Server error" });
  }
}
