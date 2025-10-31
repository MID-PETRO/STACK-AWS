import { database2 } from "@config/db2";

class DB2InitPlugin {
  hooks = {
    before: async () => {
      await database2.sync({ force: true });
      console.log("Database 2 conected");
    },
  };
}

module.exports = DB2InitPlugin;
