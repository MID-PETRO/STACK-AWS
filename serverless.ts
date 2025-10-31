import type { AWS } from "@serverless/typescript";
import "dotenv/config";

const rdsHost1 = process.env.DB_HOST_1 as string;
const rdsUser1 = process.env.DB_USER_1 as string;
const rdsPass1 = process.env.DB_PASSWORD_1 as string;
const rdsName1 = process.env.DB_NAME_1 as string;
const rdsHost2 = process.env.DB_HOST_2 as string;
const rdsUser2 = process.env.DB_USER_2 as string;
const rdsPass2 = process.env.DB_PASSWORD_2 as string;
const rdsName2 = process.env.DB_NAME_2 as string;

const serverlessConfiguration: AWS = {
  service: "test",
  frameworkVersion: "4",

  provider: {
    name: "aws",
    runtime: "nodejs20.x",
    stage: "dev",
    region: "us-east-1",
    environment: {
      SNS_TOPIC_ARN: { Ref: "SNSTopic" },
      DYNAMO_TABLE: "${self:service}-${self:provider.stage}-Appointments",
      SqsPE: "${self:service}-sqs-pe-${sls:stage}",
      SqsCL: "${self:service}-sqs-cl-${sls:stage}",
      SqsEvent: "${self:service}-sqs-event-${self:provider.stage}",
      RDS_HOST1: rdsHost1,
      RDS_USER1: rdsUser1,
      RDS_PASS1: rdsPass1,
      RDS_DB1: rdsName1,
      RDS_HOST2: rdsHost2,
      RDS_USER2: rdsUser2,
      RDS_PASS2: rdsPass2,
      RDS_DB2: rdsName2,
    },
    iamRoleStatements: [
      {
        Effect: "Allow",
        Action: [
          "dynamodb:PutItem",
          "dynamodb:GetItem",
          "dynamodb:UpdateItem",
          "dynamodb:Scan",
          "dynamodb:Query",
        ],
        Resource:
          "arn:aws:dynamodb:${self:provider.region}:*:table/AppointmentsTable",
      },
    ],
  },

  functions: {
    createAppointment: {
      handler: "src/handler.createAppointment",
      events: [
        {
          httpApi: {
            path: "/appointment",
            method: "post",
          },
        },
      ],
    },
    getAppointment: {
      handler: "src/handler.getAppointment",
      events: [
        {
          httpApi: {
            path: "/appointment/{id}",
            method: "get",
          },
        },
      ],
    },
    appointmentPe: {
      handler: "src/handler.appointmentPe",
      events: [
        {
          sqs: {
            arn: "arn:aws:sqs:${self:provider.region}:${aws:accountId}:${self:provider.environment.SqsPE}",
          },
        },
      ],
    },
    appointmentCl: {
      handler: "src/handler.appointmentCl",
      events: [
        {
          sqs: {
            arn: "arn:aws:sqs:${self:provider.region}:${aws:accountId}:${self:provider.environment.SqsCL}",
          },
        },
      ],
    },
    appointmentSqsEvent: {
      handler: "src/handler.appointmentSqsEvent",
      events: [
        {
          sqs: {
            arn: "arn:aws:sqs:${self:provider.region}:${aws:accountId}:${self:provider.environment.SqsEvent}",
          },
        },
      ],
    },
  },

  resources: {
    Resources: {
      AppointmentsTable: {
        Type: "AWS::DynamoDB::Table",
        Properties: {
          TableName: "AppointmentsTable",
          ProvisionedThroughput: {
            ReadCapacityUnits: 1,
            WriteCapacityUnits: 1,
          },
          AttributeDefinitions: [
            {
              AttributeName: "insuredId",
              AttributeType: "S",
            },
          ],
          KeySchema: [
            {
              AttributeName: "insuredId",
              KeyType: "HASH",
            },
          ],
        },
      },
      SNSTopic: {
        Type: "AWS::SNS::Topic",
        Properties: {
          TopicName: "${self:service}-${self:provider.stage}-Topic",
        },
      },
      SqsPE: {
        Type: "AWS::SQS::Queue",
        Properties: {
          QueueName: "${self:provider.environment.SqsPE}",
        },
      },
      SqsCL: {
        Type: "AWS::SQS::Queue",
        Properties: {
          QueueName: "${self:provider.environment.SqsCL}",
        },
      },
      SqsEvent: {
        Type: "AWS::SQS::Queue",
        Properties: {
          QueueName: "${self:provider.environment.SqsEvent}",
        },
      },
      AppointmentProcessedRule: {
        Type: "AWS::Events::Rule",
        Properties: {
          Name: "${self:service}-${self:provider.stage}-AppointmentProcessedRule",
          EventPattern: {
            source: ["appointment.service"],
            "detail-type": ["AppointmentProcessed"],
          },
          Targets: [
            {
              Arn: { "Fn::GetAtt": ["SqsEvent", "Arn"] },
              Id: "TargetQueue",
            },
          ],
        },
      },
      AppointmentEventQueuePolicy: {
        Type: "AWS::SQS::QueuePolicy",
        Properties: {
          Queues: [{ Ref: "SqsEvent" }],
          PolicyDocument: {
            Statement: [
              {
                Effect: "Allow",
                Principal: {
                  Service: "events.amazonaws.com",
                },
                Action: "sqs:SendMessage",
                Resource: { "Fn::GetAtt": ["SqsEvent", "Arn"] },
              },
            ],
          },
        },
      },
      SubscriptionPE: {
        Type: "AWS::SNS::Subscription",
        Properties: {
          Protocol: "sqs",
          TopicArn: { Ref: "SNSTopic" },
          Endpoint: { "Fn::GetAtt": ["SqsPE", "Arn"] },
          FilterPolicy: {
            countryISO: ["PE"],
          },
        },
      },
      SubscriptionCL: {
        Type: "AWS::SNS::Subscription",
        Properties: {
          Protocol: "sqs",
          TopicArn: { Ref: "SNSTopic" },
          Endpoint: { "Fn::GetAtt": ["SqsCL", "Arn"] },
          FilterPolicy: {
            countryISO: ["CL"],
          },
        },
      },
      SQSPolicyPE: {
        Type: "AWS::SQS::QueuePolicy",
        Properties: {
          Queues: [{ Ref: "SqsPE" }],
          PolicyDocument: {
            Statement: [
              {
                Effect: "Allow",
                Principal: "*",
                Action: "sqs:SendMessage",
                Resource: { "Fn::GetAtt": ["SqsPE", "Arn"] },
                Condition: {
                  ArnEquals: {
                    "aws:SourceArn": { Ref: "SNSTopic" },
                  },
                },
              },
            ],
          },
        },
      },
      SQSPolicyCL: {
        Type: "AWS::SQS::QueuePolicy",
        Properties: {
          Queues: [{ Ref: "SqsCL" }],
          PolicyDocument: {
            Statement: [
              {
                Effect: "Allow",
                Principal: "*",
                Action: "sqs:SendMessage",
                Resource: { "Fn::GetAtt": ["SqsCL", "Arn"] },
                Condition: {
                  ArnEquals: {
                    "aws:SourceArn": { Ref: "SNSTopic" },
                  },
                },
              },
            ],
          },
        },
      },
    },
  },
  plugins: [
    "./dist/plugins/DB1InitPlugin.js",
    "./dist/plugins/DB2InitPlugin.js",
    "serverless-offline",
  ],
};

module.exports = serverlessConfiguration;
