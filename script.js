const movies = [
    { id: 1, title: "Интерстеллар", genre: "Фантастика", year: 2014, country: "США", rating: 4.8, duration: "169 мин", badge: "Хит", poster: "img/poster-interstellar.jpg", description: "Команда исследователей отправляется через червоточину в поисках нового дома для человечества." },
    { id: 2, title: "Начало", genre: "Фантастика", year: 2010, country: "США", rating: 4.7, duration: "148 мин", badge: "Топ", poster: "img/poster-inception.jpg", description: "Вор, крадущий идеи из снов, получает задание внедрить идею в сознание другого человека." },
    { id: 3, title: "Побег из Шоушенка", genre: "Драма", year: 1994, country: "США", rating: 4.9, duration: "142 мин", badge: "Классика", poster: "img/poster-shawshank.jpg", description: "Банкир, осуждённый за убийство, которого он не совершал, находит надежду и дружбу в тюрьме." },
    { id: 4, title: "Леон", genre: "Боевик", year: 1994, country: "Франция", rating: 4.6, duration: "110 мин", badge: "Легенда", poster: "img/poster-leon.jpg", description: "Профессиональный киллер берёт под защиту девочку, чья семья была убита коррумпированным полицейским." },
    { id: 5, title: "Джентльмены", genre: "Комедия", year: 2019, country: "Великобритания", rating: 4.5, duration: "113 мин", badge: "Новинка", poster: "img/poster-gentlemen.jpg", description: "Американский предприниматель пытается продать свой прибыльный бизнес по выращиванию марихуаны в Лондоне." },
    { id: 6, title: "Дюна", genre: "Фантастика", year: 2021, country: "США", rating: 4.4, duration: "155 мин", badge: "Премьера", poster: "img/poster-dune.jpg", description: "Наследник знатного дома отправляется на опасную планету Арракис." },
    { id: 7, title: "Мастер и Маргарита", genre: "Драма", year: 2024, country: "Россия", rating: 4.3, duration: "157 мин", badge: "Российское", poster: "img/poster-master.jpg", description: "Экранизация романа Булгакова о любви, творчестве и дьяволе в Москве 1930-х." },
    { id: 8, title: "Триллер: Тишина", genre: "Триллер", year: 2023, country: "Великобритания", rating: 4.1, duration: "102 мин", badge: "Эксклюзив", poster: "img/poster-silence.jpg", description: "Молодая семья переезжает в отдалённый дом, где сталкивается с загадочными событиями." }
];

const state = {
    user: null,
    favorites: [],
    history: [],
    subscription: null,
    currentPage: "home",
    currentMovie: null,
    filters: { genres: [], yearFrom: null, yearTo: null, rating: null, country: "" },
    sort: "popular"
};

function showPage(pageId) {
    document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
    const page = document.getElementById("page-" + pageId);
    if (page) page.classList.add("active");

    document.querySelectorAll(".nav__link").forEach(l => l.classList.remove("active"));
    const navLink = document.querySelector(`.nav__link[data-page="${pageId}"]`);
    if (navLink) navLink.classList.add("active");

    state.currentPage = pageId;

    if (pageId === "catalog") renderCatalog();
    if (pageId === "profile") renderProfile();

    window.scrollTo({ top: 0, behavior: "smooth" });
}

function createMovieCard(m) {
    const isFav = state.favorites.includes(m.id);
    return `
        <div class="card" data-id="${m.id}">
            <div style="position:relative">
                <img class="card__poster" src="${m.poster}" alt="${m.title}" loading="lazy"
                     onerror="this.style.display='none'; this.parentElement.insertAdjacentHTML('afterbegin','<div class=&quot;card__poster--empty&quot;>Постер скоро</div>')">
                ${m.badge ? `<span class="card__badge">${m.badge}</span>` : ""}
            </div>
            <div class="card__body">
                <h3 class="card__title">${m.title}</h3>
                <div class="card__meta">${m.genre} · ${m.year} · ${m.duration}</div>
                <div class="card__rating">★ ${m.rating}</div>
                <div class="card__footer">
                    <button class="btn btn--solid" onclick="openMovie(${m.id})">Подробнее</button>
                    <button class="card__fav ${isFav ? "active" : ""}" onclick="toggleFavorite(${m.id})" title="В избранное">♥</button>
                </div>
            </div>
        </div>
    `;
}

