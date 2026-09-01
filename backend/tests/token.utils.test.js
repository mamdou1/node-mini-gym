const test = require("node:test");
const assert = require("node:assert/strict");
const {
  generateAccessToken,
  generateRefreshToken,
  verifyToken,
} = require("../utils/token.utils");

const originalJwtSecret = process.env.JWT_SECRET;
const originalRefreshSecret = process.env.REFRESH_SECRET;

test.before(() => {
  process.env.JWT_SECRET = "jwt-secret-de-test";
  process.env.REFRESH_SECRET = "refresh-secret-de-test";
});

test.after(() => {
  process.env.JWT_SECRET = originalJwtSecret;
  process.env.REFRESH_SECRET = originalRefreshSecret;
});

test("génère et vérifie un access token", () => {
  const token = generateAccessToken({ id: 4, role: "ADMIN", gyms: [2] });
  const payload = verifyToken(token, process.env.JWT_SECRET);

  assert.equal(payload.id, 4);
  assert.equal(payload.role, "ADMIN");
  assert.deepEqual(payload.gyms, [2]);
  assert.ok(payload.exp > payload.iat);
});

test("génère un refresh token avec la bonne clé", () => {
  const token = generateRefreshToken({ id: 9, role: "MEMBRE" });
  const payload = verifyToken(token, process.env.REFRESH_SECRET);

  assert.equal(payload.id, 9);
  assert.equal(payload.role, "MEMBRE");
  assert.ok(payload.exp > payload.iat);
  assert.throws(() => verifyToken(token, process.env.JWT_SECRET));
});
