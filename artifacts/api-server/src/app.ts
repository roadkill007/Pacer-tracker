import express, { type Express } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import path from "path";
import router from "./routes";
import { logger } from "./lib/logger";

const app: Express = express();

const videoPacerDist = path.resolve(
  import.meta.dirname,
  "../../video-pacer/dist/public",
);
app.use("/video-pacer", express.static(videoPacerDist));
app.get("/video-pacer/*splat", (_req, res) => {
  res.sendFile(path.join(videoPacerDist, "index.html"));
});

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api", router);

export default app;
