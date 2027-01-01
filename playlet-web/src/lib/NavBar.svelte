<script lang="ts">
  import { ExternalControlProtocol } from "lib/Api/ExternalControlProtocol";
  import { playletStateStore } from "lib/Stores";
  import ThemeSelect from "lib/ThemeToggle.svelte";

  let version = "";
  let appId = "693751";

  playletStateStore.subscribe((value) => {
    version = getAppVersion(value);
    if (value?.app?.id) {
      appId = value.app.id;
    }
  });

  function getAppVersion(playletState) {
    let version = playletState?.app?.lib_version ?? "";
    const appId = playletState?.app?.id;
    if (appId === "dev") {
      version += "-dev";
    }

    if (
      playletState?.app?.lib_url_type === "custom" &&
      (playletState?.app?.lib_url ===
        "https://github.com/iBicha/playlet/releases/download/canary/playlet-lib.zip" ||
        playletState?.app?.lib_url ===
          "https://github.com/iBicha/playlet/releases/download/canary/playlet-lib.squashfs.pkg")
    ) {
      version += "-canary";
    }

    if (version) {
      version = `v${version}`;
    }

    return version;
  }
</script>

<div
  class="bg-base-100 sticky top-0 z-40 flex items-center min-w-0 px-3 h-16 border-b border-base-300"
>
  <button
    class="flex flex-col items-start justify-center min-w-0 leading-none"
    title="Abrir Musicoku en la TV"
    on:click={() => ExternalControlProtocol.launchApp(appId)}
  >
    <span class="text-2xl font-black tracking-tight text-primary">Musicoku</span>
    <span class="text-[0.65rem] uppercase tracking-[0.25em] opacity-70"
      >Remote</span
    >
  </button>
  {#if version}
    <div class="text-xs brightness-75 ml-3">{version}</div>
  {/if}
  <div class="flex-1"></div>
  <div class="flex items-center min-w-0">
    <ThemeSelect />
  </div>
</div>
