"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppointmentPeRDSRepository = void 0;
const AppointmentPe_1 = require("../models/AppointmentPe");
class AppointmentPeRDSRepository {
    async create(appointmentRDS) {
        return await AppointmentPe_1.AppointmentPe.create(appointmentRDS);
    }
    async findById(id) {
        return await AppointmentPe_1.AppointmentPe.findByPk(id);
    }
    async update(id, appointmentRDS) {
        const { status } = appointmentRDS;
        const result = await AppointmentPe_1.AppointmentPe.findByPk(id);
        if (!result) {
            return null;
        }
        const newResult = await result.update({
            status: status,
        });
        return newResult;
    }
}
exports.AppointmentPeRDSRepository = AppointmentPeRDSRepository;
