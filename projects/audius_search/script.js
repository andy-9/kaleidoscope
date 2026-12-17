(function () {
    "use strict";

    // Audius read-only API keys are intended for browser use. Do not put an
    // Audius Bearer Token in this file.
    const AUDIUS_API_KEY = "0x206fe01cb3dc5f3f657487f5b46b6a962744e723";
    const SEARCH_URL = "https://api.audius.co/v1/full/search/full";
    const AUDIUS_URL = "https://audius.co";
    const PAGE_SIZE = 20;

    let currentQuery = "";
    let currentType = "artist";
    let currentOffset = 0;
    let canLoadMore = false;
    let isLoading = false;
    let searchId = 0;

    const $submitButton = $("#submit-btn");
    const $input = $("input[name=user-input]");
    const $typeSelect = $("select");
    const $headline = $("#results-for");
    const $results = $("#results-container");
    const $moreButton = $("#more-btn");

    function setMoreButtonVisible(visible) {
        $moreButton.css("visibility", visible ? "visible" : "hidden");
    }

    function setLoading(loading) {
        isLoading = loading;
        $submitButton.prop("disabled", loading);
        $moreButton.prop("disabled", loading);
    }

    function getResultList(data) {
        // Full search has separate result collections. In particular, albums
        // must come from data.albums: /playlists/search excludes albums.
        return currentType === "album" ? data.albums || [] : data.users || [];
    }

    async function fetchResults(offset) {
        const params = new URLSearchParams({
            query: currentQuery,
            limit: String(PAGE_SIZE),
            offset: String(offset),
            api_key: AUDIUS_API_KEY,
        });
        const response = await fetch(SEARCH_URL + "?" + params.toString());

        if (!response.ok) {
            const detail = await response.text();
            throw new Error(
                "Audius returned " + response.status + (detail ? ": " + detail : ""),
            );
        }

        const body = await response.json();
        if (!body.data) throw new Error("Audius returned an unexpected response.");
        return getResultList(body.data);
    }

    function getImageUrl(item) {
        const images = currentType === "artist" ? item.profile_picture : item.artwork;
        return images && (images["480x480"] || images["150x150"] || images["1000x1000"]);
    }

    function getTitle(item) {
        if (currentType === "artist") {
            return item.name || item.handle || "Unknown artist";
        }
        return item.playlist_name || "Untitled album";
    }

    function getSubtitle(item) {
        if (currentType === "artist") {
            return item.handle ? "@" + item.handle : "Audius artist";
        }
        const artistName = item.user && (item.user.name || item.user.handle);
        return artistName || "Audius album";
    }

    function getAudiusUrl(item) {
        if (item.permalink) return new URL(item.permalink, AUDIUS_URL).href;
        if (currentType === "artist" && item.handle) {
            return new URL("/" + encodeURIComponent(item.handle), AUDIUS_URL).href;
        }
        return AUDIUS_URL;
    }

    function createResultCard(item) {
        const card = document.createElement("article");
        card.className = "resultList";

        const link = document.createElement("a");
        link.href = getAudiusUrl(item);
        link.target = "_blank";
        link.rel = "noopener noreferrer";

        const image = document.createElement("img");
        image.className = "cover";
        image.alt = "";
        image.loading = "lazy";
        image.src = getImageUrl(item) || "default.jpg";
        image.addEventListener(
            "error",
            function () {
                image.src = "default.jpg";
            },
            { once: true },
        );

        const title = document.createElement("div");
        title.className = "result-title";
        title.textContent = getTitle(item);

        const subtitle = document.createElement("div");
        subtitle.className = "result-subtitle";
        subtitle.textContent = getSubtitle(item);

        link.append(image, title, subtitle);
        card.appendChild(link);
        return card;
    }

    function appendResults(items) {
        const fragment = document.createDocumentFragment();
        items.forEach(function (item) {
            fragment.appendChild(createResultCard(item));
        });
        $results[0].appendChild(fragment);
    }

    function showError(error) {
        const message = error && error.message ? error.message : String(error);
        $headline.text("Audius search failed: " + message);
        $results.empty();
        setMoreButtonVisible(false);
    }

    async function search() {
        const query = String($input.val() || "").trim();
        if (!query) {
            $headline.text("Enter an artist or album name to search Audius.");
            $results.empty();
            setMoreButtonVisible(false);
            return;
        }

        currentQuery = query;
        currentType = $typeSelect.val() === "album" ? "album" : "artist";
        currentOffset = 0;
        canLoadMore = false;
        const thisSearchId = ++searchId;

        setLoading(true);
        setMoreButtonVisible(false);
        $headline.text("Searching Audius…");
        $results.empty();

        try {
            const items = await fetchResults(currentOffset);
            if (thisSearchId !== searchId) return;

            currentOffset += items.length;
            canLoadMore = items.length === PAGE_SIZE;
            $headline.text(
                items.length
                    ? 'Results for "' + query + '"'
                    : 'No results for "' + query + '"',
            );
            appendResults(items);
            setMoreButtonVisible(canLoadMore);
        } catch (error) {
            if (thisSearchId === searchId) showError(error);
        } finally {
            if (thisSearchId === searchId) setLoading(false);
        }
    }

    async function moreResults() {
        if (isLoading || !canLoadMore) return;

        const thisSearchId = searchId;
        setLoading(true);

        try {
            const items = await fetchResults(currentOffset);
            if (thisSearchId !== searchId) return;

            currentOffset += items.length;
            canLoadMore = items.length === PAGE_SIZE;
            appendResults(items);
            setMoreButtonVisible(canLoadMore);
        } catch (error) {
            if (thisSearchId === searchId) {
                $headline.text("Could not load more results: " + error.message);
                setMoreButtonVisible(false);
            }
        } finally {
            if (thisSearchId === searchId) setLoading(false);
        }
    }

    $submitButton.on("click", search);
    $input.on("keydown", function (event) {
        if (event.key === "Enter") search();
    });
    $moreButton.on("click", moreResults);

    if (new URLSearchParams(window.location.search).get("scroll") === "infinitely") {
        window.addEventListener("scroll", function () {
            if (
                canLoadMore &&
                !isLoading &&
                window.innerHeight + window.scrollY >=
                    document.documentElement.scrollHeight - 250
            ) {
                moreResults();
            }
        });
    }
})();
