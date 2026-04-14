import dotenv from "dotenv";
dotenv.config();

import express from "express";
import routes from "./routes";

const app = express();
const PORT = process.env.PORT || 3333;

app.use(express.json())
/** Mesmo padrão de path do Judify (`/api/v1/...`) para clientes que usam essa base URL. */
app.use('/api/v1', routes)
app.use(routes)

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});