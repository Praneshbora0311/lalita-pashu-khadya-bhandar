import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.TEST_BASE_URL || "http://127.0.0.1:3000";
const ADMIN_USER = process.env.TEST_ADMIN_USER || "";
const ADMIN_PASS = process.env.TEST_ADMIN_PASS || "";
if (!ADMIN_USER || !ADMIN_PASS) {
  throw new Error("Set TEST_ADMIN_USER and TEST_ADMIN_PASS environment variables before running tests/verify.mjs.");
}

const ANIMALS = ["cow", "horses", "goats", "sheep", "hens", "buffaloes"];

async function fetchText(urlPath, init = {}) {
  const res = await fetch(`${BASE}${urlPath}`, init);
  const text = await res.text();
  return { res, text };
}

async function run() {
  console.log("=== 1. Public Routes & Empty Catalogues ===");
  const home = await fetchText("/");
  assert.equal(home.res.status, 200, "Homepage should return 200");
  assert.match(home.text, /LALITA PASHU KHADYA BHANDAR/);
  assert.match(home.text, /ललिता पशु खाद्य भांडार/);
  assert.match(home.text, /पेंड, भुसा, चुनी व पशुखाद्याचे रिटेल व होलसेल विक्रेते/);
  assert.match(home.text, /9422033035/);
  assert.match(home.text, /9404314103/);
  assert.match(home.text, /7498503346/);
  assert.match(home.text, /No products added yet\./);
  assert.doesNotMatch(home.text, /₹|\bMRP\b|\bdiscount\b/i, "No pricing allowed!");
  console.log("  OK: Homepage branding, phones, empty state, and zero pricing verified.");

  for (const slug of ANIMALS) {
    const page = await fetchText(`/catalogue/${slug}`);
    assert.equal(page.res.status, 200, `/catalogue/${slug} should return 200`);
    assert.match(page.text, /No products added yet\./, `${slug} should start empty`);
    assert.doesNotMatch(page.text, /₹|\bMRP\b/i, `${slug} must not show prices`);
    console.log(`  OK: /catalogue/${slug} empty & accessible`);
  }

  for (const route of ["/catalogue", "/about", "/gallery", "/contact", "/sitemap.xml", "/robots.txt"]) {
    const r = await fetchText(route);
    assert.equal(r.res.status, 200, `${route} should return 200`);
    console.log(`  OK: ${route} -> 200`);
  }

  const robots = await fetchText("/robots.txt");
  assert.match(robots.text, /Disallow:\s*\/admin/i);

  console.log("=== 2. Security & Unauthorized Access ===");
  const unauthGet = await fetch(`${BASE}/api/admin/products`);
  assert.equal(unauthGet.status, 401, "Unauthenticated GET /api/admin/products must be 401");

  const unauthPost = await fetch(`${BASE}/api/admin/products`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "Hack", animalSlug: "cow", imageUrl: "/images/animals/cow.jpg" }),
  });
  assert.equal(unauthPost.status, 401, "Unauthenticated POST /api/admin/products must be 401");

  const unauthAdminPage = await fetchText("/admin");
  assert.equal(unauthAdminPage.res.status, 200);
  assert.match(unauthAdminPage.text, /Sign in to Dashboard/);
  assert.doesNotMatch(unauthAdminPage.text, /bora@1008/, "Password must never appear in HTML!");

  const badLogin = await fetch(`${BASE}/api/admin/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: ADMIN_USER, password: "wrong-password" }),
  });
  assert.equal(badLogin.status, 401, "Wrong password must return 401");

  const badMediaTraversal = await fetch(`${BASE}/api/media/..%2F..%2F.env.local`);
  assert.ok([400, 404].includes(badMediaTraversal.status), "Path traversal must be blocked");
  console.log("  OK: Unauthorized access, credential leak check, and traversal guards passed.");

  console.log("=== 3. Admin Login + Full Product CRUD + Cleanup ===");
  const loginRes = await fetch(`${BASE}/api/admin/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: ADMIN_USER, password: ADMIN_PASS }),
  });
  assert.equal(loginRes.status, 200, "Admin login should succeed");
  const setCookie = loginRes.headers.get("set-cookie");
  assert.ok(setCookie && setCookie.includes("lpkb_admin_session="), "HttpOnly session cookie must be set");
  assert.match(setCookie, /HttpOnly/i);
  const cookieHeader = setCookie.split(";")[0];

  const overviewRes = await fetch(`${BASE}/api/admin/overview`, {
    headers: { Cookie: cookieHeader },
  });
  assert.equal(overviewRes.status, 200);
  const overview = await overviewRes.json();
  assert.equal(overview.stats.totalProducts, 0, "Database must start with 0 products!");
  console.log("  OK: Admin login succeeded, overview shows 0 products.");

  // Upload a fake non-image file and verify it's REJECTED
  const badForm = new FormData();
  badForm.append("file", new Blob(["not an image"], { type: "image/png" }), "fake.png");
  const badUpload = await fetch(`${BASE}/api/admin/upload`, {
    method: "POST",
    headers: { Cookie: cookieHeader },
    body: badForm,
  });
  assert.equal(badUpload.status, 400, "Fake PNG bytes must be rejected by magic-byte check!");
  console.log("  OK: Invalid image payload rejected cleanly.");

  // Upload a REAL valid PNG (our existing cutout hen.png)
  const samplePngPath = path.join(process.cwd(), "public", "images", "cutouts", "hen.png");
  const pngBytes = fs.readFileSync(samplePngPath);
  const goodForm = new FormData();
  goodForm.append("file", new Blob([pngBytes], { type: "image/png" }), "qa-sample.png");
  const uploadRes = await fetch(`${BASE}/api/admin/upload`, {
    method: "POST",
    headers: { Cookie: cookieHeader },
    body: goodForm,
  });
  assert.equal(uploadRes.status, 201, "Valid PNG upload should succeed");
  const uploaded = await uploadRes.json();
  assert.ok(uploaded.image.url.startsWith("/api/media/"));

  // Create test product
  const createRes = await fetch(`${BASE}/api/admin/products`, {
    method: "POST",
    headers: { Cookie: cookieHeader, "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "QA Verification Feed Item",
      description: "Temporary automated test item — deleted immediately after check.",
      animalSlug: "cow",
      imageUrl: uploaded.image.url,
      isPublished: true,
      isAvailable: true,
    }),
  });
  assert.equal(createRes.status, 201);
  const created = await createRes.json();
  const productId = created.product.id;

  // Verify it appears live on /catalogue/cow
  const cowAfterCreate = await fetchText("/catalogue/cow");
  assert.match(cowAfterCreate.text, /QA Verification Feed Item/);
  assert.match(cowAfterCreate.text, /Available Products/);
  assert.match(cowAfterCreate.text, /wa\.me\/919404314103/);
  console.log("  OK: Created product visible on /catalogue/cow with WhatsApp link.");

  // Mark unavailable & verify section update
  const patchRes = await fetch(`${BASE}/api/admin/products/${productId}`, {
    method: "PATCH",
    headers: { Cookie: cookieHeader, "Content-Type": "application/json" },
    body: JSON.stringify({ isAvailable: false }),
  });
  assert.equal(patchRes.status, 200);
  const cowUnavail = await fetchText("/catalogue/cow");
  assert.match(cowUnavail.text, /Currently Unavailable/);
  console.log("  OK: Unavailable toggle moves product to Currently Unavailable.");

  // Delete product & verify empty state restored
  const delRes = await fetch(`${BASE}/api/admin/products/${productId}`, {
    method: "DELETE",
    headers: { Cookie: cookieHeader },
  });
  assert.equal(delRes.status, 200);
  const cowAfterDelete = await fetchText("/catalogue/cow");
  assert.match(cowAfterDelete.text, /No products added yet\./);
  console.log("  OK: Deleted product cleanly; /catalogue/cow restored to empty.");

  // Logout & verify cookie invalidated
  await fetch(`${BASE}/api/admin/auth/logout`, {
    method: "POST",
    headers: { Cookie: cookieHeader },
  });
  const afterLogout = await fetch(`${BASE}/api/admin/overview`, {
    headers: { Cookie: cookieHeader },
  });
  assert.equal(afterLogout.status, 401, "Session must be invalid after logout!");
  console.log("  OK: Logout revoked server session.");

  console.log("\nALL API, SECURITY, CRUD & PERSISTENCE CHECKS PASSED!");
}

run().catch((err) => {
  console.error("VERIFICATION FAILED:", err);
  process.exit(1);
});
