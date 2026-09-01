const test = require("node:test");
const assert = require("node:assert/strict");
const { Abonnement, Notification } = require("../models");
const { processAbonnements } = require("../utils/cron.utils");

test("le cron marque et notifie les échéances une seule fois", async (t) => {
  const originalFindAll = Abonnement.findAll;
  const originalCreate = Notification.create;
  const notifications = [];
  const now = new Date("2026-09-01T12:00:00.000Z");
  const bientot = {
    date_fin: new Date("2026-09-05T12:00:00.000Z"),
    status_abonnement: "EN_COURS",
    membre_id: 1,
    gym_id: 10,
    async save() {},
  };
  const expire = {
    date_fin: new Date("2026-08-31T12:00:00.000Z"),
    status_abonnement: "BIENTOT_EXPIRER",
    membre_id: 2,
    gym_id: 10,
    async save() {},
  };

  t.after(() => {
    Abonnement.findAll = originalFindAll;
    Notification.create = originalCreate;
  });
  Abonnement.findAll = async () => [bientot, expire];
  Notification.create = async (notification) => notifications.push(notification);

  const result = await processAbonnements(now);
  assert.deepEqual(result, { bientotExpires: 1, expires: 1 });
  assert.equal(bientot.status_abonnement, "BIENTOT_EXPIRER");
  assert.equal(expire.status_abonnement, "EXPIRE");
  assert.deepEqual(
    notifications.map((notification) => notification.context),
    ["RAPPEL_FIN", "EXPIRE"],
  );
});
