import {
  AllowNull,
  Column,
  DataType,
  Model,
  PrimaryKey,
  Table,
} from "sequelize-typescript";
import { IAppointmentRDS } from "@interfaces/AppointmentsRDSInterfaces";

@Table
class AppointmentCl extends Model<IAppointmentRDS> {
  @PrimaryKey
  @AllowNull(false)
  @Column(DataType.STRING(5))
  insuredId!: string;

  @AllowNull(false)
  @Column(DataType.NUMBER)
  scheduleId!: number;

  @AllowNull(false)
  @Column({ type: DataType.ENUM("CL") })
  countryISO!: string;

  @AllowNull(false)
  @Column({ type: DataType.ENUM("pending", "completed") })
  status!: string;

  @AllowNull(false)
  @Column(DataType.NUMBER)
  centerId!: number;

  @AllowNull(false)
  @Column(DataType.NUMBER)
  specialtyId!: number;

  @AllowNull(false)
  @Column(DataType.NUMBER)
  medicId!: number;

  @AllowNull(false)
  @Column(DataType.DATE)
  date!: Date;
}

export { AppointmentCl };
