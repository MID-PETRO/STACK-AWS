import { Repository } from "@interfaces/RepositoryInterfaces";

export interface IAppointmentPayload {
  centerId: number;
  specialtyId: number;
  medicId: number;
  date: string;
}

export interface IAppointment {
  insuredId: string;
  scheduleId: number;
  countryISO: "PE" | "CL";
  status: "pending" | "completed";
  space: IAppointmentPayload;
}

export interface IAppointmentRepository extends Repository<IAppointment> {}

export interface IAppointmentService {
  createAppointment(appointment: IAppointment): Promise<IAppointment>;
  findAppointmentById(id: string): Promise<IAppointment | null>;
  updateAppointment(
    id: string,
    product: Partial<IAppointment>
  ): Promise<IAppointment | null>;
}
