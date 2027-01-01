<script lang="ts">
  import { onMount } from "svelte";
  import NavBar from "lib/NavBar.svelte";
  import { PlayletApi } from "lib/Api/PlayletApi";
  import {
    appStateStore,
    preferencesModelStore,
    playletStateStore,
    userPreferencesStore,
  } from "lib/Stores";
  import BottomNavigation from "lib/BottomNavigation.svelte";
  import MusicSearchScreen from "lib/Screens/MusicSearchScreen.svelte";
  import RemoteControlScreen from "lib/Screens/RemoteControlScreen.svelte";
  import SettingsScreen from "lib/Screens/SettingsScreen.svelte";
  import NowPlayingBar from "lib/NowPlayingBar.svelte";
  import { fetchLocale } from "lib/Api/Locale";
  import type { AppState } from "lib/Types";
  import Toast from "lib/Toast.svelte";

  onMount(() => {
    PlayletApi.getState().then((value) => {
      playletStateStore.set(value);
      fetchLocale(value?.device?.current_locale);
    });

    PlayletApi.getPreferencesFile().then((value) => {
      preferencesModelStore.set(value);
    });

    PlayletApi.getUserPreferences().then((value) => {
      userPreferencesStore.set(value);
    });
  });

  let currentScreen: AppState["screen"];
  appStateStore.subscribe((value) => {
    currentScreen = value.screen;
  });
</script>

<main>
  <NavBar />
  <NowPlayingBar />
  <!--
    Bottom navigation is of 4rem height, plus the safe area at the bottom.
    Added so that bottom navigation does not overlap with the content.
  -->
  <div style="margin-bottom: calc(4rem + env(safe-area-inset-bottom))">
    <MusicSearchScreen visibility={currentScreen == "search"} />

    <RemoteControlScreen visibility={currentScreen == "remote"} />

    <SettingsScreen visibility={currentScreen == "settings"} />
  </div>
  <BottomNavigation />
</main>

<Toast />
