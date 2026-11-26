import "./style.css";

const tapes = document.querySelectorAll("audio");
const nav = document.querySelector(".top");
const playheads = document.querySelectorAll(".playhead");

function measureStick() {
  if (nav) {
    const navHeight = Math.ceil(nav.getBoundingClientRect().height);
    document.documentElement.style.setProperty("--nav-height", `${navHeight}px`);
  }
  const openPlayhead = document.querySelector(".tape:has(details[open]) .playhead");
  const playhead = openPlayhead || playheads[0];
  if (playhead) {
    const playerHeight = Math.ceil(playhead.getBoundingClientRect().height);
    document.documentElement.style.setProperty("--player-height", `${playerHeight}px`);
  }
}

measureStick();
if (window.ResizeObserver) {
  const observer = new ResizeObserver(measureStick);
  if (nav) {
    observer.observe(nav);
  }
  for (const playhead of playheads) {
    observer.observe(playhead);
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
  const transcriptBtn = section.querySelector(".transcript-toggle");
  const toggle = section.querySelector(".follow-toggle");
  const paras = [...section.querySelectorAll(".transcript-body p")];
  let current = null;

  function setExpanded() {
    transcriptBtn.setAttribute("aria-expanded", details.open ? "true" : "false");
  }

  transcriptBtn.addEventListener("click", () => {
    details.open = !details.open;
  });
  details.addEventListener("toggle", setExpanded);
  setExpanded();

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
