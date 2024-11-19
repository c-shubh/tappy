function populateTabGroups() {
  const groupSelect = document.getElementById("tabGroupSelect");

  chrome.tabGroups.query(
    { windowId: chrome.windows.WINDOW_ID_CURRENT },
    (groups) => {
      groups.forEach((group) => {
        const option = document.createElement("option");
        option.value = group.id.toString();
        option.textContent = group.title || `Group ${group.id}`;
        groupSelect.appendChild(option);
      });
    }
  );
}

document.addEventListener("DOMContentLoaded", populateTabGroups);

/**
 * @param {chrome.tabs.Tab[]} tabs - Array of tabs to extract URLs from
 */
function copyUrlsToClipboard(tabs) {
  const urls = tabs
    .map((tab) => tab.url || "")
    .filter((url) => url.trim() !== "");
  const urlText = urls.join("\n");

  navigator.clipboard
    .writeText(urlText)
    .then(() => {
      alert(`Copied ${urls.length} URL(s) to clipboard`);
    })
    .catch((error) => {
      console.error("Failed to copy URLs:", error);
    });
}

// Copy URLs based on selected mode
document.getElementById("copyButton").addEventListener("click", () => {
  const copyMode = document.querySelector(
    'input[name="copyMode"]:checked'
  )?.value;

  switch (copyMode) {
    case "group":
      const groupId = document.getElementById("tabGroupSelect").value;
      if (!groupId) {
        alert("Please select a tab group");
        return;
      }
      chrome.tabs.query({ groupId: parseInt(groupId) }, copyUrlsToClipboard);
      break;

    case "highlighted":
      chrome.tabs.query({ highlighted: true }, copyUrlsToClipboard);
      break;

    case "window":
      chrome.tabs.query({ currentWindow: true }, copyUrlsToClipboard);
      break;

    default:
      alert("Please select a copy mode");
  }
});
