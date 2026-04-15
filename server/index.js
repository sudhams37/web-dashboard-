import express from "express";
import mongoose from "mongoose";
import xlsx from "xlsx";
import multer from "multer";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

// multer setup
const upload = multer({ dest: "uploads/" });

// MongoDB connection
mongoose.connect("mongodb://localhost:27017/cars_db")
    .then(() => console.log("Connected to MongoDB"))
    .catch((err) => console.log(err));

// Schema (dynamic)
const dataSchema = new mongoose.Schema({}, { strict: false });
const DataModel = mongoose.model("car", dataSchema, "cars");

// Upload API
app.post("/upload", upload.single("file"), async (req, res) => {
    try {
        const filePath = req.file.path; // ✅ use uploaded file

        const workbook = xlsx.readFile(filePath);
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];

        const data = xlsx.utils.sheet_to_json(sheet);

        await DataModel.insertMany(data); // ✅ correct model

        res.send("File uploaded and data stored successfully");
    } catch (err) {
        console.error(err);
        res.status(500).send("Error uploading file");
    }
});

// GET Data API
app.get("/data", async (req, res) => {
    try {
        const data = await DataModel.find({});
        res.json(data);
    } catch (err) {
        console.error(err);
        res.status(500).send("Error fetching data");
    }
});

// Server start
const PORT = 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});