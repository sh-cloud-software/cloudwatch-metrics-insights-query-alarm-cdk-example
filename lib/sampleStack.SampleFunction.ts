export const handler = (event: any) => {
  console.log(JSON.stringify(event, null, 2));

  if (event.foo) {
    throw new Error('Error!');
  }
}
