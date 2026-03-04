import request from "supertest";
import app from "../src/index";
import prisma from "../src/lib/prisma";
import { hashPassword } from "../src/utils/password";

let managerToken: string;
let tenantToken: string;
let techToken: string;
let tenantId: string;
let techId: string;
let ticketId: string;

beforeAll(async () => {
  // Clean test data
  await prisma.notification.deleteMany();
  await prisma.activity.deleteMany();
  await prisma.ticketImage.deleteMany();
  await prisma.ticket.deleteMany();
  await prisma.user.deleteMany();

  // Seed test users directly
  const password = await hashPassword("Test@123");
  const manager = await prisma.user.create({
    data: {
      email: "test-mgr@test.com",
      password,
      name: "Test Manager",
      role: "MANAGER",
    },
  });
  const tenant = await prisma.user.create({
    data: {
      email: "test-tenant@test.com",
      password,
      name: "Test Tenant",
      role: "TENANT",
    },
  });
  const tech = await prisma.user.create({
    data: {
      email: "test-tech@test.com",
      password,
      name: "Test Tech",
      role: "TECHNICIAN",
    },
  });
  tenantId = tenant.id;
  techId = tech.id;

  // Get tokens via login
  const mgrRes = await request(app)
    .post("/api/auth/login")
    .send({ email: "test-mgr@test.com", password: "Test@123" });
  managerToken = mgrRes.body.data.token;

  const tenRes = await request(app)
    .post("/api/auth/login")
    .send({ email: "test-tenant@test.com", password: "Test@123" });
  tenantToken = tenRes.body.data.token;

  const techRes = await request(app)
    .post("/api/auth/login")
    .send({ email: "test-tech@test.com", password: "Test@123" });
  techToken = techRes.body.data.token;
});

afterAll(async () => {
  await prisma.notification.deleteMany();
  await prisma.activity.deleteMany();
  await prisma.ticketImage.deleteMany();
  await prisma.ticket.deleteMany();
  await prisma.user.deleteMany();
  await prisma.$disconnect();
});

// ─── Auth ────────────────────────────────────────

describe("Auth", () => {
  it("POST /api/auth/login — valid credentials", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "test-tenant@test.com", password: "Test@123" });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
    expect(res.body.data.user.role).toBe("TENANT");
  });

  it("POST /api/auth/login — invalid password returns 401", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "test-tenant@test.com", password: "wrong" });
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it("POST /api/auth/register — creates TENANT regardless of role in body", async () => {
    const res = await request(app).post("/api/auth/register").send({
      email: "new-user@test.com",
      password: "Test@123",
      name: "New User",
      role: "MANAGER",
    });
    expect(res.status).toBe(201);
    expect(res.body.data.user.role).toBe("TENANT"); // Always TENANT via public registration
  });

  it("GET /api/auth/me — returns user when authenticated", async () => {
    const res = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${tenantToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data.email).toBe("test-tenant@test.com");
  });

  it("GET /api/auth/me — rejects without token", async () => {
    const res = await request(app).get("/api/auth/me");
    expect(res.status).toBe(401);
  });
});

// ─── Tickets ─────────────────────────────────────

