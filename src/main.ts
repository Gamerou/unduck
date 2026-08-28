import { bangs } from "./bang";
import "./global.css";

// Types
interface CustomBang {
	t: string; // trigger
	s: string; // name/description
	u: string; // url template
	d: string; // domain
}

const STORAGE_KEY = "custom-bangs";
const DEFAULT_BANG_KEY = "default-bang";

function getRequiredElement<T extends Element>(
	root: ParentNode,
	selector: string,
): T {
	const element = root.querySelector<T>(selector);
	if (!element) {
		throw new Error(`Missing required element: ${selector}`);
	}
	return element;
}

const customBangsManager = {
	getCustomBangs(): CustomBang[] {
		const stored = localStorage.getItem(STORAGE_KEY);
		return stored ? JSON.parse(stored) : [];
	},

	saveCustomBangs(customBangs: CustomBang[]): void {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(customBangs));
	},

	addCustomBang(bang: CustomBang): void {
		const customBangs = customBangsManager.getCustomBangs();
		const existingIndex = customBangs.findIndex((b) => b.t === bang.t);

		if (existingIndex >= 0) {
			customBangs[existingIndex] = bang;
		} else {
			customBangs.push(bang);
		}

		customBangsManager.saveCustomBangs(customBangs);
	},

	removeCustomBang(trigger: string): void {
		const customBangs = customBangsManager
			.getCustomBangs()
			.filter((b) => b.t !== trigger);
		customBangsManager.saveCustomBangs(customBangs);
	},

	getDefaultBang(): string {
		return localStorage.getItem(DEFAULT_BANG_KEY) ?? "g";
	},

	setDefaultBang(trigger: string): void {
		localStorage.setItem(DEFAULT_BANG_KEY, trigger);
	},

	getAllBangs(): (CustomBang | (typeof bangs)[0])[] {
		return [...customBangsManager.getCustomBangs(), ...bangs];
	},
};

function renderSettingsUI() {
	const app = getRequiredElement<HTMLDivElement>(document, "#app");
	const customBangs = customBangsManager.getCustomBangs();
	const defaultBang = customBangsManager.getDefaultBang();

	app.innerHTML = `
    <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 100vh; padding: 20px;">
      <div class="content-container">
        <h1>Und*ck</h1>
        <p>DuckDuckGo's bang redirects are too slow. Add the following URL as a custom search engine to your browser. Enables <a href="https://duckduckgo.com/bang.html" target="_blank">all of DuckDuckGo's bangs.</a></p>
        
        <div class="url-container"> 
          <input 
            type="text" 
            class="url-input"
            value="https://unduck.schandlserver.de?q=%s"
            readonly 
          />
          <button class="copy-button">
            <img src="/clipboard.svg" alt="Copy" />
          </button>
        </div>

        <div class="settings-section">
          <h2>Settings</h2>
          
          <div class="setting-group">
            <label for="default-bang-select">Default Search Engine:</label>
            <select id="default-bang-select" class="setting-input">
              <option value="g" ${defaultBang === "g" ? "selected" : ""}>Google (g)</option>
              <option value="ddg" ${defaultBang === "ddg" ? "selected" : ""}>DuckDuckGo (ddg)</option>
              <option value="b" ${defaultBang === "b" ? "selected" : ""}>Bing (b)</option>
              <option value="y" ${defaultBang === "y" ? "selected" : ""}>Yahoo (y)</option>
              ${customBangs
								.map(
									(bang) =>
										`<option value="${bang.t}" ${defaultBang === bang.t ? "selected" : ""}>${bang.s} (${bang.t})</option>`,
								)
								.join("")}
            </select>
          </div>

          <div class="setting-group">
            <h3>Custom Bangs</h3>
            <div class="custom-bangs-list">
              ${
								customBangs.length === 0
									? '<p class="no-bangs">No custom bangs yet. Add one below!</p>'
									: customBangs
											.map(
												(bang) => `
                  <div class="custom-bang-item">
                    <div class="bang-info">
                      <strong>!${bang.t}</strong> - ${bang.s}
                      <div class="bang-url">${bang.u}</div>
                    </div>
                    <button class="delete-bang-btn" data-trigger="${bang.t}">Delete</button>
                  </div>
                `,
											)
											.join("")
							}
            </div>
            
            <div class="add-bang-form">
              <h4>Add Custom Bang</h4>
              <div class="form-row">
                <input type="text" id="bang-trigger" placeholder="Trigger (e.g., 'gh')" class="form-input" />
                <input type="text" id="bang-name" placeholder="Name (e.g., 'GitHub')" class="form-input" />
              </div>
              <input type="text" id="bang-url" placeholder="URL template (use %s for search term)" class="form-input full-width" />
              <button id="add-bang-btn" class="primary-button">Add Bang</button>
            </div>
          </div>
        </div>
      </div>
      
      <footer class="footer">
        <p>Made with ❤️ by <a href="https://github.com/rouvenschandl/unduck" target="_blank">rouvenschandl</a></p>
        <p>forked from <a href="https://x.com/theo" target="_blank">theo</a> / <a href="https://github.com/t3dotgg/unduck" target="_blank">t3dotgg</a></p>
      </footer>
    </div>
  `;

	setupEventListeners();
}

