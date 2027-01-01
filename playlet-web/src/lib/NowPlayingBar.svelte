<script lang="ts">
  import { onMount } from "svelte";
  import { PlayletApi } from "lib/Api/PlayletApi";

  type QueueItem = {
    videoId?: string;
    videoid?: string;
    title?: string;
    author?: string;
    thumbnail?: string;
  };

  type QueueDto = {
    items?: QueueItem[];
    nowPlaying?: QueueItem | null;
    nowplaying?: QueueItem | null;
    index?: number;
  };

  let queue: QueueDto | null = null;

  async function refreshQueue() {
    try {
      const data = await PlayletApi.getQueue();
      if (data && typeof data === "object") {
        const raw = data as QueueDto & { items?: QueueItem[] };
        queue = {
          ...raw,
          items: Array.isArray(raw.items) ? raw.items : [],
          nowPlaying: raw.nowPlaying ?? raw.nowplaying ?? null,
        };
      }
    } catch {
      // Keep the last known state if the TV is temporarily unreachable.
    }
  }

  onMount(() => {
    refreshQueue();
    const interval = setInterval(refreshQueue, 3000);
    return () => clearInterval(interval);
  });

  $: nowPlaying = queue?.nowPlaying ?? null;
  $: itemCount = Array.isArray(queue?.items) ? queue.items.length : 0;
</script>

{#if nowPlaying || itemCount > 0}
  <div
    class="mx-4 mt-2 px-3 py-2 rounded-box bg-base-200 border border-base-300 flex items-center gap-3"
  >
    {#if nowPlaying?.thumbnail}
      <img
        src={nowPlaying.thumbnail}
        alt=""
        class="w-12 h-9 rounded object-cover shrink-0"
      />
    {:else}
      <div
        class="w-12 h-9 rounded bg-base-300 flex items-center justify-center shrink-0"
      >
        ♪
      </div>
    {/if}
    <div class="min-w-0 flex-1">
      {#if nowPlaying}
        <div class="text-[0.65rem] uppercase tracking-wide opacity-60">
          Sonando ahora
        </div>
        <div class="text-sm font-semibold truncate">
          {nowPlaying.title || "Sin título"}
        </div>
        {#if nowPlaying.author}
          <div class="text-xs opacity-70 truncate">{nowPlaying.author}</div>
        {/if}
      {:else}
        <div class="text-sm opacity-70">Cola lista</div>
      {/if}
    </div>
    {#if itemCount > 0}
      <span class="badge badge-outline shrink-0">{itemCount} en cola</span>
    {/if}
  </div>
{/if}
