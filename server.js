const http = require("node:http");
const next = require("next");

const dev = process.env.NODE_ENV !== "production";
const hostname = "0.0.0.0";
const port = Number(process.env.PORT || process.env.APP_PORT || 3000);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app
  .prepare()
  .then(() => {
    const server = http.createServer((request, response) => {
      handle(request, response);
    });

    server.listen(port, hostname, () => {
      console.log(`SYRI app listening on http://${hostname}:${port}`);
    });
  })
  .catch((error) => {
    console.error("Unable to start the SYRI server.", error);
    process.exit(1);
  });
