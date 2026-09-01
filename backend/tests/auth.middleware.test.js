const test = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");
const { verifyToken } = require("../middlewares/auth.middleware");

const originalSecret = process.env.JWT_SECRET;

test.before(() => {
  process.env.JWT_SECRET = "secret-de-test-gym-manager";
});

test.after(() => {
  process.env.JWT_SECRET = originalSecret;
});

function responseRecorder() {
  return {
    statusCode: 200,
    payload: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.payload = payload;
      return this;
    },
  };
}

test("refuse une requête sans jeton", () => {
  const req = { headers: {} };
  const res = responseRecorder();
  let nextCalled = false;

  verifyToken(req, res, () => {
    nextCalled = true;
  });

  assert.equal(res.statusCode, 401);
  assert.deepEqual(res.payload, { message: "Token manquant" });
  assert.equal(nextCalled, false);
});

test("refuse un jeton invalide", () => {
  const req = { headers: { authorization: "Bearer jeton-invalide" } };
  const res = responseRecorder();

  verifyToken(req, res, () => assert.fail("next ne doit pas être appelé"));

  assert.equal(res.statusCode, 403);
  assert.deepEqual(res.payload, { message: "Token invalide" });
});

test("accepte un jeton valide et remplit req.user", () => {
  const token = jwt.sign(
    { id: 7, role: "ADMIN", gyms: [12, 13] },
    process.env.JWT_SECRET,
  );
  const req = { headers: { authorization: `Bearer ${token}` } };
  const res = responseRecorder();
  let nextCalled = false;

  verifyToken(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
  assert.deepEqual(req.user, {
    _id: 7,
    role: "ADMIN",
    gym: 12,
    gyms: [12, 13],
  });
});
