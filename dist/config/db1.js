"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.database1 = void 0;
const sequelize_typescript_1 = require("sequelize-typescript");
const AppointmentPe_1 = require("../models/AppointmentPe");
const DB_PORT1 = Number(process.env.DB_PORT_1);
const { DB_USER_1, DB_PASSWORD_1, DB_HOST_1, DB_NAME_1 } = process.env;
const database1 = new sequelize_typescript_1.Sequelize({
    dialect: "postgres",
    host: `${DB_HOST_1}`,
    port: DB_PORT1,
    username: `${DB_USER_1}`,
    password: `${DB_PASSWORD_1}`,
    database: `${DB_NAME_1}`,
    logging: false,
});
exports.database1 = database1;
database1.addModels([AppointmentPe_1.AppointmentPe]);
