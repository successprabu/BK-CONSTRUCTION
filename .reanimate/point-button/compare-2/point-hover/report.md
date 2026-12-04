# compare: /home/claude/bk-site/.reanimate/point-button/ref/point-hover/frames vs /home/claude/bk-site/.reanimate/point-button/clone-2/point-hover/frames

- frames compared: 33/37 at 60 fps, clone offset -4
- mean mismatch: **19.61%** (threshold 5.0%) → FAIL
- motion window — reference: frames 8–17 (0.17s, peak #11); clone: 8–17 (0.17s, peak #11)
- timing error (clone − ref): start 0s, end 0s, duration 0s, peak 0s → PASS (limit 0.08s)
- worst frames: #4 (19.6% @ 0.067s), #5 (19.6% @ 0.083s), #6 (19.6% @ 0.1s), #7 (19.6% @ 0.117s), #8 (19.6% @ 0.133s)

## activity per frame (how much changed since the previous frame)

```
frame   t(s)   reference                                 clone
    0   0.00   ·                                         
    1   0.02   ·                                         
    2   0.03   ·                                         
    3   0.05   ·                                         
    4   0.07   ·                                         ·
    5   0.08   ·                                         ·
    6   0.10   ·                                         ·
    7   0.12   █                                         ·
    8   0.13   █                                         ·
    9   0.15   █                                         ·
   10   0.17   ██                                        ·
   11   0.18   ██                                        █
   12   0.20   ██                                        █
   13   0.22   ██                                        █
   14   0.23   ██                                        █
   15   0.25   █                                         ██
   16   0.27   ██                                        ██
   17   0.28   █                                         █
   18   0.30   █                                         ██
   19   0.32   ·                                         █
   20   0.33   ·                                         █
   21   0.35   ·                                         █
   22   0.37   ·                                         ·
   23   0.38   ·                                         ·
   24   0.40   ·                                         ·
   25   0.42   ·                                         ·
   26   0.43   ·                                         ·
   27   0.45   ·                                         ·
   28   0.47   ·                                         ·
   29   0.48   ·                                         ·
   30   0.50   ·                                         ·
   31   0.52   ·                                         ·
   32   0.53   ·                                         ·
   33   0.55   ·                                         ·
   34   0.57   ·                                         ·
   35   0.58   ·                                         ·
   36   0.60   ·                                         ·
```

Diff images: /home/claude/bk-site/.reanimate/point-button/compare-2/point-hover/diff — red pixels differ. Build labelled sheets with sheet.ts compare.
