import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { truncateToWidth } from "@earendil-works/pi-tui";

function color(rgb: string, value: string) {
  return process.env.NO_COLOR ? value : `\x1b[38;2;${rgb}m${value}\x1b[0m`;
}

export default function (pi: ExtensionAPI) {
  pi.on("session_start", (_event, ctx) => {
    if (!ctx.hasUI) return;
    ctx.ui.setFooter(() => ({
      invalidate() {},
      render(width) {
        const context = ctx.getContextUsage();
        const tokens = context ? context.tokens : 0;
        const model = (ctx.model?.id ?? "Pi").replace(/^(gpt-[\d.]+)-(.+)$/, "$1 ($2)");
        const percent = context?.percent ?? (tokens === 0 ? 0 : null);
        const used = percent === null ? null : Math.max(0, Math.min(100, Math.round(percent)));
        const filled = Math.round((used ?? 0) / 10);
        const line = [
          color("122;162;247", model),
          color("86;95;137", "-"),
          color("187;154;247", pi.getThinkingLevel()),
          color("158;206;106", "█".repeat(filled)) + color("86;95;137", "░".repeat(10 - filled)),
          color("125;207;255", `${tokens?.toLocaleString("en-US") ?? "?"} tokens`),
          color("224;175;104", `(${used ?? "?"}%)`),
        ];
        return [truncateToWidth(line.join(" "), width)];
      },
    }));
  });
}
