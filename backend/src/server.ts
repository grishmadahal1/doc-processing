import { app } from "./app";

const port = parseInt(process.env.PORT || "4000", 10);

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
  console.log(
    `Queue backend: ${process.env.REDIS_URL ? "Bull + Redis" : "In-process"}`
  );
});
