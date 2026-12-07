import { describe, it, expect } from "vitest";
import { GET as getTasks } from "../app/api/tasks/route";
import { GET as getEvents, POST as postEvent } from "../app/api/events/route";

describe("Project Management SaaS API Routes", () => {
  it("GET /api/tasks returns task board items", async () => {
    const req = new Request("http://localhost:3000/api/tasks");
    const res = await getTasks(req);
    expect(res.status).toBe(200);

    const data = await res.json();
    expect(data.success).toBe(true);
    expect(Array.isArray(data.issues)).toBe(true);
    expect(data.issues.length).toBeGreaterThan(0);
  });

  it("GET /api/events returns realtime transport status", async () => {
    const res = await getEvents();
    expect(res.status).toBe(200);

    const data = await res.json();
    expect(data.status).toBe("CONNECTED");
    expect(data).toHaveProperty("mode");
  });

  it("POST /api/events dispatches workspace events", async () => {
    const req = new Request("http://localhost:3000/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event: "ISSUE_MOVED", id: "iss-1", status: "DONE" }),
    });
    const res = await postEvent(req);
    expect(res.status).toBe(200);

    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.event).toBe("ISSUE_MOVED");
  });
});
