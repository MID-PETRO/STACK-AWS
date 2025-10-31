import {
  IAppointmentRDSRepository,
  IAppointmentRDSService,
  IAppointmentRDS,
} from "@interfaces/AppointmentsRDSInterfaces";

export class AppointmentRDSService implements IAppointmentRDSService {
  private appointmentRDSRepository: IAppointmentRDSRepository;

  constructor(appointmentRDSRepository: IAppointmentRDSRepository) {
    this.appointmentRDSRepository = appointmentRDSRepository;
  }

  async createAppointmentRDS(
    appointmentRDS: IAppointmentRDS
  ): Promise<IAppointmentRDS> {
    return this.appointmentRDSRepository.create(appointmentRDS);
  }

  async findAppointmentRDSById(id: string): Promise<IAppointmentRDS | null> {
    return this.appointmentRDSRepository.findById(id);
  }

  async updateAppointmentRDS(
    id: string,
    appointmentRDS: Partial<IAppointmentRDS>
  ): Promise<IAppointmentRDS | null> {
    return this.appointmentRDSRepository.update(id, appointmentRDS);
  }
}
