import { AppointmentCl } from "@models/AppointmentCl";
import {
  IAppointmentRDS,
  IAppointmentRDSRepository,
} from "@interfaces/AppointmentsRDSInterfaces";

export class AppointmentClRDSRepository implements IAppointmentRDSRepository {
  async create(appointmentRDS: IAppointmentRDS): Promise<IAppointmentRDS> {
    return await AppointmentCl.create(appointmentRDS);
  }

  async findById(id: string): Promise<IAppointmentRDS | null> {
    return await AppointmentCl.findByPk(id);
  }

  async update(
    id: string,
    appointmentRDS: Partial<IAppointmentRDS>
  ): Promise<IAppointmentRDS | null> {
    const { status } = appointmentRDS;
    const result = await AppointmentCl.findByPk(id);
    if (!result) {
      return null;
    }
    const newResult = await result.update({
      status: status,
    });
    return newResult;
  }
}
