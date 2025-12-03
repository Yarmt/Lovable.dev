# Lovable Downloader – Chrome Extension

This is a simple Chrome extension that lets you download your entire Lovable.dev project as a ZIP file with one click. Whether you're the project owner, a collaborator, or using the Remix feature, you can export your code without GitHub setup, admin access, or complex workarounds.

## Features

- Download full Lovable.dev projects with a single click
- Works for users who can view the code (including Remix or collaboration access)
- No GitHub integration, organization creation, or admin permissions required
- Runs in the background with minimal impact
- Produces clean ZIP files for local use or backup

## Who This Is For

If you're working on Lovable.dev and want to quickly:

- Back up your code
- Run the project locally
- Deploy your work without pushing to GitHub
- Remix and customize another project with less friction

Then this tool is built for you.

## How It Works

1. You click "Download Project as ZIP" in the extension popup.
2. The extension checks the current Lovable.dev tab.
3. It grabs your session token to verify access.
4. It extracts the project ID from the page.
5. It makes an authenticated call to the Lovable API to get the code.
6. The code is bundled into a ZIP using JSZip.
7. The ZIP is automatically downloaded to your browser.

Everything is handled securely in your browser. Nothing is shared with outside services.

## Extension Structure
lovable-downloader/
├── background.js       // Handles downloads and API calls
├── content.js          // Extracts project info from Lovable.dev pages
├── jszip.min.js        // Used to generate ZIP files
├── manifest.json       // Metadata and permissions for the extension
├── popup.html          // UI shown when you click the extension icon
├── popup.js            // Manages user interactions
## Technologies Used

- JSZip (for building ZIP files directly in the browser)
- Chrome Extensions API (tabs, cookies, downloads)

## Installation

To install the extension locally:

1. Download or clone this repository
2. Go to `chrome://extensions` in your Chrome browser
3. Enable Developer Mode (top right)
4. Click "Load unpacked" and select the folder with the extension files

This extension is not currently published on the Chrome Web Store, so it must be installed manually.

## Usage

After installing:

1. Go to a project on Lovable.dev where you have access to view the code
2. Click the extension icon in your browser toolbar
3. Click "Download Project as ZIP"
4. Wait a few seconds and the ZIP will be saved to your Downloads folder

## Known Limitations

- You must be logged in to Lovable.dev and have access to view the project code
- If the project does not support Remix and you're not a collaborator, download will not work
- Does not include project history or Git metadata

## Roadmap Ideas

- Allow users to rename the downloaded folder
- Add support for exporting assets or external dependencies
- Show download progress for larger projects
- Optional GitHub export support

## License

This project is open-sourced under the MIT License. See the LICENSE file for more details.

## Contributions

If you have suggestions or want to improve the extension, feel free to open an issue or submit a pull request.
