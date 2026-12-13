import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY
);

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Méthode non autorisée" });
  }

  const code = String(req.query.code || "").trim().toUpperCase();
  if (!code) return res.status(400).json({ error: "Code manquant" });

  const { data: voucher, error } = await supabase
    .from("vouchers")
    .select("code, session_id, participants, recipient_name, status, expires_at")
    .eq("code", code)
    .maybeSingle();

  if (error) return res.status(500).json({ error: "Erreur serveur" });
  if (!voucher) return res.status(404).json({ error: "Ce lien de réservation n'est pas valide." });

  const view = req.query.view === "1";

  if (!view && voucher.status !== "active") {
    return res.status(409).json({ error: "Ce bon a déjà été utilisé." });
  }

  if (!view && voucher.expires_at && voucher.expires_at < new Date().toISOString().slice(0, 10)) {
    return res.status(410).json({ error: "Ce bon a expiré." });
  }

  const { data: session } = await supabase
    .from("sessions")
    .select("id, name, duration")
    .eq("id", voucher.session_id)
    .maybeSingle();

  return res.status(200).json({
    code: voucher.code,
    participants: voucher.participants,
    recipientName: voucher.recipient_name || null,
    status: voucher.status,
    expiresAt: voucher.expires_at || null,
    session: session || null
  });
}
