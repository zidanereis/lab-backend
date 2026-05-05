import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import routes from "./routes";

const app = express();
const PORT = Number(process.env.PORT || 3333);
const HOST = process.env.APP_HOST || "0.0.0.0";

app.use(
  cors({
    origin: true,
    credentials: true,
  })
);
app.use(express.json())
/** Mesmo padrão de path do Judify (`/api/v1/...`) para clientes que usam essa base URL. */
app.use('/api/v1', routes)
app.use(routes)

app.listen(PORT, HOST, () => {
  console.log(`Server is running on http://${HOST}:${PORT}`);
});
