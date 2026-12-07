#!/usr/bin/env python3
import os

INK = "#111111"
MUTED = "#5f6368"
SOFT = "#b9b9b9"
WHITE = "#ffffff"
FONT = "Avenir Next, Inter, Helvetica Neue, Arial, sans-serif"
SVG_NS = "http://" + "www" + "." + "w3" + ".org/2000/svg"
EQUALS = "=" * 40


def text_block(cx, y, lines, size, color=INK, weight=400, leading=None):
    lead = leading if leading is not None else size * 1.35
    tspans = "".join(
        f'<tspan x="{cx}" dy="{0 if i == 0 else lead}">{line}</tspan>'
        for i, line in enumerate(lines)
    )
    return (
        f'<text x="{cx}" y="{y + size * 0.8}" font-size="{size}" fill="{color}" '
        f'font-weight="{weight}" text-anchor="middle">{tspans}</text>'
    )


def icon(name, cx, cy, scale=1.0):
    opening = (
        f'<g transform="translate({cx},{cy}) scale({scale})" fill="none" stroke="{INK}" '
        f'stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">'
    )
    if name == "mint":
        body = (
            '<path d="M-38 6 L38 -20 L21 36 L9 13 Z"></path>'
            '<path d="M9 13 L38 -20"></path>'
        )
    elif name == "cylinder":
        body = (
            '<ellipse cx="0" cy="-30" rx="56" ry="19"></ellipse>'
            '<path d="M-56 -30 L-56 30"></path>'
            '<path d="M56 -30 L56 30"></path>'
            '<path d="M-56 30 A56 19 0 0 0 56 30"></path>'
        )
    elif name == "session":
        body = (
            '<ellipse cx="0" cy="0" rx="48" ry="27"></ellipse>'
            f'<text x="0" y="8" font-size="19" font-weight="700" fill="{INK}" stroke="none" text-anchor="middle">JWT</text>'
        )
    elif name == "key":
        body = (
            '<circle cx="-19" cy="0" r="13"></circle>'
            '<circle cx="-19" cy="0" r="4" fill="none"></circle>'
            '<path d="M-6 0 L48 0"></path>'
            '<path d="M31 0 L31 15"></path>'
            '<path d="M43 0 L43 15"></path>'
        )
    elif name == "broadcast":
        body = (
            '<circle cx="0" cy="10" r="9"></circle>'
            '<path d="M-18 -8 A22 22 0 0 1 18 -8"></path>'
            '<path d="M-27 -24 A34 34 0 0 1 27 -24"></path>'
            '<path d="M-36 -40 A46 46 0 0 1 36 -40"></path>'
        )
    elif name == "message":
        body = (
            '<ellipse cx="0" cy="0" rx="64" ry="37"></ellipse>'
            '<path d="M-17 30 L-31 53 L8 35"></path>'
            '<path d="M-35 -9 L35 -9"></path>'
            '<path d="M-35 9 L18 9"></path>'
        )
    elif name == "shield":
        body = (
            '<path d="M0 -48 L45 -30 V4 C45 33 25 46 0 57 C-25 46 -45 33 -45 4 V-30 Z"></path>'
            '<circle cx="0" cy="-7" r="10"></circle>'
            '<path d="M0 5 L0 17"></path>'
        )
    elif name == "person":
        body = (
            '<circle cx="0" cy="-17" r="16"></circle>'
            '<path d="M-28 33 C-28 14 -14 10 0 10 C14 10 28 14 28 33"></path>'
        )
    else:
        body = ""
    return opening + body + "</g>"


def arrow(x1, x2, y):
    return (
        f'<line x1="{x1}" y1="{y}" x2="{x2 - 12}" y2="{y}" stroke="{INK}" '
        f'stroke-width="3" stroke-linecap="round" marker-end="url(#arrowhead)"></line>'
    )


def four_step_scene(name, title, subtitle, steps, footer):
    centers = [180, 460, 740, 1020]
    parts = [
        f'<svg xmlns="{SVG_NS}" viewBox="0 0 1200 760" width="1200" height="760" '
        f'font-family="{FONT}" role="img" aria-labelledby="title desc" text-rendering="geometricPrecision">',
        f"<title>{title}</title>",
        f"<desc>{subtitle} {footer}</desc>",
        '<defs><marker id="arrowhead" markerWidth="12" markerHeight="12" refX="10" refY="6" '
        'orient="auto" markerUnits="strokeWidth"><path d="M0,0 L12,6 L0,12 Z" fill="' + INK + '"></path></marker></defs>',
        f'<rect x="0" y="0" width="1200" height="760" fill="{WHITE}"></rect>',
        f'<text x="72" y="106" font-size="40" font-weight="700" fill="{INK}">{title}</text>',
        f'<text x="72" y="156" font-size="20" fill="{MUTED}">{subtitle}</text>',
        f'<line x1="120" y1="430" x2="1080" y2="430" stroke="{SOFT}" stroke-width="1.8" stroke-dasharray="8 12"></line>',
    ]
    for i, step in enumerate(steps):
        cx = centers[i]
        parts.append(
            f'<text x="{cx}" y="222" font-size="17" font-weight="600" fill="{SOFT}" text-anchor="middle">0{i + 1}</text>'
        )
        parts.append(icon(step["icon"], cx, 340, step.get("scale", 1.0)))
        parts.append(text_block(cx, 452, [step["label"]], 22, INK, 700))
        parts.append(text_block(cx, 492, step["sub"], 16, MUTED, 500, 22))
    for i in range(3):
        parts.append(arrow(centers[i] + 116, centers[i + 1] - 116, 340))
    parts.append(text_block(600, 648, [footer], 20, INK, 700))
    parts.append("</svg>")
    return {"name": name, "title": title, "desc": subtitle, "svg": "\n".join(parts)}


def fuyo_token_flow():
    return four_step_scene(
        "fuyo-token-flow",
        "Four requests from an internet connection to a wallet key",
        "The victim never has to open the email. The attacker mints the token, reads it back, exchanges it, and keeps the key.",
        [
            {"icon": "mint", "label": "mint magic-link token", "sub": ["POST /login/email/request"]},
            {"icon": "cylinder", "label": "read public log", "sub": ["GET /custom-email/messages"]},
            {"icon": "session", "label": "exchange for session", "sub": ["POST /login/email/verify"]},
            {"icon": "key", "label": "export wallet key", "sub": ["GET /user/pk"]},
        ],
        "15-minute token  →  30-day session  →  permanent key",
    )


def moov_message_boundary():
    return four_step_scene(
        "moov-message-boundary",
        "A sibling frame rewrote where the card data belonged",
        "The card fields stayed in the Moov origin. The control message did not care which frame sent it.",
        [
            {"icon": "broadcast", "label": "co-resident frame", "sub": ["any sibling iframe"]},
            {"icon": "message", "label": "control message", "sub": ["oauthToken + accountID"]},
            {"icon": "shield", "label": "CardInput frame", "sub": ["origin v1.11.10"]},
            {"icon": "person", "label": "card data lands", "sub": ["attacker account"]},
        ],
        "no event.origin · no event.source · no nonce · no user gesture",
    )


def main():
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    out_dir = os.path.join(root, "public", "diagrams")
    os.makedirs(out_dir, exist_ok=True)
    for scene in [fuyo_token_flow(), moov_message_boundary()]:
        path = os.path.join(out_dir, scene["name"] + ".svg")
        with open(path, "w", encoding="utf-8") as handle:
            handle.write(scene["svg"])
            handle.write("\n")
        print(os.path.relpath(path, root))


if __name__ == "__main__":
    main()