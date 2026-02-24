import * as lambda from 'aws-cdk-lib/aws-lambda';
import { NodejsFunction } from "aws-cdk-lib/aws-lambda-nodejs";
import * as cdk from 'aws-cdk-lib/core';
import { Construct } from 'constructs';
import * as cloudwatch from 'aws-cdk-lib/aws-cloudwatch';

export class SampleStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // Create a Lambda function with TypeScript code
    const sampleFunction = new NodejsFunction(this, 'SampleFunction', {
      runtime: lambda.Runtime.NODEJS_24_X,
      handler: 'index.handler',
      timeout: cdk.Duration.seconds(30),
    });

    // Tag the Lambda function with errorMetric=high
    cdk.Tags.of(sampleFunction).add('errorMetric', 'high');

    // Create a CloudWatch alarm based on Metrics Insights query
    // Note: For the alarm to work with tag-based queries, we need to use a metric math expression
    const metricsInsightsQuery = new cloudwatch.MathExpression({
      expression: 'SELECT SUM(Errors) FROM "AWS/Lambda" WHERE tag."errorMetric" = \'high\' GROUP BY tag."aws:cloudformation:logical-id" ORDER BY SUM() DESC',
      period: cdk.Duration.minutes(5),
      label: 'Lambda Errors with errorMetric=high',
    });

    // Create the alarm based on the Metrics Insights query
    const errorAlarm = new cloudwatch.Alarm(this, 'ErrorMetricAlarm', {
      metric: metricsInsightsQuery,
      threshold: 1,
      evaluationPeriods: 1,
      datapointsToAlarm: 1,
      treatMissingData: cloudwatch.TreatMissingData.NOT_BREACHING,
      alarmDescription: 'Alarm when Lambda functions tagged with errorMetric=high have more than 1 errors',
      alarmName: 'lambda-error-metric-alarm',
      comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_THRESHOLD,
    });

    // Output the Lambda function ARN and name
    new cdk.CfnOutput(this, 'LambdaFunctionArn', {
      value: sampleFunction.functionArn,
      description: 'ARN of the sample Lambda function',
    });

    new cdk.CfnOutput(this, 'LambdaFunctionName', {
      value: sampleFunction.functionName,
      description: 'Name of the sample Lambda function',
    });

    new cdk.CfnOutput(this, 'AlarmName', {
      value: errorAlarm.alarmName,
      description: 'Name of the CloudWatch alarm',
    });
  }
}