function setupEventListeners() {
	const app = getRequiredElement<HTMLDivElement>(document, "#app");

	// Copy button functionality
	const copyButton = getRequiredElement<HTMLButtonElement>(app, ".copy-button");
	const copyIcon = getRequiredElement<HTMLImageElement>(copyButton, "img");
	const urlInput = getRequiredElement<HTMLInputElement>(app, ".url-input");

	copyButton.addEventListener("click", async () => {
		await navigator.clipboard.writeText(urlInput.value);
		copyIcon.src = "/clipboard-check.svg";
		setTimeout(() => {
			copyIcon.src = "/clipboard.svg";
		}, 2000);
	});

	// Default bang selection
	const defaultBangSelect = app.querySelector<HTMLSelectElement>(
		"#default-bang-select",
	);
	if (!defaultBangSelect) {
		throw new Error("Missing required element: #default-bang-select");
	}
	defaultBangSelect.addEventListener("change", () => {
		customBangsManager.setDefaultBang(defaultBangSelect.value);
	});

	// Add custom bang
	const addBangBtn = getRequiredElement<HTMLButtonElement>(
		app,
		"#add-bang-btn",
	);
	const triggerInput = getRequiredElement<HTMLInputElement>(
		app,
		"#bang-trigger",
	);
	const nameInput = getRequiredElement<HTMLInputElement>(app, "#bang-name");
	const urlInput2 = getRequiredElement<HTMLInputElement>(app, "#bang-url");

	addBangBtn.addEventListener("click", () => {
		const trigger = triggerInput.value.trim().toLowerCase();
		const name = nameInput.value.trim();
		const url = urlInput2.value.trim();

		if (!trigger || !name || !url) {
			alert("Please fill in all fields");
			return;
		}

		if (!url.includes("%s")) {
			alert("URL must contain %s placeholder for search terms");
			return;
		}

		const domain = new URL(url.replace("%s", "test")).hostname;

		customBangsManager.addCustomBang({
			t: trigger,
			s: name,
			u: url,
			d: domain,
		});

		// Refresh the UI
		renderSettingsUI();
	});

	// Delete custom bangs
	app.querySelectorAll(".delete-bang-btn").forEach((btn) => {
		btn.addEventListener("click", (e) => {
			if (!(e.currentTarget instanceof HTMLButtonElement)) {
				return;
			}

			const trigger = e.currentTarget.dataset.trigger;
			if (!trigger) {
				return;
			}

			if (confirm(`Delete custom bang !${trigger}?`)) {
				customBangsManager.removeCustomBang(trigger);
				renderSettingsUI();
			}
		});
	});
}

function getBangRedirectUrl(): string | null {
	const url = new URL(window.location.href);
	const query = url.searchParams.get("q")?.trim() ?? "";

	if (!query) {
		renderSettingsUI();
		return null;
	}

	// Check if the query is an IPv6 address (with or without brackets)
	const ipv6Match = query.match(
		/^\[?([0-9a-fA-F:]+(?:::[0-9a-fA-F:]*)?)\]?$/,
	);
	if (ipv6Match) {
		return `http://[${ipv6Match[1]}]/`;
	}

	const match = query.match(/!(\S+)/i);
	const bangCandidate = match?.[1]?.toLowerCase();

	// Check custom bangs first, then default bangs
	const allBangs = customBangsManager.getAllBangs();
	const selectedBang = bangCandidate
		? allBangs.find((b) => b.t === bangCandidate)
		: allBangs.find((b) => b.t === customBangsManager.getDefaultBang());

	// If we have a bang candidate but no matching bang found, use default search with full query
	if (bangCandidate && !selectedBang) {
		const defaultBang = allBangs.find(
			(b) => b.t === customBangsManager.getDefaultBang(),
		);
		if (defaultBang) {
			// Use the entire query (including the invalid bang) as the search term
			let searchUrl = defaultBang.u;
			if (searchUrl.includes("%s")) {
				searchUrl = searchUrl.replace(
					"%s",
					encodeURIComponent(query).replace(/%2F/g, "/"),
				);
			} else if (searchUrl.includes("{{{s}}}")) {
				searchUrl = searchUrl.replace(
					"{{{s}}}",
					encodeURIComponent(query).replace(/%2F/g, "/"),
				);
			}
			return searchUrl;
		}
	}

	if (!selectedBang) return null;

	// Remove the first bang from the query
	const cleanQuery = query.replace(/!\S+\s*/i, "").trim();

	// If the query is just a bang (e.g., `!gh`), go to the domain
	if (cleanQuery === "") {
		return selectedBang ? `https://${selectedBang.d}` : null;
	}

	// Replace the search placeholder with the actual query
	// Handle both %s (for custom bangs) and {{{s}}} (for default bangs)
	let searchUrl = selectedBang.u;
	if (searchUrl.includes("%s")) {
		searchUrl = searchUrl.replace(
			"%s",
			encodeURIComponent(cleanQuery).replace(/%2F/g, "/"),
		);
	} else if (searchUrl.includes("{{{s}}}")) {
		searchUrl = searchUrl.replace(
			"{{{s}}}",
			encodeURIComponent(cleanQuery).replace(/%2F/g, "/"),
		);
	}

	return searchUrl;
}

function doRedirect() {
	const searchUrl = getBangRedirectUrl();
	if (!searchUrl) return;
	window.location.replace(searchUrl);
}

doRedirect();
