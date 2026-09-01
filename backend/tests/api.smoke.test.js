const test = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");
const { startServer } = require("../server");

let server;
let cronTask;
let baseUrl;

test.before(async () => {
  ({ server, cronTask } = await startServer(0));
  baseUrl = `http://127.0.0.1:${server.address().port}/api`;
});

test.after(async () => {
  cronTask.stop();
  await new Promise((resolve, reject) =>
    server.close((error) => (error ? reject(error) : resolve())),
  );
});

test("les routes privées existent et exigent un token", async () => {
  const paths = [
    "/auth/me",
    "/user",
    "/abonnement",
    "/cotisation",
    "/revenu",
    "/depense",
    "/notification",
    "/gym",
    "/type",
    "/mode-paiement",
    "/trash",
  ];

  for (const path of paths) {
    const response = await fetch(`${baseUrl}${path}`);
    assert.equal(response.status, 401, `${path} doit répondre 401 sans token`);
    assert.deepEqual(await response.json(), { message: "Token manquant" });
  }
});

test("une route inconnue répond 404", async () => {
  const response = await fetch(`${baseUrl}/inconnue`);
  assert.equal(response.status, 404);
});

test("un membre ne peut pas modifier le profil d'un autre utilisateur", async () => {
  const token = jwt.sign(
    { id: 1, role: "MEMBRE", gyms: [] },
    process.env.JWT_SECRET,
  );
  const response = await fetch(`${baseUrl}/user/update-profil/999999`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${token}` },
  });

  assert.equal(response.status, 403);
  assert.deepEqual(await response.json(), {
    message: "Vous ne pouvez modifier que votre propre profil.",
  });
});

test("la modification administrative est interdite aux membres", async () => {
  const token = jwt.sign(
    { id: 1, role: "MEMBRE", gyms: [] },
    process.env.JWT_SECRET,
  );
  const response = await fetch(`${baseUrl}/user/update-by-admin/2`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${token}` },
  });

  assert.equal(response.status, 403);
});
