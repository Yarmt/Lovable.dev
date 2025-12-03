console.log("Content script loaded");

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action === "getProjectId") {
    const path = window.location.pathname;
    console.log(`Pathname: ${path}`);

    const projectIdMatch = path.match(/(project|projects)\/([a-zA-Z0-9\-]+)/);
    console.log(`Regex match result:`, projectIdMatch);

    const projectId = projectIdMatch ? projectIdMatch[2] : null;

    console.log(`Extracted project ID from URL: ${projectId}`);
    sendResponse({ projectId });
  }
});