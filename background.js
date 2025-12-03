// background.js
importScripts('jszip.min.js');

console.log('[Background] Extension loaded');

// Helper function to send error response
function sendErrorResponse(sendResponse, error) {
  console.error('[Background] Error:', error);
  if (sendResponse) {
    sendResponse({ success: false, error: error.message || 'An unknown error occurred' });
  }
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  console.log('[Background] Message received:', msg);

  if (msg.action === "downloadProject") {
    console.log('[Background] Starting downloadProject handler');

    // Keep the message channel open for async response
    let keepAlive = true;

    const handleDownload = async () => {
      try {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        console.log('[Background] Active tab info:', tab);

        if (!tab) {
          throw new Error('No active tab found');
        }

        console.log('[Background] Sending message to content script to get project ID...');
        
        // Wrap the sendMessage in a Promise for better error handling
        const response = await new Promise((resolve, reject) => {
          try {
            chrome.tabs.sendMessage(tab.id, { action: "getProjectId" }, (response) => {
              if (chrome.runtime.lastError) {
                reject(new Error(chrome.runtime.lastError.message));
                return;
              }
              resolve(response);
            });
          } catch (error) {
            reject(error);
          }
        });

        console.log('[Background] Response from content script:', response);

        if (!response || !response.projectId) {
          throw new Error('Could not extract project ID from the page');
        }

        const projectId = response.projectId;
        
        // Get the session token
        const cookie = await getCookie("https://lovable.dev", "lovable-session-id.id");
        if (!cookie || !cookie.value) {
          throw new Error('Session token not found. Please ensure you are logged in to Lovable.');
        }

        const sessionToken = cookie.value;
        console.log(`[Background] Fetched session token`);

        // Fetch the project data
        const url = `https://lovable-api.com/projects/${projectId}/source-code`;
        console.log(`[Background] Fetching project source code from: ${url}`);

        const res = await fetch(url, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${sessionToken}`,
            'Content-Type': 'application/json'
          },
          credentials: 'include'
        });

        if (!res.ok) {
          const errorText = await res.text();
          console.error(`[Background] API Error: ${res.status} - ${errorText}`);
          throw new Error(`Failed to fetch project data: ${res.status} ${res.statusText}`);
        }

        const data = await res.json();
        
        if (!data.files || !Array.isArray(data.files)) {
          throw new Error('Invalid project data received from server');
        }

        console.log(`[Background] Received ${data.files.length} files`);

        // Create ZIP
        const zip = new JSZip();
        let fileCount = 0;

        for (const file of data.files) {
          if (!file.binary && file.name && file.contents !== undefined) {
            zip.file(file.name, file.contents);
            fileCount++;
          }
        }


        console.log(`[Background] Added ${fileCount} files to ZIP`);

        // Generate the ZIP content as a Blob
        const content = await zip.generateAsync({ type: 'blob' });
        const projectName = `lovable-project-${projectId.slice(0, 8)}.zip`;
        
        // Create a Blob URL that works in service worker context
        const blob = new Blob([content], { type: 'application/zip' });
        const blobUrl = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            const base64data = reader.result.split(',')[1];
            const blobUrl = `data:application/zip;base64,${base64data}`;
            resolve(blobUrl);
          };
          reader.readAsDataURL(blob);
        });

        console.log(`[Background] Triggering download: ${projectName}`);
        
        // Use chrome.downloads.download with the data URL
        await chrome.downloads.download({
          url: blobUrl,
          filename: projectName,
          saveAs: true,
          conflictAction: 'uniquify'
        });
        
        if (sendResponse) {
          sendResponse({ success: true, fileCount });
        }
      } catch (error) {
        console.error('[Background] Error in download process:', error);
        sendErrorResponse(sendResponse, error);
      } finally {
        keepAlive = false;
      }
    };

    // Start the download process
    handleDownload();

    // Return true to keep the message channel open for async response
    return keepAlive;
  }
});

// Helper function to get cookies as a Promise
function getCookie(url, name) {
  return new Promise((resolve, reject) => {
    try {
      chrome.cookies.get({ url, name }, (cookie) => {
        if (chrome.runtime.lastError) {
          console.error('[Background] Error getting cookie:', chrome.runtime.lastError);
          reject(chrome.runtime.lastError);
        } else {
          resolve(cookie || null);
        }
      });
    } catch (error) {
      console.error('[Background] Exception in getCookie:', error);
      reject(error);
    }
  });
}