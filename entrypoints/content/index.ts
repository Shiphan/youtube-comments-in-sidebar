import type { ContentScriptContext } from "#imports";
import "./styles.css"

export default defineContentScript({
	matches: ["https://www.youtube.com/*"],
	main,
});

async function main(ctx: ContentScriptContext) {
	const ytdWatchFlexy = await waitUntilFound(ctx, document.body, () => document.querySelector("ytd-watch-flexy"));
	if (!ytdWatchFlexy) {
		return;
	}

	const belowBox = await waitUntilFound(ctx, ytdWatchFlexy, () => document.getElementById("below")?.querySelectorAll(".box")?.item(1) ?? null);
	const secondaryInner = await waitUntilFound(ctx, ytdWatchFlexy, () => document.getElementById("secondary-inner"));
	const comments = await waitUntilFound(ctx, ytdWatchFlexy, () => document.getElementById("comments"));
	const related = await waitUntilFound(ctx, ytdWatchFlexy, () => document.getElementById("related"));
	if (!belowBox || !secondaryInner || !comments || !related)
		return;

	const relatedYtdItemSectionRenderer = await waitUntilFound(ctx, related, () => related.querySelector("#items ytd-item-section-renderer"));
	if (!relatedYtdItemSectionRenderer)
		return;

	const moveElements = () => {
		if (ytdWatchFlexy.hasAttribute("is-two-columns_")) {
			if (!belowBox.contains(related)) {
				console.log("moving related to below");
				belowBox.moveBefore(related, belowBox.firstElementChild);
				// related.setAttribute("lockup-container-type", "2");
				// related.setAttribute("secondary-grid-columns", "2");
				// related.setAttribute("is-grid-view-enabled", "");
				// relatedYtdItemSectionRenderer.setAttribute("lockup-container-type", "2");
				// relatedYtdItemSectionRenderer.setAttribute("is-grid-view-enabled", "");
			}
			if (!secondaryInner.contains(comments)) {
				console.log("moving comments to secondaryInner");
				secondaryInner.moveBefore(comments, null);
			}
		} else {
			console.log("not two columns now!");
			if (!belowBox.contains(related)) {
				belowBox.moveBefore(related, belowBox.lastElementChild);
			}
			if (!belowBox.contains(comments)) {
				belowBox.moveBefore(comments, belowBox.lastElementChild);
			}
			if (related.compareDocumentPosition(comments) & Node.DOCUMENT_POSITION_PRECEDING) {
				belowBox.moveBefore(related, comments);
			}
		}
	};

	moveElements();

	const observer = new MutationObserver(moveElements);

	observer.observe(ytdWatchFlexy, { attributes: true, attributeFilter: ["is-two-columns_"] });
	observer.observe(belowBox, { childList: true });
	observer.observe(secondaryInner, { childList: true });

	ctx.onInvalidated(() => {
		observer.disconnect();
	})
}

function waitUntilFound<T>(ctx: ContentScriptContext, observeTarget: Node, tryToFind: () => T | null): Promise<T | null> {
	const element = tryToFind();
	if (element !== null) {
		return Promise.resolve(element);
	}

	return new Promise((resolve) => {
		const observer = new MutationObserver(() => {
			const element = tryToFind();
			if (element !== null) {
				observer.disconnect();
				resolve(element);
			}
		});

		observer.observe(observeTarget, { childList: true, subtree: true });

		ctx.onInvalidated(() => {
			observer.disconnect();
			resolve(null);
		})
	})
}
