function getQueryParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}

function getBaseUrl() {
  return window.location.protocol === "file:" ? "http://localhost:3000" : "";
}

async function fetchJson(url) {
  const response = await fetch(`${getBaseUrl()}${url}`);
  if (!response.ok) {
    throw new Error(`Server error: ${response.status}`);
  }
  return response.json();
}

async function postJson(url, payload) {
  const response = await fetch(`${getBaseUrl()}${url}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(error?.error || `Server error: ${response.status}`);
  }

  return response.json();
}

async function renderUserCards() {
  const userSection = document.querySelector("#random-users");
  if (!userSection) return;

  const users = await fetchJson("/api/users");

  userSection.innerHTML = users
    .map(
      (user) => `
      <article class="user-card">
        <div class="avatar"><span>${user.name
          .split(" ")
          .map((part) => part[0])
          .join("")
          .slice(0, 2)}</span></div>
        <h2 class="user-name">${user.name}</h2>
        <p class="user-email">${user.email}</p>
        <p class="user-company">${user.company?.name || ""}</p>
        <button class="profile-btn" data-user-id="${user.id}">View Profile →</button>
      </article>
    `
    )
    .join("");

  userSection.querySelectorAll(".profile-btn").forEach((button) => {
    button.addEventListener("click", () => {
      const userId = button.dataset.userId;
      window.location.href = `profile.html?userId=${userId}`;
    });
  });
}

async function renderProfilePage() {
  const profileContainer = document.querySelector("#profile-page");
  if (!profileContainer) return;

  const userId = Number(getQueryParam("userId") || "1");
  const user = await fetchJson(`/api/users/${userId}`);
  const posts = await fetchJson(`/api/users/${userId}/posts`);

  const profileInfo = profileContainer.querySelector("#user-profile");
  const formContainer = profileContainer.querySelector("#post-form");
  const postsContainer = profileContainer.querySelector("#posted");
  const header = profileContainer.querySelector("#post-header");

  if (profileInfo) {
    profileInfo.innerHTML = `
      <div class="profile-card">
        <h2>${user.name}</h2>
        <p><strong>Email:</strong> ${user.email}</p>
        <p><strong>Company:</strong> ${user.company?.name || ""}</p>
        <p><strong>Address:</strong> ${user.address?.street || ""}, ${user.address?.city || ""}</p>
      </div>
    `;
  }

  if (header) {
    header.innerHTML = `<h2>${user.name}'s Posts</h2>`;
  }

  if (formContainer) {
    formContainer.innerHTML = `
      <form id="create-post-form" class="profile-post-form">
        <h3>Create a new post</h3>
        <label for="new-title">Title</label>
        <input id="new-title" name="title" type="text" placeholder="Enter title" required />
        <label for="new-body">Body</label>
        <textarea id="new-body" name="body" rows="5" placeholder="Write your post" required></textarea>
        <button type="submit" class="btn">Create Post</button>
      </form>
    `;

    const form = formContainer.querySelector("#create-post-form");
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const title = form.querySelector("#new-title").value.trim();
      const body = form.querySelector("#new-body").value.trim();

      if (!title || !body) {
        return;
      }

      try {
        await postJson(`/api/users/${userId}/posts`, { title, body });
        form.reset();
        await renderProfilePage();
      } catch (error) {
        console.error("Create post failed:", error);
      }
    });
  }

  if (postsContainer) {
    if (!posts.length) {
      postsContainer.innerHTML = `<div class="post-card"><p>No posts yet for ${user.name}.</p></div>`;
      return;
    }

    postsContainer.innerHTML = posts
      .map(
        (post) => `
        <div class="post-card">
          <div class="post-user">${user.name}</div>
          <h3>${post.title}</h3>
          <p>${post.body}</p>
        </div>
      `
      )
      .join("");
  }
}

window.addEventListener("DOMContentLoaded", () => {
  renderUserCards();
  renderProfilePage();
});
