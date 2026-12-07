import Pusher from "pusher";

const globalForPusher = globalThis as unknown as {
  pusherServer: Pusher | undefined;
};

function isUsableValue(val: string | undefined): boolean {
  if (!val) return false;
  const trimmed = val.trim();
  return Boolean(trimmed && !trimmed.includes("your_") && !trimmed.includes("placeholder"));
}

export const isPusherConfigured = (): boolean => {
  return (
    isUsableValue(process.env.PUSHER_APP_ID) &&
    isUsableValue(process.env.NEXT_PUBLIC_PUSHER_KEY) &&
    isUsableValue(process.env.PUSHER_SECRET) &&
    isUsableValue(process.env.NEXT_PUBLIC_PUSHER_CLUSTER)
  );
};

export function getPusherServer(): Pusher | null {
  if (!isPusherConfigured()) return null;
  if (!globalForPusher.pusherServer) {
    globalForPusher.pusherServer = new Pusher({
      appId: process.env.PUSHER_APP_ID as string,
      key: process.env.NEXT_PUBLIC_PUSHER_KEY as string,
      secret: process.env.PUSHER_SECRET as string,
      cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER as string,
      useTLS: true,
    });
  }
  return globalForPusher.pusherServer;
}

export async function triggerWorkspaceEvent(
  channel: string,
  event: string,
  data: unknown
): Promise<boolean> {
  const pusher = getPusherServer();
  if (!pusher) return false;
  try {
    await pusher.trigger(channel, event, data);
    return true;
  } catch (err) {
    console.warn("[Pusher] Event trigger fallback:", (err as Error).message);
    return false;
  }
}
