<script lang="ts">
  import { PlayletApi } from "lib/Api/PlayletApi";
  import { addToast } from "lib/Toast";
  import type {
    MusicAlbum,
    MusicArtist,
    MusicPlaylist,
    MusicSearchResults,
    MusicTrack,
  } from "lib/Types";

  export let visibility: boolean;

  let query = "";
  let results: MusicSearchResults | null = null;
  let isLoading = false;
  let hasSearched = false;
  let errorMessage = "";
  let searchInput: HTMLInputElement | undefined;

  $: tracks = results?.tracks ?? [];
  $: albums = results?.albums ?? [];
  $: artists = results?.artists ?? [];
  $: playlists = results?.playlists ?? [];
  $: totalResults =
    tracks.length + albums.length + artists.length + playlists.length;
  $: resultError = results?.error?.trim() ? results.error.trim() : errorMessage;

  // Roku's FormatJson lowercases associative-array keys, so accept both casings.
  function normalizeTrack(raw: any): MusicTrack {
    return {
      type: raw?.type ?? "track",
      videoId: raw?.videoId ?? raw?.videoid ?? "",
      title: raw?.title ?? "",
      artist: raw?.artist ?? "",
      album: raw?.album ?? "",
      durationText: raw?.durationText ?? raw?.durationtext ?? "",
      durationSeconds: Number(raw?.durationSeconds ?? raw?.durationseconds ?? 0),
      thumbnail: raw?.thumbnail ?? "",
    };
  }

  function normalizeAlbum(raw: any): MusicAlbum {
    return {
      type: raw?.type ?? "album",
      browseId: raw?.browseId ?? raw?.browseid ?? "",
      title: raw?.title ?? "",
      artist: raw?.artist ?? "",
      year: raw?.year ?? "",
      thumbnail: raw?.thumbnail ?? "",
      itemCount: Number(raw?.itemCount ?? raw?.itemcount ?? 0),
    };
  }

  function normalizeArtist(raw: any): MusicArtist {
    return {
      type: raw?.type ?? "artist",
      browseId: raw?.browseId ?? raw?.browseid ?? "",
      title: raw?.title ?? "",
      subtitle: raw?.subtitle ?? "",
      thumbnail: raw?.thumbnail ?? "",
    };
  }

  function normalizePlaylist(raw: any): MusicPlaylist {
    return {
      type: raw?.type ?? "playlist",
      browseId: raw?.browseId ?? raw?.browseid ?? "",
      playlistId: raw?.playlistId ?? raw?.playlistid ?? "",
      title: raw?.title ?? "",
      author: raw?.author ?? "",
      thumbnail: raw?.thumbnail ?? "",
      itemCount: Number(raw?.itemCount ?? raw?.itemcount ?? 0),
    };
  }

  function normalizeResults(raw: any): MusicSearchResults {
    return {
      tracks: Array.isArray(raw?.tracks) ? raw.tracks.map(normalizeTrack) : [],
      albums: Array.isArray(raw?.albums) ? raw.albums.map(normalizeAlbum) : [],
      artists: Array.isArray(raw?.artists) ? raw.artists.map(normalizeArtist) : [],
      playlists: Array.isArray(raw?.playlists) ? raw.playlists.map(normalizePlaylist) : [],
      shelves: Array.isArray(raw?.shelves) ? raw.shelves : [],
      source: typeof raw?.source === "string" ? raw.source : undefined,
      error: typeof raw?.error === "string" ? raw.error : undefined,
    };
  }

  async function runSearch(event?: Event) {
    if (event) {
      event.preventDefault();
    }
    const q = query.trim();
    if (!q) {
      results = null;
      hasSearched = false;
      errorMessage = "";
      return;
    }

    isLoading = true;
    errorMessage = "";
    try {
      const raw = await PlayletApi.searchMusic(q);
      results = normalizeResults(raw);
    } catch (error) {
      console.error(error);
      results = null;
      errorMessage =
        "No se pudo conectar con la TV. Verifica que Musicoku esté abierto y en la misma red.";
    } finally {
      isLoading = false;
      hasSearched = true;
      searchInput?.blur();
    }
  }

  function trackPayload(track: MusicTrack) {
    return {
      videoId: track.videoId,
      title: track.title ?? "",
      artist: track.artist ?? "",
      author: track.artist ?? "",
      album: track.album ?? "",
      durationText: track.durationText ?? "",
      durationSeconds: track.durationSeconds ?? 0,
      lengthText: track.durationText ?? "",
      lengthSeconds: track.durationSeconds ?? 0,
      thumbnail: track.thumbnail ?? "",
      videoThumbnails: track.thumbnail
        ? [{ url: track.thumbnail, quality: "medium" }]
        : undefined,
      audioOnly: true,
    };
  }

  async function playTrack(track: MusicTrack) {
    if (!track.videoId) {
      return;
    }
    try {
      await PlayletApi.playVideo(trackPayload(track));
      addToast(`Reproduciendo: ${track.title || "canción"}`, "success");
    } catch (error) {
      console.error(error);
      addToast("No se pudo reproducir la canción", "error");
    }
  }

  async function enqueueTrack(track: MusicTrack) {
    if (!track.videoId) {
      return;
    }
    try {
      await PlayletApi.queueVideo(trackPayload(track));
      addToast(`Encolado: ${track.title || "canción"}`, "success");
    } catch (error) {
      console.error(error);
      addToast("No se pudo agregar a la cola", "error");
    }
  }

  function subtitle(
    ...parts: Array<string | number | undefined | null>
  ): string {
    return parts
      .filter(
        (part) =>
          part !== undefined && part !== null && `${part}`.trim() !== "",
      )
      .join(" · ");
  }
