"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppointmentRDSService = void 0;
class AppointmentRDSService {
    constructor(appointmentRDSRepository) {
        this.appointmentRDSRepository = appointmentRDSRepository;
    }
    async createAppointmentRDS(appointmentRDS) {
        return this.appointmentRDSRepository.create(appointmentRDS);
    }
    async findAppointmentRDSById(id) {
        return this.appointmentRDSRepository.findById(id);
    }
    async updateAppointmentRDS(id, appointmentRDS) {
        return this.appointmentRDSRepository.update(id, appointmentRDS);
    }
}
exports.AppointmentRDSService = AppointmentRDSService;
