import { Sequelize } from "sequelize-typescript";
import { AppointmentCl } from "@models/AppointmentCl";

const DB_PORT2 = Number(process.env.DB_PORT_2);
const { DB_USER_2, DB_PASSWORD_2, DB_HOST_2, DB_NAME_2 } = process.env;

const database2 = new Sequelize({
  dialect: "postgres",
  host: `${DB_HOST_2}`,
  port: DB_PORT2,
  username: `${DB_USER_2}`,
  password: `${DB_PASSWORD_2}`,
  database: `${DB_NAME_2}`,
  logging: false,
});

database2.addModels([AppointmentCl]);

export { database2 };
