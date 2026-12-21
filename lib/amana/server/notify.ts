// New-booking alerts. The dashboard itself always shows a live alert (see Dashboard).
// Email is optional: set RESEND_API_KEY, ALERT_EMAIL and ALERT_FROM to turn it on. No key means no email, nothing fails.
export type NewBooking = { ref: string; service: string; day: string; time: string; name: string; phone: string; note?: string | null };

export async function emailAlert(b: NewBooking): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.ALERT_EMAIL;
  if (!key || !to) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.ALERT_FROM || "Bookings <onboarding@resend.dev>",
        to: [to],
        subject: `New booking ${b.ref}: ${b.name} on ${b.day} at ${b.time}`,
        text: `New appointment request\n\nRef: ${b.ref}\nPatient: ${b.name}\nPhone: ${b.phone}\nTreatment: ${b.service}\nWhen: ${b.day} at ${b.time}\n${b.note ? `Note: ${b.note}\n` : ""}\nOpen your dashboard to confirm it.`,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

// Someone asked the clinic to call them back (from the chat).
export async function leadAlert(l: { name: string; phone: string; service?: string | null; note?: string | null }): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.ALERT_EMAIL;
  if (!key || !to) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.ALERT_FROM || "Bookings <onboarding@resend.dev>",
        to: [to],
        subject: `Call-back request: ${l.name}`,
        text: `Please contact this patient\n\nName: ${l.name}\nPhone: ${l.phone}\n${l.service ? `Treatment: ${l.service}\n` : ""}${l.note ? `Note: ${l.note}\n` : ""}`,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
