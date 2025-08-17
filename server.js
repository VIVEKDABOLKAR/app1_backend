import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import Movie from "./movies.model.js"; // schema

dotenv.config();
const app = express();
app.use(cors());

// 1. Connect DB
mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });

// 2. Routes
// Get all movies
app.get("/api/movies", async (req, res) => {
  try {
    const movies = await Movie.find().sort({ createdAt: -1 });
    res.json(movies);
  } catch (err) {
    res.status(500).json({ error: "Error fetching movies" });
  }
});

// Get movie by id
app.get("/api/movies/:id", async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);
    if (!movie) return res.status(404).json({ error: "Movie not found" });
    res.json(movie);
  } catch (err) {
    res.status(500).json({ error: "Error fetching movie" });
  }
});

// Stream / Download link (using Telegram file_id)
app.get("/api/movies/:id/stream", async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);
    if (!movie) return res.status(404).json({ error: "Movie not found" });

    // Telegram file download link
    const fileUrl = `https://api.telegram.org/file/bot${process.env.BOT_TOKEN}/${movie.file_id}`;

    res.json({ url: fileUrl });
  } catch (err) {
    res.status(500).json({ error: "Error generating stream URL" });
  }
});

// Start server
app.listen(5000, () => console.log("Server running on http://localhost:5000"));
