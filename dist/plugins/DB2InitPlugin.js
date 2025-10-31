"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const db2_1 = require("../config/db2");
class DB2InitPlugin {
    constructor() {
        this.hooks = {
            before: async () => {
                await db2_1.database2.sync({ force: true });
                console.log("Database 2 conected");
            },
        };
    }
}
module.exports = DB2InitPlugin;
