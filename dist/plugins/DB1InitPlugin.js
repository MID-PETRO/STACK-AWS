"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const db1_1 = require("../config/db1");
class DB1InitPlugin {
    constructor() {
        this.hooks = {
            before: async () => {
                await db1_1.database1.sync({ force: true });
                console.log("Database 1 conected");
            },
        };
    }
}
module.exports = DB1InitPlugin;
