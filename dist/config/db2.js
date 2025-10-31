"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.database2 = void 0;
const sequelize_typescript_1 = require("sequelize-typescript");
const AppointmentCl_1 = require("../models/AppointmentCl");
const DB_PORT2 = Number(process.env.DB_PORT_2);
const { DB_USER_2, DB_PASSWORD_2, DB_HOST_2, DB_NAME_2 } = process.env;
const database2 = new sequelize_typescript_1.Sequelize({
    dialect: "postgres",
    host: `${DB_HOST_2}`,
    port: DB_PORT2,
    username: `${DB_USER_2}`,
    password: `${DB_PASSWORD_2}`,
    database: `${DB_NAME_2}`,
    logging: false,
});
exports.database2 = database2;
database2.addModels([AppointmentCl_1.AppointmentCl]);