function openMovie(id) {
    state.currentMovie = movies.find(m => m.id === id);
    if (!state.currentMovie) return;

    const m = state.currentMovie;
    const isFav = state.favorites.includes(m.id);

    document.getElementById("movieDetail").innerHTML = `
        <div class="movie-detail">
            <img class="movie-detail__poster" src="${m.poster}" alt="${m.title}"
                 onerror="this.style.display='none'; this.insertAdjacentHTML('afterend','<div class=&quot;card__poster--empty&quot;>Постер скоро</div>')">
            <div class="movie-detail__info">
                <h1>${m.title}</h1>
                <div class="movie-detail__meta">${m.genre} · ${m.year} · ${m.country} · ${m.duration}</div>
                <div class="movie-detail__rating">★ ${m.rating}</div>
                <p class="movie-detail__desc">${m.description}</p>
                <div class="movie-detail__actions">
                    <button class="btn btn--solid" onclick="startSubscription()">Смотреть</button>
                    <button class="btn btn--ghost" onclick="toggleFavorite(${m.id}); openMovie(${m.id})">
                        ${isFav ? "Убрать из избранного" : "Добавить в избранное"}
                    </button>
                </div>
            </div>
        </div>
    `;
    showPage("movie");
}

function toggleFavorite(id) {
    const index = state.favorites.indexOf(id);
    if (index === -1) state.favorites.push(id);
    else state.favorites.splice(index, 1);
    renderPopular();
    if (state.currentPage === "catalog") renderCatalog();
    if (state.currentPage === "profile") renderProfile();
}

function renderPopular() {
    const grid = document.getElementById("popularGrid");
    if (!grid) return;
    grid.innerHTML = movies.slice(0, 4).map(createMovieCard).join("");
}

function renderCatalog() {
    const grid = document.getElementById("catalogGrid");
    if (!grid) return;

    let list = movies.filter(m => {
        if (state.filters.genres.length && !state.filters.genres.includes(m.genre)) return false;
        if (state.filters.yearFrom && m.year < state.filters.yearFrom) return false;
        if (state.filters.yearTo && m.year > state.filters.yearTo) return false;
        if (state.filters.rating && m.rating < state.filters.rating) return false;
        if (state.filters.country && m.country !== state.filters.country) return false;
        return true;
    });

    if (state.sort === "rating") list.sort((a, b) => b.rating - a.rating);
    if (state.sort === "year") list.sort((a, b) => b.year - a.year);
    if (state.sort === "popular") list.sort((a, b) => b.rating - a.rating);

    grid.innerHTML = list.length
        ? list.map(createMovieCard).join("")
        : `<p style="color:var(--ink-dim)">Ничего не найдено. Попробуйте изменить фильтры.</p>`;

    const count = document.getElementById("resultsCount");
    if (count) count.textContent = `Найдено: ${list.length}`;
}

function applyFilters() {
    const genres = [...document.querySelectorAll("#genreFilters input:checked")].map(i => i.value);
    const yearFrom = document.getElementById("yearFrom").value;
    const yearTo = document.getElementById("yearTo").value;
    const ratingChecks = [...document.querySelectorAll('.filter-group input[type="checkbox"]')]
        .filter(i => i.value && !isNaN(i.value) && i.checked)
        .map(i => parseFloat(i.value));
    const rating = ratingChecks.length ? Math.max(...ratingChecks) : null;
    const country = document.getElementById("countryFilter").value;

    state.filters = {
        genres,
        yearFrom: yearFrom ? parseInt(yearFrom) : null,
        yearTo: yearTo ? parseInt(yearTo) : null,
        rating,
        country
    };

    state.sort = document.getElementById("sortSelect").value;
    renderCatalog();
}

function resetFilters() {
    document.querySelectorAll("#genreFilters input").forEach(i => i.checked = false);
    document.getElementById("yearFrom").value = "";
    document.getElementById("yearTo").value = "";
    document.querySelectorAll('.filter-group input[type="checkbox"]').forEach(i => {
        if (!isNaN(i.value) && i.value) i.checked = false;
    });
    document.getElementById("countryFilter").value = "";
    state.filters = { genres: [], yearFrom: null, yearTo: null, rating: null, country: "" };
    renderCatalog();
}

function startSubscription() {
    if (!state.user) { openAuth(); return; }
    openSubscriptionModal();
}

function openSubscriptionModal() {
    const modal = document.getElementById("subscriptionModal");
    const step = document.getElementById("subscriptionStep");
    step.innerHTML = `
        <p style="margin-bottom:16px;color:var(--ink-dim)">Выберите тарифный план:</p>
        <div class="form-group">
            <label>Тариф</label>
            <select id="planSelect">
                <option value="base">Базовый — 299 ₽/мес (HD)</option>
                <option value="standard">Стандартный — 499 ₽/мес (Full HD)</option>
                <option value="premium">Премиум — 799 ₽/мес (4K)</option>
            </select>
        </div>
        <button class="btn btn--solid btn--full" onclick="confirmSubscription()">Оформить</button>
    `;
    modal.classList.add("active");
}

