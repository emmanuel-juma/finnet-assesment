const express = require("express");
const cors = require("cors");
const fs = require("fs/promises");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

const dataDir = path.join(__dirname, "data");
const usersFile = path.join(dataDir, "users.json");
const postsFile = path.join(dataDir, "posts.json");

let users = [];

// Load users
async function loadUsers() {
  try {
    const content = await fs.readFile(usersFile, "utf8");
    users = JSON.parse(content);
    console.log(`Loaded ${users.length} users`);
  } catch (err) {
    console.error("Error loading users:", err);
  }
}

async function readPosts() {
  try {
    const content = await fs.readFile(postsFile, "utf8");
    return JSON.parse(content);
  } catch (err) {
    console.error("Error reading posts:", err);
    return [];
  }
}

async function writePosts(posts) {
  try {
    await fs.writeFile(postsFile, JSON.stringify(posts, null, 4), "utf8");
  } catch (err) {
    console.error("Error writing posts:", err);
  }
}

// === API Endpoints ===
app.get("/api/users", (req, res) => {
  res.json(users);
});

app.get("/api/users/:userId", (req, res) => {
  const userId = Number(req.params.userId);
  if (Number.isNaN(userId)) return res.status(400).json({ error: "Invalid userId" });

  const user = users.find(u => u.id === userId);
  if (!user) return res.status(404).json({ error: "User not found" });

  res.json(user);
});

app.get("/api/posts", async (req, res) => {
  const posts = await readPosts();
  res.json(posts);
});

app.get("/api/users/:userId/posts", async (req, res) => {
  const userId = Number(req.params.userId);
  if (Number.isNaN(userId)) return res.status(400).json({ error: "Invalid userId" });

  const posts = await readPosts();
  const userPosts = posts.filter(p => p.userid === userId);
  res.json(userPosts);
});

app.post("/api/users/:userId/posts", async (req, res) => {
  const userId = Number(req.params.userId);
  const { title, body } = req.body;

  if (Number.isNaN(userId)) return res.status(400).json({ error: "Invalid userId" });
  if (!title || !title.trim()) return res.status(400).json({ error: "Title is required" });
  if (!body || !body.trim()) return res.status(400).json({ error: "Body is required" });

  const user = users.find(u => u.id === userId);
  if (!user) return res.status(404).json({ error: "User not found" });

  const posts = await readPosts();
  const nextId = posts.length ? Math.max(...posts.map(p => p.id)) + 1 : 1;

  const newPost = {
    id: nextId,
    userid: userId,
    title: title.trim(),
    body: body.trim()
  };

  posts.push(newPost);
  await writePosts(posts);

  res.status(201).json(newPost);
});

// Serve frontend
app.use(express.static(__dirname));

app.listen(PORT, async () => {
  await loadUsers();
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});