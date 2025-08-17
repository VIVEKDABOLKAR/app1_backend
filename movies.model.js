// models/Movie.js
import mongoose from "mongoose";

const movieSchema = new mongoose.Schema(
  {
    file_id: { type: String, unique: true, required: true }, // unique Telegram file id
    file_unique_id: { type: String, unique: true, required: true },
    file_name: String,
    mime_type: String,
    file_size: Number,
    duration: Number, // in seconds
    width: Number,
    height: Number,
    caption: String,
    cover_file_id: String, // one cover image
    thumbnail_file_id: String, // small thumb
    source_channel: {
      id: Number,
      title: String,
    },
    posted_at: Date,
  },
  { timestamps: true }
);

export default mongoose.model("Movie", movieSchema);
