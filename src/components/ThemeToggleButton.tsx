"use client";

import { MenuItem, ListItemIcon, ListItemText } from "@yuktishaalaa/yuktai/ui";
import { LightMode as LightModeIcon } from "../lib/yuktai-icons";
import { DarkMode as DarkModeIcon } from "../lib/yuktai-icons";
import { Settings as SettingsIcon } from "../lib/yuktai-icons";
import { useThemeMode } from "@/components/ThemeModeContext";

export default function ThemeToggleMenu() {
  const { mode, setMode } = useThemeMode();

  return (
    <>
      <MenuItem onClick={() => setMode("auto")}>
        <ListItemIcon>
          <SettingsIcon fontSize="small" />
        </ListItemIcon>
        <ListItemText>
          ⚙️ ఆటో (సిస్టమ్)
        </ListItemText>
      </MenuItem>

      <MenuItem onClick={() => setMode("light")}>
        <ListItemIcon>
          <LightModeIcon fontSize="small" />
        </ListItemIcon>
        <ListItemText>
          🌞 లైట్ మోడ్
        </ListItemText>
      </MenuItem>

      <MenuItem onClick={() => setMode("dark")}>
        <ListItemIcon>
          <DarkModeIcon fontSize="small" />
        </ListItemIcon>
        <ListItemText>
          🌙 డార్క్ మోడ్
        </ListItemText>
      </MenuItem>
    </>
  );
}
