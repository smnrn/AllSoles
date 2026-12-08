# Homepage motion posters

The homepage combines five campaign posters with slow camera movement,
crossfades, and optional muted H.264 MP4 loops. These loops are animated still
campaigns—not newly filmed athlete footage.

- `everyday.mp4`: the existing ALLSOLES limestone-step campaign, with a subtle
  seamless camera push over 8 seconds.
- `court.mp4`: the original generated after-dark court campaign, animated with
  a gentle 8-second camera push.

Both loops have no audio, use `yuv420p` for browser compatibility, and have
fast-start metadata. The original imagery is retained in the image/campaign
directories. On mobile, data-saver connections, or reduced-motion settings,
the hero falls back to responsive posters instead of downloading these videos.
Reduced motion disables both automatic rotation and camera animation.
