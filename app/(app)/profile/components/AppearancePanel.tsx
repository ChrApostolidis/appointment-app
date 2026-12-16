"use client";

import ThemeSwitcher from "@/app/components/shell/ThemeSwitcher";
import { Panel, PanelHeader, PanelRow } from "@/app/components/ui/ui";

export default function AppearancePanel() {
  return (
    <Panel>
      <PanelHeader title="Appearance" />
      <PanelRow label="Theme">
        <ThemeSwitcher id="profile-theme" />
      </PanelRow>
    </Panel>
  );
}
