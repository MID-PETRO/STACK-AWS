import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { IAppointment } from "@interfaces/ApointmentsInterfaces";
import { AppointmentRDSService } from "@services/appointmentService";
import {
  IAppointmentRDSRepository,
  IAppointmentRDSService,
} from "@interfaces/AppointmentsRDSInterfaces";
import { SQSEvent } from "aws-lambda";
import AWS from "aws-sdk";
import * as yup from "yup";
import { AppointmentPeRDSRepository } from "@repositories/appointmentPeRepositories";
import { AppointmentClRDSRepository } from "@repositories/appointmentClRepositories";

const sns = new AWS.SNS();
const topicARN = process.env.SNS_TOPIC_ARN;
const docClient = new AWS.DynamoDB.DocumentClient();
const eventBridge = new AWS.EventBridge();
const tableName = "AppointmentsTable";
const headers = {
  "content-type": "application/json",
};

const appointmentPeRDSRepository: IAppointmentRDSRepository =
  new AppointmentPeRDSRepository();
const appointmentPeRDSService: IAppointmentRDSService =
  new AppointmentRDSService(appointmentPeRDSRepository);

const appointmentClRDSRepository: IAppointmentRDSRepository =
  new AppointmentClRDSRepository();
const appointmentClRDSService: IAppointmentRDSService =
  new AppointmentRDSService(appointmentClRDSRepository);

class HttpError extends Error {
  constructor(public statusCode: number, body: Record<string, unknown> = {}) {
    super(JSON.stringify(body));
  }
}

const handleError = (e: unknown) => {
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

export const createAppointment = async (
  event: APIGatewayProxyEvent
): Promise<APIGatewayProxyResult> => {
  try {
    const reqBody = JSON.parse(event.body as string);
    const newAppointment: IAppointment = reqBody;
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
  } catch (error) {
    return handleError(error);
  }
};

const fetchAppointmentById = async (id: string) => {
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

export const getAppointment = async (
  event: APIGatewayProxyEvent
): Promise<APIGatewayProxyResult> => {
  try {
    const product = await fetchAppointmentById(
      event.pathParameters?.id as string
    );

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify(product),
    };
  } catch (error) {
    return handleError(error);
  }
};

export const appointmentPe = async (event: SQSEvent) => {
  for (const record of event.Records) {
    try {
      // SNS envía mensajes dentro de body.Message (string JSON)
      const body = JSON.parse(record.body);
      const message = body.Message ? JSON.parse(body.Message) : body;

      // Inserta registro en PostgreSQL

      const result = await appointmentPeRDSService.createAppointmentRDS(
        message
      );
      console.log(result);

      console.log(
        `✅ Registro guardado en RDS (PE) para insuredId=${message.insuredId}`
      );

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

      console.log(
        `Evento enviado a EventBridge (PE): insuredId=${message.insuredId}`
      );
    } catch (error) {
      console.error("❌ Error procesando mensaje PE:", error);
    }
  }
};

export const appointmentCl = async (event: SQSEvent) => {
  for (const record of event.Records) {
    try {
      const body = JSON.parse(record.body);
      const message = body.Message ? JSON.parse(body.Message) : body;

      const result = await appointmentClRDSService.createAppointmentRDS(
        message
      );
      console.log(result);

      console.log(
        `✅ Registro guardado en RDS (PE) para insuredId=${message.insuredId}`
      );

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

      console.log(
        `📤 Evento enviado a EventBridge (CL): insuredId=${message.insuredId}`
      );
    } catch (error) {
      console.error("❌ Error procesando mensaje CL:", error);
    }
  }
};

export const appointmentSqsEvent = async (event: SQSEvent) => {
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
    } catch (err) {
      console.error("Error processing SQS record", err);
    }
  }

  return { statusCode: 200 };
};

// exports.handler = serverless(app);
