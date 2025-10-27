const NTFY_TOPIC = "narbonne-check-52fkf-g6h7j";
const NTFY_URL = `https://ntfy.sh/${NTFY_TOPIC}`;

export async function sendNotification(
  title: string,
  message: string
): Promise<void> {
  const res = await fetch(NTFY_URL, {
    method: "POST",
    headers: {
      Title: title,
    },
    body: message,
  });

  if (!res.ok) {
    throw new Error(`ntfy failed: ${res.statusText}`);
  }

  console.log("✅ Notification sent!");
}
