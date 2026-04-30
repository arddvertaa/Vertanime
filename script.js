document.addEventListener("DOMContentLoaded", () => {
  /* ========================================
     VERTANIME FINAL SCRIPT
     - Favorites System
     - Search System
     - Top Anime All Time (Top 10)
     - Random Anime (Rank 1–1000)
     ======================================== */

  let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

  const favCount = document.getElementById("fav-count");
  const favList = document.getElementById("favorites-list");

  const popularRow = document.getElementById("popularRow");
  const randomRow = document.getElementById("randomRow");

  const refreshRandomBtn = document.getElementById("refreshRandomBtn");

  const searchForm = document.getElementById("search-form");
  const searchInput = document.getElementById("search-input");
  const resultsSection = document.getElementById("search-results");
  const resultsContainer = resultsSection?.querySelector(".anime-row");


  /* ========================================
     FAVORITES SYSTEM
     ======================================== */

  function updateFavCount() {
    if (favCount) {
      favCount.textContent = favorites.length;
    }
  }

  function saveFavorites() {
    localStorage.setItem("favorites", JSON.stringify(favorites));
    updateFavCount();
    renderFavorites();
  }

  function isFavorited(title) {
    return favorites.some(item => item.title === title);
  }

  function toggleFavorite(anime) {
    if (isFavorited(anime.title)) {
      favorites = favorites.filter(item => item.title !== anime.title);
    } else {
      favorites.push(anime);
    }

    saveFavorites();
    setupAnimeCards();
  }


  /* ========================================
     CREATE FAVORITE BUTTON + AUTO TITLE
     ======================================== */

  function setupAnimeCards() {
    document.querySelectorAll(".anime-card").forEach(card => {
      const img = card.querySelector("img");
      if (!img) return;

      const title = img.alt.trim();
      const image = img.src;
      const link = card.querySelector("a")?.href || "#";

      // auto title
      if (!card.querySelector(".anime-title")) {
        const titleDiv = document.createElement("div");
        titleDiv.classList.add("anime-title");
        titleDiv.textContent = title;
        card.appendChild(titleDiv);
      }

      // favorite button
      let favBtn = card.querySelector(".fav-btn");

      if (!favBtn) {
        favBtn = document.createElement("button");
        favBtn.classList.add("fav-btn");
        card.appendChild(favBtn);
      }

      favBtn.innerHTML = isFavorited(title) ? "❤️" : "🤍";

      favBtn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();

        toggleFavorite({
          title,
          image,
          link
        });
      };
    });

    updateFavCount();
  }


  /* ========================================
     FAVORITES PAGE RENDER
     ======================================== */

  function renderFavorites() {
    if (!favList) return;

    favList.innerHTML = "";

    if (favorites.length === 0) {
      favList.innerHTML = `
        <p style="color:#ccc; text-align:center; width:100%;">
          Belum ada anime favorit 😢
        </p>
      `;
      return;
    }

    favorites.forEach(anime => {
      const card = document.createElement("div");
      card.classList.add("fav-card");

      card.innerHTML = `
        <a href="${anime.link}" target="_blank">
          <img src="${anime.image}" alt="${anime.title}">
        </a>
        <p>${anime.title}</p>
        <button class="fav-btn active">❤️</button>
      `;

      card.querySelector(".fav-btn").addEventListener("click", () => {
        toggleFavorite(anime);
      });

      favList.appendChild(card);
    });
  }


  /* ========================================
     SEARCH SYSTEM
     ======================================== */

  if (searchForm && searchInput && resultsSection && resultsContainer) {
    searchForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const query = searchInput.value.trim();
      if (!query) return;

      resultsSection.style.display = "block";
      resultsContainer.innerHTML = `
        <p style="color:#ccc;">Loading...</p>
      `;

      try {
        const res = await fetch(
          `https://api.jikan.moe/v4/anime?q=${encodeURIComponent(query)}&limit=12`
        );

        const data = await res.json();

        resultsContainer.innerHTML = "";

        if (!data.data.length) {
          resultsContainer.innerHTML = `
            <p style="color:#ccc;">
              Anime tidak ditemukan 😢
            </p>
          `;
          return;
        }

        data.data.forEach(anime => {
          const card = document.createElement("div");
          card.classList.add("anime-card");

          card.innerHTML = `
            <a href="${anime.url}" target="_blank">
              <img src="${anime.images.jpg.image_url}" alt="${anime.title}">
            </a>
          `;

          resultsContainer.appendChild(card);
        });

        setupAnimeCards();

        resultsSection.scrollIntoView({
          behavior: "smooth"
        });

      } catch (error) {
        console.error(error);

        resultsContainer.innerHTML = `
          <p style="color:#ffb3b3;">
            Gagal memuat hasil pencarian.
          </p>
        `;
      }
    });
  }


  /* ========================================
     POPULAR ANIME
     TOP ANIME ALL TIME
     (#1 Frieren, #2 JoJo, dst)
     ======================================== */

  async function loadPopularAnime() {
    if (!popularRow) return;

    popularRow.innerHTML = `
      <p style="color:#ccc;">Loading top anime...</p>
    `;

    try {
      // Top anime ranking global
      const response = await fetch(
        "https://api.jikan.moe/v4/top/anime?limit=10"
      );

      const data = await response.json();

      popularRow.innerHTML = "";

      data.data.forEach(anime => {
        const card = document.createElement("div");
        card.classList.add("anime-card");

        card.innerHTML = `
          <a href="${anime.url}" target="_blank">
            <img src="${anime.images.jpg.image_url}" alt="${anime.title}">
          </a>
        `;

        popularRow.appendChild(card);
      });

      setupAnimeCards();

    } catch (error) {
      console.error(error);

      popularRow.innerHTML = `
        <p style="color:#ffb3b3;">
          Failed to load top anime.
        </p>
      `;
    }
  }


  /* ========================================
     RANDOM ANIME
     RANDOM FROM RANK 1–1000
     ======================================== */

  async function loadRandomAnime() {
    if (!randomRow) return;

    randomRow.innerHTML = `
      <p style="color:#ccc;">Loading random anime...</p>
    `;

    try {
      // rank 1–1000 ≈ 40 pages
      const randomPage = Math.floor(Math.random() * 40) + 1;

      const response = await fetch(
        `https://api.jikan.moe/v4/top/anime?page=${randomPage}`
      );

      const data = await response.json();

      const randomAnime = data.data
        .sort(() => Math.random() - 0.5)
        .slice(0, 10);

      randomRow.innerHTML = "";

      randomAnime.forEach(anime => {
        const card = document.createElement("div");
        card.classList.add("anime-card");

        card.innerHTML = `
          <a href="${anime.url}" target="_blank">
            <img src="${anime.images.jpg.image_url}" alt="${anime.title}">
          </a>
        `;

        randomRow.appendChild(card);
      });

      setupAnimeCards();

    } catch (error) {
      console.error(error);

      randomRow.innerHTML = `
        <p style="color:#ffb3b3;">
          Failed to load random anime.
        </p>
      `;
    }
  }


  /* ========================================
     RANDOM REFRESH BUTTON
     ======================================== */

  if (refreshRandomBtn) {
    refreshRandomBtn.addEventListener("click", () => {
      refreshRandomBtn.classList.add("rotate");

      loadRandomAnime();

      setTimeout(() => {
        refreshRandomBtn.classList.remove("rotate");
      }, 600);
    });
  }


  /* ========================================
     INIT
     ======================================== */

  updateFavCount();
  setupAnimeCards();
  renderFavorites();

  loadPopularAnime();
  loadRandomAnime();
});