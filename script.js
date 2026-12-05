/*
  script.js = det som GÖR saker på sidan.
  Här finns två funktioner:
    1. Knappen som kopierar serveradressen.
    2. Live-status: hämtar info om servern och visar den.

  Tips: tryck F12 (eller Cmd+Option+I på Mac) och välj fliken
  "Console". Där syns console.log()-meddelanden och eventuella fel.
*/

// Adressen vi frågar om. Ändra här om servern byter adress.
const SERVER = "swesmp.net";

// Hur ofta statusen uppdateras (i millisekunder). 60000 = en minut.
const UPPDATERA_VAR = 60000;


/* ===== 1. KOPIERA-KNAPPEN ===== */

// Hämta knappen och den lilla hjälptexten från sidan med deras id
const ipKnapp = document.getElementById("ip-knapp");
const ipHint = document.getElementById("ip-hint");

// När någon klickar på knappen körs koden inuti
ipKnapp.addEventListener("click", async () => {
  const ip = ipKnapp.dataset.ip;  // läser data-ip="..." från HTML:en
  try {
    await navigator.clipboard.writeText(ip);
    ipHint.textContent = "Kopierat! ✔";
  } catch (fel) {
    ipHint.textContent = "Kunde inte kopiera – skriv " + ip;
  }
  // Efter 2 sekunder: visa originaltexten igen
  setTimeout(() => {
    ipHint.textContent = "Klicka för att kopiera";
  }, 2000);
});


/* ===== 2. SERVERSTATUS ===== */

// En "async"-funktion kan vänta på svar från internet med "await"
async function hamtaStatus() {
  // mcstatus.io är en gratis tjänst som pingar Minecraft-servrar åt oss
  const url = "https://api.mcstatus.io/v2/status/java/" + SERVER;

  try {
    const svar = await fetch(url);       // skicka frågan
    const data = await svar.json();      // gör om svaret till ett JavaScript-objekt
    console.log("Svar från servern:", data);  // titta i Console vad som finns!
    visaStatus(data);
  } catch (fel) {
    console.error("Kunde inte hämta status:", fel);
    document.getElementById("status-text").textContent = "Kunde inte nå statustjänsten";
  }
}

// Tar emot datan och skriver in den på sidan
function visaStatus(data) {
  const lampa = document.getElementById("lampa");
  const statusText = document.getElementById("status-text");
  const antal = document.getElementById("spelare-antal");
  const version = document.getElementById("version");
  const lista = document.getElementById("spelarlista");

  // Om servern är nere: visa det och avbryt
  if (!data.online) {
    lampa.className = "lampa offline";
    statusText.textContent = "Servern är offline";
    antal.textContent = "0";
    version.textContent = "–";
    lista.innerHTML = "";
    return;
  }

  lampa.className = "lampa online";
  statusText.textContent = "Servern är online!";
  antal.textContent = data.players.online;
  version.textContent = data.version.name_clean;

  // Visa serverns ikon (om den har en)
  if (data.icon) {
    const ikon = document.getElementById("server-ikon");
    ikon.src = data.icon;
    ikon.alt = "Serverns ikon";
    ikon.hidden = false;
  }

  // Bygg spelarlistan: töm den först, lägg sedan till en rad per spelare
  lista.innerHTML = "";
  const spelare = data.players.list || [];

  for (const s of spelare) {
    const rad = document.createElement("li");

    // Spelarens Minecraft-huvud hämtas från mc-heads.net
    const huvud = document.createElement("img");
    huvud.src = "https://mc-heads.net/avatar/" + s.uuid + "/24";
    huvud.alt = "";
    huvud.onerror = () => huvud.remove();  // ingen bild? ta bort den

    const namn = document.createElement("span");
    namn.textContent = s.name_clean;

    rad.append(huvud, namn);
    lista.append(rad);
  }
}

// Kör en gång direkt när sidan laddas...
hamtaStatus();
// ...och sedan igen med jämna mellanrum
setInterval(hamtaStatus, UPPDATERA_VAR);

// Skriv årtalet längst ner automatiskt
document.getElementById("ar").textContent = new Date().getFullYear();
