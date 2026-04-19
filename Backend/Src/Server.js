import app from "./app.js";
import connectDB from "./config/db.js";

const PORT = process.env.PORT || 5000;

connectDB();


app.get("/test", (req, res) => {
  res.send("SERVER WORKING");
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});