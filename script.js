let currentSong = new Audio();
let songs = [];
let currFolder = "";

const ALBUM_FOLDERS = [
  "Angry_(mood)",
  "Bright_(mood)",
  "Chill_(mood)",
  "cs",
  "Dark_(mood)",
  "Diljit",
  "Funky_(mood)",
  "karan aujla",
  "Love_(mood)",
  "ncs",
  "Uplifting_(mood)"
];


function secondsToMinutesSeconds(seconds) {
  if (isNaN(seconds) || seconds < 0) return "00:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}


async function getSongs(folder) {
  currFolder = folder;
  songs = [];

  
  try {
    let infoRes = await fetch(`/songs/${folder.replace("songs/", "")}/info.json`);
    if (!infoRes.ok) throw new Error("no info.json");
    let info = await infoRes.json();
    if (Array.isArray(info.songs) && info.songs.length > 0) {
      songs = info.songs; 
    }
  } catch (_) {}

  
  if (songs.length === 0) {
    try {
      
      let path = folder.startsWith("songs/") ? `/${folder}/` : `/songs/${folder}/`;
      let res = await fetch(path);
      let text = await res.text();
      let div = document.createElement("div");
      div.innerHTML = text;
      let anchors = div.getElementsByTagName("a");
      for (let a of anchors) {
        if (a.href.endsWith(".mp3")) {
          
          let filename = decodeURIComponent(a.href.split("/").pop());
          songs.push(filename);
        }
      }
    } catch (err) {
      console.warn("Directory listing failed:", err);
    }
  }

  
  let songUL = document.querySelector(".songList ul");
  songUL.innerHTML = "";
  for (const song of songs) {
    let cleanName = decodeURIComponent(song);
    songUL.innerHTML += `<li>
      <img class="invert" width="24" src="assests/images/music.svg" alt="music">
      <div class="info">
        <div>${cleanName}</div>
        <div class="artist-name">Artist</div>
      </div>
      <div class="playnow">
        <span>Play Now</span>
        <img class="invert" src="assests/images/play.svg" alt="play">
      </div>
    </li>`;
  }

  
  document.querySelectorAll(".songList li").forEach(li => {
    li.addEventListener("click", () => {
      let trackName = li.querySelector(".info div").textContent.trim();
      playMusic(trackName);
    });
  });

  return songs;
}


const playMusic = (track, pause = false) => {
  
  let base = currFolder.startsWith("songs/")
    ? `/${currFolder}/`
    : `/songs/${currFolder}/`;

  currentSong.src = base + encodeURIComponent(track);

  if (!pause) {
    currentSong
      .play()
      .catch(err => console.log("Autoplay blocked:", err));
    document.getElementById("play").src = "assests/images/pause.svg";
  }

  document.querySelector(".songinfo").textContent = decodeURIComponent(track);
  document.querySelector(".songTime").textContent = "00:00 / 00:00";
};


function bindCardClicks() {
  document.querySelectorAll(".card").forEach(card => {
    card.addEventListener("click", async () => {
      let folder = card.dataset.folder;
      if (!folder) return;
      songs = await getSongs(folder);
      if (songs.length > 0) playMusic(songs[0]);
    });
  });
}


function initSlider() {
  const container = document.getElementById("cardContainer");
  const prevBtn   = document.getElementById("sliderPrev");
  const nextBtn   = document.getElementById("sliderNext");

  
  const SCROLL_AMOUNT = 216;

  prevBtn.addEventListener("click", () => {
    container.scrollBy({ left: -SCROLL_AMOUNT, behavior: "smooth" });
  });

  nextBtn.addEventListener("click", () => {
    container.scrollBy({ left: SCROLL_AMOUNT, behavior: "smooth" });
  });
}


function initShowAll() {
  const btn       = document.getElementById("showAllBtn");
  const container = document.getElementById("cardContainer");
  const wrapper   = container.closest(".slider-wrapper");
  let isGrid      = false;

  btn.addEventListener("click", () => {
    isGrid = !isGrid;
    if (isGrid) {
      container.classList.remove("slider-view");
      container.classList.add("grid-view");
      wrapper.classList.add("grid-active");
      btn.textContent = "Show less";
    } else {
      container.classList.remove("grid-view");
      container.classList.add("slider-view");
      wrapper.classList.remove("grid-active");
      btn.textContent = "Show all";
      
      container.scrollLeft = 0;
    }
  });
}


function initLibraryPopbox() {
  const plusBtn  = document.getElementById("libraryPlusBtn");
  const popBox   = document.getElementById("libraryPopBox");
  const loginBtn = document.getElementById("popLogin");
  const signupBtn= document.getElementById("popSignup");

  
  plusBtn.addEventListener("click", e => {
    e.stopPropagation();
    popBox.classList.toggle("active");
  });

  
  document.addEventListener("click", e => {
    if (!plusBtn.contains(e.target) && !popBox.contains(e.target)) {
      popBox.classList.remove("active");
    }
  });

  loginBtn.addEventListener("click", e => {
    e.stopPropagation();
    popBox.classList.remove("active");
    alert("Log in");
  });

  signupBtn.addEventListener("click", e => {
    e.stopPropagation();
    popBox.classList.remove("active");
    alert("Sign up");
  });
}

async function main() {
  
  bindCardClicks();

  
  initSlider();

  
  initShowAll();

  
  initLibraryPopbox();

  
  await getSongs("ncs");
  if (songs.length > 0) playMusic(songs[0], true);

 
  const playBtn     = document.getElementById("play");
  const prevBtn     = document.getElementById("previous");
  const nextBtn     = document.getElementById("next");
  const volumeInput = document.querySelector(".range input");

  playBtn.addEventListener("click", () => {
    if (currentSong.paused) {
      currentSong.play();
      playBtn.src = "assests/images/pause.svg";
    } else {
      currentSong.pause();
      playBtn.src = "assests/images/play.svg";
    }
  });

  currentSong.addEventListener("timeupdate", () => {
    if (!isNaN(currentSong.duration)) {
      document.querySelector(".songTime").textContent =
        `${secondsToMinutesSeconds(currentSong.currentTime)} / ${secondsToMinutesSeconds(currentSong.duration)}`;
      document.querySelector(".circle").style.left =
        (currentSong.currentTime / currentSong.duration) * 100 + "%";
    }
  });

  document.querySelector(".seekbar").addEventListener("click", e => {
    let rect    = e.currentTarget.getBoundingClientRect();
    let percent = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100));
    document.querySelector(".circle").style.left = percent + "%";
    if (!isNaN(currentSong.duration)) {
      currentSong.currentTime = (currentSong.duration * percent) / 100;
    }
  });

  prevBtn.addEventListener("click", () => {
    currentSong.pause();
    let name  = decodeURIComponent(currentSong.src.split("/").pop());
    let idx   = songs.map(s => decodeURIComponent(s)).indexOf(name);
    playMusic(songs[idx - 1 >= 0 ? idx - 1 : 0]);
  });

  nextBtn.addEventListener("click", () => {
    currentSong.pause();
    let name  = decodeURIComponent(currentSong.src.split("/").pop());
    let idx   = songs.map(s => decodeURIComponent(s)).indexOf(name);
    playMusic(songs[idx + 1 < songs.length && idx !== -1 ? idx + 1 : 0]);
  });

  volumeInput.addEventListener("input", e => {
    let vol = parseInt(e.target.value) / 100;
    currentSong.volume = vol;
    document.querySelector(".volume > img").src =
      vol > 0 ? "assests/images/volume.svg" : "assests/images/mute.svg";
  });

  document.querySelector(".volume > img").addEventListener("click", e => {
    if (e.target.src.includes("volume.svg")) {
      e.target.src = e.target.src.replace("volume.svg", "mute.svg");
      currentSong.volume = 0;
      volumeInput.value  = 0;
    } else {
      e.target.src = e.target.src.replace("mute.svg", "volume.svg");
      currentSong.volume = 0.20;
      volumeInput.value  = 20;
    }
  });

 
  const hamburger = document.querySelector(".hamburger") || document.querySelector(".hamburgerContainer");
  if (hamburger) {
    hamburger.addEventListener("click", () => {
      document.querySelector(".left").classList.add("open");
    });
  }
  const closeBtn = document.querySelector(".close");
  if (closeBtn) {
    closeBtn.addEventListener("click", () => {
      document.querySelector(".left").classList.remove("open");
    });
  }
}

main();