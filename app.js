(() => {
  const games = window.GAMES;
  const $ = id => document.getElementById(id);
  const home = $("home"), player = $("player"), frame = $("game-frame"), jump = $("jump");
  let activeGame = null, installPrompt = null;
  const make = (tag, cls, value) => {
    const node = document.createElement(tag); if (cls) node.className = cls;
    if (value) node.textContent = value; return node;
  };
  games.forEach(game => {
    const card = make("article", "game-card"); card.dataset.game = game.id;
    const cover = make("div", "cover");
    const art = make("img"); art.src = game.cover; art.alt = ""; art.loading = "lazy"; cover.append(art);
    const details = make("div", "game-details");
    details.append(make("p","genre",game.genre),make("h3","",game.name),make("p","description",game.description));
    const btn = make("button","button" + (game.url ? " primary" : ""),game.url ? "▶  Jugar" : "Pendiente de publicar");
    btn.type = "button"; btn.disabled = !game.url;
    if (game.url) {
      btn.setAttribute("aria-label","Jugar a " + game.name);
      btn.addEventListener("click",() => launch(game,true));
      const option = make("option","",game.name); option.value = game.id; jump.append(option);
    }
    details.append(btn); card.append(cover,details); $("games").append(card);
  });
  function launch(game, push) {
    if (!game?.url) return;
    if (activeGame?.id === game.id) return;
    activeGame = game; home.hidden = true; player.hidden = false;
    $("player-title").textContent = game.name; frame.title = game.name;
    $("open-direct").href = game.url; frame.src = game.url;
    document.title = game.name + " · Interventhor Games";
    if (push) history.pushState({ game: game.id }, "", "#juego=" + encodeURIComponent(game.id));
    $("back").focus();
  }
  function showHome() {
    activeGame = null; frame.removeAttribute("src");
    player.hidden = true; home.hidden = false; jump.value = "";
    document.title = "Interventhor Games";
  }
  $("back").addEventListener("click",() => {
    // El historial interno del juego no debe impedir volver a la biblioteca.
    history.replaceState(null,"",location.pathname + location.search);
    showHome();
  });
  jump.addEventListener("change",() => launch(games.find(g => g.id === jump.value),true));
  function syncHash() {
    const id = new URLSearchParams(location.hash.slice(1)).get("juego");
    const game = games.find(g => g.id === id && g.url);
    if (game) launch(game,false); else showHome();
  }
  window.addEventListener("popstate", syncHash);
  window.addEventListener("hashchange",syncHash);
  syncHash();
  // Instalación PWA. Safari y otros navegadores reciben las instrucciones manuales.
  if (matchMedia("(display-mode: standalone)").matches || navigator.standalone) $("install").hidden = true;
  window.addEventListener("beforeinstallprompt",event => {
    event.preventDefault(); installPrompt = event; $("install").hidden = false;
  });
  window.addEventListener("appinstalled",() => { $("install").hidden = true; installPrompt = null; });
  $("install").addEventListener("click",async() => {
    if (installPrompt) {
      const prompt = installPrompt; installPrompt = null;
      try { await prompt.prompt(); }
      catch { $("install-help").showModal(); }
    } else $("install-help").showModal();
  });
  function connection() {
    $("connection").textContent = navigator.onLine ? "" : "Sin conexión · los juegos pueden requerir Internet";
  }
  window.addEventListener("online",connection);
  window.addEventListener("offline",connection);
  connection();
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    navigator.serviceWorker.register("./sw.js").catch(error => console.warn("Service worker:",error));
  }
})();
