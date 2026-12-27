import { defineConfig } from 'wxt';

// See https://wxt.dev/api/reference/wxt/interfaces/inlineconfig.html
export default defineConfig({
	manifest: {
		name: "YouTube Comments in Sidebar",
		browser_specific_settings: {
			gecko: {
				id: "youtube-comments-in-sidebar@shiphan.github.io",
				data_collection_permissions: {
					required: ["none"],
				},
			},
		},
	},
	manifestVersion: 3,
});
