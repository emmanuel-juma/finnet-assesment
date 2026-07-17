const express = require("express");
const cors = require("cors");
const fs = require("fs/promises");
const path = require("path");

const users = require("./data/users.json");
const postsFile = path.join(__dirname, "data", "posts.json");

const app = express();

app.use(cors());
app.use(express.json());

async function readPosts() {
  const content = await fs.readFile(postsFile, "utf8");
  return JSON.parse(content);
}

async function writePosts(posts) {
  await fs.writeFile(postsFile, JSON.stringify(posts, null, 4), "utf8");
}

app.get("/api/users", (req, res) => {
  res.json(users);
});

app.get("/api/users/:userId", (req, res) => {
  const userId = Number(req.params.userId);

  if (Number.isNaN(userId)) {
    return res.status(400).json({ error: "Invalid userId" });
  }

  const user = users.find((item) => item.id === userId);
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  res.json(user);
});

app.get("/api/posts", async (req, res) => {
  const posts = await readPosts();
  res.json(posts);
});

app.get("/api/users/:userId/posts", async (req, res) => {
  const userId = Number(req.params.userId);

  if (Number.isNaN(userId)) {
    return res.status(400).json({ error: "Invalid userId" });
  }

  const posts = await readPosts();
  const userPosts = posts.filter((post) => post.userid === userId);
  res.json(userPosts);
});

app.post("/api/users/:userId/posts", async (req, res) => {
  const userId = Number(req.params.userId);
  const { title, body } = req.body;

  if (Number.isNaN(userId)) {
    return res.status(400).json({ error: "Invalid userId" });
  }

  if (!title || !body) {
    return res.status(400).json({ error: "Title and body are required" });
  }

  const user = users.find((item) => item.id === userId);
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  const posts = await readPosts();
  const nextId = posts.length ? Math.max(...posts.map((post) => post.id)) + 1 : 1;
  const newPost = {
    id: nextId,
    userid: userId,
    title,
    body,
  };

  posts.push(newPost);
  await writePosts(posts);

  res.status(201).json(newPost);
});

app.use(express.static(path.join(__dirname, "../")));

app.listen(3000, () => {
  console.log("Server running on port 3000");
});