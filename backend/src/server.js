import "dotenv/config";
import express from "express";
import notesRoutes from "./routes/notesRoutes.js";
import { connectDB } from "./config/db.js";
import rateLimiter from "./middleware/rateLimiter.js";

const app = express();
const PORT = process.env.PORT || 5001;

//middleware
app.use(express.json())// this middleware will parse JSON bodies : req.body
app.use(rateLimiter)
// our simple custom middleware
// app.use((req, res, next) => {
//     console.log(`Request Method is ${req.method} and Request URL is ${req.url}`);
//     next();
// })


app.use("/api/notes", notesRoutes);

connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Server Started on PORT : ${PORT}`);
    });
});
