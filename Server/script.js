function getQueryParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}

const BASE_URL = window.location.protocol === "file:" ? "http://localhost:3000" : "";

async function fetchJson(url) {
  const res = await fetch(BASE_URL + url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function postJson(url, data) {
  const res = await fetch(BASE_URL + url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "Request failed");
  }
  return res.json();
}

// Render Users on Home
async function renderUserCards() {
  const container = document.getElementById("random-users");
  if (!container) return;

  try {
    const users = await fetchJson("/api/users");
    container.innerHTML = users.map(user => `
      <article class="user-card">
        <div class="avatar">
          <span>${user.name.split(" ").map(n => n[0]).join("").slice(0,2)}</span>
        </div>
        <h2 class="user-name">${user.name}</h2>
        <p class="user-email">${user.email}</p>
        <p class="user-company">${user.company?.name || ""}</p>
        <button class="profile-btn" data-id="${user.id}">View Profile →</button>
      </article>
    `).join("");

    container.querySelectorAll(".profile-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        window.location.href = `profile.html?userId=${btn.dataset.id}`;
      });
    });
  } catch (e) {
    container.innerHTML = "<p style='color:red'>Failed to load users. Is the server running?</p>";
  }
}

// Render Profile Page
async function renderProfile() {
  const userId = Number(getQueryParam("userId")) || 1;
  const container = document.getElementById("profile-page");
  if (!container) return;

  try {
    const user = await fetchJson(`/api/users/${userId}`);
    const posts = await fetchJson(`/api/users/${userId}/posts`);

    // Profile Info
    document.getElementById("user-profile").innerHTML = `
      <div class="profile-card">
        <h2>${user.name}</h2>
        <p><strong>Email:</strong> ${user.email}</p>
        <p><strong>Company:</strong> ${user.company?.name || ""}</p>
        <p><strong>Address:</strong> ${user.address?.street || ""}, ${user.address?.city || ""}</p>
      </div>
    `;

    // Post Form
    const formHTML = `
      <div class="sign-up">
        <form id="create-post-form">
          <h3>Create New Post</h3>
          <input type="text" id="post-title" placeholder="Post Title" required>
          <textarea id="post-body" rows="5" placeholder="Write your post..." required></textarea>
          <button type="submit">Create Post</button>
        </form>
      </div>
    `;
    document.getElementById("post-form").innerHTML = formHTML;

    // Handle form submit
    document.getElementById("create-post-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const title = document.getElementById("post-title").value.trim();
      const body = document.getElementById("post-body").value.trim();

      try {
        await postJson(`/api/users/${userId}/posts`, { title, body });
        alert("Post created successfully!");
        e.target.reset();
        renderProfile(); // Refresh posts
      } catch (err) {
        alert("Error: " + err.message);
      }
    });

    // Render Posts
    const postsContainer = document.getElementById("posted");
    if (posts.length === 0) {
      postsContainer.innerHTML = `<p>No posts yet.</p>`;
    } else {
      postsContainer.innerHTML = posts.map(post => `
        <div class="post-card">
          <h3>${post.title}</h3>
          <p>${post.body}</p>
        </div>
      `).join("");
    }

    document.getElementById("post-header").innerHTML = `<h2>${user.name}'s Posts</h2>`;

  } catch (e) {
    console.error(e);
  }
}

// Render All Posts Page
async function renderAllPosts() {
  const container = document.getElementById("posted");
  if (!container) return;

  try {
    const posts = await fetchJson("/api/posts");
    container.innerHTML = posts.map(post => `
      <div class="post-card">
        <strong>User ${post.userid}</strong>
        <h3>${post.title}</h3>
        <p>${post.body}</p>
      </div>
    `).join("");
  } catch (e) {
    container.innerHTML = "<p>Failed to load posts.</p>";
  }
}

// Global Post Form on posts.html
async function setupGlobalForm() {
  const form = document.getElementById("create-post-form-global");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const title = document.getElementById("title").value.trim();
    const body = document.getElementById("body").value.trim();

    try {
      await postJson("/api/users/1/posts", { title, body });
      alert("Post created!");
      form.reset();
      renderAllPosts();
    } catch (err) {
      alert("Error: " + err.message);
    }
  });
}

// Initialize based on current page
window.addEventListener("DOMContentLoaded", () => {
  renderUserCards();
  renderProfile();
  renderAllPosts();
  setupGlobalForm();
});
