<script lang="ts">
  import SearchIcon from "../assets/search-icon.svg.svelte";
  import SettingsIcon from "../assets/settings-icon.svg.svelte";
  import RemoteIcon from "../assets/remote-control.svg.svelte";

  import { appStateStore, translate } from "lib/Stores";
  import { ScreenNames, type AppState } from "lib/Types";
  import { onMount } from "svelte";

  function setScreen(screen: AppState["screen"]) {
    appStateStore.update((state) => {
      if (state.screen === screen) {
        window.scrollTo({
          top: 0,
          behavior: "smooth",
        });
      }
      state.screen = screen;
      return state;
    });
    setScreenNameInUrl(screen);
  }

  onMount(() => {
    const screen = getScreenNameInUrl();
    if (screen) {
      setScreen(screen);
    } else {
      setScreen("search");
    }

    window.addEventListener("hashchange", OnWindowHashChange);

    return () => {
      window.removeEventListener("hashchange", OnWindowHashChange);
    };
  });

  function getScreenNameInUrl(): AppState["screen"] | undefined {
    const hash = window.location.hash;
    if (hash) {
      const screen = hash.substring(1) as AppState["screen"];
      if (!ScreenNames.includes(screen)) {
        return;
      }
      return screen;
    }
  }

  function setScreenNameInUrl(screen: AppState["screen"]) {
    window.location.hash = screen;
  }

  function OnWindowHashChange() {
    const screen = getScreenNameInUrl();
    if (screen && screen !== $appStateStore.screen) {
      appStateStore.update((state) => {
        state.screen = screen;
        return state;
      });
    }
  }
</script>

<!-- https://github.com/saadeghi/daisyui/issues/1732#issuecomment-1747818200 -->
<div class="dock">
  <button
    on:click={() => setScreen("search")}
    class={$appStateStore.screen === "search" ? "active" : ""}
  >
    <div class="h-6">
      <SearchIcon />
    </div>
    <span class="text-xs">{$translate("Search")}</span>
  </button>
  <button
    on:click={() => setScreen("remote")}
    class={$appStateStore.screen === "remote" ? "active" : ""}
  >
    <div class="h-6">
      <RemoteIcon />
    </div>
    <span class="text-xs">{$translate("Remote")}</span>
  </button>
  <button
    on:click={() => setScreen("settings")}
    class={$appStateStore.screen === "settings" ? "active" : ""}
  >
    <div class="h-6">
      <SettingsIcon />
    </div>
    <span class="text-xs">{$translate("Settings")}</span>
  </button>
</div>
