# Product and Technical Decisions

This document records decisions so contributors and AI agents do not accidentally change the project's direction.

| Decision | Current choice | Reason |
|---|---|---|
| Game style | 2D | Fast to prototype and suitable for a calm scene |
| Gameplay pace | Relaxing | Observation and discovery are the core experience |
| Platform | Responsive browser game | Supports desktop and mobile |
| Initial environment | One jungle | Keep the first release focused |
| View | One window | Establish a clear central game metaphor |
| Frontend | HTML, CSS, vanilla JS | Lightweight and easy to host |
| Rendering | Canvas 2D | Suitable for a continuously animated scene |
| Hosting | GitHub Pages | Static hosting with no backend requirement |
| Player records | Do not save | Explicit first-version requirement |
| Capture | Download PNG on user action | Gives the player a keepsake without storing records |
| Curtain preference | `localStorage` key `ww_always_curtain_raised` only | Remember whether curtains start raised. Default is off. No wildlife records. |
| Camera capture quality | `localStorage` key `ww_camera_hq_capture`, default off | Optional sharper camera PNG. Off keeps the light crop for weaker phones. |
| Real-time window lighting | `localStorage` key `ww_realtime_lighting`, default on (stored as `0` when off) | Sky and light follow local time. Off restores the fixed morning look while the clock stays live. |
| Night through the window | `localStorage` key `ww_night_enabled`, default on (stored as `0` when off) | Overnight (19:00–05:59) uses a night look when lighting is on. Off keeps overnight lighting as morning. |
| Control time | `localStorage` key `ww_control_time`, default off | When on, a tap on the clock sets a time for this visit. The chosen time is not stored. Off keeps the live clock (or `?time=`). |
| Backend | None | Not needed for the prototype |

## Change process

If a future request conflicts with one of these decisions, explain the trade-off and ask for approval before changing the architecture or product scope.
