"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppointmentClRDSRepository = void 0;
const AppointmentCl_1 = require("../models/AppointmentCl");
class AppointmentClRDSRepository {
    async create(appointmentRDS) {
        return await AppointmentCl_1.AppointmentCl.create(appointmentRDS);
    }
    async findById(id) {
        return await AppointmentCl_1.AppointmentCl.findByPk(id);
    }
    async update(id, appointmentRDS) {
        const { status } = appointmentRDS;
        const result = await AppointmentCl_1.AppointmentCl.findByPk(id);
        if (!result) {
            return null;
        }
        const newResult = await result.update({
            status: status,
        });
        return newResult;
    }
}
exports.AppointmentClRDSRepository = AppointmentClRDSRepository;
