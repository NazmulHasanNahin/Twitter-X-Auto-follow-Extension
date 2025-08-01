const startBtn = document.getElementById("startBtn");
const stopBtn = document.getElementById("stopBtn");
const limitInput = document.getElementById("limitInput");
const status = document.getElementById("status");

chrome.storage.sync.get("maxFollowLimit", (data) => {
  if (data.maxFollowLimit) {
    limitInput.value = data.maxFollowLimit;
  }
});

limitInput.addEventListener("change", () => {
  let val = parseInt(limitInput.value);
  if (val < 1) val = 1;
  if (val > 50) val = 50;
  limitInput.value = val;
  chrome.storage.sync.set({ maxFollowLimit: val });
});

startBtn.addEventListener("click", () => {
  const limit = parseInt(limitInput.value);
  if (limit < 1 || limit > 50) {
    status.textContent = "Enter a number between 1 and 50";
    return;
  }
  status.textContent = "Starting...";
  startBtn.disabled = true;

  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    chrome.scripting.executeScript({
      target: { tabId: tabs[0].id },
      function: startFollow,
      args: [limit],
    });
  });
});

stopBtn.addEventListener("click", () => {
  status.textContent = "Stopping...";
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    chrome.scripting.executeScript({
      target: { tabId: tabs[0].id },
      function: stopFollow,
    });
  });
  startBtn.disabled = false;
  status.textContent = "Stopped";
});

function startFollow(maxFollow) {
  if (window._followInterval) {
    console.log("Already running");
    return;
  }

  let followedCount = 0;
  let stopRequested = false;

  window._followStopRequested = false;
  window._followInterval = null;

  const spans = [...document.querySelectorAll("span")]
    .filter(
      (span) =>
        span.innerText.trim() === "Follow" ||
        span.innerText.trim() === "Follow back"
    );

  let index = 0;

  function followNext() {
    if (window._followStopRequested) {
      clearInterval(window._followInterval);
      window._followInterval = null;
      console.log(`Stopped! Followed ${followedCount} users.`);
      return;
    }

    if (index >= spans.length || followedCount >= maxFollow) {
      clearInterval(window._followInterval);
      window._followInterval = null;
      console.log(`Done! Followed ${followedCount} users.`);
      return;
    }

    const span = spans[index];
    const btn = span.closest("div[role='button'], button");

    if (btn && !btn.dataset.clicked) {
      btn.click();
      btn.dataset.clicked = "true";
      followedCount++;
      console.log(`Followed ${followedCount}`);
    }

    index++;

  }

  window._followInterval = setInterval(() => {
    followNext();
  }, Math.floor(Math.random() * 3000) + 2000);
}

function stopFollow() {
  if (window._followInterval) {
    window._followStopRequested = true;
  }
}
