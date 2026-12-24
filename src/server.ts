import { app } from "./app.ts";

const portText = process.env.PORT;

if (!portText) {
  throw new Error("PORT is not set");
}

const port = Number(portText);

app.listen(port, (error) => {
  if (error) {
    throw error;
  }
  console.log(`API on port ${port}`);
});
