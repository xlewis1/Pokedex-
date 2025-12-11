const apiBase = "https://pokeapi.co/api/v2/pokemon/";
let pokemonList = [];
let selectedIndex = 0;
const columns = 6; // adjust for arrow navigation

// Track back presses for lid closing
let backPressCount = 0;
let backPressTimeout;

// DOM Elements
const lid = document.getElementById("lid");
const screen = document.getElementById("screen");
const pokemonGrid = document.getElementById("pokemon-grid");
const pokemonDetail = document.getElementById("pokemon-detail");
const backBtn = document.getElementById("back-btn");
const upBtn = document.getElementById("up-btn");
const downBtn = document.getElementById("down-btn");
const leftBtn = document.getElementById("left-btn");
const rightBtn = document.getElementById("right-btn");
const selectBtn = document.getElementById("select-btn");

// Open/Close lid
lid.addEventListener("click", () => {
  lid.classList.toggle("open");
  screen.style.opacity = lid.classList.contains("open") ? 1 : 0;
});

// Fetch Pokémon
async function fetchPokemonList() {
  const res = await fetch("https://pokeapi.co/api/v2/pokemon?limit=1008"); // all generations
  const data = await res.json();
  pokemonList = data.results;
  displayPokemonGrid();
}

// Display Grid
function displayPokemonGrid() {
  pokemonGrid.innerHTML = "";
  pokemonList.forEach((poke, index) => {
    const img = document.createElement("img");
    img.src = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/${index + 1}.gif`;
    img.alt = poke.name;
    img.dataset.index = index;

    const selectPokemon = () => {
      selectedIndex = index;
      showPokemonDetail(index);
    };

    img.addEventListener("click", selectPokemon);
    img.addEventListener("touchstart", e => { e.preventDefault(); selectPokemon(); });

    pokemonGrid.appendChild(img);
  });
  updateSelection();
}

// Highlight selection
function updateSelection() {
  document.querySelectorAll("#pokemon-grid img").forEach(img => img.classList.remove("poke-selected"));
  const current = pokemonGrid.children[selectedIndex];
  if (current) {
    current.classList.add("poke-selected");
    current.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }
}

// Show detail
async function showPokemonDetail(idx) {
  const pokeData = await fetch(apiBase + pokemonList[idx].name).then(r => r.json());

  pokemonDetail.innerHTML = `
    <h2>${capitalize(pokeData.name)}</h2>
    <img src="${pokeData.sprites.versions["generation-v"]["black-white"].animated.front_default}" alt="${pokeData.name}">
    <p>Height: ${pokeData.height}</p>
    <p>Weight: ${pokeData.weight}</p>
    <p>Types: ${pokeData.types.map(t => capitalize(t.type.name)).join(", ")}</p>
    <p>Stats:</p>
    <ul>${pokeData.stats.map(s => `<li>${capitalize(s.stat.name)}: ${s.base_stat}</li>`).join("")}</ul>
    <div id="pokemon-evolutions"><strong>Evolutions:</strong></div>
  `;

  await displayEvolutions(pokeData.species.url);

  pokemonGrid.style.display = "none";
  pokemonDetail.style.display = "block";
}

// Display evolutions
async function displayEvolutions(speciesUrl) {
  const speciesData = await fetch(speciesUrl).then(r => r.json());
  if (!speciesData.evolution_chain) return;
  const evoChain = await fetch(speciesData.evolution_chain.url).then(r => r.json());
  const evolDiv = document.getElementById("pokemon-evolutions");
  const evoNames = [];
  let evoData = evoChain.chain;
  do {
    evoNames.push(evoData.species.name);
    evoData = evoData.evolves_to[0];
  } while (evoData && evoData.hasOwnProperty("species"));

  evoNames.forEach(name => {
    const idx = pokemonList.findIndex(p => p.name === name);
    if (idx === -1) return;
    const img = document.createElement("img");
    img.src = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/${idx + 1}.gif`;
    img.alt = name;
    img.addEventListener("click", () => showPokemonDetail(idx));
    evolDiv.appendChild(img);
  });
}

// D-Pad navigation
function moveSelection(dir) {
  switch(dir) {
    case "up": if (selectedIndex - columns >= 0) selectedIndex -= columns; break;
    case "down": if (selectedIndex + columns < pokemonList.length) selectedIndex += columns; break;
    case "left": if (selectedIndex % columns > 0) selectedIndex--; break;
    case "right": if ((selectedIndex + 1) % columns !== 0 && selectedIndex < pokemonList.length - 1) selectedIndex++; break;
  }
  updateSelection();
}

// Event listeners
upBtn.addEventListener("click", () => moveSelection("up"));
downBtn.addEventListener("click", () => moveSelection("down"));
leftBtn.addEventListener("click", () => moveSelection("left"));
rightBtn.addEventListener("click", () => moveSelection("right"));
selectBtn.addEventListener("click", () => showPokemonDetail(selectedIndex));

backBtn.addEventListener("click", () => {
  if (pokemonDetail.style.display === "block") {
    pokemonDetail.style.display = "none";
    pokemonGrid.style.display = "grid";
    updateSelection();
  } else {
    backPressCount++;
    if (backPressCount === 2) {
      lid.classList.remove("open");
      screen.style.opacity = 0;
      backPressCount = 0;
    }
    clearTimeout(window.backPressTimeout);
    window.backPressTimeout = setTimeout(() => backPressCount = 0, 1000);
  }
});

// Helper
function capitalize(str) { return str.charAt(0).toUpperCase() + str.slice(1); }

// Initialize
document.addEventListener("DOMContentLoaded", () => fetchPokemonList());