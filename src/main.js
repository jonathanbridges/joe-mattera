import "./style.css";

const tapes = document.querySelectorAll("audio");
const nav = document.querySelector(".top");
const samplePlayer = document.querySelector(".player");

function measureStick() {
  if (nav) {
    const navHeight = Math.ceil(nav.getBoundingClientRect().height);
    document.documentElement.style.setProperty("--nav-height", `${navHeight}px`);
  }
  if (samplePlayer) {
    const playerHeight = Math.ceil(samplePlayer.getBoundingClientRect().height);
    document.documentElement.style.setProperty("--player-height", `${playerHeight}px`);
  }
}

measureStick();
if (window.ResizeObserver) {
  const observer = new ResizeObserver(measureStick);
  if (nav) {
    observer.observe(nav);
  }
  if (samplePlayer) {
    observer.observe(samplePlayer);
  }
} else {
  window.addEventListener("resize", measureStick);
}

function paragraphAt(paras, time) {
  for (const para of paras) {
    const start = Number(para.dataset.start);
    const end = Number(para.dataset.end);
    if (time >= start && time < end) {
      return para;
    }
  }
  return null;
}

for (const tape of tapes) {
  const section = tape.closest("section");
  const details = section.querySelector("details");
  const toggle = section.querySelector(".follow-toggle");
  const follow = section.querySelector(".follow");
  const paras = [...section.querySelectorAll(".transcript-body p")];
  let current = null;

  function clearCurrent() {
    if (!current) {
      return;
    }
    current.classList.remove("is-current");
    current.removeAttribute("aria-current");
    current = null;
  }

  function sync(scroll) {
    if (!toggle.checked) {
      clearCurrent();
      return;
    }
    const next = paragraphAt(paras, tape.currentTime);
    const changed = next !== current;
    if (changed) {
      clearCurrent();
      current = next;
      if (current) {
        current.classList.add("is-current");
        current.setAttribute("aria-current", "true");
      }
    }
    if (scroll && current && details.open && (changed || scroll === "start")) {
      current.scrollIntoView({ block: scroll, behavior: "smooth" });
    }
  }

  tape.addEventListener("play", () => {
    for (const other of tapes) {
      if (other !== tape) {
        other.pause();
      }
    }
    if (toggle.checked) {
      details.open = true;
      sync("nearest");
    }
  });

  tape.addEventListener("timeupdate", () => sync("nearest"));
  tape.addEventListener("seeked", () => sync("nearest"));

  toggle.addEventListener("change", () => {
    if (toggle.checked) {
      details.open = true;
      sync("start");
      return;
    }
    sync(null);
  });

  follow.addEventListener("click", (event) => {
    event.stopPropagation();
  });

  for (const para of paras) {
    para.addEventListener("click", () => {
      tape.currentTime = Number(para.dataset.start);
      if (toggle.checked) {
        details.open = true;
      }
      tape.play();
    });
  }
}
