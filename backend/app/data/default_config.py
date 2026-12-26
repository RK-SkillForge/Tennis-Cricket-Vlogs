from typing import Any

LIFELINE_RULES: list[dict[str, int]] = [
    {"min_players": 6, "max_players": 11, "lifelines": 3},
    {"min_players": 4, "max_players": 5, "lifelines": 2},
    {"min_players": 3, "max_players": 3, "lifelines": 1},
    {"min_players": 1, "max_players": 2, "lifelines": 0},
]

TEAM_ICONS: list[dict[str, str]] = [
    {"id": "icon_fire", "label": "Fire", "url": "/icons/fire.svg"},
    {"id": "icon_thunder", "label": "Thunder", "url": "/icons/thunder.svg"},
    {"id": "icon_crown", "label": "Crown", "url": "/icons/crown.svg"},
    {"id": "icon_cricket", "label": "Cricket", "url": "/icons/cricket.svg"},
    {"id": "icon_shield", "label": "Shield", "url": "/icons/shield.svg"},
    {"id": "icon_trophy", "label": "Trophy", "url": "/icons/trophy.svg"},
]

DEFAULT_APP_CONFIG: dict[str, Any] = {
    "_id": "global_config",
    "platform_name": "Tennis Cricket Vlogs",
    "team_icons": TEAM_ICONS,
    "upi_id": "sindhibharat567-1@okicici",
    "whatsapp_url": "https://whatsapp.com/channel/0029Vb7n89uIt5rvZjzTyf31",
    "social_links": [
        {"platform": "youtube", "url": "https://www.youtube.com/@tennis_cricket_vlogs"},
        {"platform": "instagram", "url": "https://www.instagram.com/tennis_cricket_vlogs/"},
    ],
    "lifeline_rules": LIFELINE_RULES,
}
