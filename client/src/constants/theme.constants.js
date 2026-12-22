const THEMES = Object.freeze({
    LIGHT: "light",
    DARK: "dark",
    SYSTEM: "system",
});

const DEFAULT_THEME = THEMES.DARK;

const THEME_STORAGE_KEY = "synapse-theme";

export { THEMES, DEFAULT_THEME, THEME_STORAGE_KEY };