describe("Tickets", () => {
  it("POST /api/tickets — tenant creates ticket", async () => {
    const res = await request(app)
      .post("/api/tickets")
      .set("Authorization", `Bearer ${tenantToken}`)
      .field("title", "Leaking pipe")
      .field("description", "Kitchen pipe is dripping")
      .field("category", "Plumbing")
      .field("priority", "HIGH");
    expect(res.status).toBe(201);
    expect(res.body.data.title).toBe("Leaking pipe");
    expect(res.body.data.status).toBe("OPEN");
    ticketId = res.body.data.id;
  });

  it("POST /api/tickets — manager cannot create tickets", async () => {
    const res = await request(app)
      .post("/api/tickets")
      .set("Authorization", `Bearer ${managerToken}`)
      .field("title", "Should fail")
      .field("description", "Managers cannot create");
    expect(res.status).toBe(403);
  });

  it("GET /api/tickets — tenant sees only own tickets", async () => {
    const res = await request(app)
      .get("/api/tickets")
      .set("Authorization", `Bearer ${tenantToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThan(0);
    res.body.data.forEach((t: any) =>
      expect(t.creator.email).toBe("test-tenant@test.com"),
    );
  });

  it("GET /api/tickets — manager sees all tickets", async () => {
    const res = await request(app)
      .get("/api/tickets")
      .set("Authorization", `Bearer ${managerToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThan(0);
  });

  it("GET /api/tickets/:id — tenant cannot see others tickets", async () => {
    // Tech has no assigned tickets, so this ticket (owned by tenant) should be inaccessible
    const res = await request(app)
      .get(`/api/tickets/${ticketId}`)
      .set("Authorization", `Bearer ${techToken}`);
    expect(res.status).toBe(403);
  });
});

// ─── Workflow ────────────────────────────────────

describe("Ticket Workflow", () => {
  it("PATCH /assign — manager assigns technician", async () => {
    const res = await request(app)
      .patch(`/api/tickets/${ticketId}/assign`)
      .set("Authorization", `Bearer ${managerToken}`)
      .send({ assigneeId: techId });
    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe("ASSIGNED");
  });

  it("PATCH /status — technician starts work (ASSIGNED → IN_PROGRESS)", async () => {
    const res = await request(app)
      .patch(`/api/tickets/${ticketId}/status`)
      .set("Authorization", `Bearer ${techToken}`)
      .send({ status: "IN_PROGRESS" });
    expect(res.status).toBe(200);
  });

  it("PATCH /status — invalid transition rejected (IN_PROGRESS → OPEN)", async () => {
    const res = await request(app)
      .patch(`/api/tickets/${ticketId}/status`)
      .set("Authorization", `Bearer ${managerToken}`)
      .send({ status: "OPEN" });
    expect(res.status).toBe(400);
  });

  it("PATCH /status — technician completes work (IN_PROGRESS → DONE)", async () => {
    const res = await request(app)
      .patch(`/api/tickets/${ticketId}/status`)
      .set("Authorization", `Bearer ${techToken}`)
      .send({ status: "DONE" });
    expect(res.status).toBe(200);
  });

  it("PATCH /status — cannot transition from DONE", async () => {
    const res = await request(app)
      .patch(`/api/tickets/${ticketId}/status`)
      .set("Authorization", `Bearer ${managerToken}`)
      .send({ status: "OPEN" });
    expect(res.status).toBe(400);
  });

  it("GET /:id/activities — shows audit trail", async () => {
    const res = await request(app)
      .get(`/api/tickets/${ticketId}/activities`)
      .set("Authorization", `Bearer ${managerToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThanOrEqual(3); // CREATED + ASSIGNED + STATUS_CHANGED(s)
  });

  it("PATCH /priority — manager changes priority", async () => {
    // Create a new open ticket for priority test
    const tRes = await request(app)
      .post("/api/tickets")
      .set("Authorization", `Bearer ${tenantToken}`)
      .field("title", "Priority test")
      .field("description", "Test priority change");
    const tid = tRes.body.data.id;

    const res = await request(app)
      .patch(`/api/tickets/${tid}/priority`)
      .set("Authorization", `Bearer ${managerToken}`)
      .send({ priority: "URGENT" });
    expect(res.status).toBe(200);
    expect(res.body.data.priority).toBe("URGENT");
  });
});

// ─── Notifications ───────────────────────────────

describe("Notifications", () => {
  it("GET /api/notifications — returns user notifications", async () => {
    const res = await request(app)
      .get("/api/notifications")
      .set("Authorization", `Bearer ${techToken}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it("PATCH /api/notifications/read-all — marks all as read", async () => {
    const res = await request(app)
      .patch("/api/notifications/read-all")
      .set("Authorization", `Bearer ${techToken}`);
    expect(res.status).toBe(200);
  });
});
