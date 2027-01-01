<script lang="ts">
  import SettingsNode from "lib/Screens/Settings/SettingsNode.svelte";
  import MintPoTokenControl from "lib/Screens/Settings/SettingControls/MintPoTokenControl.svelte";
  import ClearPoTokensControl from "lib/Screens/Settings/SettingControls/ClearPoTokensControl.svelte";
  import { preferencesModelStore, translate } from "lib/Stores";

  export let visibility: boolean;
</script>

<div class={visibility ? "" : "hidden"}>
  <div class="m-5">
    <div class="text-2xl">{$translate("PoToken")}</div>
    <div class="text-xs text-gray-500">
      {$translate("Mint or clear the PoToken used by the Roku device.")}
    </div>
  </div>
  <MintPoTokenControl
    displayText="Mint PoToken"
    description="Mint a PoToken for the current identity."
    level={1}
  />
  <ClearPoTokensControl
    displayText="Clear PoTokens"
    description="Clear all stored PoTokens."
    level={1}
  />
  <div class="divider"></div>

  {#each $preferencesModelStore as pref, i}
    {#if pref.visibility !== "tv" && pref.visibility !== "off"}
      <SettingsNode {...pref} />
      {#if i !== $preferencesModelStore.length - 1}
        <div class="divider"></div>
      {/if}
    {/if}
  {/each}
</div>
