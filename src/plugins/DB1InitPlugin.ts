import { database1 } from "@config/db1";

class DB1InitPlugin {
  hooks = {
    before: async () => {
      await database1.sync({ force: true });
      console.log("Database 1 conected");
    },
  };
}

module.exports = DB1InitPlugin;