function confirmSubscription() {
    const plan = document.getElementById("planSelect").value;
    const names = { base: "Базовый", standard: "Стандартный", premium: "Премиум" };
    state.subscription = { plan, name: names[plan], date: new Date().toLocaleDateString("ru-RU") };
    document.getElementById("subscriptionModal").classList.remove("active");
    alert("Подписка «" + names[plan] + "» успешно оформлена!");
    if (state.currentPage === "profile") renderProfile();
}

function openAuth() {
    document.getElementById("authModal").classList.add("active");
}

function handleAuth(e) {
    e.preventDefault();
    const email = document.getElementById("authEmail").value;
    state.user = { email };
    document.getElementById("authModal").classList.remove("active");
    alert("Добро пожаловать, " + email + "!");
}

function renderProfile() {
    const content = document.getElementById("profileContent");
    if (!content) return;

    const activeTab = document.querySelector(".profile__tabs .tab.active")?.dataset.tab || "subscription";

    if (activeTab === "subscription") {
        content.innerHTML = state.subscription
            ? `<h3>Активная подписка</h3><p>Тариф: <strong>${state.subscription.name}</strong></p><p>Дата оформления: ${state.subscription.date}</p>`
            : `<h3>Подписка не оформлена</h3><p style="margin-bottom:16px">Оформите подписку, чтобы получить доступ ко всем фильмам.</p><button class="btn btn--solid" onclick="startSubscription()">Оформить подписку</button>`;
    } else if (activeTab === "history") {
        content.innerHTML = state.history.length
            ? `<h3>История просмотров</h3><ul>${state.history.map(id => {
                const m = movies.find(x => x.id === id);
                return `<li>${m ? m.title : "Фильм #" + id}</li>`;
            }).join("")}</ul>`
            : `<h3>История просмотров</h3><p>История просмотров пуста.</p>`;
    } else if (activeTab === "favorites") {
        const favMovies = movies.filter(m => state.favorites.includes(m.id));
        content.innerHTML = favMovies.length
            ? `<h3>Избранное</h3><div class="grid">${favMovies.map(createMovieCard).join("")}</div>`
            : `<h3>Избранное</h3><p>В избранном пока нет фильмов.</p>`;
    } else {
        content.innerHTML = `
            <h3>Настройки профиля</h3>
            <div class="form-group"><label>Email</label><input type="email" value="${state.user?.email || ""}" id="profileEmail"></div>
            <button class="btn btn--solid" onclick="saveProfile()">Сохранить</button>
        `;
    }
}

function saveProfile() {
    const email = document.getElementById("profileEmail").value;
    if (state.user) state.user.email = email;
    alert("Данные сохранены");
}

document.addEventListener("DOMContentLoaded", () => {
    const genres = [...new Set(movies.map(m => m.genre))];
    const genreBox = document.getElementById("genreFilters");
    if (genreBox) {
        genreBox.innerHTML = genres.map(g =>
            `<label><input type="checkbox" value="${g}"> ${g}</label>`
        ).join("");
    }

    document.querySelectorAll("[data-page]").forEach(el => {
        el.addEventListener("click", e => {
            e.preventDefault();
            showPage(el.dataset.page);
        });
    });

    document.getElementById("profileBtn").addEventListener("click", () => {
        if (!state.user) openAuth();
        else showPage("profile");
    });

    document.getElementById("applyFiltersBtn").addEventListener("click", applyFilters);
    document.getElementById("resetFiltersBtn").addEventListener("click", resetFilters);
    document.getElementById("sortSelect").addEventListener("change", e => {
        state.sort = e.target.value;
        renderCatalog();
    });

    document.getElementById("modalClose").addEventListener("click", () => {
        document.getElementById("subscriptionModal").classList.remove("active");
    });
    document.getElementById("authClose").addEventListener("click", () => {
        document.getElementById("authModal").classList.remove("active");
    });
    document.getElementById("authForm").addEventListener("submit", handleAuth);

    document.querySelectorAll(".profile__tabs .tab").forEach(tab => {
        tab.addEventListener("click", () => {
            document.querySelectorAll(".profile__tabs .tab").forEach(t => t.classList.remove("active"));
            tab.classList.add("active");
            renderProfile();
        });
    });

    renderPopular();
});