import { Sequelize } from "sequelize-typescript";
import { AppointmentPe } from "@models/AppointmentPe";

const DB_PORT1 = Number(process.env.DB_PORT_1);
const { DB_USER_1, DB_PASSWORD_1, DB_HOST_1, DB_NAME_1 } = process.env;

const database1 = new Sequelize({
  dialect: "postgres",
  host: `${DB_HOST_1}`,
  port: DB_PORT1,
  username: `${DB_USER_1}`,
  password: `${DB_PASSWORD_1}`,
  database: `${DB_NAME_1}`,
  logging: false,
});

database1.addModels([AppointmentPe]);

export { database1 };
