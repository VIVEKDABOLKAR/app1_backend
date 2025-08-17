// update_movies.js
import dotenv from "dotenv";
import axios from "axios";
import mongoose from "mongoose";
import Movie from "./movies.model.js";

dotenv.config();

const BOT_TOKEN = process.env.BOT_TOKEN;
const API_URL = `https://api.telegram.org/bot${BOT_TOKEN}`;
const MONGO_URI = process.env.MONGO_URI;

async function connectDB() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("✅ MongoDB connected");
  } catch (err) {
    console.error("❌ DB connection failed:", err.message);
    process.exit(1);
  }
}

//telegram api response update for 24 hrs 
async function fetchUpdates() {
  try {
    const res = await axios.get(`${API_URL}/getUpdates`);
    console.log(res.data)
    const updates = res.data.result;

    for (const update of updates) {
      const post = update.channel_post;
      if (!post || !post.video) continue;

      const video = post.video;

      const movieData = {   
        file_id: video.file_id,
        file_unique_id: video.file_unique_id,
        file_name: video.file_name,
        mime_type: video.mime_type,
        file_size: video.file_size,
        duration: video.duration,
        width: video.width,
        height: video.height,
        caption: post.caption || "",
        cover_file_id: video.cover ? video.cover[video.cover.length - 1].file_id : null, // largest cover
        thumbnail_file_id: video.thumbnail?.file_id || null,
        source_channel: {
          id: post.chat.id,
          title: post.chat.title,
        },
        posted_at: new Date(post.date * 1000),
      };

      // ✅ Insert only if file_id is new
      try {
          const movie = await Movie.create(movieData);
          console.log("✅ Stored new movie:", movie); // print full object
        } catch (err) {
          if (err.code === 11000) {
            console.log("⚠️ Duplicate movie skipped:", movieData.fileId);
          } else {
            console.error("❌ Error inserting movie:", err.message);
          }
        }
    }
  } catch (err) {
    console.error("❌ Error fetching updates:", err.message);
  }
}

async function main() {
  await connectDB();

  // Run fetchUpdates every 10 seconds
  setInterval(async () => {
    try {
      await fetchUpdates();
      await printMovies();
    } catch (err) {
      console.error("Error in interval fetch:", err);
    }
  }, 5000); // 10,000 ms = 10 seconds
}

async function printMovies() {
  try {
    await mongoose.connect(MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log("✅ Connected to MongoDB");

    const movies = await Movie.find({});
    console.log("🎬 All Movies in DB:");
    console.log(JSON.stringify(movies, null, 2));

    mongoose.connection.close();
  } catch (err) {
    console.error("❌ Error:", err.message);
    mongoose.connection.close();
  }
}


main().catch(err => console.error(err));
