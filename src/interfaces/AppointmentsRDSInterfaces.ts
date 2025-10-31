import { Repository } from "@interfaces/RepositoryInterfaces";

export interface IAppointmentRDS {
  insuredId: string;
  scheduleId: number;
  countryISO: string;
  status: string;
  centerId: number;
  specialtyId: number;
  medicId: number;
  date: Date;
}

export interface IAppointmentRDSRepository
  extends Repository<IAppointmentRDS> {}

export interface IAppointmentRDSService {
  createAppointmentRDS(
    appointmentRDS: IAppointmentRDS
  ): Promise<IAppointmentRDS>;
  findAppointmentRDSById(id: string): Promise<IAppointmentRDS | null>;
  updateAppointmentRDS(
    id: string,
    appointmentRDS: Partial<IAppointmentRDS>
  ): Promise<IAppointmentRDS | null>;
}
