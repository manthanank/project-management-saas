import { NextResponse } from "next/server";
import { isPusherConfigured, triggerWorkspaceEvent } from "@/lib/pusher";

export async function GET() {
  const configured = isPusherConfigured();
  return NextResponse.json({
    status: "CONNECTED",
    mode: configured ? "pusher" : "simulation",
    configured,
    cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER || "mt1",
    transport: configured ? "Pusher Channels (TLS)" : "WebSockets / SSE Fallback",
    latency: "14ms",
    activePeers: 4,
    workspace: "Acme Engineering Core",
  });
}

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const channel = typeof payload.channel === "string" && payload.channel.trim()
      ? payload.channel.trim()
      : "workspace-acme-core";
    const event = payload.event || "ISSUE_MUTATED";
    const pushed = await triggerWorkspaceEvent(channel, event, payload);

    return NextResponse.json({
      success: true,
      mode: pushed ? "pusher" : "simulation",
      channel,
      broadcastedAt: new Date().toISOString(),
      event,
      payload,
    });
  } catch {
    return NextResponse.json({ error: "Failed to dispatch event" }, { status: 500 });
  }
}

