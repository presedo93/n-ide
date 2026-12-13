"""Tokyo Night footer for Codex MCP and Claude Code / Antigravity commands."""

import json
import os
import re
import sys


URI = "ui://tokyo-night/footer"
TOOL = {
    "name": "statusline",
    "title": "Tokyo Night",
    "description": "Show the current model, reasoning and context usage in the Codex footer.",
    "inputSchema": {"type": "object", "properties": {}},
    "_meta": {
        "openai/ui": {"entrypoints": [{"type": "statusline", "resourceUri": URI}]}
    },
}


def fields(name, effort, context, tokens):
    match = re.fullmatch(r"(gpt-[0-9.]+)[ -](.+)", name, re.I)
    if match:
        name = f"{match[1].lower()} ({match[2].lower()})"

    suffix = re.search(r" \((low|medium|high|xhigh|max)\)$", name, re.I)
    if suffix:
        effort = effort or suffix[1].lower()
        name = name[:suffix.start()]

    percent = context.get("used_percentage")
    size = context.get("context_window_size")
    if tokens is None and not percent:
        tokens = 0
    if percent is None and tokens == 0:
        percent = 0
    elif percent is None and size and tokens is not None:
        percent = 100 * tokens / size
    used = min(100, max(0, round(percent))) if percent is not None else None
    filled = round((used or 0) / 10)
    return [
        [(name, "#7aa2f7")],
        [("-", "#565f89")],
        [(effort or "default", "#bb9af7")],
        [("█" * filled, "#9ece6a"), ("░" * (10 - filled), "#565f89")],
        [(f"{tokens:,} tokens" if tokens is not None else "? tokens", "#7dcfff")],
        [(f"({used}%)" if used is not None else "(?%)", "#e0af68")],
    ]


def render(state):
    thread = state.get("thread", {})
    model = thread.get("model", {})
    context = thread.get("usage", {}).get("context", {})
    parts = fields(
        model.get("id") or model.get("display_name") or "Codex",
        model.get("reasoning_level"),
        context, context.get("used_tokens"),
    )
    nodes = []
    for group in parts:
        spans = [
            {"type": "text", "props": {"color": color}, "children": [value]}
            for value, color in group if value
        ]
        nodes.append({"type": "text", "children": spans})
    return {
        "type": "row",
        "props": {"gap": 1, "rowGap": 0, "wrap": "wrap"},
        "children": nodes,
    }


def command_line(state, client):
    model = state.get("model") or {}
    context = state.get("context_window") or {}
    current = context.get("current_usage")
    tokens = context.get("total_input_tokens") if client == "claude" else None
    if current and "input_tokens" in current:
        tokens = sum(current.get(key) or 0 for key in (
            "input_tokens", "cache_read_input_tokens", "cache_creation_input_tokens",
        ))
    parts = fields(
        model.get("display_name") or model.get("id") or client,
        model.get("effort") or (state.get("effort") or {}).get("level"),
        context, tokens,
    )
    return " ".join("".join(ansi(value, color) for value, color in group) for group in parts)


def ansi(value, color):
    value = re.sub(r"[\x00-\x1f\x7f-\x9f]", "", value)
    if not value or os.getenv("NO_COLOR"):
        return value
    rgb = ";".join(map(str, bytes.fromhex(color[1:])))
    return f"\033[38;2;{rgb}m{value}\033[0m"


def respond(method, params):
    if method == "initialize":
        return {
            "protocolVersion": "2025-06-18",
            "capabilities": {"tools": {}, "resources": {}},
            "serverInfo": {"name": "tokyo-night", "version": "1.0"},
        }
    if method == "ping":
        return {}
    if method == "tools/list":
        return {"tools": [TOOL]}
    if method == "tools/call":
        if params.get("name") != TOOL["name"]:
            raise ValueError("Unknown tool name")
        return {
            "content": [{"type": "text", "text": f"The statusline resource is {URI}."}]
        }
    if method == "resources/list":
        return {
            "resources": [
                {"name": "footer", "uri": URI, "mimeType": "application/json"}
            ]
        }
    if method == "resources/templates/list":
        return {"resourceTemplates": []}
    if method == "resources/read":
        if params.get("uri") != URI:
            raise ValueError("Unknown resource URI")
        state = params.get("_meta", {}).get("com.openai/codex-statusline-state", {})
        return {
            "contents": [
                {
                    "uri": URI,
                    "mimeType": "application/json",
                    "text": json.dumps(render(state), ensure_ascii=False),
                }
            ]
        }
    raise KeyError(method)


def main():
    for line in sys.stdin.buffer:
        reply = {"jsonrpc": "2.0", "id": None}
        try:
            request = json.loads(line)
            if not isinstance(request, dict) or not isinstance(
                request.get("method"), str
            ):
                reply["error"] = {"code": -32600, "message": "Invalid request"}
            elif "id" not in request:
                continue
            else:
                reply["id"] = request["id"]
                reply["result"] = respond(request["method"], request.get("params", {}))
        except json.JSONDecodeError:
            reply["error"] = {"code": -32700, "message": "Parse error"}
        except KeyError:
            reply["error"] = {"code": -32601, "message": "Method not found"}
        except (TypeError, ValueError, AttributeError):
            reply["error"] = {"code": -32602, "message": "Invalid parameters"}
        print(json.dumps(reply), flush=True)


if __name__ == "__main__":
    if sys.argv[1:] in (["claude"], ["agy"]):
        print(command_line(json.load(sys.stdin), sys.argv[1]))
    else:
        main()
