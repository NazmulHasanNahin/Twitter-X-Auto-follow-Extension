let isRunning = false;
let followedCount = 0;
let maxFollowCount = 15;

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function followUsers() {
  followedCount = 0;
  while (isRunning && followedCount < maxFollowCount) {
    const buttons = Array.from(document.querySelectorAll('div[role="button"] span'))
      .filter(span => {
        const txt = span.innerText.trim();
        return txt === "Follow" || txt === "Follow back";
      })
      .map(span => span.closest('div[role="button"]'))
      .filter(btn => btn && btn.offsetParent !== null); 

    if (buttons.length === 0) {
      console.log("[Nahin] No more follow buttons found.");
      break;
    }

    for (const btn of buttons) {
      if (!isRunning || followedCount >= maxFollowCount) break;

      btn.click();
      followedCount++;
      console.log(`[Nahin] Followed ${followedCount}`);

      showStatusOnPage(`Followed ${followedCount} users`);

      await delay(1500 + Math.random() * 1000);
    }

    window.scrollBy(0, 500);
    await delay(2000);
  }

  isRunning = false;
  showStatusOnPage(`Done! Followed ${followedCount} users.`);
  chrome.storage.local.set({ autoFollow: false });
}

function showStatusOnPage(text) {
  let div = document.getElementById("nahin-follow-status");
  if (!div) {
    div = document.createElement("div");
    div.id = "nahin-follow-status";
    div.style.position = "fixed";
    div.style.bottom = "20px";
    div.style.right = "20px";
    div.style.background = "#1da1f2";
    div.style.color = "white";
    div.style.padding = "10px 15px";
    div.style.borderRadius = "8px";
    div.style.fontSize = "16px";
    div.style.fontFamily = "Arial, sans-serif";
    div.style.zIndex = "999999";
    document.body.appendChild(div);
  }
  div.innerText = text;
}

chrome.storage.onChanged.addListener((changes) => {
  if ("autoFollow" in changes) {
    isRunning = changes.autoFollow.newValue;
    if (isRunning) {
      chrome.storage.local.get("maxFollow", data => {
        maxFollowCount = data.maxFollow || 15;
        followUsers();
      });
    } else {
      showStatusOnPage("Stopped.");
      console.log("[Nahin] Auto follow stopped.");
    }
  }
});
