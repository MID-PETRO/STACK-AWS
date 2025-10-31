import { AppointmentPe } from "@models/AppointmentPe";
import {
  IAppointmentRDS,
  IAppointmentRDSRepository,
} from "@interfaces/AppointmentsRDSInterfaces";

export class AppointmentPeRDSRepository implements IAppointmentRDSRepository {
  async create(appointmentRDS: IAppointmentRDS): Promise<IAppointmentRDS> {
    return await AppointmentPe.create(appointmentRDS);
  }

  async findById(id: string): Promise<IAppointmentRDS | null> {
    return await AppointmentPe.findByPk(id);
  }

  async update(
    id: string,
    appointmentRDS: Partial<IAppointmentRDS>
  ): Promise<IAppointmentRDS | null> {
    const { status } = appointmentRDS;
    const result = await AppointmentPe.findByPk(id);
    if (!result) {
      return null;
    }
    const newResult = await result.update({
      status: status,
    });
    return newResult;
  }
}
