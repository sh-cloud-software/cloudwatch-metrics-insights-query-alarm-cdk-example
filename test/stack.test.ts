import { App } from "aws-cdk-lib";
import { Template } from "aws-cdk-lib/assertions";
import { SampleStack } from "../lib/sampleStack";

expect.addSnapshotSerializer({
  test: (val) => typeof val === 'string',
  print: (val) =>
    `"${(val as string).replace(/([A-Fa-f0-9]{64})\.zip/, '[FILENAME REMOVED]')}"`,
})

test('Stack Snapshot', () => {
  const app = new App();
  const stack = new SampleStack(app, 'MyTestStack');
  const template = Template.fromStack(stack);
  expect(template.toJSON()).toMatchSnapshot();
});
