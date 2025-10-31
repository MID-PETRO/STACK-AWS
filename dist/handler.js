"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.appointmentSqsEvent = exports.appointmentCl = exports.appointmentPe = exports.getAppointment = exports.createAppointment = void 0;
const appointmentService_1 = require("./services/appointmentService");
const aws_sdk_1 = __importDefault(require("aws-sdk"));
const yup = __importStar(require("yup"));
const appointmentPeRepositories_1 = require("./repositories/appointmentPeRepositories");
const appointmentClRepositories_1 = require("./repositories/appointmentClRepositories");
const sns = new aws_sdk_1.default.SNS();
const topicARN = process.env.SNS_TOPIC_ARN;
const docClient = new aws_sdk_1.default.DynamoDB.DocumentClient();
const eventBridge = new aws_sdk_1.default.EventBridge();
const tableName = "AppointmentsTable";
const headers = {
    "content-type": "application/json",
};
const appointmentPeRDSRepository = new appointmentPeRepositories_1.AppointmentPeRDSRepository();
const appointmentPeRDSService = new appointmentService_1.AppointmentRDSService(appointmentPeRDSRepository);
const appointmentClRDSRepository = new appointmentClRepositories_1.AppointmentClRDSRepository();
const appointmentClRDSService = new appointmentService_1.AppointmentRDSService(appointmentClRDSRepository);
class HttpError extends Error {
    constructor(statusCode, body = {}) {
        super(JSON.stringify(body));
        this.statusCode = statusCode;
    }
}
const handleError = (e) => {
    if (e instanceof yup.ValidationError) {
        return {
            statusCode: 400,
            headers,
            body: JSON.stringify({
                errors: e.errors,
            }),
        };
    }
    if (e instanceof SyntaxError) {
        return {
            statusCode: 400,
            headers,
            body: JSON.stringify({
                error: `invalid request body format : "${e.message}"`,
            }),
        };
    }
    if (e instanceof HttpError) {
        return {
            statusCode: e.statusCode,
            headers,
            body: e.message,
        };
    }
    throw e;
};
const createAppointment = async (event) => {
    try {
        const reqBody = JSON.parse(event.body);
        const newAppointment = reqBody;
        const params = {
            TopicArn: topicARN,
            Message: JSON.stringify({
                insuredId: newAppointment.insuredId,
                scheduleId: newAppointment.scheduleId,
                countryIso: newAppointment.countryISO,
                status: newAppointment.status,
                centerId: newAppointment.space.centerId,
                specialtyId: newAppointment.space.specialtyId,
                medicId: newAppointment.space.medicId,
                date: newAppointment.space.date,
            }),
            MessageAttributes: {
                countryISO: {
                    DataType: "String",
                    StringValue: newAppointment.countryISO,
                },
            },
        };
        console.log(topicARN);
        await docClient
            .put({ TableName: tableName, Item: newAppointment })
            .promise();
        await sns.publish(params).promise();
        return {
            statusCode: 201,
            headers,
            body: JSON.stringify(newAppointment),
        };
    }
    catch (error) {
        return handleError(error);
    }
};
exports.createAppointment = createAppointment;
const fetchAppointmentById = async (id) => {
    const output = await docClient
        .get({
        TableName: tableName,
        Key: {
            insuredId: id,
        },
    })
        .promise();
    if (!output.Item) {
        throw new HttpError(404, { error: "not found" });
    }
    return output.Item;
};
const getAppointment = async (event) => {
    try {
        const product = await fetchAppointmentById(event.pathParameters?.id);
        return {
            statusCode: 200,
            headers,
            body: JSON.stringify(product),
        };
    }
    catch (error) {
        return handleError(error);
    }
};
exports.getAppointment = getAppointment;
const appointmentPe = async (event) => {
    for (const record of event.Records) {
        try {
            // SNS envía mensajes dentro de body.Message (string JSON)
            const body = JSON.parse(record.body);
            const message = body.Message ? JSON.parse(body.Message) : body;
            // Inserta registro en PostgreSQL
            const result = await appointmentPeRDSService.createAppointmentRDS(message);
            console.log(result);
            console.log(`✅ Registro guardado en RDS (PE) para insuredId=${message.insuredId}`);
            // Emite evento a EventBridge
            await eventBridge
                .putEvents({
                Entries: [
                    {
                        Source: "appointment.service",
                        DetailType: "AppointmentProcessed",
                        Detail: JSON.stringify({
                            insuredId: message.insuredId,
                            status: "completed",
                        }),
                        EventBusName: "default",
                    },
                ],
            })
                .promise();
            console.log(`Evento enviado a EventBridge (PE): insuredId=${message.insuredId}`);
        }
        catch (error) {
            console.error("❌ Error procesando mensaje PE:", error);
        }
    }
};
exports.appointmentPe = appointmentPe;
const appointmentCl = async (event) => {
    for (const record of event.Records) {
        try {
            const body = JSON.parse(record.body);
            const message = body.Message ? JSON.parse(body.Message) : body;
            const result = await appointmentClRDSService.createAppointmentRDS(message);
            console.log(result);
            console.log(`✅ Registro guardado en RDS (PE) para insuredId=${message.insuredId}`);
            await eventBridge
                .putEvents({
                Entries: [
                    {
                        Source: "appointment.service",
                        DetailType: "AppointmentProcessed",
                        Detail: JSON.stringify({
                            insuredId: message.insuredId,
                            status: "completed",
                        }),
                        EventBusName: "default",
                    },
                ],
            })
                .promise();
            console.log(`📤 Evento enviado a EventBridge (CL): insuredId=${message.insuredId}`);
        }
        catch (error) {
            console.error("❌ Error procesando mensaje CL:", error);
        }
    }
};
exports.appointmentCl = appointmentCl;
const appointmentSqsEvent = async (event) => {
    console.log("SQS confirmation event received:", JSON.stringify(event));
    for (const record of event.Records) {
        try {
            const body = JSON.parse(record.body);
            const detail = body["detail"] ? body.detail : body;
            const { insuredId, status } = detail;
            // Actualizar en DynamoDB
            const newAppointment = await fetchAppointmentById(insuredId);
            const appointment = {
                ...newAppointment,
                status: "completed",
            };
            await docClient
                .put({
                TableName: tableName,
                Item: appointment,
            })
                .promise();
            console.log(`Updated appointment ${insuredId} → ${status}`);
        }
        catch (err) {
            console.error("Error processing SQS record", err);
        }
    }
    return { statusCode: 200 };
};
exports.appointmentSqsEvent = appointmentSqsEvent;
// exports.handler = serverless(app);