</script>

<div class={visibility ? "" : "hidden"}>
  <div class="max-w-3xl mx-auto p-4">
    <form on:submit={runSearch} class="mb-5">
      <div class="join w-full">
        <input
          bind:this={searchInput}
          bind:value={query}
          type="search"
          dir="auto"
          inputmode="search"
          placeholder="Busca canciones, álbumes o artistas..."
          class="join-item input w-full border border-neutral focus:outline-none focus:ring-0 rounded-l-full rounded-r-none"
        />
        <button
          type="submit"
          class="join-item btn btn-primary border border-neutral border-l-0 rounded-l-none rounded-r-full"
          disabled={isLoading}
        >
          {isLoading ? "Buscando..." : "Buscar"}
        </button>
      </div>
    </form>

    {#if isLoading}
      <div class="flex justify-center items-center py-12">
        <span class="loading loading-spinner loading-lg"></span>
      </div>
    {:else if !hasSearched}
      <div class="text-center py-12 opacity-70">
        <div class="text-5xl mb-3">♪</div>
        <p class="text-sm">
          Busca una canción para reproducirla o encolarla en tu TV.
        </p>
      </div>
    {:else if totalResults === 0}
      <div class="alert alert-info text-sm">
        <span>
          {#if resultError}
            {resultError}
          {:else}
            No encontramos resultados para “{query.trim()}”.
          {/if}
        </span>
      </div>
    {:else}
      {#if resultError}
        <div class="alert alert-warning text-sm mb-4">
          <span>Resultados parciales: {resultError}</span>
        </div>
      {/if}

      {#if tracks.length > 0}
        <section class="mb-8">
          <h2 class="text-lg font-bold mb-2 flex items-center gap-2">
            Canciones
            <span class="badge badge-neutral">{tracks.length}</span>
          </h2>
          <ul class="flex flex-col gap-2">
            {#each tracks as track, index (track.videoId + "-" + index)}
              <li
                class="flex flex-wrap sm:flex-nowrap items-center gap-3 p-2 rounded-box bg-base-200 border border-base-300"
              >
                <div
                  class="w-16 h-12 rounded-md overflow-hidden bg-base-300 flex items-center justify-center shrink-0"
                >
                  {#if track.thumbnail}
                    <img
                      src={track.thumbnail}
                      alt=""
                      class="w-full h-full object-cover"
                      loading="lazy"
                    />
                  {:else}
                    <span class="opacity-60">♪</span>
                  {/if}
                </div>
                <div class="min-w-0 flex-1">
                  <div class="font-semibold truncate">
                    {track.title || "Sin título"}
                  </div>
                  <div class="text-xs opacity-70 truncate">
                    {subtitle(
                      track.artist,
                      track.album,
                      track.durationText,
                    )}
                  </div>
                </div>
                <div class="flex gap-1 shrink-0 w-full sm:w-auto">
                  <button
                    type="button"
                    class="btn btn-primary btn-sm flex-1 sm:flex-none"
                    disabled={!track.videoId}
                    on:click={() => playTrack(track)}
                  >
                    Reproducir
                  </button>
                  <button
                    type="button"
                    class="btn btn-sm flex-1 sm:flex-none"
                    disabled={!track.videoId}
                    on:click={() => enqueueTrack(track)}
                  >
                    Encolar
                  </button>
                </div>
              </li>
            {/each}
          </ul>
        </section>
      {/if}

      {#if albums.length > 0}
        <section class="mb-8">
          <h2 class="text-lg font-bold mb-2 flex items-center gap-2">
            Álbumes
            <span class="badge badge-neutral">{albums.length}</span>
          </h2>
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {#each albums as album, index (album.browseId ?? album.title + "-" + index)}
              <div class="card bg-base-200 border border-base-300 overflow-hidden">
                <div
                  class="aspect-square bg-base-300 flex items-center justify-center overflow-hidden"
                >
                  {#if album.thumbnail}
                    <img
                      src={album.thumbnail}
                      alt=""
                      class="w-full h-full object-cover"
                      loading="lazy"
                    />
                  {:else}
                    <span class="text-3xl opacity-50">♪</span>
                  {/if}
                </div>
                <div class="p-2">
                  <div class="font-semibold text-sm truncate">
                    {album.title || "Álbum"}
                  </div>
                  <div class="text-xs opacity-70 truncate">
                    {subtitle(album.artist, album.year)}
                  </div>
                  {#if album.itemCount}
                    <div class="text-[0.7rem] opacity-50">
                      {album.itemCount} canciones
                    </div>
                  {/if}
                </div>
              </div>
            {/each}
          </div>
        </section>
      {/if}

      {#if artists.length > 0}
        <section class="mb-8">
          <h2 class="text-lg font-bold mb-2 flex items-center gap-2">
            Artistas
            <span class="badge badge-neutral">{artists.length}</span>
          </h2>
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {#each artists as artist, index (artist.browseId ?? artist.title + "-" + index)}
              <div
                class="card bg-base-200 border border-base-300 p-3 flex flex-col items-center text-center"
              >
                <div
                  class="w-20 h-20 rounded-full bg-base-300 overflow-hidden flex items-center justify-center mb-2"
                >
                  {#if artist.thumbnail}
                    <img
                      src={artist.thumbnail}
                      alt=""
                      class="w-full h-full object-cover"
                      loading="lazy"
                    />
                  {:else}
                    <span class="text-2xl opacity-50">♪</span>
                  {/if}
                </div>
                <div class="font-semibold text-sm truncate w-full">
                  {artist.title || "Artista"}
                </div>
                {#if artist.subtitle}
                  <div class="text-xs opacity-70 truncate w-full">
                    {artist.subtitle}
                  </div>
                {/if}
              </div>
            {/each}
          </div>
        </section>
      {/if}

      {#if playlists.length > 0}
        <section class="mb-8">
          <h2 class="text-lg font-bold mb-2 flex items-center gap-2">
            Playlists
            <span class="badge badge-neutral">{playlists.length}</span>
          </h2>
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {#each playlists as playlist, index (playlist.browseId ?? playlist.playlistId ?? playlist.title + "-" + index)}
              <div class="card bg-base-200 border border-base-300 overflow-hidden">
                <div
                  class="aspect-square bg-base-300 flex items-center justify-center overflow-hidden"
                >
                  {#if playlist.thumbnail}
                    <img
                      src={playlist.thumbnail}
                      alt=""
                      class="w-full h-full object-cover"
                      loading="lazy"
                    />
                  {:else}
                    <span class="text-3xl opacity-50">♪</span>
                  {/if}
                </div>
                <div class="p-2">
                  <div class="font-semibold text-sm truncate">
                    {playlist.title || "Playlist"}
                  </div>
                  <div class="text-xs opacity-70 truncate">
                    {subtitle(playlist.author)}
                  </div>
                  {#if playlist.itemCount}
                    <div class="text-[0.7rem] opacity-50">
                      {playlist.itemCount} canciones
                    </div>
                  {/if}
                </div>
              </div>
            {/each}
          </div>
        </section>
      {/if}
    {/if}
  </div>
</div>
