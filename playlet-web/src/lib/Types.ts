export const ScreenNames = ["search", "remote", "settings"] as const;

export enum ProfileAuthState {
    Authenticated = "Authenticated",
    NeedsReauth = "NeedsReauth",
}

export type AppState = {
    screen: "search" | "remote" | "settings"
}

export type PlayletState = {
    app?: any,
    device?: any,
    invidious?: any,
    preferences?: any,
    profiles?: any,
}

export type MusicTrack = {
    type?: string;
    videoId: string;
    title?: string;
    artist?: string;
    album?: string;
    durationText?: string;
    durationSeconds?: number;
    thumbnail?: string;
}

export type MusicAlbum = {
    type?: string;
    browseId?: string;
    title?: string;
    artist?: string;
    year?: string | number;
    thumbnail?: string;
    itemCount?: number;
}

export type MusicArtist = {
    type?: string;
    browseId?: string;
    title?: string;
    subtitle?: string;
    thumbnail?: string;
}

export type MusicPlaylist = {
    type?: string;
    browseId?: string;
    playlistId?: string;
    title?: string;
    author?: string;
    thumbnail?: string;
    itemCount?: number;
}

export type MusicSearchResults = {
    tracks: MusicTrack[];
    albums: MusicAlbum[];
    artists: MusicArtist[];
    playlists: MusicPlaylist[];
    shelves?: any[];
    source?: string;
    error?: string;
}
