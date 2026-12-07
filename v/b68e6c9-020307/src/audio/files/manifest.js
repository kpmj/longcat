/* The sound files the game plays, and what was measured on each after encoding. WRITTEN BY
   tools/audio/export.py: do not edit by hand (tests/audio.test.mjs compares it with the files).
   How these are made: docs/audio/playbook.md. What each sound is for: docs/audio/cue-sheet.md. */
export const FILES = {
  "drill.chord.trial": {
    "path": "drill/chord-trial.m4a",
    "family": "drill",
    "kind": "sound",
    "piece": "trial_chord",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 19955,
    "sha256": "1b45c6150ebbd0e65eab936e8754e8ce88aa48f41466f00e38200c297fe930ee",
    "seconds": 1.5347,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -3.6,
    "lead": 0.0015,
    "below300": 0.187,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0235,
    "clicks": 0,
    "midis": [
      60,
      64,
      67
    ],
    "cents": [
      0.0,
      0.0,
      0.0
    ]
  },
  "drill.count": {
    "path": "drill/count.m4a",
    "family": "drill_beat",
    "kind": "sound",
    "piece": "drill_sounds@count",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 5135,
    "sha256": "75687a9b0f966af9ae95e281eb9a445f9329b057ff0165d20d3b9cc0305aa434",
    "seconds": 0.3187,
    "channels": 1,
    "lufs": -6.0,
    "measure": "TP",
    "peak": -6.0,
    "lead": 0.0018,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0104,
    "clicks": 0,
    "tracker": {
      "frames": 28,
      "heard": 27,
      "midis": [
        77,
        78
      ]
    }
  },
  "drill.count.go": {
    "path": "drill/count-go.m4a",
    "family": "drill_beat",
    "kind": "sound",
    "piece": "drill_sounds@count-go",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 5395,
    "sha256": "9f3ca6e12f205dbb3c4ba49c034b5c71e6ca9a73f3cf12990f0d215ccc2ce2e1",
    "seconds": 0.34,
    "channels": 1,
    "lufs": -6.0,
    "measure": "TP",
    "peak": -6.0,
    "lead": 0.0003,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0159,
    "clicks": 0,
    "tracker": {
      "frames": 30,
      "heard": 27,
      "midis": [
        70,
        76,
        77
      ]
    }
  },
  "drill.cue.good.0": {
    "path": "drill/cue/good-0.m4a",
    "family": "drill",
    "kind": "sound",
    "piece": "drill_sounds@cue-good@0",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 7215,
    "sha256": "01928422789fece90541e2580e8969f65ce437a5fb40789095735ab98c17170a",
    "seconds": 0.4893,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -3.2,
    "lead": 0.0006,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0782,
    "clicks": 0,
    "midis": [
      84,
      91
    ],
    "cents": [
      0.0,
      0.0
    ],
    "partials": [
      1,
      3,
      8
    ],
    "tracker": {
      "frames": 45,
      "heard": 44,
      "midis": [
        53,
        56,
        60,
        71,
        72,
        83
      ]
    }
  },
  "drill.cue.good.1": {
    "path": "drill/cue/good-1.m4a",
    "family": "drill",
    "kind": "sound",
    "piece": "drill_sounds@cue-good@1",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 7215,
    "sha256": "d0290aae38fae04b01fc7413be7b89be75a277e072dcf4ca7ff7535133ba16fd",
    "seconds": 0.4893,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -3.2,
    "lead": 0.0006,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.078,
    "clicks": 0,
    "midis": [
      85,
      92
    ],
    "cents": [
      0.0,
      0.0
    ],
    "partials": [
      1,
      3,
      8
    ],
    "tracker": {
      "frames": 45,
      "heard": 44,
      "midis": [
        38,
        54,
        57,
        61,
        72,
        73
      ]
    }
  },
  "drill.cue.good.10": {
    "path": "drill/cue/good-10.m4a",
    "family": "drill",
    "kind": "sound",
    "piece": "drill_sounds@cue-good@10",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 7215,
    "sha256": "790643bcd9623c9b0f20aaec8edd1e8dea0da27c05a9cffd5616faca84dd5944",
    "seconds": 0.4893,
    "channels": 1,
    "lufs": -16.1,
    "measure": "M",
    "peak": -3.3,
    "lead": 0.0006,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0793,
    "clicks": 0,
    "midis": [
      82,
      89
    ],
    "cents": [
      0.0,
      0.0
    ],
    "partials": [
      1,
      3,
      8
    ],
    "tracker": {
      "frames": 45,
      "heard": 44,
      "midis": [
        51,
        54,
        58,
        69,
        70,
        81
      ]
    }
  },
  "drill.cue.good.11": {
    "path": "drill/cue/good-11.m4a",
    "family": "drill",
    "kind": "sound",
    "piece": "drill_sounds@cue-good@11",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 7215,
    "sha256": "a8bb8dd3664a8cc6aa2a16ead77fe205152e8b28018546bcf5c05ce1d25f213d",
    "seconds": 0.4893,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -2.9,
    "lead": 0.0006,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0784,
    "clicks": 0,
    "midis": [
      83,
      90
    ],
    "cents": [
      0.0,
      0.0
    ],
    "partials": [
      1,
      3,
      8
    ],
    "tracker": {
      "frames": 45,
      "heard": 44,
      "midis": [
        52,
        55,
        59,
        70,
        71,
        82
      ]
    }
  },
  "drill.cue.good.2": {
    "path": "drill/cue/good-2.m4a",
    "family": "drill",
    "kind": "sound",
    "piece": "drill_sounds@cue-good@2",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 7215,
    "sha256": "cf1dc4549f3a8c942cb78cd7a119e6beebcc54e7ea4b783b7e0455f7a6ee40cf",
    "seconds": 0.4893,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -2.0,
    "lead": 0.0013,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0771,
    "clicks": 0,
    "midis": [
      86,
      93
    ],
    "cents": [
      0.0,
      0.0
    ],
    "partials": [
      1,
      3,
      8
    ],
    "tracker": {
      "frames": 45,
      "heard": 44,
      "midis": [
        38,
        39,
        55,
        58,
        62,
        73,
        74
      ]
    }
  },
  "drill.cue.good.3": {
    "path": "drill/cue/good-3.m4a",
    "family": "drill",
    "kind": "sound",
    "piece": "drill_sounds@cue-good@3",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 7215,
    "sha256": "bce5742ed8981d34c7346c77a9836698c2e48e96e4482612ef03fade266af291",
    "seconds": 0.4893,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -4.0,
    "lead": 0.0005,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0819,
    "clicks": 0,
    "midis": [
      87,
      94
    ],
    "cents": [
      0.0,
      0.5
    ],
    "partials": [
      1,
      3,
      8
    ],
    "tracker": {
      "frames": 45,
      "heard": 44,
      "midis": [
        40,
        59,
        63,
        75
      ]
    }
  },
  "drill.cue.good.4": {
    "path": "drill/cue/good-4.m4a",
    "family": "drill",
    "kind": "sound",
    "piece": "drill_sounds@cue-good@4",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 7215,
    "sha256": "4b5c707668e169927b894835402c5719171dc198952e75e868e8d0ed44059e49",
    "seconds": 0.4893,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -3.9,
    "lead": 0.0009,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0761,
    "clicks": 0,
    "midis": [
      88,
      95
    ],
    "cents": [
      0.0,
      0.5
    ],
    "partials": [
      1,
      6,
      8
    ],
    "tracker": {
      "frames": 45,
      "heard": 44,
      "midis": [
        52,
        54,
        57,
        68,
        70,
        76
      ]
    }
  },
  "drill.cue.good.5": {
    "path": "drill/cue/good-5.m4a",
    "family": "drill",
    "kind": "sound",
    "piece": "drill_sounds@cue-good@5",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 7215,
    "sha256": "4946143ab03907b80b69017b4dec68f4d004e5b9828e7ddf524e8c44394282e1",
    "seconds": 0.4893,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -3.6,
    "lead": 0.0009,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.076,
    "clicks": 0,
    "midis": [
      89,
      96
    ],
    "cents": [
      0.0,
      0.6
    ],
    "partials": [
      1,
      6,
      8
    ],
    "tracker": {
      "frames": 45,
      "heard": 44,
      "midis": [
        53,
        55,
        58,
        69,
        71,
        77
      ]
    }
  },
  "drill.cue.good.6": {
    "path": "drill/cue/good-6.m4a",
    "family": "drill",
    "kind": "sound",
    "piece": "drill_sounds@cue-good@6",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 7215,
    "sha256": "7363ac0dc3f916996c8fa4a44280ccaf1463702ab3545aaa046eea22331b90f9",
    "seconds": 0.4893,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -4.4,
    "lead": 0.0002,
    "below300": 0.001,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0863,
    "clicks": 0,
    "midis": [
      78,
      85
    ],
    "cents": [
      0.0,
      0.0
    ],
    "partials": [
      1,
      3,
      6,
      8
    ],
    "tracker": {
      "frames": 45,
      "heard": 45,
      "midis": [
        38,
        54,
        64,
        66,
        70,
        73,
        74,
        80
      ]
    }
  },
  "drill.cue.good.7": {
    "path": "drill/cue/good-7.m4a",
    "family": "drill",
    "kind": "sound",
    "piece": "drill_sounds@cue-good@7",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 7215,
    "sha256": "d9bf0cc719cd4163fa55274193c4fbdbb3813b2fdf352de2b131d4391471bc75",
    "seconds": 0.4893,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -4.1,
    "lead": 0.0002,
    "below300": 0.001,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0759,
    "clicks": 0,
    "midis": [
      79,
      86
    ],
    "cents": [
      0.1,
      -0.1
    ],
    "partials": [
      1,
      3,
      6,
      8
    ],
    "tracker": {
      "frames": 45,
      "heard": 45,
      "midis": [
        39,
        65,
        67,
        71,
        74,
        75,
        81
      ]
    }
  },
  "drill.cue.good.8": {
    "path": "drill/cue/good-8.m4a",
    "family": "drill",
    "kind": "sound",
    "piece": "drill_sounds@cue-good@8",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 7215,
    "sha256": "0a3a4588c571e7f63e42c4273981c22a35a9006b190fd6854467741b78991853",
    "seconds": 0.4893,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -3.7,
    "lead": 0.0002,
    "below300": 0.001,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0814,
    "clicks": 0,
    "midis": [
      80,
      87
    ],
    "cents": [
      -0.1,
      0.0
    ],
    "partials": [
      1,
      3,
      6,
      8
    ],
    "tracker": {
      "frames": 45,
      "heard": 44,
      "midis": [
        40,
        66,
        68,
        72,
        75,
        76,
        82
      ]
    }
  },
  "drill.cue.good.9": {
    "path": "drill/cue/good-9.m4a",
    "family": "drill",
    "kind": "sound",
    "piece": "drill_sounds@cue-good@9",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 7215,
    "sha256": "f7f7503b9d91e046c480b91c61d83527672a3009ac63eaa04a3e45de97fb08b1",
    "seconds": 0.4893,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -2.5,
    "lead": 0.0004,
    "below300": 0.001,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0791,
    "clicks": 0,
    "midis": [
      81,
      88
    ],
    "cents": [
      0.0,
      0.0
    ],
    "partials": [
      1,
      3,
      8
    ],
    "tracker": {
      "frames": 45,
      "heard": 44,
      "midis": [
        50,
        57,
        68,
        69,
        77,
        83
      ]
    }
  },
  "drill.cue.mid.0": {
    "path": "drill/cue/mid-0.m4a",
    "family": "drill",
    "kind": "sound",
    "piece": "drill_sounds@cue-mid@0",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 4615,
    "sha256": "5447cce1ad7c8408426fcc3d49bd3bf7eb0e3bcd56e51d6df19d4663d37f55bc",
    "seconds": 0.276,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -6.1,
    "lead": 0.0019,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0235,
    "clicks": 0,
    "midis": [
      72
    ],
    "cents": [
      0.3
    ],
    "partials": [
      1,
      4
    ],
    "tracker": {
      "frames": 23,
      "heard": 23,
      "midis": [
        72
      ]
    }
  },
  "drill.cue.mid.1": {
    "path": "drill/cue/mid-1.m4a",
    "family": "drill",
    "kind": "sound",
    "piece": "drill_sounds@cue-mid@1",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 4615,
    "sha256": "8ea15d3f1c9150ddfb4e43de7944daa20db4d5593809293379e0b6ec01c510b4",
    "seconds": 0.276,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -5.7,
    "lead": 0.0017,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0591,
    "clicks": 0,
    "midis": [
      73
    ],
    "cents": [
      0.1
    ],
    "partials": [
      1,
      4
    ],
    "tracker": {
      "frames": 23,
      "heard": 23,
      "midis": [
        73
      ]
    }
  },
  "drill.cue.mid.10": {
    "path": "drill/cue/mid-10.m4a",
    "family": "drill",
    "kind": "sound",
    "piece": "drill_sounds@cue-mid@10",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 4615,
    "sha256": "d12c0af52eadbf0d2844e57acd71127d0f4a632bbcbcf024217c202e9d53082f",
    "seconds": 0.276,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -7.4,
    "lead": 0.0005,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0868,
    "clicks": 0,
    "midis": [
      82
    ],
    "cents": [
      0.1
    ],
    "partials": [
      1
    ],
    "tracker": {
      "frames": 23,
      "heard": 23,
      "midis": [
        82
      ]
    }
  },
  "drill.cue.mid.11": {
    "path": "drill/cue/mid-11.m4a",
    "family": "drill",
    "kind": "sound",
    "piece": "drill_sounds@cue-mid@11",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 4615,
    "sha256": "3ba27dfae5649febfb2db0ffb8ad64e9d0d48edc1a8749a6bc82a1494e67caf9",
    "seconds": 0.276,
    "channels": 1,
    "lufs": -15.9,
    "measure": "M",
    "peak": -8.0,
    "lead": 0.0016,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.1242,
    "clicks": 0,
    "midis": [
      83
    ],
    "cents": [
      -0.4
    ],
    "partials": [
      1
    ],
    "tracker": {
      "frames": 23,
      "heard": 23,
      "midis": [
        83
      ]
    }
  },
  "drill.cue.mid.2": {
    "path": "drill/cue/mid-2.m4a",
    "family": "drill",
    "kind": "sound",
    "piece": "drill_sounds@cue-mid@2",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 4615,
    "sha256": "849ad0a350130ed728f29e06a6f3270cb4e3045fe53009de48e03f99b60e8e00",
    "seconds": 0.276,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -6.0,
    "lead": 0.0016,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0592,
    "clicks": 0,
    "midis": [
      74
    ],
    "cents": [
      -0.2
    ],
    "partials": [
      1,
      4
    ],
    "tracker": {
      "frames": 23,
      "heard": 23,
      "midis": [
        74
      ]
    }
  },
  "drill.cue.mid.3": {
    "path": "drill/cue/mid-3.m4a",
    "family": "drill",
    "kind": "sound",
    "piece": "drill_sounds@cue-mid@3",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 4615,
    "sha256": "64880d91bac7d2ebd11a5425a0e82860c5369dea1d5cd224cc8777f19a7be0f8",
    "seconds": 0.276,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -6.0,
    "lead": 0.0015,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0575,
    "clicks": 0,
    "midis": [
      75
    ],
    "cents": [
      -0.1
    ],
    "partials": [
      1,
      4
    ],
    "tracker": {
      "frames": 23,
      "heard": 23,
      "midis": [
        75
      ]
    }
  },
  "drill.cue.mid.4": {
    "path": "drill/cue/mid-4.m4a",
    "family": "drill",
    "kind": "sound",
    "piece": "drill_sounds@cue-mid@4",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 4875,
    "sha256": "d0c80cc91766a2a48de0ed56d37ab55267cea30ad0ec29e7ec5c60b0b59dfcdf",
    "seconds": 0.2973,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -7.5,
    "lead": 0.0006,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0444,
    "clicks": 0,
    "midis": [
      76
    ],
    "cents": [
      0.6
    ],
    "partials": [
      1
    ],
    "tracker": {
      "frames": 26,
      "heard": 24,
      "midis": [
        76
      ]
    }
  },
  "drill.cue.mid.5": {
    "path": "drill/cue/mid-5.m4a",
    "family": "drill",
    "kind": "sound",
    "piece": "drill_sounds@cue-mid@5",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 4615,
    "sha256": "f19978d5f4b829747f5dccbcac01a0d1783f6a4d2c691b5476ed3e92ca270304",
    "seconds": 0.276,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -7.5,
    "lead": 0.0008,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0439,
    "clicks": 0,
    "midis": [
      77
    ],
    "cents": [
      0.5
    ],
    "partials": [
      1
    ],
    "tracker": {
      "frames": 23,
      "heard": 23,
      "midis": [
        77
      ]
    }
  },
  "drill.cue.mid.6": {
    "path": "drill/cue/mid-6.m4a",
    "family": "drill",
    "kind": "sound",
    "piece": "drill_sounds@cue-mid@6",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 4615,
    "sha256": "3bdc1f6475ac9c6435da461096ca2c23dbf9ca949e10923746bf5232f6bf1aff",
    "seconds": 0.276,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -7.0,
    "lead": 0.0004,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0249,
    "clicks": 0,
    "midis": [
      78
    ],
    "cents": [
      0.3
    ],
    "partials": [
      1
    ],
    "tracker": {
      "frames": 23,
      "heard": 23,
      "midis": [
        78
      ]
    }
  },
  "drill.cue.mid.7": {
    "path": "drill/cue/mid-7.m4a",
    "family": "drill",
    "kind": "sound",
    "piece": "drill_sounds@cue-mid@7",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 4615,
    "sha256": "6d4ff53836eb3249cdd0904e000b9fa21115be0be28b4832b7bf0911d94fa56e",
    "seconds": 0.276,
    "channels": 1,
    "lufs": -16.1,
    "measure": "M",
    "peak": -7.8,
    "lead": 0.0005,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0234,
    "clicks": 0,
    "midis": [
      79
    ],
    "cents": [
      0.4
    ],
    "partials": [
      1
    ],
    "tracker": {
      "frames": 23,
      "heard": 23,
      "midis": [
        79
      ]
    }
  },
  "drill.cue.mid.8": {
    "path": "drill/cue/mid-8.m4a",
    "family": "drill",
    "kind": "sound",
    "piece": "drill_sounds@cue-mid@8",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 4615,
    "sha256": "964a9625b3e30805fabeac3a81f797d27df6c299d7db2a4ed64f45af40b6a0c1",
    "seconds": 0.276,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -7.2,
    "lead": 0.0008,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0876,
    "clicks": 0,
    "midis": [
      80
    ],
    "cents": [
      -0.2
    ],
    "partials": [
      1
    ],
    "tracker": {
      "frames": 23,
      "heard": 23,
      "midis": [
        80
      ]
    }
  },
  "drill.cue.mid.9": {
    "path": "drill/cue/mid-9.m4a",
    "family": "drill",
    "kind": "sound",
    "piece": "drill_sounds@cue-mid@9",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 4615,
    "sha256": "185b3e5d99d6046dc19e53bfa068e875650a3a5d0066b363a2ee5aab8a0ba4de",
    "seconds": 0.276,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -7.2,
    "lead": 0.0009,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0819,
    "clicks": 0,
    "midis": [
      81
    ],
    "cents": [
      0.2
    ],
    "partials": [
      1
    ],
    "tracker": {
      "frames": 23,
      "heard": 23,
      "midis": [
        81
      ]
    }
  },
  "drill.cue.off.0": {
    "path": "drill/cue/off-0.m4a",
    "family": "drill",
    "kind": "sound",
    "piece": "drill_sounds@cue-off@0",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 6435,
    "sha256": "92436142241108d912da3d087295388f6fc8a1b1844e22ec29f28b9cbcd50ca5",
    "seconds": 0.4253,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -6.1,
    "lead": 0.002,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0359,
    "clicks": 0,
    "midis": [
      72,
      67
    ],
    "cents": [
      0.6,
      -1.0
    ],
    "partials": [
      1,
      3
    ],
    "tracker": {
      "frames": 38,
      "heard": 38,
      "midis": [
        48,
        55,
        67,
        68,
        72
      ]
    }
  },
  "drill.cue.off.1": {
    "path": "drill/cue/off-1.m4a",
    "family": "drill",
    "kind": "sound",
    "piece": "drill_sounds@cue-off@1",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 6435,
    "sha256": "5e4079a1fd080883ee54fba0705e6528c1bafcd69c32f49f1f1b976a5e3fc323",
    "seconds": 0.4253,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -6.2,
    "lead": 0.0019,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0357,
    "clicks": 0,
    "midis": [
      73,
      68
    ],
    "cents": [
      -0.6,
      -0.9
    ],
    "partials": [
      1,
      3
    ],
    "tracker": {
      "frames": 38,
      "heard": 38,
      "midis": [
        49,
        68,
        73
      ]
    }
  },
  "drill.cue.off.10": {
    "path": "drill/cue/off-10.m4a",
    "family": "drill",
    "kind": "sound",
    "piece": "drill_sounds@cue-off@10",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 6435,
    "sha256": "02d9a24529c8b0949f4ec586f31c61d6396658d9f90c39239e59f633e2ea6d46",
    "seconds": 0.4253,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -6.2,
    "lead": 0.0022,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0403,
    "clicks": 0,
    "midis": [
      70,
      65
    ],
    "cents": [
      -2.0,
      -2.0
    ],
    "partials": [
      1,
      3
    ],
    "tracker": {
      "frames": 38,
      "heard": 38,
      "midis": [
        46,
        53,
        65,
        66,
        70
      ]
    }
  },
  "drill.cue.off.11": {
    "path": "drill/cue/off-11.m4a",
    "family": "drill",
    "kind": "sound",
    "piece": "drill_sounds@cue-off@11",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 6435,
    "sha256": "e3a20bf8e294f840d545628a9f8d03b7f06e6462ba46d555c0f611b0d8444ac6",
    "seconds": 0.4253,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -6.1,
    "lead": 0.0021,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.038,
    "clicks": 0,
    "midis": [
      71,
      66
    ],
    "cents": [
      0.6,
      -1.3
    ],
    "partials": [
      1,
      3
    ],
    "tracker": {
      "frames": 38,
      "heard": 38,
      "midis": [
        47,
        54,
        66,
        67,
        71
      ]
    }
  },
  "drill.cue.off.2": {
    "path": "drill/cue/off-2.m4a",
    "family": "drill",
    "kind": "sound",
    "piece": "drill_sounds@cue-off@2",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 6435,
    "sha256": "f8bf0079e84bbf6b799433de891c005624c68f6456dbd46fe7fec105cf0afc73",
    "seconds": 0.4253,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -5.4,
    "lead": 0.0018,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.141,
    "clicks": 0,
    "midis": [
      74,
      69
    ],
    "cents": [
      -0.4,
      0.9
    ],
    "partials": [
      1,
      3
    ],
    "tracker": {
      "frames": 38,
      "heard": 38,
      "midis": [
        50,
        69,
        74
      ]
    }
  },
  "drill.cue.off.3": {
    "path": "drill/cue/off-3.m4a",
    "family": "drill",
    "kind": "sound",
    "piece": "drill_sounds@cue-off@3",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 6435,
    "sha256": "6c6d0c61e9644cc808c80e671377a2b6bd11acd9eaec786022fa58984f473aa4",
    "seconds": 0.4253,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -4.8,
    "lead": 0.0022,
    "below300": 0.378,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.1128,
    "clicks": 0,
    "midis": [
      63,
      58
    ],
    "cents": [
      0.4,
      -2.5
    ],
    "partials": [
      1,
      3,
      4
    ],
    "tracker": {
      "frames": 38,
      "heard": 37,
      "midis": [
        39,
        46,
        58,
        63
      ]
    }
  },
  "drill.cue.off.4": {
    "path": "drill/cue/off-4.m4a",
    "family": "drill",
    "kind": "sound",
    "piece": "drill_sounds@cue-off@4",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 6435,
    "sha256": "0f462a9b395064b99a3ece8868d2da719390d57f1a1f8ee67565db15e6a39be0",
    "seconds": 0.4253,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -5.4,
    "lead": 0.0021,
    "below300": 0.417,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.1247,
    "clicks": 0,
    "midis": [
      64,
      59
    ],
    "cents": [
      0.6,
      -2.3
    ],
    "partials": [
      1,
      3,
      4
    ],
    "tracker": {
      "frames": 38,
      "heard": 38,
      "midis": [
        40,
        59,
        60,
        64
      ]
    }
  },
  "drill.cue.off.5": {
    "path": "drill/cue/off-5.m4a",
    "family": "drill",
    "kind": "sound",
    "piece": "drill_sounds@cue-off@5",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 6435,
    "sha256": "dd2f82b8d3a27bc6cacfa71ccf9eb9f9277818e646770f4f4480c586f111480d",
    "seconds": 0.4253,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -5.4,
    "lead": 0.002,
    "below300": 0.386,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.1217,
    "clicks": 0,
    "midis": [
      65,
      60
    ],
    "cents": [
      -0.3,
      -1.9
    ],
    "partials": [
      1,
      3,
      4
    ],
    "tracker": {
      "frames": 38,
      "heard": 38,
      "midis": [
        41,
        60,
        61,
        65
      ]
    }
  },
  "drill.cue.off.6": {
    "path": "drill/cue/off-6.m4a",
    "family": "drill",
    "kind": "sound",
    "piece": "drill_sounds@cue-off@6",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 6435,
    "sha256": "46407d8b90d9bd3d4cacae51427fb7423b8489b0036f21ebb9a6c7c25be2d591",
    "seconds": 0.4253,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -5.7,
    "lead": 0.0019,
    "below300": 0.397,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.1175,
    "clicks": 0,
    "midis": [
      66,
      61
    ],
    "cents": [
      0.2,
      -0.9
    ],
    "partials": [
      1,
      3
    ],
    "tracker": {
      "frames": 38,
      "heard": 38,
      "midis": [
        42,
        61,
        66
      ]
    }
  },
  "drill.cue.off.7": {
    "path": "drill/cue/off-7.m4a",
    "family": "drill",
    "kind": "sound",
    "piece": "drill_sounds@cue-off@7",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 6435,
    "sha256": "b52941666a2829cd6f526a4511f397a304c7318362c651aeba2d69221bd75564",
    "seconds": 0.4253,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -5.2,
    "lead": 0.0018,
    "below300": 0.372,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.1239,
    "clicks": 0,
    "midis": [
      67,
      62
    ],
    "cents": [
      0.6,
      -0.7
    ],
    "partials": [
      1,
      3
    ],
    "tracker": {
      "frames": 38,
      "heard": 38,
      "midis": [
        43,
        62,
        67
      ]
    }
  },
  "drill.cue.off.8": {
    "path": "drill/cue/off-8.m4a",
    "family": "drill",
    "kind": "sound",
    "piece": "drill_sounds@cue-off@8",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 6435,
    "sha256": "2267d62cdc366f88324889d6d67e9e88dac2b54f9658924e0f6c13cdb25272d5",
    "seconds": 0.4253,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -6.7,
    "lead": 0.0017,
    "below300": 0.001,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.1349,
    "clicks": 0,
    "midis": [
      68,
      63
    ],
    "cents": [
      0.2,
      -2.3
    ],
    "partials": [
      1,
      3
    ],
    "tracker": {
      "frames": 38,
      "heard": 38,
      "midis": [
        44,
        63,
        64,
        68
      ]
    }
  },
  "drill.cue.off.9": {
    "path": "drill/cue/off-9.m4a",
    "family": "drill",
    "kind": "sound",
    "piece": "drill_sounds@cue-off@9",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 6435,
    "sha256": "ee351821fc6ab75ab39177141e4dd6fca2ad7823937525c081f783b73b880053",
    "seconds": 0.4253,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -6.4,
    "lead": 0.0024,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.1313,
    "clicks": 0,
    "midis": [
      69,
      64
    ],
    "cents": [
      0.2,
      -1.8
    ],
    "partials": [
      1,
      3
    ],
    "tracker": {
      "frames": 38,
      "heard": 38,
      "midis": [
        45,
        64,
        69
      ]
    }
  },
  "drill.piano.40": {
    "path": "drill/piano/40.m4a",
    "family": "drill_note",
    "kind": "sound",
    "piece": "piano_note@40",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 38415,
    "sha256": "9edb5c1072ef2ad03b87ae2416368b856e65455102e295e07e5a786858d61918",
    "seconds": 3.0493,
    "channels": 1,
    "lufs": -20.0,
    "measure": "M",
    "peak": -6.4,
    "lead": 0.0012,
    "below300": 0.776,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0327,
    "clicks": 0,
    "midis": [
      40
    ],
    "cents": [
      -0.2
    ],
    "partials": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8
    ]
  },
  "drill.piano.41": {
    "path": "drill/piano/41.m4a",
    "family": "drill_note",
    "kind": "sound",
    "piece": "piano_note@41",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 38675,
    "sha256": "9eb63d25a5a3869ecc5b227df344511ce8ef7e08f4c192f18a3473c8a3f345a2",
    "seconds": 3.0707,
    "channels": 1,
    "lufs": -20.0,
    "measure": "M",
    "peak": -7.3,
    "lead": 0.0011,
    "below300": 0.538,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0109,
    "clicks": 0,
    "midis": [
      41
    ],
    "cents": [
      -0.1
    ],
    "partials": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8
    ]
  },
  "drill.piano.42": {
    "path": "drill/piano/42.m4a",
    "family": "drill_note",
    "kind": "sound",
    "piece": "piano_note@42",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 38675,
    "sha256": "3d28607fe0e5bbc76934e5098106f10ee3dfbc5f8632fc264740f909db2e51a1",
    "seconds": 3.0707,
    "channels": 1,
    "lufs": -20.0,
    "measure": "M",
    "peak": -7.8,
    "lead": 0.0014,
    "below300": 0.532,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.01,
    "clicks": 0,
    "midis": [
      42
    ],
    "cents": [
      -0.9
    ],
    "partials": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8
    ]
  },
  "drill.piano.43": {
    "path": "drill/piano/43.m4a",
    "family": "drill_note",
    "kind": "sound",
    "piece": "piano_note@43",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 37922,
    "sha256": "e2228f1436406d0591be9abc727ee7d69ae2af0b99f9a53848b8efffd7e5d5dd",
    "seconds": 3.0067,
    "channels": 1,
    "lufs": -20.0,
    "measure": "M",
    "peak": -7.7,
    "lead": 0.0009,
    "below300": 0.896,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0445,
    "clicks": 0,
    "midis": [
      43
    ],
    "cents": [
      0.1
    ],
    "partials": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8
    ]
  },
  "drill.piano.44": {
    "path": "drill/piano/44.m4a",
    "family": "drill_note",
    "kind": "sound",
    "piece": "piano_note@44",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 38004,
    "sha256": "802a1c73463629eb8ab66e34472726c58380b39d9afe6a4aa4ddd7b1581e98e0",
    "seconds": 3.0067,
    "channels": 1,
    "lufs": -20.0,
    "measure": "M",
    "peak": -8.0,
    "lead": 0.0009,
    "below300": 0.812,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0419,
    "clicks": 0,
    "midis": [
      44
    ],
    "cents": [
      0.0
    ],
    "partials": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8
    ]
  },
  "drill.piano.45": {
    "path": "drill/piano/45.m4a",
    "family": "drill_note",
    "kind": "sound",
    "piece": "piano_note@45",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 38415,
    "sha256": "84b964666b7fafa14947a19404faa3a50d0c1592094590371a4f0f469953087f",
    "seconds": 3.0493,
    "channels": 1,
    "lufs": -20.0,
    "measure": "M",
    "peak": -9.8,
    "lead": 0.0009,
    "below300": 0.62,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0294,
    "clicks": 0,
    "midis": [
      45
    ],
    "cents": [
      -0.1
    ],
    "partials": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8
    ]
  },
  "drill.piano.46": {
    "path": "drill/piano/46.m4a",
    "family": "drill_note",
    "kind": "sound",
    "piece": "piano_note@46",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 37895,
    "sha256": "d157dc07f269c4b9ad794e306ba9a6896f8293f777add87fcd1ddce13ef414a4",
    "seconds": 3.0067,
    "channels": 1,
    "lufs": -20.0,
    "measure": "M",
    "peak": -9.3,
    "lead": 0.0009,
    "below300": 0.634,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0277,
    "clicks": 0,
    "midis": [
      46
    ],
    "cents": [
      -0.2
    ],
    "partials": [
      1,
      2,
      3,
      4,
      5,
      6,
      7
    ]
  },
  "drill.piano.47": {
    "path": "drill/piano/47.m4a",
    "family": "drill_note",
    "kind": "sound",
    "piece": "piano_note@47",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 38155,
    "sha256": "6a6c8ff0d06811370ef8f872abf450a1070f6eb248943f90253d1382fcd75770",
    "seconds": 3.028,
    "channels": 1,
    "lufs": -20.0,
    "measure": "M",
    "peak": -10.9,
    "lead": 0.0008,
    "below300": 0.955,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0213,
    "clicks": 0,
    "midis": [
      47
    ],
    "cents": [
      0.0
    ],
    "partials": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8
    ]
  },
  "drill.piano.48": {
    "path": "drill/piano/48.m4a",
    "family": "drill_note",
    "kind": "sound",
    "piece": "piano_note@48",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 37635,
    "sha256": "502f3576245f99d489c5bc0f78b1c798118875ad1c17ea399e0069a38c9d8d0e",
    "seconds": 2.9853,
    "channels": 1,
    "lufs": -20.0,
    "measure": "M",
    "peak": -10.6,
    "lead": 0.0018,
    "below300": 0.953,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0192,
    "clicks": 0,
    "midis": [
      48
    ],
    "cents": [
      -0.3
    ],
    "partials": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8
    ]
  },
  "drill.piano.49": {
    "path": "drill/piano/49.m4a",
    "family": "drill_note",
    "kind": "sound",
    "piece": "piano_note@49",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 37895,
    "sha256": "74cd95c8f14eb121f7af71547f98eef0111bcf4be43769775c92fb638257073d",
    "seconds": 3.0067,
    "channels": 1,
    "lufs": -20.0,
    "measure": "M",
    "peak": -9.4,
    "lead": 0.0018,
    "below300": 0.704,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0959,
    "clicks": 0,
    "midis": [
      49
    ],
    "cents": [
      0.0
    ],
    "partials": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8
    ]
  },
  "drill.piano.50": {
    "path": "drill/piano/50.m4a",
    "family": "drill_note",
    "kind": "sound",
    "piece": "piano_note@50",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 37635,
    "sha256": "b692dd2ee828f4fa4f7eff1327b3450fa32cc6a8e88bcbe213b186beab84ac1c",
    "seconds": 2.9853,
    "channels": 1,
    "lufs": -20.0,
    "measure": "M",
    "peak": -9.2,
    "lead": 0.0017,
    "below300": 0.704,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0702,
    "clicks": 0,
    "midis": [
      50
    ],
    "cents": [
      0.4
    ],
    "partials": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8
    ]
  },
  "drill.piano.51": {
    "path": "drill/piano/51.m4a",
    "family": "drill_note",
    "kind": "sound",
    "piece": "piano_note@51",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 37115,
    "sha256": "48bed517d1affd063b149df60a347b43984abbf747584867b00918f3fa489902",
    "seconds": 2.9427,
    "channels": 1,
    "lufs": -20.0,
    "measure": "M",
    "peak": -6.4,
    "lead": 0.0012,
    "below300": 0.085,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0289,
    "clicks": 0,
    "midis": [
      51
    ],
    "cents": [
      0.1
    ],
    "partials": [
      1,
      2,
      3,
      4,
      5,
      7,
      8
    ]
  },
  "drill.piano.52": {
    "path": "drill/piano/52.m4a",
    "family": "drill_note",
    "kind": "sound",
    "piece": "piano_note@52",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 37115,
    "sha256": "bf6c2012be8b4de620f15bece91033d6ced1e33b7c810c1dfaf72a82a13b3bc9",
    "seconds": 2.9427,
    "channels": 1,
    "lufs": -20.0,
    "measure": "M",
    "peak": -6.4,
    "lead": 0.0011,
    "below300": 0.075,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0274,
    "clicks": 0,
    "midis": [
      52
    ],
    "cents": [
      -0.2
    ],
    "partials": [
      1,
      2,
      3,
      4,
      5,
      7,
      8
    ]
  },
  "drill.piano.53": {
    "path": "drill/piano/53.m4a",
    "family": "drill_note",
    "kind": "sound",
    "piece": "piano_note@53",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 37635,
    "sha256": "02a193e7afc551d7de09bf1671b5ee9b82c352a80dfce98554632f59196dfcef",
    "seconds": 2.9853,
    "channels": 1,
    "lufs": -20.0,
    "measure": "M",
    "peak": -8.4,
    "lead": 0.0017,
    "below300": 0.456,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0167,
    "clicks": 0,
    "midis": [
      53
    ],
    "cents": [
      0.0
    ],
    "partials": [
      1,
      2,
      3,
      4,
      5,
      6,
      7
    ]
  },
  "drill.piano.54": {
    "path": "drill/piano/54.m4a",
    "family": "drill_note",
    "kind": "sound",
    "piece": "piano_note@54",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 37635,
    "sha256": "72c171ff93f8fd329db14e9ab57fbf00e785bc62065861ff356daaef710c29b5",
    "seconds": 2.9853,
    "channels": 1,
    "lufs": -20.0,
    "measure": "M",
    "peak": -8.2,
    "lead": 0.0018,
    "below300": 0.496,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0155,
    "clicks": 0,
    "midis": [
      54
    ],
    "cents": [
      0.0
    ],
    "partials": [
      1,
      2,
      3,
      4,
      5,
      6,
      7
    ]
  },
  "drill.piano.55": {
    "path": "drill/piano/55.m4a",
    "family": "drill_note",
    "kind": "sound",
    "piece": "piano_note@55",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 37895,
    "sha256": "0d536aac79cb3d3578532d07adac7798bcb826427e04ea33238f7cb44e7b7a69",
    "seconds": 3.0067,
    "channels": 1,
    "lufs": -20.1,
    "measure": "M",
    "peak": -10.9,
    "lead": 0.0017,
    "below300": 0.725,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0484,
    "clicks": 0,
    "midis": [
      55
    ],
    "cents": [
      0.0
    ],
    "partials": [
      1,
      2,
      3,
      4,
      5
    ]
  },
  "drill.piano.56": {
    "path": "drill/piano/56.m4a",
    "family": "drill_note",
    "kind": "sound",
    "piece": "piano_note@56",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 38155,
    "sha256": "678b6250a04ef7f7598f2b409dad31c101a4ce45a5d43aacb0d21f54b2e4f175",
    "seconds": 3.028,
    "channels": 1,
    "lufs": -20.0,
    "measure": "M",
    "peak": -10.7,
    "lead": 0.0016,
    "below300": 0.73,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0408,
    "clicks": 0,
    "midis": [
      56
    ],
    "cents": [
      -0.1
    ],
    "partials": [
      1,
      2,
      3,
      4,
      5
    ]
  },
  "drill.piano.57": {
    "path": "drill/piano/57.m4a",
    "family": "drill_note",
    "kind": "sound",
    "piece": "piano_note@57",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 38155,
    "sha256": "5e669d88cf274a87a8c7a8cd556120691c1be36a5da4ea8b2c703d4881a56ce1",
    "seconds": 3.028,
    "channels": 1,
    "lufs": -20.0,
    "measure": "M",
    "peak": -3.1,
    "lead": 0.0019,
    "below300": 0.233,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0099,
    "clicks": 0,
    "midis": [
      57
    ],
    "cents": [
      -0.1
    ],
    "partials": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8
    ]
  },
  "drill.piano.58": {
    "path": "drill/piano/58.m4a",
    "family": "drill_note",
    "kind": "sound",
    "piece": "piano_note@58",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 37895,
    "sha256": "1115f85977662af49183f658c22a97383b983dd25d09080d92579dadbfe98141",
    "seconds": 3.0067,
    "channels": 1,
    "lufs": -20.0,
    "measure": "M",
    "peak": -3.1,
    "lead": 0.0018,
    "below300": 0.196,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0093,
    "clicks": 0,
    "midis": [
      58
    ],
    "cents": [
      -0.2
    ],
    "partials": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8
    ]
  },
  "drill.piano.59": {
    "path": "drill/piano/59.m4a",
    "family": "drill_note",
    "kind": "sound",
    "piece": "piano_note@59",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 37895,
    "sha256": "66d7aa5fee4e9e30f189a5ae76c356b76af0c6ccccd00e8291f06d9b3f5852b7",
    "seconds": 3.0067,
    "channels": 1,
    "lufs": -20.0,
    "measure": "M",
    "peak": -10.5,
    "lead": 0.0019,
    "below300": 0.433,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.06,
    "clicks": 0,
    "midis": [
      59
    ],
    "cents": [
      0.0
    ],
    "partials": [
      1,
      2,
      3,
      4,
      5,
      6
    ]
  },
  "drill.piano.60": {
    "path": "drill/piano/60.m4a",
    "family": "drill_note",
    "kind": "sound",
    "piece": "piano_note@60",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 37635,
    "sha256": "d2f892a70255f1be582c8317ad620bd5b2b81cb046a16040de014827b91d8321",
    "seconds": 2.9853,
    "channels": 1,
    "lufs": -20.0,
    "measure": "M",
    "peak": -10.7,
    "lead": 0.0016,
    "below300": 0.402,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0568,
    "clicks": 0,
    "midis": [
      60
    ],
    "cents": [
      0.0
    ],
    "partials": [
      1,
      2,
      3,
      4,
      5,
      6
    ]
  },
  "drill.piano.61": {
    "path": "drill/piano/61.m4a",
    "family": "drill_note",
    "kind": "sound",
    "piece": "piano_note@61",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 37895,
    "sha256": "5ad07e6b922947731691ffdc96338df491c9bd6e1bb175de2252b299f50ada88",
    "seconds": 3.0067,
    "channels": 1,
    "lufs": -20.0,
    "measure": "M",
    "peak": -8.7,
    "lead": 0.0018,
    "below300": 0.115,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0061,
    "clicks": 0,
    "midis": [
      61
    ],
    "cents": [
      0.1
    ],
    "partials": [
      1,
      2,
      3,
      4,
      5,
      6,
      8
    ]
  },
  "drill.piano.62": {
    "path": "drill/piano/62.m4a",
    "family": "drill_note",
    "kind": "sound",
    "piece": "piano_note@62",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 37635,
    "sha256": "9184a65e3e218710c2334ce3145564639fc23304270693fde1c834e3b7d9f753",
    "seconds": 2.9853,
    "channels": 1,
    "lufs": -20.0,
    "measure": "M",
    "peak": -8.5,
    "lead": 0.0016,
    "below300": 0.097,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0058,
    "clicks": 0,
    "midis": [
      62
    ],
    "cents": [
      0.2
    ],
    "partials": [
      1,
      2,
      3,
      4,
      5,
      6,
      8
    ]
  },
  "drill.piano.63": {
    "path": "drill/piano/63.m4a",
    "family": "drill_note",
    "kind": "sound",
    "piece": "piano_note@63",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 38155,
    "sha256": "66e6562217307cdddbbbaac6720ea042e4b4b62d1784fc6652af233055f79afd",
    "seconds": 3.028,
    "channels": 1,
    "lufs": -20.0,
    "measure": "M",
    "peak": -8.3,
    "lead": 0.0008,
    "below300": 0.021,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0344,
    "clicks": 0,
    "midis": [
      63
    ],
    "cents": [
      0.0
    ],
    "partials": [
      1,
      2,
      3,
      4,
      5
    ]
  },
  "drill.piano.64": {
    "path": "drill/piano/64.m4a",
    "family": "drill_note",
    "kind": "sound",
    "piece": "piano_note@64",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 37685,
    "sha256": "2d227fbf7a7863b0553cb9b7158b31851490d035689966971a3f58889a222ad7",
    "seconds": 2.9853,
    "channels": 1,
    "lufs": -20.0,
    "measure": "M",
    "peak": -8.1,
    "lead": 0.0008,
    "below300": 0.013,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0323,
    "clicks": 0,
    "midis": [
      64
    ],
    "cents": [
      0.0
    ],
    "partials": [
      1,
      2,
      3,
      4,
      5
    ]
  },
  "drill.piano.65": {
    "path": "drill/piano/65.m4a",
    "family": "drill_note",
    "kind": "sound",
    "piece": "piano_note@65",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 37635,
    "sha256": "99cc621355bcb23bc4161cde843272d2295de43a03ceb4f22b01b8a00282479c",
    "seconds": 2.9853,
    "channels": 1,
    "lufs": -20.1,
    "measure": "M",
    "peak": -9.5,
    "lead": 0.0011,
    "below300": 0.01,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0443,
    "clicks": 0,
    "midis": [
      65
    ],
    "cents": [
      -0.1
    ],
    "partials": [
      1,
      2,
      3,
      4,
      6
    ]
  },
  "drill.piano.66": {
    "path": "drill/piano/66.m4a",
    "family": "drill_note",
    "kind": "sound",
    "piece": "piano_note@66",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 37635,
    "sha256": "f6285f223b37e9315f37252c931d61ccc13538aa35d3c35e89073927e005c4d2",
    "seconds": 2.9853,
    "channels": 1,
    "lufs": -20.0,
    "measure": "M",
    "peak": -9.5,
    "lead": 0.0018,
    "below300": 0.009,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0411,
    "clicks": 0,
    "midis": [
      66
    ],
    "cents": [
      -0.2
    ],
    "partials": [
      1,
      2,
      3,
      4,
      6
    ]
  },
  "drill.piano.67": {
    "path": "drill/piano/67.m4a",
    "family": "drill_note",
    "kind": "sound",
    "piece": "piano_note@67",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 36855,
    "sha256": "4441413229f47433e1bd28d251f32cef6b91f9ddc2a617d27292f6b4d8bca41f",
    "seconds": 2.9213,
    "channels": 1,
    "lufs": -20.0,
    "measure": "M",
    "peak": -8.3,
    "lead": 0.0008,
    "below300": 0.006,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0216,
    "clicks": 0,
    "midis": [
      67
    ],
    "cents": [
      0.0
    ],
    "partials": [
      1,
      2,
      3,
      4
    ]
  },
  "drill.piano.68": {
    "path": "drill/piano/68.m4a",
    "family": "drill_note",
    "kind": "sound",
    "piece": "piano_note@68",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 36855,
    "sha256": "4a92e9cae5f037f88edee72e0a0632171841909d4d95bfb512986e6f0bcb12fa",
    "seconds": 2.9213,
    "channels": 1,
    "lufs": -20.0,
    "measure": "M",
    "peak": -8.4,
    "lead": 0.0008,
    "below300": 0.005,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0203,
    "clicks": 0,
    "midis": [
      68
    ],
    "cents": [
      0.1
    ],
    "partials": [
      1,
      2,
      3,
      4
    ]
  },
  "drill.piano.69": {
    "path": "drill/piano/69.m4a",
    "family": "drill_note",
    "kind": "sound",
    "piece": "piano_note@69",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 36855,
    "sha256": "e576749870ab0055ddc20862b61180e5c391f620dc5d4e0f9986d59b451896e9",
    "seconds": 2.9213,
    "channels": 1,
    "lufs": -20.0,
    "measure": "M",
    "peak": -8.1,
    "lead": 0.0016,
    "below300": 0.011,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0229,
    "clicks": 0,
    "midis": [
      69
    ],
    "cents": [
      0.0
    ],
    "partials": [
      1,
      2,
      3,
      4,
      5
    ]
  },
  "drill.piano.70": {
    "path": "drill/piano/70.m4a",
    "family": "drill_note",
    "kind": "sound",
    "piece": "piano_note@70",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 36855,
    "sha256": "9e21f1a792125ef1b2d9ffa7f76d2fdf7ec3af14258ec6c25bc17938877851bf",
    "seconds": 2.9213,
    "channels": 1,
    "lufs": -20.0,
    "measure": "M",
    "peak": -7.0,
    "lead": 0.0015,
    "below300": 0.014,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0216,
    "clicks": 0,
    "midis": [
      70
    ],
    "cents": [
      0.4
    ],
    "partials": [
      1,
      2,
      3,
      4,
      5
    ]
  },
  "drill.piano.71": {
    "path": "drill/piano/71.m4a",
    "family": "drill_note",
    "kind": "sound",
    "piece": "piano_note@71",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 37895,
    "sha256": "6f41caddef1fef602d3bfd5f6e46b83ba2424f011c23e3b18d4f02d4b3b5cebd",
    "seconds": 3.0067,
    "channels": 1,
    "lufs": -20.0,
    "measure": "M",
    "peak": -6.6,
    "lead": 0.0012,
    "below300": 0.021,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.022,
    "clicks": 0,
    "midis": [
      71
    ],
    "cents": [
      0.0
    ],
    "partials": [
      1,
      2,
      3,
      4
    ]
  },
  "drill.piano.72": {
    "path": "drill/piano/72.m4a",
    "family": "drill_note",
    "kind": "sound",
    "piece": "piano_note@72",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 37115,
    "sha256": "dbefdf9346a42bf3877b585338b96f8cc9ef7fd1c64d006fe78da35315fd6cd9",
    "seconds": 2.9427,
    "channels": 1,
    "lufs": -20.0,
    "measure": "M",
    "peak": -7.2,
    "lead": 0.0012,
    "below300": 0.017,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0207,
    "clicks": 0,
    "midis": [
      72
    ],
    "cents": [
      0.0
    ],
    "partials": [
      1,
      2,
      3
    ]
  },
  "drill.piano.73": {
    "path": "drill/piano/73.m4a",
    "family": "drill_note",
    "kind": "sound",
    "piece": "piano_note@73",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 36335,
    "sha256": "e290ecfb6b8fc33b82032a73aea8533777c817381f7389c9a98aa6156944393c",
    "seconds": 2.8787,
    "channels": 1,
    "lufs": -20.0,
    "measure": "M",
    "peak": -6.2,
    "lead": 0.001,
    "below300": 0.016,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0216,
    "clicks": 0,
    "midis": [
      73
    ],
    "cents": [
      0.0
    ],
    "partials": [
      1,
      2,
      3,
      5
    ]
  },
  "drill.piano.74": {
    "path": "drill/piano/74.m4a",
    "family": "drill_note",
    "kind": "sound",
    "piece": "piano_note@74",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 36335,
    "sha256": "3428f570e9010c6484bf69b71fb8c4ab1fa9d36c394b32feb62696e04364b634",
    "seconds": 2.8787,
    "channels": 1,
    "lufs": -20.0,
    "measure": "M",
    "peak": -6.6,
    "lead": 0.001,
    "below300": 0.015,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0203,
    "clicks": 0,
    "midis": [
      74
    ],
    "cents": [
      -0.1
    ],
    "partials": [
      1,
      2,
      3
    ]
  },
  "drill.piano.75": {
    "path": "drill/piano/75.m4a",
    "family": "drill_note",
    "kind": "sound",
    "piece": "piano_note@75",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 37375,
    "sha256": "146e882147dbb5386215de83d04214aff9022b6402f12e239b40ef4d02eb9ac0",
    "seconds": 2.964,
    "channels": 1,
    "lufs": -20.0,
    "measure": "M",
    "peak": -9.9,
    "lead": 0.0015,
    "below300": 0.021,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0073,
    "clicks": 0,
    "midis": [
      75
    ],
    "cents": [
      0.1
    ],
    "partials": [
      1,
      2
    ]
  },
  "drill.piano.76": {
    "path": "drill/piano/76.m4a",
    "family": "drill_note",
    "kind": "sound",
    "piece": "piano_note@76",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 37375,
    "sha256": "64dde3e6b6a8b7b4dc9982aeb4f8acf8258a79ccbd944ede0886915d98afd589",
    "seconds": 2.964,
    "channels": 1,
    "lufs": -20.0,
    "measure": "M",
    "peak": -9.3,
    "lead": 0.0014,
    "below300": 0.022,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0069,
    "clicks": 0,
    "midis": [
      76
    ],
    "cents": [
      0.0
    ],
    "partials": [
      1,
      2
    ]
  },
  "drill.piano.77": {
    "path": "drill/piano/77.m4a",
    "family": "drill_note",
    "kind": "sound",
    "piece": "piano_note@77",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 37115,
    "sha256": "9d9a99a6c645ad00c990a295b9562d976f4900b4f51cd848cbe5d6e5889d8989",
    "seconds": 2.9427,
    "channels": 1,
    "lufs": -20.0,
    "measure": "M",
    "peak": -5.0,
    "lead": 0.002,
    "below300": 0.066,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0136,
    "clicks": 0,
    "midis": [
      77
    ],
    "cents": [
      0.1
    ],
    "partials": [
      1,
      2,
      3,
      4
    ]
  },
  "drill.piano.78": {
    "path": "drill/piano/78.m4a",
    "family": "drill_note",
    "kind": "sound",
    "piece": "piano_note@78",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 36658,
    "sha256": "148281aeddc052ab736155771584f619a3712cdb24a1e39835c0308336f42fed",
    "seconds": 2.9,
    "channels": 1,
    "lufs": -20.0,
    "measure": "M",
    "peak": -4.0,
    "lead": 0.0019,
    "below300": 0.076,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0128,
    "clicks": 0,
    "midis": [
      78
    ],
    "cents": [
      -0.2
    ],
    "partials": [
      1,
      2,
      3,
      4
    ]
  },
  "drill.piano.79": {
    "path": "drill/piano/79.m4a",
    "family": "drill_note",
    "kind": "sound",
    "piece": "piano_note@79",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 37115,
    "sha256": "b3c70ea9db1b35f93620e02e2e5d35e374fcdf239f9ff5818d869596188fe0fb",
    "seconds": 2.9427,
    "channels": 1,
    "lufs": -20.0,
    "measure": "M",
    "peak": -5.1,
    "lead": 0.0007,
    "below300": 0.153,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0076,
    "clicks": 0,
    "midis": [
      79
    ],
    "cents": [
      0.0
    ],
    "partials": [
      1,
      2,
      3,
      4
    ]
  },
  "drill.piano.80": {
    "path": "drill/piano/80.m4a",
    "family": "drill_note",
    "kind": "sound",
    "piece": "piano_note@80",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 37115,
    "sha256": "4910de85c20224842acc68b23f9edb71590387e6bd92cd33db414acd21a7eaa9",
    "seconds": 2.9427,
    "channels": 1,
    "lufs": -20.0,
    "measure": "M",
    "peak": -5.7,
    "lead": 0.0006,
    "below300": 0.138,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0071,
    "clicks": 0,
    "midis": [
      80
    ],
    "cents": [
      -0.1
    ],
    "partials": [
      1,
      2,
      3,
      4
    ]
  },
  "drill.piano.81": {
    "path": "drill/piano/81.m4a",
    "family": "drill_note",
    "kind": "sound",
    "piece": "piano_note@81",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 37895,
    "sha256": "422e3f7cd2d18157b78c9dafc5f40d8d9705c8b22e8f1c29a00d267a0f3b5aaa",
    "seconds": 3.0067,
    "channels": 1,
    "lufs": -20.0,
    "measure": "M",
    "peak": -4.1,
    "lead": 0.001,
    "below300": 0.142,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0215,
    "clicks": 0,
    "midis": [
      81
    ],
    "cents": [
      0.6
    ],
    "partials": [
      1,
      2,
      3
    ]
  },
  "drill.piano.82": {
    "path": "drill/piano/82.m4a",
    "family": "drill_note",
    "kind": "sound",
    "piece": "piano_note@82",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 37939,
    "sha256": "d08082fc1836024c2e9b72c091d3a409a7dd54406f39142cca3cc95610627d06",
    "seconds": 3.0067,
    "channels": 1,
    "lufs": -20.0,
    "measure": "M",
    "peak": -3.1,
    "lead": 0.0009,
    "below300": 0.177,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0204,
    "clicks": 0,
    "midis": [
      82
    ],
    "cents": [
      -0.9
    ],
    "partials": [
      1,
      2,
      3
    ]
  },
  "drill.piano.83": {
    "path": "drill/piano/83.m4a",
    "family": "drill_note",
    "kind": "sound",
    "piece": "piano_note@83",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 36595,
    "sha256": "3e91091d02ec3c02e29f45e41ce42015b5e1e6995cc34fb9b6cbd5ea9a980dbc",
    "seconds": 2.9,
    "channels": 1,
    "lufs": -20.0,
    "measure": "M",
    "peak": -7.9,
    "lead": 0.0012,
    "below300": 0.035,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0226,
    "clicks": 0,
    "midis": [
      83
    ],
    "cents": [
      0.0
    ],
    "partials": [
      1,
      2
    ]
  },
  "drill.piano.84": {
    "path": "drill/piano/84.m4a",
    "family": "drill_note",
    "kind": "sound",
    "piece": "piano_note@84",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 36335,
    "sha256": "1dd45a315b85e0405b65c21fa4680ee5a9fcec45e9a226d8a9d386a214a11e08",
    "seconds": 2.8787,
    "channels": 1,
    "lufs": -20.0,
    "measure": "M",
    "peak": -6.9,
    "lead": 0.0013,
    "below300": 0.042,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0212,
    "clicks": 0,
    "midis": [
      84
    ],
    "cents": [
      -0.1
    ],
    "partials": [
      1,
      2
    ]
  },
  "drill.tick": {
    "path": "drill/tick.m4a",
    "family": "drill_beat",
    "kind": "sound",
    "piece": "drill_sounds@tick",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 4615,
    "sha256": "fe985832f4bc13fdbb96fe8c212efd2ea8af102cfd79203042773266d3c398a6",
    "seconds": 0.276,
    "channels": 1,
    "lufs": -6.0,
    "measure": "TP",
    "peak": -6.0,
    "lead": 0.0002,
    "below300": 0.085,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.031,
    "clicks": 0,
    "tracker": {
      "frames": 23,
      "heard": 0,
      "midis": []
    }
  },
  "drill.tick.accent": {
    "path": "drill/tick-accent.m4a",
    "family": "drill_beat",
    "kind": "sound",
    "piece": "drill_sounds@tick-accent",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 4875,
    "sha256": "9e42a83f5514f4b616294d81ce762d9d8cd8ef815fe10e7b6246c7dbf5beccb2",
    "seconds": 0.2973,
    "channels": 1,
    "lufs": -5.3,
    "measure": "TP",
    "peak": -5.3,
    "lead": 0.0002,
    "below300": 0.001,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.031,
    "clicks": 0,
    "tracker": {
      "frames": 26,
      "heard": 0,
      "midis": []
    }
  },
  "fx.chime.beat": {
    "path": "fx/drill/chime-beat.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "drill_sounds@chime-beat",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 25935,
    "sha256": "45e36528526e89058ad8e52e2c3452489351bf3910ff2542a4e1358d9dfe0aca",
    "seconds": 2.0253,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -4.0,
    "lead": 0.0007,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.3388,
    "clicks": 0
  },
  "fx.chime.caught": {
    "path": "fx/drill/chime-caught.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "drill_sounds@chime-caught",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 23855,
    "sha256": "cef05cedf49eccd6303a40efdc8761adefa8522ae1c1fcb4a717810648cbf18d",
    "seconds": 1.8547,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -6.9,
    "lead": 0.0002,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.1271,
    "clicks": 0
  },
  "fx.chime.take": {
    "path": "fx/drill/chime-take.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "drill_sounds@chime-take",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 24635,
    "sha256": "eab7a4dfe60fbd74a0479bc197194b73359cc58e24284fd0830bc888e92a42b1",
    "seconds": 1.9187,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -6.9,
    "lead": 0.0004,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.2665,
    "clicks": 0
  },
  "fx.combo.1": {
    "path": "fx/drill/combo-1.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "drill_sounds@combo-1",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 19695,
    "sha256": "2b3f29215ab0c1e9762614c629af54396541b7a108bcb1ae014eda0f51cf4596",
    "seconds": 1.5133,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -2.6,
    "lead": 0.0011,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.1127,
    "clicks": 0
  },
  "fx.combo.2": {
    "path": "fx/drill/combo-2.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "drill_sounds@combo-2",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 20995,
    "sha256": "c8d6db9267679273b463c264336c90f398d27420a43723f05b5831bceca892b6",
    "seconds": 1.62,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -5.0,
    "lead": 0.001,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.1128,
    "clicks": 0
  },
  "fx.combo.3": {
    "path": "fx/drill/combo-3.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "drill_sounds@combo-3",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 22342,
    "sha256": "7cb8412c2ad5c99e7ee0f64d5eb7d7bded45a9bc7dbaecc6f3f1082f81395676",
    "seconds": 1.7267,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -5.8,
    "lead": 0.001,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.3309,
    "clicks": 0
  },
  "fx.combo.4": {
    "path": "fx/drill/combo-4.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "drill_sounds@combo-4",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 23855,
    "sha256": "9806f46725932be785596704c19456fe15f91c059f596b1253658b80178f0aa9",
    "seconds": 1.8547,
    "channels": 1,
    "lufs": -16.1,
    "measure": "M",
    "peak": -5.0,
    "lead": 0.001,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.3342,
    "clicks": 0
  },
  "fx.place.bookterrace.hit": {
    "path": "fx/seven/bookterrace-hit.m4a",
    "family": "fx_knock",
    "kind": "sound",
    "piece": "seven_more@bookterrace-hit",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 11115,
    "sha256": "6591d3a40c307e11eb0abc13cf06c28b352aa47487dd22e255eba9349199f683",
    "seconds": 0.8093,
    "channels": 1,
    "lufs": -6.1,
    "measure": "TP",
    "peak": -6.1,
    "lead": 0.0002,
    "below300": 0.117,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.1628,
    "clicks": 0
  },
  "fx.place.bookterrace.miss": {
    "path": "fx/seven/bookterrace-miss.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "seven_more@bookterrace-miss",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 15015,
    "sha256": "fa49f6533ea8164bdebb011ad7e06b2f651be20f4d45dd5d7ed1d289ab0481d9",
    "seconds": 1.1293,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -10.6,
    "lead": 0.0001,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.3897,
    "clicks": 0
  },
  "fx.place.camping.hit": {
    "path": "fx/camping/hit.m4a",
    "family": "fx_knock",
    "kind": "sound",
    "piece": "camping_fire@hit",
    "version": 1,
    "libraries": [
      "freesound-414767"
    ],
    "bytes": 12415,
    "sha256": "474bc8f65946b9a2b4588a7bf56890fbbcf0fc6d5757706833b01bcaf1abb6ed",
    "seconds": 0.916,
    "channels": 1,
    "lufs": -6.5,
    "measure": "TP",
    "peak": -6.5,
    "lead": 0.0011,
    "below300": 0.002,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.2865,
    "clicks": 0
  },
  "fx.place.dyeriver.hit": {
    "path": "fx/five/dyeriver-hit.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "five_taps@dyeriver-hit",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 17875,
    "sha256": "f76fb33fca30b871017f4f4dcb45f9d49b5e598f41850c05a0f5d36b03102052",
    "seconds": 1.364,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -2.4,
    "lead": 0.0011,
    "below300": 0.001,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0296,
    "clicks": 0
  },
  "fx.place.dyeriver.miss": {
    "path": "fx/five/dyeriver-miss.m4a",
    "family": "fx_knock",
    "kind": "sound",
    "piece": "five_taps@dyeriver-miss",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 10595,
    "sha256": "48fad091b5803ac0677b4773d2a718015a01b7b0027ee7f1a20c0e36babe5b72",
    "seconds": 0.7667,
    "channels": 1,
    "lufs": -5.9,
    "measure": "TP",
    "peak": -5.9,
    "lead": 0.0005,
    "below300": 0.07,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0066,
    "clicks": 0
  },
  "fx.place.harbourmarket.hit": {
    "path": "fx/seven/harbourmarket-hit.m4a",
    "family": "fx_knock",
    "kind": "sound",
    "piece": "seven_more@harbourmarket-hit",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 13455,
    "sha256": "d6ca156932760ccd65a08d25ee139521e357fd45096b4b0111d411155c01f965",
    "seconds": 1.0013,
    "channels": 1,
    "lufs": -5.9,
    "measure": "TP",
    "peak": -5.9,
    "lead": 0.0002,
    "below300": 0.06,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.2827,
    "clicks": 0
  },
  "fx.place.harbourmarket.miss": {
    "path": "fx/seven/harbourmarket-miss.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "seven_more@harbourmarket-miss",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 24895,
    "sha256": "167be2223d6b8c6f2a2775a367e082629bd850c9fabfdb3b7010e21b01a54872",
    "seconds": 1.94,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -7.2,
    "lead": 0.0009,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.3259,
    "clicks": 0
  },
  "fx.place.jungle.hit": {
    "path": "fx/jungle/chirp.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "jungle_taps@chirp",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 11375,
    "sha256": "7910f39dc0905ab86c75f08aa616134013779f6d22183ac8cbde5290d2a3fe58",
    "seconds": 0.8307,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -6.4,
    "lead": 0.0009,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0425,
    "clicks": 0
  },
  "fx.place.jungle.miss": {
    "path": "fx/jungle/hoot.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "jungle_voices@hoot",
    "version": 1,
    "libraries": [
      "designer-voice"
    ],
    "bytes": 6175,
    "sha256": "dc40a0c38ed8565bf632f63a2474bec5158b6f05c2ae98ecc94d83bd7a2d70b8",
    "seconds": 0.404,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -5.6,
    "lead": 0.0015,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0673,
    "clicks": 0
  },
  "fx.place.kitevalley.hit": {
    "path": "fx/seven/kitevalley-hit.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "seven_more@kitevalley-hit",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 12935,
    "sha256": "f13716bca5546d543cc7e6f6f89c2ed9736b16b0f2a02375a0d8d49ee52c587b",
    "seconds": 0.9587,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -1.5,
    "lead": 0.0011,
    "below300": 0.024,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.1757,
    "clicks": 0
  },
  "fx.place.kitevalley.miss": {
    "path": "fx/seven/kitevalley-miss.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "seven_more@kitevalley-miss",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 11635,
    "sha256": "0cba4b932a891247e867d20c8a0c355dcff0a6da71e1ad2ee108e5b79b4e6c0e",
    "seconds": 0.852,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -6.9,
    "lead": 0.0002,
    "below300": 0.03,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.1681,
    "clicks": 0
  },
  "fx.place.lighthouse.hit": {
    "path": "fx/five/lighthouse-hit.m4a",
    "family": "fx_knock",
    "kind": "sound",
    "piece": "five_taps@lighthouse-hit",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 24635,
    "sha256": "314126d48cd001bd381b5aa14a858f60856be89e760a4e106a103a4be27871ba",
    "seconds": 1.9187,
    "channels": 1,
    "lufs": -6.2,
    "measure": "TP",
    "peak": -6.2,
    "lead": 0.0001,
    "below300": 0.002,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.1508,
    "clicks": 0
  },
  "fx.place.lighthouse.miss": {
    "path": "fx/five/lighthouse-miss.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "five_taps@lighthouse-miss",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 15535,
    "sha256": "044720646eeef8bc1e80375b1f9d6226d212b3ecb48c3665f33b1f5c78c52dde",
    "seconds": 1.172,
    "channels": 1,
    "lufs": -16.1,
    "measure": "M",
    "peak": -3.9,
    "lead": 0.0009,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.1387,
    "clicks": 0
  },
  "fx.place.moonhill.hit": {
    "path": "fx/five/moonhill-hit.m4a",
    "family": "fx_knock",
    "kind": "sound",
    "piece": "five_taps@moonhill-hit",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 11635,
    "sha256": "a5f5c73f95e72685658e2e565d8aad3a3972b63ee817fe1427b3803f1a2f0e74",
    "seconds": 0.852,
    "channels": 1,
    "lufs": -6.1,
    "measure": "TP",
    "peak": -6.1,
    "lead": 0.0001,
    "below300": 0.013,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0037,
    "clicks": 0
  },
  "fx.place.moonhill.miss": {
    "path": "fx/five/moonhill-miss.m4a",
    "family": "fx_knock",
    "kind": "sound",
    "piece": "five_taps@moonhill-miss",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 9555,
    "sha256": "bba6294d20ab9a8383dcaeb5065fab871ec2e8f75410877eeaf41ebc35c0bb12",
    "seconds": 0.6813,
    "channels": 1,
    "lufs": -6.0,
    "measure": "TP",
    "peak": -6.0,
    "lead": 0.0002,
    "below300": 0.024,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.005,
    "clicks": 0
  },
  "fx.place.onsen.hit": {
    "path": "fx/onsen/hit.m4a",
    "family": "fx_knock",
    "kind": "sound",
    "piece": "onsen_taps@hit",
    "version": 1,
    "libraries": [
      "freesound-771257"
    ],
    "bytes": 4095,
    "sha256": "b515fa80db4740958d675985321de1efe46477d669d8771ac2a7e3d035d2dbc4",
    "seconds": 0.2333,
    "channels": 1,
    "lufs": -6.2,
    "measure": "TP",
    "peak": -6.2,
    "lead": 0.003,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0244,
    "clicks": 0
  },
  "fx.place.onsen.miss": {
    "path": "fx/onsen/miss.m4a",
    "family": "fx_knock",
    "kind": "sound",
    "piece": "onsen_taps@miss",
    "version": 1,
    "libraries": [
      "freesound-771257"
    ],
    "bytes": 4355,
    "sha256": "07a249c92d63c5cc5c6152c5d6b0b5afff785838e07bd9c94837cb91b24caed9",
    "seconds": 0.2547,
    "channels": 1,
    "lufs": -6.1,
    "measure": "TP",
    "peak": -6.1,
    "lead": 0.003,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0153,
    "clicks": 0
  },
  "fx.place.rainyeaves.hit": {
    "path": "fx/seven/rainyeaves-hit.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "seven_more@rainyeaves-hit",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 20735,
    "sha256": "d7d1980c31e988cf0adc958fcd9db6125404387e7fb2807d6bd7d029eb5a627b",
    "seconds": 1.5987,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -3.0,
    "lead": 0.0005,
    "below300": 0.001,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0123,
    "clicks": 0
  },
  "fx.place.rainyeaves.miss": {
    "path": "fx/seven/rainyeaves-miss.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "seven_more@rainyeaves-miss",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 11375,
    "sha256": "a03ae2d31ba12bdb1d1df9fdad1dbaca5ea2355d1ea3d7f671246c6f875b2876",
    "seconds": 0.8307,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -5.9,
    "lead": 0.0018,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0855,
    "clicks": 0
  },
  "fx.place.sakurabridge.hit": {
    "path": "fx/five/sakurabridge-hit.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "five_taps@sakurabridge-hit",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 13195,
    "sha256": "ae5daf0bf172799db89579f41e8996bbd0ac1f3fcaa4a02301cda613e7a37a24",
    "seconds": 0.98,
    "channels": 1,
    "lufs": -16.1,
    "measure": "M",
    "peak": -1.9,
    "lead": 0.0008,
    "below300": 0.045,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0039,
    "clicks": 0
  },
  "fx.place.sakurabridge.miss": {
    "path": "fx/five/sakurabridge-miss.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "five_taps@sakurabridge-miss",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 14755,
    "sha256": "20f6fe82d7c98ce0ad2e117cc9249939e252c507cb9bb6721dc1db5b42c5c849",
    "seconds": 1.108,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -2.8,
    "lead": 0.0003,
    "below300": 0.001,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0029,
    "clicks": 0
  },
  "fx.place.shrine.hit": {
    "path": "fx/seven/shrine-hit.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "seven_more@shrine-hit",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 30355,
    "sha256": "c3ae6bbbbfff797f87e4ae1682464e1339b800d3e6575e205c7f780d99d5f25a",
    "seconds": 2.388,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -6.2,
    "lead": 0.0001,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0364,
    "clicks": 0
  },
  "fx.place.shrine.miss": {
    "path": "fx/seven/shrine-miss.m4a",
    "family": "fx_knock",
    "kind": "sound",
    "piece": "seven_more@shrine-miss",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 15015,
    "sha256": "83ad50ff32944846dcd6d7c43c82adc4d3e1f23e813b0b7dbb6d1e43a52926ad",
    "seconds": 1.1293,
    "channels": 1,
    "lufs": -5.7,
    "measure": "TP",
    "peak": -5.7,
    "lead": 0.0003,
    "below300": 0.02,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.2034,
    "clicks": 0
  },
  "fx.place.station.hit": {
    "path": "fx/station/hit.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "station_taps@hit",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 21515,
    "sha256": "1cb6c798aba5db17d8b392fee4a290e467fdf8782d44459cd8c9ae0c1b6463c0",
    "seconds": 1.6627,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -10.4,
    "lead": 0.0004,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0137,
    "clicks": 0
  },
  "fx.place.station.miss": {
    "path": "fx/station/miss.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "station_taps@miss",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 13195,
    "sha256": "b3040506a11492faf4da8b183a3c810ed3b3b38967ec8ee580f41eb9f46c5534",
    "seconds": 0.98,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -4.2,
    "lead": 0.0002,
    "below300": 0.023,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0625,
    "clicks": 0
  },
  "fx.place.sunflower.hit": {
    "path": "fx/seven/sunflower-hit.m4a",
    "family": "fx_knock",
    "kind": "sound",
    "piece": "seven_more@sunflower-hit",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 13455,
    "sha256": "458f01eaf0ddc04c1e602b87b0d316ea49d61daa7c5f9342d55b6fd1ee58b1c5",
    "seconds": 1.0013,
    "channels": 1,
    "lufs": -6.0,
    "measure": "TP",
    "peak": -6.0,
    "lead": 0.0005,
    "below300": 0.333,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.1289,
    "clicks": 0
  },
  "fx.place.sunflower.miss": {
    "path": "fx/seven/sunflower-miss.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "seven_more@sunflower-miss",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 13195,
    "sha256": "edb793a84f565d7a88eab005fd3334e404dd749e93c167776541f0509dd74a7e",
    "seconds": 0.98,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -7.0,
    "lead": 0.0018,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.1035,
    "clicks": 0
  },
  "fx.place.teaterrace.hit": {
    "path": "fx/seven/teaterrace-hit.m4a",
    "family": "fx_knock",
    "kind": "sound",
    "piece": "seven_more@teaterrace-hit",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 16575,
    "sha256": "95aaab41ddfadbd4755083059b05fdc73e32707c2e7cc5ae0808bea1069e5d0c",
    "seconds": 1.2573,
    "channels": 1,
    "lufs": -6.1,
    "measure": "TP",
    "peak": -6.1,
    "lead": 0.0002,
    "below300": 0.41,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0154,
    "clicks": 0
  },
  "fx.place.teaterrace.miss": {
    "path": "fx/seven/teaterrace-miss.m4a",
    "family": "fx_knock",
    "kind": "sound",
    "piece": "seven_more@teaterrace-miss",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 10075,
    "sha256": "6f0774512c342b8b3f9f200ef1f7d12aceb8f7f1c1023b153330937cbf113b3e",
    "seconds": 0.724,
    "channels": 1,
    "lufs": -6.1,
    "measure": "TP",
    "peak": -6.1,
    "lead": 0.0002,
    "below300": 0.223,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.1594,
    "clicks": 0
  },
  "fx.place.woolhill.hit": {
    "path": "fx/five/woolhill-hit.m4a",
    "family": "fx_knock",
    "kind": "sound",
    "piece": "five_taps@woolhill-hit",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 12415,
    "sha256": "c0aaf008fa5f1823fcda49604854f5f8bc7027a2770d3b771799345c6d87a14d",
    "seconds": 0.916,
    "channels": 1,
    "lufs": -6.0,
    "measure": "TP",
    "peak": -6.0,
    "lead": 0.0019,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0062,
    "clicks": 0
  },
  "fx.place.woolhill.miss": {
    "path": "fx/five/woolhill-miss.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "five_taps@woolhill-miss",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 17355,
    "sha256": "54601582643df7f00ae698fc04950b56272be42f3f7c11a782f22896f299e991",
    "seconds": 1.3213,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -6.1,
    "lead": 0.0004,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.1123,
    "clicks": 0
  },
  "fx.tap.acorn": {
    "path": "fx/jungle/acorn.m4a",
    "family": "fx_knock",
    "kind": "sound",
    "piece": "jungle_taps@acorn",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 9555,
    "sha256": "5e192cb2ef8c7ff80214985502c64be853978039294338528e7cb13e9d430702",
    "seconds": 0.6813,
    "channels": 1,
    "lufs": -6.1,
    "measure": "TP",
    "peak": -6.1,
    "lead": 0.0003,
    "below300": 0.333,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0152,
    "clicks": 0
  },
  "fx.tap.ayu": {
    "path": "fx/five/ayu.m4a",
    "family": "fx_knock",
    "kind": "sound",
    "piece": "five_taps@ayu",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 21255,
    "sha256": "b02c6e62bbb7336edc72b8939bab693a8349611a5a9d5e36d1c42381bd5bab2e",
    "seconds": 1.6413,
    "channels": 1,
    "lufs": -6.5,
    "measure": "TP",
    "peak": -6.5,
    "lead": 0.002,
    "below300": 0.006,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.6217,
    "clicks": 0
  },
  "fx.tap.beacon": {
    "path": "fx/five/beacon.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "five_taps@beacon",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 25415,
    "sha256": "5413521dc649b30e9e2d44eea6ca3012daf40dd3adb09e6ebe467e434c00a027",
    "seconds": 1.9827,
    "channels": 1,
    "lufs": -16.1,
    "measure": "M",
    "peak": -2.4,
    "lead": 0.0001,
    "below300": 0.001,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0008,
    "clicks": 0
  },
  "fx.tap.bird-1": {
    "path": "fx/jungle/bird-1.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "jungle_taps@bird-1",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 15344,
    "sha256": "d7026a0ca4d329eb866b5f2478759e821e87731012f0ff466988d0aac7aa41cc",
    "seconds": 1.1507,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -10.6,
    "lead": 0.0009,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.3863,
    "clicks": 0
  },
  "fx.tap.bird-2": {
    "path": "fx/jungle/bird-2.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "jungle_taps@bird-2",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 16055,
    "sha256": "c1c3d756e139700eb0c113ea7eb91eed50881a1429367604e7f1f3a9515dbe9c",
    "seconds": 1.2147,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -10.9,
    "lead": 0.0009,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.5353,
    "clicks": 0
  },
  "fx.tap.bird-3": {
    "path": "fx/jungle/bird-3.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "jungle_taps@bird-3",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 15795,
    "sha256": "b1f00df762a90d0702cbb08a1065f1e4e5792320ea25a8b25db3d972b304d51d",
    "seconds": 1.1933,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -10.5,
    "lead": 0.0006,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.4102,
    "clicks": 0
  },
  "fx.tap.boat": {
    "path": "fx/five/boat.m4a",
    "family": "fx_knock",
    "kind": "sound",
    "piece": "five_taps@boat",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 25415,
    "sha256": "b8d487a06aac84a8200b36d1a3a3a9506e502f9dfad0db451dc32711291d1557",
    "seconds": 1.9827,
    "channels": 1,
    "lufs": -6.3,
    "measure": "TP",
    "peak": -6.3,
    "lead": 0.0004,
    "below300": 0.009,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0033,
    "clicks": 0
  },
  "fx.tap.bottle": {
    "path": "fx/seven/bottle.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "seven_taps@bottle",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 22815,
    "sha256": "9729ddbe56a84a0db9ba1a73a0f6abca7cea135afdca8f7f8ff5105e7613c80f",
    "seconds": 1.7693,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -5.9,
    "lead": 0.0001,
    "below300": 0.001,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.3281,
    "clicks": 0
  },
  "fx.tap.buoy": {
    "path": "fx/five/buoy.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "five_taps@buoy",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 26455,
    "sha256": "bade7f8be07a8c3349c2c742c445e2629a7adadcdb8705fa5cd563258937d8d7",
    "seconds": 2.068,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -2.8,
    "lead": 0.0001,
    "below300": 0.001,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.4203,
    "clicks": 0
  },
  "fx.tap.can": {
    "path": "fx/seven/can.m4a",
    "family": "fx_knock",
    "kind": "sound",
    "piece": "seven_taps@can",
    "version": 1,
    "libraries": [
      "vcsl",
      "freesound-771257"
    ],
    "bytes": 22035,
    "sha256": "aa1b05f568539572fecbae39ac4a29db7312306f90b6e9b2e80e7734a6b399a7",
    "seconds": 1.7053,
    "channels": 1,
    "lufs": -6.0,
    "measure": "TP",
    "peak": -6.0,
    "lead": 0.0003,
    "below300": 0.36,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.2559,
    "clicks": 0
  },
  "fx.tap.carriage": {
    "path": "fx/station/carriage.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "station_taps@carriage",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 30615,
    "sha256": "d3fc805f8a867e7832359da55d9dcfecbef9be9baed722c167f78f671bef773d",
    "seconds": 2.4093,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -4.7,
    "lead": 0.0005,
    "below300": 0.122,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.4246,
    "clicks": 0
  },
  "fx.tap.cat": {
    "path": "fx/onsen/cat.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "onsen_taps@cat",
    "version": 1,
    "libraries": [
      "freesound-262311"
    ],
    "bytes": 6435,
    "sha256": "40deed45abde406ddb3cf1768c89425573fcd65daaddfb382c51f08ddfde0123",
    "seconds": 0.4253,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -3.9,
    "lead": 0.0023,
    "below300": 0.007,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.1834,
    "clicks": 0
  },
  "fx.tap.cat@jungle": {
    "path": "fx/jungle/cat.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "jungle_voices@cat",
    "version": 1,
    "libraries": [
      "freesound-714179"
    ],
    "bytes": 12155,
    "sha256": "36559d5402781761bb0af6e9e0e48e02c5f58aafd25241b14c9835be65a1ed63",
    "seconds": 0.8947,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -7.7,
    "lead": 0.0017,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.2592,
    "clicks": 0
  },
  "fx.tap.chime": {
    "path": "fx/station/chime.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "station_taps@chime",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 31738,
    "sha256": "64f1ee8f6eccc8a2e1c1e9b699160a7219d340cfc6e406165a8fdc57f0c1f954",
    "seconds": 2.4947,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -5.9,
    "lead": 0.0001,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.492,
    "clicks": 0
  },
  "fx.tap.clock": {
    "path": "fx/station/clock.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "station_taps@clock",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 39715,
    "sha256": "ba9e8ac11d6ec8f76fd082f039c62cd72bc5ec7f1c8d8fe550c66a20e36e5d83",
    "seconds": 3.156,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -6.7,
    "lead": 0.0019,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.1612,
    "clicks": 0
  },
  "fx.tap.crab": {
    "path": "fx/five/crab.m4a",
    "family": "fx_knock",
    "kind": "sound",
    "piece": "five_taps@crab",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 17095,
    "sha256": "a9a15de5d53be3bb9b5b100bede20aab5e38b9b6723a5c769186b571af0ba1e8",
    "seconds": 1.3,
    "channels": 1,
    "lufs": -6.2,
    "measure": "TP",
    "peak": -6.2,
    "lead": 0.001,
    "below300": 0.03,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.124,
    "clicks": 0
  },
  "fx.tap.crane": {
    "path": "fx/seven/crane.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "seven_more@crane",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 12675,
    "sha256": "f9d7af64687d2ca4e3a7ad497f82de943285c4d7c8c79632b0521ac001d5f1a1",
    "seconds": 0.9373,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -6.2,
    "lead": 0.0003,
    "below300": 0.002,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.1041,
    "clicks": 0
  },
  "fx.tap.dango": {
    "path": "fx/seven/dango.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "seven_more@dango",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 14495,
    "sha256": "f012e5ab035d7d78b271d552002393c008d6048e50234f188a13a69f8ddc5dba",
    "seconds": 1.0867,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -4.2,
    "lead": 0.0018,
    "below300": 0.001,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.1895,
    "clicks": 0
  },
  "fx.tap.dunk": {
    "path": "fx/onsen/dunk.m4a",
    "family": "fx_knock",
    "kind": "sound",
    "piece": "onsen_taps@dunk",
    "version": 1,
    "libraries": [
      "freesound-771257"
    ],
    "bytes": 5395,
    "sha256": "09ac5adbdb7746727eefd3ddb3b433f1e1c0d5b48ecf617eb86f6509687d391b",
    "seconds": 0.34,
    "channels": 1,
    "lufs": -6.0,
    "measure": "TP",
    "peak": -6.0,
    "lead": 0.003,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0075,
    "clicks": 0
  },
  "fx.tap.dyepot": {
    "path": "fx/five/dyepot.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "five_taps@dyepot",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 20475,
    "sha256": "a0b1b1e22f5ad44dd67a5576bd350aefb2c098ba3a03e47329621b6cac57c78e",
    "seconds": 1.5773,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -4.4,
    "lead": 0.0008,
    "below300": 0.001,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.7451,
    "clicks": 0
  },
  "fx.tap.egg": {
    "path": "fx/onsen/egg.m4a",
    "family": "fx_knock",
    "kind": "sound",
    "piece": "seven_more@egg",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 14235,
    "sha256": "96bb6b4745a2c439ad62b776d7b29f92946f4542b9cf9717535aff772e9c9923",
    "seconds": 1.0653,
    "channels": 1,
    "lufs": -6.1,
    "measure": "TP",
    "peak": -6.1,
    "lead": 0.0021,
    "below300": 0.019,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.1022,
    "clicks": 0
  },
  "fx.tap.ekiben": {
    "path": "fx/station/ekiben.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "station_taps@ekiben",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 15535,
    "sha256": "4ae14073050968123c62c53328b6ee92ad09732508f24cd92d76e49f6a0c0184",
    "seconds": 1.172,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -4.5,
    "lead": 0.0003,
    "below300": 0.131,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.3442,
    "clicks": 0
  },
  "fx.tap.ema": {
    "path": "fx/seven/ema.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "seven_taps@ema",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 23855,
    "sha256": "b613cf13289d60bacd8c52f72710f916b0b1ea5defe7de6923ea7ed8c67e16bf",
    "seconds": 1.8547,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -2.2,
    "lead": 0.0011,
    "below300": 0.001,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.2624,
    "clicks": 0
  },
  "fx.tap.ewe": {
    "path": "fx/five/ewe.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "five_taps@ewe",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 16575,
    "sha256": "63ecedbc066ea8a641ad4f64767ec1d4784e77ebf016271247d4d02fdc10d11f",
    "seconds": 1.2573,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -7.7,
    "lead": 0.0009,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.087,
    "clicks": 0
  },
  "fx.tap.fire": {
    "path": "fx/camping/fire.m4a",
    "family": "fx_knock",
    "kind": "sound",
    "piece": "camping_fire@fire",
    "version": 1,
    "libraries": [
      "freesound-475879",
      "freesound-414767"
    ],
    "bytes": 16055,
    "sha256": "7117cd1fc1d9c9925f25bc87be096680e5354770595e6ef94d330ecae79606c8",
    "seconds": 1.2147,
    "channels": 1,
    "lufs": -5.7,
    "measure": "TP",
    "peak": -5.7,
    "lead": 0.0027,
    "below300": 0.03,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.4401,
    "clicks": 0
  },
  "fx.tap.flock": {
    "path": "fx/five/flock.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "five_taps@flock",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 23075,
    "sha256": "f1dc8963b8a1a8f0cf5c3234f681677ba6e7f8d09fc771d6a78c3cae5277931c",
    "seconds": 1.7907,
    "channels": 1,
    "lufs": -16.1,
    "measure": "M",
    "peak": -3.8,
    "lead": 0.0005,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0081,
    "clicks": 0
  },
  "fx.tap.fox": {
    "path": "fx/seven/fox.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "seven_taps@fox",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 22035,
    "sha256": "8422398832b99557836a2b29d797ec66ed2320261dfe4fa3a756cee2685b7663",
    "seconds": 1.7053,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -4.7,
    "lead": 0.0006,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.1044,
    "clicks": 0
  },
  "fx.tap.foxmask": {
    "path": "fx/seven/foxmask.m4a",
    "family": "fx_knock",
    "kind": "sound",
    "piece": "seven_more@foxmask",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 12675,
    "sha256": "d1a9087d125cb2427e1d2c5da1947f527791ce938eba05d67913745072c77df4",
    "seconds": 0.9373,
    "channels": 1,
    "lufs": -5.9,
    "measure": "TP",
    "peak": -5.9,
    "lead": 0.0003,
    "below300": 0.405,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0861,
    "clicks": 0
  },
  "fx.tap.frog": {
    "path": "fx/seven/frog.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "seven_taps@frog",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 15275,
    "sha256": "987d81d72f154ae1e896d43b97a877111605815f2b80c28f0bfeea3ae0843afd",
    "seconds": 1.1507,
    "channels": 1,
    "lufs": -15.9,
    "measure": "M",
    "peak": -3.1,
    "lead": 0.0005,
    "below300": 0.026,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0987,
    "clicks": 0
  },
  "fx.tap.ginkgo": {
    "path": "fx/seven/ginkgo.m4a",
    "family": "fx_knock",
    "kind": "sound",
    "piece": "seven_circled@ginkgo",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 26455,
    "sha256": "b539ded1aa934a1534f47313004c95f134258a1b0e12885fa73889072e1be373",
    "seconds": 2.068,
    "channels": 1,
    "lufs": -5.6,
    "measure": "TP",
    "peak": -5.6,
    "lead": 0.0002,
    "below300": 0.015,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.031,
    "clicks": 0
  },
  "fx.tap.glassfloat": {
    "path": "fx/five/glassfloat.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "five_taps@glassfloat",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 23595,
    "sha256": "795dbedd0ea5c12bd9d3d41a1d10e48bbb3e8c554fd988fcae4ab11e5c0422a2",
    "seconds": 1.8333,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -2.4,
    "lead": 0.0006,
    "below300": 0.004,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0014,
    "clicks": 0
  },
  "fx.tap.haybale": {
    "path": "fx/five/haybale.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "five_taps@haybale",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 22815,
    "sha256": "c4a2d823498541864486edb23d82cd61148516784be0d6bafb6e105666dbf54e",
    "seconds": 1.7693,
    "channels": 1,
    "lufs": -16.1,
    "measure": "M",
    "peak": -2.9,
    "lead": 0.0004,
    "below300": 0.004,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.2434,
    "clicks": 0
  },
  "fx.tap.heart": {
    "path": "fx/jungle/heart.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "jungle_taps@heart",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 22035,
    "sha256": "f1d74350fcb8721ddafb77ae8dada0960f7a0295bab4eb1c6994bbed431878c9",
    "seconds": 1.7053,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -8.1,
    "lead": 0.0003,
    "below300": 0.01,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.1988,
    "clicks": 0
  },
  "fx.tap.hedgehog": {
    "path": "fx/seven/hedgehog.m4a",
    "family": "fx_knock",
    "kind": "sound",
    "piece": "seven_taps@hedgehog",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 15795,
    "sha256": "3bab9a588a74f427e0921abee492361d1ba06ce7057dd2e924fc35fcf778c600",
    "seconds": 1.1933,
    "channels": 1,
    "lufs": -6.0,
    "measure": "TP",
    "peak": -6.0,
    "lead": 0.0004,
    "below300": 0.017,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.4626,
    "clicks": 0
  },
  "fx.tap.judge": {
    "path": "fx/onsen/judge.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "onsen_taps@judge",
    "version": 1,
    "libraries": [
      "vcsl",
      "designer-voice"
    ],
    "bytes": 13715,
    "sha256": "64b89261ba55dc4b60711df2c47a27bf166d55e59cd01c6bfe582d94b66c295a",
    "seconds": 1.0227,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -6.5,
    "lead": 0.002,
    "below300": 0.704,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.255,
    "clicks": 0
  },
  "fx.tap.kakei": {
    "path": "fx/seven/kakei.m4a",
    "family": "fx_knock",
    "kind": "sound",
    "piece": "seven_circled@kakei",
    "version": 1,
    "libraries": [
      "vcsl",
      "freesound-771257"
    ],
    "bytes": 17355,
    "sha256": "d5fbda47dc4dd9431e35e148812d9ffa2fabe2e31e2c1dd1513dc40b95623cda",
    "seconds": 1.3213,
    "channels": 1,
    "lufs": -5.9,
    "measure": "TP",
    "peak": -5.9,
    "lead": 0.0018,
    "below300": 0.146,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0104,
    "clicks": 0
  },
  "fx.tap.kettle": {
    "path": "fx/seven/kettle.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "seven_taps@kettle",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 22035,
    "sha256": "8a359f6a5ad81839ba1fde4fdd7473fcbc78f314bd4142c754805942003de0e0",
    "seconds": 1.7053,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -1.5,
    "lead": 0.0003,
    "below300": 0.171,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0122,
    "clicks": 0
  },
  "fx.tap.kite-flower": {
    "path": "fx/seven/kite-flower.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "seven_circled@kite-flower",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 20215,
    "sha256": "fdcfbce7b27d822b0168ca1d45cf8c320b43488bda4c6dd005a70cda2e0edb46",
    "seconds": 1.556,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -5.2,
    "lead": 0.0002,
    "below300": 0.021,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0691,
    "clicks": 0
  },
  "fx.tap.kite-wave": {
    "path": "fx/seven/kite-wave.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "seven_circled@kite-wave",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 16055,
    "sha256": "7c311ca219d6876e5c45301ec5be9a0f8414c4c8c5839a95140a52b516ef5edd",
    "seconds": 1.2147,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -9.1,
    "lead": 0.0002,
    "below300": 0.003,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.164,
    "clicks": 0
  },
  "fx.tap.koinobori": {
    "path": "fx/seven/koinobori.m4a",
    "family": "fx_knock",
    "kind": "sound",
    "piece": "seven_circled@koinobori",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 19695,
    "sha256": "f9db3871efa2dd2838e4017de8b9979e6b07a1ca8fe0c084f0bb573b637d2fa5",
    "seconds": 1.5133,
    "channels": 1,
    "lufs": -6.5,
    "measure": "TP",
    "peak": -6.5,
    "lead": 0.0002,
    "below300": 0.018,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.2194,
    "clicks": 0
  },
  "fx.tap.kusari": {
    "path": "fx/seven/kusari.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "seven_circled@kusari",
    "version": 1,
    "libraries": [
      "vcsl",
      "freesound-771257"
    ],
    "bytes": 27235,
    "sha256": "00e8431ee76f1cd403a31df32e2f9b54384e72ed2a298d4b1c5c96ef516bc06c",
    "seconds": 2.132,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -4.7,
    "lead": 0.001,
    "below300": 0.003,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0059,
    "clicks": 0
  },
  "fx.tap.lamp": {
    "path": "fx/onsen/lamp.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "onsen_taps@lamp",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 23595,
    "sha256": "eef6ef9a967abbb86c533c28b0803a8ecdd1782295eb4ae62f9d0c8a8ea9fe42",
    "seconds": 1.8333,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -9.9,
    "lead": 0.0004,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0137,
    "clicks": 0
  },
  "fx.tap.lamp-book": {
    "path": "fx/seven/lamp-book.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "seven_more@lamp-book",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 22815,
    "sha256": "291305b54b5fe0122dfe3b6744b33861bd424269920a4b0e8613cacf8ae61b14",
    "seconds": 1.7693,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -6.6,
    "lead": 0.0018,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0104,
    "clicks": 0
  },
  "fx.tap.lamp-market": {
    "path": "fx/seven/lamp-market.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "seven_more@lamp-market",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 20546,
    "sha256": "10d6c518da2f3e385ecf901fadd75cc327654ab6fcdbe9b42a250abc8c9ea8ac",
    "seconds": 1.5773,
    "channels": 1,
    "lufs": -15.9,
    "measure": "M",
    "peak": -8.4,
    "lead": 0.001,
    "below300": 0.039,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0253,
    "clicks": 0
  },
  "fx.tap.lamp-shrine": {
    "path": "fx/seven/lamp-shrine.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "seven_circled@lamp-shrine",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 23335,
    "sha256": "5f23383197f39a1d986f99bd54821c4571a2f49c27edff524f1838a98bf7b257",
    "seconds": 1.812,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -8.3,
    "lead": 0.0004,
    "below300": 0.02,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.2564,
    "clicks": 0
  },
  "fx.tap.leaf": {
    "path": "fx/jungle/leaf.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "jungle_leaf",
    "version": 1,
    "libraries": [
      "freesound-437356"
    ],
    "bytes": 14495,
    "sha256": "b4a962b263c4e749bee58e19872598e18e5ea61ad5db66f9e17aaf1335096994",
    "seconds": 1.0867,
    "channels": 1,
    "lufs": -16.1,
    "measure": "M",
    "peak": -4.8,
    "lead": 0.0017,
    "below300": 0.001,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.2286,
    "clicks": 0
  },
  "fx.tap.lotusumbrella": {
    "path": "fx/seven/lotusumbrella.m4a",
    "family": "fx_knock",
    "kind": "sound",
    "piece": "seven_more@lotusumbrella",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 17875,
    "sha256": "37e210d0928f58a3537934acbbb5917959c94920e1f990d35a554347d67f4c76",
    "seconds": 1.364,
    "channels": 1,
    "lufs": -6.0,
    "measure": "TP",
    "peak": -6.0,
    "lead": 0.0016,
    "below300": 0.154,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.2203,
    "clicks": 0
  },
  "fx.tap.maple": {
    "path": "fx/seven/maple.m4a",
    "family": "fx_knock",
    "kind": "sound",
    "piece": "seven_circled@maple",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 26576,
    "sha256": "6f3aad8e6faa0625b92b0675a445c15e8069182469072d127fc7679afe7abcc8",
    "seconds": 2.068,
    "channels": 1,
    "lufs": -7.0,
    "measure": "TP",
    "peak": -7.0,
    "lead": 0.0002,
    "below300": 0.013,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0794,
    "clicks": 0
  },
  "fx.tap.minibook": {
    "path": "fx/seven/minibook.m4a",
    "family": "fx_knock",
    "kind": "sound",
    "piece": "seven_more@minibook",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 12675,
    "sha256": "6cec401fe370381865b6511bbc0b3c6203612f67937e2adad8577c0b66d5e835",
    "seconds": 0.9373,
    "channels": 1,
    "lufs": -6.1,
    "measure": "TP",
    "peak": -6.1,
    "lead": 0.0006,
    "below300": 0.355,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.1738,
    "clicks": 0
  },
  "fx.tap.minilantern": {
    "path": "fx/seven/minilantern.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "seven_more@minilantern",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 21515,
    "sha256": "7e774af806d9716b062d18a6344506a8fd8abae4084cb46b93794564155af0e2",
    "seconds": 1.6627,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -7.7,
    "lead": 0.0003,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0216,
    "clicks": 0
  },
  "fx.tap.minisunflower": {
    "path": "fx/seven/minisunflower.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "seven_more@minisunflower",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 19175,
    "sha256": "c9a7f72d8f54141516af507b1e08f11d865df9a0b3cbe391f27ff09de443af55",
    "seconds": 1.4707,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -6.3,
    "lead": 0.0024,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.151,
    "clicks": 0
  },
  "fx.tap.momonga": {
    "path": "fx/seven/momonga.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "seven_taps@momonga",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 26715,
    "sha256": "d902dacbe00b11d195c11177e97d3f9c143a7144ed140c307f554d451bef0011",
    "seconds": 2.0893,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -6.1,
    "lead": 0.0019,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.5322,
    "clicks": 0
  },
  "fx.tap.monkey": {
    "path": "fx/jungle/monkey.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "jungle_voices@monkey",
    "version": 1,
    "libraries": [
      "designer-voice"
    ],
    "bytes": 9295,
    "sha256": "4071582b33cc6090885683705c7afa9ddd0bb918b8722bfd3d1c2bfbf95d3275",
    "seconds": 0.66,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -6.5,
    "lead": 0.0027,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.3155,
    "clicks": 0
  },
  "fx.tap.moonpin": {
    "path": "fx/five/moonpin.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "five_taps@moonpin",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 25675,
    "sha256": "5d129f2ed30df0881bd15de41480a80352ef04e94d748ca07702a5b94cc205e0",
    "seconds": 2.004,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -5.5,
    "lead": 0.0001,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0565,
    "clicks": 0
  },
  "fx.tap.mortar": {
    "path": "fx/five/mortar.m4a",
    "family": "fx_knock",
    "kind": "sound",
    "piece": "five_taps@mortar",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 11375,
    "sha256": "d4cca2cc91efa5a5276e1378c41ef3996250d0309734dfe9ce4659b3956e88e7",
    "seconds": 0.8307,
    "channels": 1,
    "lufs": -5.8,
    "measure": "TP",
    "peak": -5.8,
    "lead": 0.0001,
    "below300": 0.019,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0044,
    "clicks": 0
  },
  "fx.tap.onsen-monkey": {
    "path": "fx/onsen/monkey.m4a",
    "family": "fx_knock",
    "kind": "sound",
    "piece": "onsen_new_taps@monkey",
    "version": 1,
    "libraries": [
      "vcsl",
      "freesound-771257"
    ],
    "bytes": 12155,
    "sha256": "d8fea3757a68826aa109d5b8e99b248465e556bdf496ec22e16a1cbef1ad79fa",
    "seconds": 0.8947,
    "channels": 1,
    "lufs": -6.0,
    "measure": "TP",
    "peak": -6.0,
    "lead": 0.003,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0175,
    "clicks": 0
  },
  "fx.tap.owl": {
    "path": "fx/seven/owl.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "seven_taps@owl",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 25415,
    "sha256": "27ad8160dd82c34fde95508a0d8f5ae7ac5b14d3bc81da0b76d21a454f8dbdc2",
    "seconds": 1.9827,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -9.8,
    "lead": 0.0001,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.723,
    "clicks": 0
  },
  "fx.tap.pinwheel": {
    "path": "fx/seven/pinwheel.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "seven_taps@pinwheel",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 23855,
    "sha256": "1660d1eacfb61af961a05043b5a859a575ded5a1cd5dad33431e0b0c151ed429",
    "seconds": 1.8547,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -2.1,
    "lead": 0.001,
    "below300": 0.009,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.2621,
    "clicks": 0
  },
  "fx.tap.postbox": {
    "path": "fx/station/postbox.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "station_taps@postbox",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 23335,
    "sha256": "96b68a1606359ee5a8552418b1833c63d535427f621241b3096c757ba13786b8",
    "seconds": 1.812,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -2.2,
    "lead": 0.003,
    "below300": 0.146,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.2791,
    "clicks": 0
  },
  "fx.tap.rabbit": {
    "path": "fx/five/rabbit.m4a",
    "family": "fx_knock",
    "kind": "sound",
    "piece": "five_taps@rabbit",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 14755,
    "sha256": "50d730a2a0683cb55c9b6dc6377846bdf778c651195d71a9c9574265835496f6",
    "seconds": 1.108,
    "channels": 1,
    "lufs": -6.1,
    "measure": "TP",
    "peak": -6.1,
    "lead": 0.0001,
    "below300": 0.074,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.3623,
    "clicks": 0
  },
  "fx.tap.rafts": {
    "path": "fx/five/rafts.m4a",
    "family": "fx_knock",
    "kind": "sound",
    "piece": "five_taps@rafts",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 23595,
    "sha256": "e5943e82f7c677ebb44d117ca24d9bd3d84e01c7d4ee069d5dca77e7a9a6f028",
    "seconds": 1.8333,
    "channels": 1,
    "lufs": -6.2,
    "measure": "TP",
    "peak": -6.2,
    "lead": 0.0003,
    "below300": 0.002,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.1426,
    "clicks": 0
  },
  "fx.tap.sakuramochi": {
    "path": "fx/five/sakuramochi.m4a",
    "family": "fx_knock",
    "kind": "sound",
    "piece": "five_taps@sakuramochi",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 13715,
    "sha256": "6f9a0d74bef24476b174cc5ca731eec193945f5ad7b87aa63a44db6395ae1743",
    "seconds": 1.0227,
    "channels": 1,
    "lufs": -6.2,
    "measure": "TP",
    "peak": -6.2,
    "lead": 0.0004,
    "below300": 0.002,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0016,
    "clicks": 0
  },
  "fx.tap.seagull": {
    "path": "fx/seven/seagull.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "seven_taps@seagull",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 24635,
    "sha256": "43f8133fa32d4ed3a96d105a38cd5a2575441ea001355b0ec54a628379610e70",
    "seconds": 1.9187,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -7.3,
    "lead": 0.0008,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0585,
    "clicks": 0
  },
  "fx.tap.seal": {
    "path": "fx/five/seal.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "five_taps@seal",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 23335,
    "sha256": "1ec526b7b9213651caa8476bc32822252ca29c88dadf823f3d8057f588cfd5f5",
    "seconds": 1.812,
    "channels": 1,
    "lufs": -16.1,
    "measure": "M",
    "peak": -1.9,
    "lead": 0.0004,
    "below300": 0.011,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.2572,
    "clicks": 0
  },
  "fx.tap.shamisen": {
    "path": "fx/five/shamisen.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "five_taps@shamisen",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 16315,
    "sha256": "47462b8770e85b8aeb4856681189799639d92677d822aabc4bbb3398f2bd80f1",
    "seconds": 1.236,
    "channels": 1,
    "lufs": -16.1,
    "measure": "M",
    "peak": -2.0,
    "lead": 0.0011,
    "below300": 0.068,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0527,
    "clicks": 0
  },
  "fx.tap.sheepbell": {
    "path": "fx/five/sheepbell.m4a",
    "family": "fx_knock",
    "kind": "sound",
    "piece": "five_taps@sheepbell",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 12695,
    "sha256": "1b934e2c369c95648fec9e30e85aff60e18c130d6af0c419ba8ef8c4262a1130",
    "seconds": 0.9373,
    "channels": 1,
    "lufs": -6.0,
    "measure": "TP",
    "peak": -6.0,
    "lead": 0.0019,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0062,
    "clicks": 0
  },
  "fx.tap.shiba": {
    "path": "fx/seven/shiba.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "seven_taps@shiba",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 14755,
    "sha256": "3615181c81aa745a7abd348f4ea80892aadfcc277defb64322be6c7d701757b1",
    "seconds": 1.108,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -5.7,
    "lead": 0.0003,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0284,
    "clicks": 0
  },
  "fx.tap.shishi": {
    "path": "fx/onsen/shishi.m4a",
    "family": "fx_knock",
    "kind": "sound",
    "piece": "onsen_new_taps@shishi",
    "version": 1,
    "libraries": [
      "vcsl",
      "freesound-771257"
    ],
    "bytes": 20269,
    "sha256": "9960ef7f90ba8aa60190d3116769142c4ece9de012293451e91ab756e7c071af",
    "seconds": 1.556,
    "channels": 1,
    "lufs": -6.1,
    "measure": "TP",
    "peak": -6.1,
    "lead": 0.003,
    "below300": 0.426,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.6165,
    "clicks": 0
  },
  "fx.tap.signal": {
    "path": "fx/station/signal.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "station_taps@signal",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 29575,
    "sha256": "ebb10337e330513673f508218dae191a61a43c2617248e07cab63fa248465a5b",
    "seconds": 2.324,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -3.1,
    "lead": 0.0018,
    "below300": 0.314,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.3669,
    "clicks": 0
  },
  "fx.tap.skein": {
    "path": "fx/five/skein.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "five_taps@skein",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 14755,
    "sha256": "dc3dae09f600bf3cbe63b23bf71e67db822061641205674e9fe5885b137c80ae",
    "seconds": 1.108,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -4.1,
    "lead": 0.0025,
    "below300": 0.001,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.1039,
    "clicks": 0
  },
  "fx.tap.snail": {
    "path": "fx/seven/snail.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "seven_taps@snail",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 26455,
    "sha256": "52b96d38c245fb7f81850ec7f4a3c98529f79e450319c9925a4b2c800274b660",
    "seconds": 2.068,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -7.7,
    "lead": 0.0009,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.4424,
    "clicks": 0
  },
  "fx.tap.steamer": {
    "path": "fx/seven/steamer.m4a",
    "family": "fx_knock",
    "kind": "sound",
    "piece": "seven_circled@steamer",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 16575,
    "sha256": "4ed01270601a35beb014a49a0455621e89de5e212fbbe3c0d0beaf43c20934c9",
    "seconds": 1.2573,
    "channels": 1,
    "lufs": -6.4,
    "measure": "TP",
    "peak": -6.4,
    "lead": 0.0008,
    "below300": 0.116,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.365,
    "clicks": 0
  },
  "fx.tap.sudare": {
    "path": "fx/five/sudare.m4a",
    "family": "fx_knock",
    "kind": "sound",
    "piece": "five_taps@sudare",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 22035,
    "sha256": "f5c0878f76fc73933d4d580a1ac3755c85083919a6a686000859bf0014a1754e",
    "seconds": 1.7053,
    "channels": 1,
    "lufs": -6.1,
    "measure": "TP",
    "peak": -6.1,
    "lead": 0.0001,
    "below300": 0.01,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.3511,
    "clicks": 0
  },
  "fx.tap.susuki": {
    "path": "fx/five/susuki.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "five_taps@susuki",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 22555,
    "sha256": "ffe6eb18366f77218bb627088831ab8a6a794c2354cf356fbfcc6eb8524454f8",
    "seconds": 1.748,
    "channels": 1,
    "lufs": -16.1,
    "measure": "M",
    "peak": -4.7,
    "lead": 0.0003,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.2454,
    "clicks": 0
  },
  "fx.tap.takoyaki": {
    "path": "fx/seven/takoyaki.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "seven_taps@takoyaki",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 15535,
    "sha256": "c238855b19ed71101f68d440c685cfb29ba31a320bbd619692d59efef8fcf4ea",
    "seconds": 1.172,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -2.3,
    "lead": 0.0002,
    "below300": 0.062,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.3673,
    "clicks": 0
  },
  "fx.tap.tanuki": {
    "path": "fx/seven/tanuki.m4a",
    "family": "fx_knock",
    "kind": "sound",
    "piece": "seven_taps@tanuki",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 22555,
    "sha256": "187c8eb4e5506c2d0ded02bad2356daa0408a2ab0d5d28320d2b9477672fd457",
    "seconds": 1.748,
    "channels": 1,
    "lufs": -6.0,
    "measure": "TP",
    "peak": -6.0,
    "lead": 0.0019,
    "below300": 0.439,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0099,
    "clicks": 0
  },
  "fx.tap.telescope": {
    "path": "fx/five/telescope.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "five_taps@telescope",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 25675,
    "sha256": "ef89da8e123dc6b97e6ee97ef4211308fce1bcced22a51068d1eb7389e4325af",
    "seconds": 2.004,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -2.2,
    "lead": 0.0005,
    "below300": 0.001,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.2404,
    "clicks": 0
  },
  "fx.tap.teru": {
    "path": "fx/seven/teru.m4a",
    "family": "fx_knock",
    "kind": "sound",
    "piece": "seven_circled@teru",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 16055,
    "sha256": "1497e330808c81701e81f7672089c549b9f641d8189402e6212ac0df5c9337d5",
    "seconds": 1.2147,
    "channels": 1,
    "lufs": -6.0,
    "measure": "TP",
    "peak": -6.0,
    "lead": 0.0002,
    "below300": 0.036,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.4027,
    "clicks": 0
  },
  "fx.tap.ticket": {
    "path": "fx/station/ticket.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "station_taps@ticket",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 20475,
    "sha256": "46649e4273c99508a3fba87b91721f52ad5f2c7984d41fc05ae8d668d331621b",
    "seconds": 1.5773,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -3.8,
    "lead": 0.0018,
    "below300": 0.013,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.2201,
    "clicks": 0
  },
  "fx.tap.toyloco": {
    "path": "fx/station/toyloco.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "station_taps@toyloco",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 16575,
    "sha256": "c9c048efc85a877defee4338acb7edeaf58ad6ffb98b8764a6890013f975f9f1",
    "seconds": 1.2573,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -9.2,
    "lead": 0.0007,
    "below300": 0.011,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.1398,
    "clicks": 0
  },
  "fx.tap.train": {
    "path": "fx/station/train.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "station_taps@train",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 29315,
    "sha256": "316c87e519ffdb337ee3bc3a6ca03ab79688b8a0f595012b5e6c55630cb3faa9",
    "seconds": 2.3027,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -5.7,
    "lead": 0.0002,
    "below300": 0.009,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.3026,
    "clicks": 0
  },
  "fx.tap.train-in": {
    "path": "fx/station/train-in.m4a",
    "family": "fx_long",
    "kind": "sound",
    "piece": "station_taps@train-in",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 51935,
    "sha256": "7ca91d6b150faa9327ab50eeee1cac98aaa3abef533d96d262d0f14f6827e269",
    "seconds": 4.1587,
    "channels": 1,
    "lufs": -18.0,
    "measure": "M",
    "peak": -5.9,
    "lead": 0.0002,
    "below300": 0.031,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.3094,
    "clicks": 0
  },
  "fx.tap.train-out": {
    "path": "fx/station/train-out.m4a",
    "family": "fx_long",
    "kind": "sound",
    "piece": "station_taps@train-out",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 46995,
    "sha256": "0597a47af2fdfe92a5c0038099e0cfda7a5b0034227a706b61492a4b5c5c0874",
    "seconds": 3.7533,
    "channels": 1,
    "lufs": -18.0,
    "measure": "M",
    "peak": -8.0,
    "lead": 0.0021,
    "below300": 0.003,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 1.5805,
    "clicks": 0
  },
  "fx.tap.turtle": {
    "path": "fx/five/turtle.m4a",
    "family": "fx_knock",
    "kind": "sound",
    "piece": "five_taps@turtle",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 21775,
    "sha256": "7ddf808743ceff7ab58c4d92a09c7509a5a94c9ecf19c8fe750194ecb6ca9264",
    "seconds": 1.684,
    "channels": 1,
    "lufs": -5.9,
    "measure": "TP",
    "peak": -5.9,
    "lead": 0.0007,
    "below300": 0.002,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.1014,
    "clicks": 0
  },
  "fx.tap.vane": {
    "path": "fx/five/vane.m4a",
    "family": "fx_knock",
    "kind": "sound",
    "piece": "five_taps@vane",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 17875,
    "sha256": "60e02e4e56bd5bc0591168fcffa215c3e407ea31038ec8dad31973d715b6105b",
    "seconds": 1.364,
    "channels": 1,
    "lufs": -6.0,
    "measure": "TP",
    "peak": -6.0,
    "lead": 0.0019,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0025,
    "clicks": 0
  },
  "fx.tap.vats": {
    "path": "fx/five/vats.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "five_taps@vats",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 20995,
    "sha256": "cf43be93767c91c84f08f4f47e2327f203a96f36c29ead1d03ce3281a96b86b7",
    "seconds": 1.62,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -3.8,
    "lead": 0.002,
    "below300": 0.001,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.7827,
    "clicks": 0
  },
  "fx.tap.waterfall": {
    "path": "fx/jungle/waterfall.m4a",
    "family": "fx_knock",
    "kind": "sound",
    "piece": "jungle_water",
    "version": 1,
    "libraries": [
      "freesound-364700",
      "freesound-454340",
      "freesound-660259",
      "freesound-771257"
    ],
    "bytes": 20995,
    "sha256": "be03488a6d92056cdb3b3ad004c8d11440010de8911f87b727a778a8e4cc013f",
    "seconds": 1.62,
    "channels": 1,
    "lufs": -6.1,
    "measure": "TP",
    "peak": -6.1,
    "lead": 0.003,
    "below300": 0.048,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0274,
    "clicks": 0
  },
  "fx.tap.windmill": {
    "path": "fx/seven/windmill.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "seven_taps@windmill",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 22035,
    "sha256": "f9f5a4e2da16a16b7fd64880a844d6ba062fcdc292ba2c21c174b9d065274cc3",
    "seconds": 1.7053,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -4.7,
    "lead": 0.0003,
    "below300": 0.149,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.4097,
    "clicks": 0
  },
  "fx.tap.window": {
    "path": "fx/onsen/window.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "onsen_taps@window",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 20735,
    "sha256": "8ecd2e20b2027febab2747d0248fe51a940c3862f1125423072f782d18671f9e",
    "seconds": 1.5987,
    "channels": 1,
    "lufs": -16.0,
    "measure": "M",
    "peak": -4.8,
    "lead": 0.0006,
    "below300": 0.0,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0734,
    "clicks": 0
  },
  "fx.tap.yuzu": {
    "path": "fx/onsen/yuzu.m4a",
    "family": "fx",
    "kind": "sound",
    "piece": "onsen_taps@yuzu",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "bytes": 11635,
    "sha256": "5b01fac49f5801fd3dbe3c7b945786d0f6c22455666903bd3b482a8c9c48b9e9",
    "seconds": 0.852,
    "channels": 1,
    "lufs": -16.1,
    "measure": "M",
    "peak": -2.7,
    "lead": 0.0018,
    "below300": 0.001,
    "monoLoss": 0.0,
    "tags": [],
    "attack": 0.0958,
    "clicks": 0
  },
  "music.home.yuzu.bookterrace.golden": {
    "path": "music/home-yuzu-bookterrace-golden.m4a",
    "family": "music_long",
    "kind": "loop",
    "piece": "yuzu_place@bookterrace.golden",
    "version": 1,
    "libraries": [
      "vcsl",
      "sneakybass",
      "freesound-510722"
    ],
    "loopStart": 0.125,
    "loopEnd": 162.125,
    "loopSeconds": 162.0,
    "bpm": 80,
    "bars": 54,
    "beatsPerBar": 4,
    "bed": true,
    "bytes": 2632464,
    "sha256": "03dab71d7435957daad1fbe0d095bb8b12158f62bc9d4bf938f2ff2cda5f77ec",
    "seconds": 162.5373,
    "channels": 2,
    "lufs": -18.1,
    "measure": "I",
    "peak": -2.6,
    "lead": 0.0,
    "below300": 0.327,
    "monoLoss": 1.14,
    "tags": [],
    "joinJump": 2.88,
    "loopResidual": -21.7,
    "clicks": 0,
    "head": {
      "path": "music/home-yuzu-bookterrace-golden-head.m4a",
      "bytes": 488170,
      "sha256": "3b91024210efd119cada5c1b64ea98638cec36da80b814d898056284bea454bf",
      "seconds": 30.0147,
      "same": -200.0,
      "tags": []
    }
  },
  "music.home.yuzu.bookterrace.morning": {
    "path": "music/home-yuzu-bookterrace-morning.m4a",
    "family": "music_long",
    "kind": "loop",
    "piece": "yuzu_place@bookterrace.morning",
    "version": 1,
    "libraries": [
      "vcsl",
      "sneakybass",
      "freesound-510722"
    ],
    "loopStart": 0.125,
    "loopEnd": 147.39772916666666,
    "loopSeconds": 147.27272916666666,
    "bpm": 88,
    "bars": 54,
    "beatsPerBar": 4,
    "bed": true,
    "bytes": 2394025,
    "sha256": "410cedaa6eb5eb2a9fc740e7ad0b378815a99d6b69826d979ab3ba067d607d7a",
    "seconds": 147.796,
    "channels": 2,
    "lufs": -18.1,
    "measure": "I",
    "peak": -3.0,
    "lead": 0.0,
    "below300": 0.33,
    "monoLoss": 1.13,
    "tags": [],
    "joinJump": 0.16,
    "loopResidual": -22.8,
    "clicks": 0,
    "head": {
      "path": "music/home-yuzu-bookterrace-morning-head.m4a",
      "bytes": 487241,
      "sha256": "9a33f07c9fa75eaf4f78472f31cae8ca9212b3b5d421aaa31c7ba5cfcc39c48b",
      "seconds": 30.0147,
      "same": -200.0,
      "tags": []
    }
  },
  "music.home.yuzu.bookterrace.night": {
    "path": "music/home-yuzu-bookterrace-night.m4a",
    "family": "music_long",
    "kind": "loop",
    "piece": "yuzu_place@bookterrace.night",
    "version": 1,
    "libraries": [
      "vcsl",
      "sneakybass",
      "freesound-510722"
    ],
    "loopStart": 0.125,
    "loopEnd": 145.38816666666668,
    "loopSeconds": 145.26316666666668,
    "bpm": 76,
    "bars": 46,
    "beatsPerBar": 4,
    "bed": true,
    "bytes": 2361888,
    "sha256": "103ab0bbff9e4b5e9fb0dc8abe532fc453ca419f3557469cb8c1a1241f73f866",
    "seconds": 145.7907,
    "channels": 2,
    "lufs": -18.0,
    "measure": "I",
    "peak": -3.7,
    "lead": 0.0,
    "below300": 0.301,
    "monoLoss": 1.36,
    "tags": [],
    "joinJump": 0.68,
    "loopResidual": -22.6,
    "clicks": 0,
    "head": {
      "path": "music/home-yuzu-bookterrace-night-head.m4a",
      "bytes": 488152,
      "sha256": "dcce432573fe13113bd953324198308b7df44a8d4e17a61486d848f41165119e",
      "seconds": 30.0147,
      "same": -200.0,
      "tags": []
    }
  },
  "music.home.yuzu.dyeriver.golden": {
    "path": "music/home-yuzu-dyeriver-golden.m4a",
    "family": "music_long",
    "kind": "loop",
    "piece": "yuzu_five@dyeriver.golden",
    "version": 1,
    "libraries": [
      "vcsl",
      "sneakybass"
    ],
    "loopStart": 0.125,
    "loopEnd": 162.125,
    "loopSeconds": 162.0,
    "bpm": 80,
    "bars": 54,
    "beatsPerBar": 4,
    "bytes": 2632654,
    "sha256": "782323e63c75ec0e91deb976a53b3fabe6f78eff1d5a84f9486a5d051cdfafd9",
    "seconds": 162.5373,
    "channels": 2,
    "lufs": -18.0,
    "measure": "I",
    "peak": -1.7,
    "lead": 0.0,
    "below300": 0.335,
    "monoLoss": 1.15,
    "tags": [],
    "joinJump": 1.72,
    "loopResidual": -29.7,
    "clicks": 0,
    "head": {
      "path": "music/home-yuzu-dyeriver-golden-head.m4a",
      "bytes": 488159,
      "sha256": "4c6ae2c0300bd2a0e952d2076d7302edd54f5d5158ba2c39407725d8d04241e0",
      "seconds": 30.0147,
      "same": -200.0,
      "tags": []
    }
  },
  "music.home.yuzu.dyeriver.morning": {
    "path": "music/home-yuzu-dyeriver-morning.m4a",
    "family": "music_long",
    "kind": "loop",
    "piece": "yuzu_five@dyeriver.morning",
    "version": 1,
    "libraries": [
      "vcsl",
      "sneakybass"
    ],
    "loopStart": 0.125,
    "loopEnd": 147.39772916666666,
    "loopSeconds": 147.27272916666666,
    "bpm": 88,
    "bars": 54,
    "beatsPerBar": 4,
    "bytes": 2393839,
    "sha256": "073bf2e2d51758b6ec5226b1d70009beb206dc9f7e22405650c72ea351798550",
    "seconds": 147.796,
    "channels": 2,
    "lufs": -18.1,
    "measure": "I",
    "peak": -3.1,
    "lead": 0.0,
    "below300": 0.338,
    "monoLoss": 1.15,
    "tags": [],
    "joinJump": 0.07,
    "loopResidual": -27.3,
    "clicks": 0,
    "head": {
      "path": "music/home-yuzu-dyeriver-morning-head.m4a",
      "bytes": 487812,
      "sha256": "8c5aac4891b185f0778fa91b2e4ac56f74e7f45a87374f747de72c5d4de12dbd",
      "seconds": 30.0147,
      "same": -200.0,
      "tags": []
    }
  },
  "music.home.yuzu.dyeriver.night": {
    "path": "music/home-yuzu-dyeriver-night.m4a",
    "family": "music_long",
    "kind": "loop",
    "piece": "yuzu_five@dyeriver.night",
    "version": 1,
    "libraries": [
      "vcsl",
      "sneakybass"
    ],
    "loopStart": 0.125,
    "loopEnd": 145.38816666666668,
    "loopSeconds": 145.26316666666668,
    "bpm": 76,
    "bars": 46,
    "beatsPerBar": 4,
    "bytes": 2361841,
    "sha256": "4a4035bd31d074cceb774698e81b4f99e5bd442306a3df111402ebe8bff653bf",
    "seconds": 145.7907,
    "channels": 2,
    "lufs": -18.0,
    "measure": "I",
    "peak": -3.6,
    "lead": 0.0,
    "below300": 0.306,
    "monoLoss": 1.37,
    "tags": [],
    "joinJump": 1.08,
    "loopResidual": -27.9,
    "clicks": 0,
    "head": {
      "path": "music/home-yuzu-dyeriver-night-head.m4a",
      "bytes": 487589,
      "sha256": "2c97816e5bdd755426ade6e964e83400b0b2f3b09531993c66935d12009b74c2",
      "seconds": 30.0147,
      "same": -200.0,
      "tags": []
    }
  },
  "music.home.yuzu.golden": {
    "path": "music/home-yuzu-golden.m4a",
    "family": "music_long",
    "kind": "loop",
    "piece": "home_yuzu_golden",
    "version": 1,
    "libraries": [
      "vcsl",
      "sneakybass"
    ],
    "loopStart": 0.125,
    "loopEnd": 162.125,
    "loopSeconds": 162.0,
    "bpm": 80,
    "bars": 54,
    "beatsPerBar": 4,
    "bytes": 2632665,
    "sha256": "061fbcafad4595564c72724d9cd943b8c95aaf080a534e421b0f184d9bec3456",
    "seconds": 162.5373,
    "channels": 2,
    "lufs": -18.1,
    "measure": "I",
    "peak": -2.1,
    "lead": 0.0,
    "below300": 0.336,
    "monoLoss": 1.14,
    "tags": [],
    "joinJump": 1.36,
    "loopResidual": -30.2,
    "clicks": 0,
    "head": {
      "path": "music/home-yuzu-golden-head.m4a",
      "bytes": 488163,
      "sha256": "0a4df00a91e354a3eba541d2f710db5c35052e9527ec5055895ef44f09851b32",
      "seconds": 30.0147,
      "same": -200.0,
      "tags": []
    }
  },
  "music.home.yuzu.harbourmarket.golden": {
    "path": "music/home-yuzu-harbourmarket-golden.m4a",
    "family": "music_long",
    "kind": "loop",
    "piece": "yuzu_place@harbourmarket.golden",
    "version": 2,
    "libraries": [
      "vcsl",
      "sneakybass"
    ],
    "loopStart": 0.125,
    "loopEnd": 162.125,
    "loopSeconds": 162.0,
    "bpm": 80,
    "bars": 54,
    "beatsPerBar": 4,
    "bytes": 2632464,
    "sha256": "9d9d5bb9372f11bb63d05b90f9c20efc71e7ab8b9dfb2a29f92ec3a482e7fba7",
    "seconds": 162.5373,
    "channels": 2,
    "lufs": -18.0,
    "measure": "I",
    "peak": -2.2,
    "lead": 0.0,
    "below300": 0.334,
    "monoLoss": 1.12,
    "tags": [],
    "joinJump": 2.42,
    "loopResidual": -29.2,
    "clicks": 0,
    "head": {
      "path": "music/home-yuzu-harbourmarket-golden-head.m4a",
      "bytes": 487789,
      "sha256": "168e8aa2de0afd6bcde9e0fdcea937131ab98568a2a7ebce0b08782c34dbaa32",
      "seconds": 30.0147,
      "same": -200.0,
      "tags": []
    }
  },
  "music.home.yuzu.harbourmarket.morning": {
    "path": "music/home-yuzu-harbourmarket-morning.m4a",
    "family": "music_long",
    "kind": "loop",
    "piece": "yuzu_place@harbourmarket.morning",
    "version": 2,
    "libraries": [
      "vcsl",
      "sneakybass"
    ],
    "loopStart": 0.125,
    "loopEnd": 147.39772916666666,
    "loopSeconds": 147.27272916666666,
    "bpm": 88,
    "bars": 54,
    "beatsPerBar": 4,
    "bytes": 2393839,
    "sha256": "5eb8fdac66a65a5f57beb875ffcacfcf60e6724110f99794ea8efaa9a8f83bcc",
    "seconds": 147.796,
    "channels": 2,
    "lufs": -18.0,
    "measure": "I",
    "peak": -2.8,
    "lead": 0.0,
    "below300": 0.337,
    "monoLoss": 1.13,
    "tags": [],
    "joinJump": 0.62,
    "loopResidual": -26.5,
    "clicks": 0,
    "head": {
      "path": "music/home-yuzu-harbourmarket-morning-head.m4a",
      "bytes": 488140,
      "sha256": "4d4cdca63579d63313a05eac090c4a7e1dd7eeb9ef01e4ac634350ee52c679ed",
      "seconds": 30.0147,
      "same": -200.0,
      "tags": []
    }
  },
  "music.home.yuzu.harbourmarket.night": {
    "path": "music/home-yuzu-harbourmarket-night.m4a",
    "family": "music_long",
    "kind": "loop",
    "piece": "yuzu_place@harbourmarket.night",
    "version": 2,
    "libraries": [
      "vcsl",
      "sneakybass"
    ],
    "loopStart": 0.125,
    "loopEnd": 145.38816666666668,
    "loopSeconds": 145.26316666666668,
    "bpm": 76,
    "bars": 46,
    "beatsPerBar": 4,
    "bytes": 2361378,
    "sha256": "5472c1f8c2e49c721f98a0bf2cb72d56132488d03984c71b85aec389a8a8e9d4",
    "seconds": 145.7907,
    "channels": 2,
    "lufs": -18.0,
    "measure": "I",
    "peak": -3.5,
    "lead": 0.0,
    "below300": 0.299,
    "monoLoss": 1.34,
    "tags": [],
    "joinJump": 0.74,
    "loopResidual": -31.4,
    "clicks": 0,
    "head": {
      "path": "music/home-yuzu-harbourmarket-night-head.m4a",
      "bytes": 487639,
      "sha256": "0408006c4937faadb6f96d557737c24b7c6a8d267b6abd0945034e1a5cc8a9d4",
      "seconds": 30.0147,
      "same": -200.0,
      "tags": []
    }
  },
  "music.home.yuzu.jungle.golden": {
    "path": "music/home-yuzu-jungle-golden.m4a",
    "family": "music_long",
    "kind": "loop",
    "piece": "yuzu_place@jungle.golden",
    "version": 1,
    "libraries": [
      "vcsl",
      "sneakybass",
      "freesound-619264"
    ],
    "loopStart": 0.125,
    "loopEnd": 162.125,
    "loopSeconds": 162.0,
    "bpm": 80,
    "bars": 54,
    "beatsPerBar": 4,
    "bed": true,
    "bytes": 2632464,
    "sha256": "f204c91ca24f4e22dbdf274e7a19a23d92066b26216f895b2f9807f4800b5790",
    "seconds": 162.5373,
    "channels": 2,
    "lufs": -18.1,
    "measure": "I",
    "peak": -2.3,
    "lead": 0.0,
    "below300": 0.335,
    "monoLoss": 1.15,
    "tags": [],
    "joinJump": 2.8,
    "loopResidual": -28.2,
    "clicks": 0,
    "head": {
      "path": "music/home-yuzu-jungle-golden-head.m4a",
      "bytes": 487650,
      "sha256": "564fe7c711a66ce52145d1464b90e1be1ec62a13f64ac698b2b9868afdb931a5",
      "seconds": 30.0147,
      "same": -200.0,
      "tags": []
    }
  },
  "music.home.yuzu.jungle.morning": {
    "path": "music/home-yuzu-jungle-morning.m4a",
    "family": "music_long",
    "kind": "loop",
    "piece": "yuzu_place@jungle.morning",
    "version": 1,
    "libraries": [
      "vcsl",
      "sneakybass",
      "freesound-619264"
    ],
    "loopStart": 0.125,
    "loopEnd": 147.39772916666666,
    "loopSeconds": 147.27272916666666,
    "bpm": 88,
    "bars": 54,
    "beatsPerBar": 4,
    "bed": true,
    "bytes": 2393839,
    "sha256": "96c5711f487add647a93a3dab22614bfece293eb6b07ceaa0cd53e57d195f140",
    "seconds": 147.796,
    "channels": 2,
    "lufs": -18.0,
    "measure": "I",
    "peak": -3.1,
    "lead": 0.0,
    "below300": 0.34,
    "monoLoss": 1.15,
    "tags": [],
    "joinJump": 0.27,
    "loopResidual": -22.9,
    "clicks": 0,
    "head": {
      "path": "music/home-yuzu-jungle-morning-head.m4a",
      "bytes": 487955,
      "sha256": "73e736f1a995e67ebaf3edcf954de8a0f1ff92605535bdf5914c4ccf42b8f539",
      "seconds": 30.0147,
      "same": -200.0,
      "tags": []
    }
  },
  "music.home.yuzu.jungle.night": {
    "path": "music/home-yuzu-jungle-night.m4a",
    "family": "music_long",
    "kind": "loop",
    "piece": "yuzu_place@jungle.night",
    "version": 1,
    "libraries": [
      "vcsl",
      "sneakybass",
      "freesound-737476"
    ],
    "loopStart": 0.125,
    "loopEnd": 145.38816666666668,
    "loopSeconds": 145.26316666666668,
    "bpm": 76,
    "bars": 46,
    "beatsPerBar": 4,
    "bed": true,
    "bytes": 2361378,
    "sha256": "6a6be434b497514f2aa3026c640756d95bc92df86afc6fb192edfca85cff697b",
    "seconds": 145.7907,
    "channels": 2,
    "lufs": -18.0,
    "measure": "I",
    "peak": -3.7,
    "lead": 0.0,
    "below300": 0.304,
    "monoLoss": 1.36,
    "tags": [],
    "joinJump": 0.18,
    "loopResidual": -27.6,
    "clicks": 0,
    "head": {
      "path": "music/home-yuzu-jungle-night-head.m4a",
      "bytes": 487687,
      "sha256": "f921f795c28c7cbdb1a8a01248b9616ceb19304455338b581cb84f271b38400b",
      "seconds": 30.0147,
      "same": -200.0,
      "tags": []
    }
  },
  "music.home.yuzu.kitevalley.golden": {
    "path": "music/home-yuzu-kitevalley-golden.m4a",
    "family": "music_long",
    "kind": "loop",
    "piece": "yuzu_place@kitevalley.golden",
    "version": 1,
    "libraries": [
      "vcsl",
      "sneakybass",
      "freesound-718411"
    ],
    "loopStart": 0.125,
    "loopEnd": 162.125,
    "loopSeconds": 162.0,
    "bpm": 80,
    "bars": 54,
    "beatsPerBar": 4,
    "bed": true,
    "bytes": 2632956,
    "sha256": "4d48314719ee34e30b13876221ca253f7e2c568713093a99f0fdedd327ad5219",
    "seconds": 162.5373,
    "channels": 2,
    "lufs": -18.0,
    "measure": "I",
    "peak": -2.0,
    "lead": 0.0,
    "below300": 0.333,
    "monoLoss": 1.15,
    "tags": [],
    "joinJump": 3.03,
    "loopResidual": -22.8,
    "clicks": 0,
    "head": {
      "path": "music/home-yuzu-kitevalley-golden-head.m4a",
      "bytes": 488165,
      "sha256": "fe988f22c7b8edf075394e0f4051b27209fd1565db4fe4f804547748b0d80bfe",
      "seconds": 30.0147,
      "same": -200.0,
      "tags": []
    }
  },
  "music.home.yuzu.kitevalley.morning": {
    "path": "music/home-yuzu-kitevalley-morning.m4a",
    "family": "music_long",
    "kind": "loop",
    "piece": "yuzu_place@kitevalley.morning",
    "version": 1,
    "libraries": [
      "vcsl",
      "sneakybass",
      "freesound-718411"
    ],
    "loopStart": 0.125,
    "loopEnd": 147.39772916666666,
    "loopSeconds": 147.27272916666666,
    "bpm": 88,
    "bars": 54,
    "beatsPerBar": 4,
    "bed": true,
    "bytes": 2393891,
    "sha256": "8678598e5377fd7c390fac387a0ac282cf10a3f8d7dac290dd1c07fc2af2b975",
    "seconds": 147.796,
    "channels": 2,
    "lufs": -18.0,
    "measure": "I",
    "peak": -2.8,
    "lead": 0.0,
    "below300": 0.336,
    "monoLoss": 1.14,
    "tags": [],
    "joinJump": 0.99,
    "loopResidual": -20.8,
    "clicks": 0,
    "head": {
      "path": "music/home-yuzu-kitevalley-morning-head.m4a",
      "bytes": 488151,
      "sha256": "29213e7247f684d01976515199c641debaf4eacce57aa811070873d4a1e3922e",
      "seconds": 30.0147,
      "same": -200.0,
      "tags": []
    }
  },
  "music.home.yuzu.kitevalley.night": {
    "path": "music/home-yuzu-kitevalley-night.m4a",
    "family": "music_long",
    "kind": "loop",
    "piece": "yuzu_place@kitevalley.night",
    "version": 1,
    "libraries": [
      "vcsl",
      "sneakybass",
      "freesound-718411"
    ],
    "loopStart": 0.125,
    "loopEnd": 145.38816666666668,
    "loopSeconds": 145.26316666666668,
    "bpm": 76,
    "bars": 46,
    "beatsPerBar": 4,
    "bed": true,
    "bytes": 2361378,
    "sha256": "08dbc771d571767178160f4ecf3ddb1cd1f3611585568e70b106a2d5bff02b8a",
    "seconds": 145.7907,
    "channels": 2,
    "lufs": -18.0,
    "measure": "I",
    "peak": -3.5,
    "lead": 0.0,
    "below300": 0.303,
    "monoLoss": 1.37,
    "tags": [],
    "joinJump": 1.81,
    "loopResidual": -22.3,
    "clicks": 0,
    "head": {
      "path": "music/home-yuzu-kitevalley-night-head.m4a",
      "bytes": 488082,
      "sha256": "41933b9dc56d3f4b9cdb98d8fae46f91e867b551a43e615cd8c25752c2a2db0d",
      "seconds": 30.0147,
      "same": -200.0,
      "tags": []
    }
  },
  "music.home.yuzu.lighthouse.golden": {
    "path": "music/home-yuzu-lighthouse-golden.m4a",
    "family": "music_long",
    "kind": "loop",
    "piece": "yuzu_five@lighthouse.golden",
    "version": 1,
    "libraries": [
      "vcsl",
      "sneakybass"
    ],
    "loopStart": 0.125,
    "loopEnd": 162.125,
    "loopSeconds": 162.0,
    "bpm": 80,
    "bars": 54,
    "beatsPerBar": 4,
    "bytes": 2632665,
    "sha256": "369372379d2d3a7fe928af9c7d52b65eb86ce3f3413c3d4b4bb540c2b44abe41",
    "seconds": 162.5373,
    "channels": 2,
    "lufs": -18.0,
    "measure": "I",
    "peak": -2.1,
    "lead": 0.0,
    "below300": 0.336,
    "monoLoss": 1.15,
    "tags": [],
    "joinJump": 1.36,
    "loopResidual": -30.2,
    "clicks": 0,
    "head": {
      "path": "music/home-yuzu-lighthouse-golden-head.m4a",
      "bytes": 487861,
      "sha256": "edd18d85370d867d1cdf05c7d744a886abc30c19e69879c1d22cff846e3802e5",
      "seconds": 30.0147,
      "same": -200.0,
      "tags": []
    }
  },
  "music.home.yuzu.lighthouse.morning": {
    "path": "music/home-yuzu-lighthouse-morning.m4a",
    "family": "music_long",
    "kind": "loop",
    "piece": "yuzu_five@lighthouse.morning",
    "version": 1,
    "libraries": [
      "vcsl",
      "sneakybass"
    ],
    "loopStart": 0.125,
    "loopEnd": 147.39772916666666,
    "loopSeconds": 147.27272916666666,
    "bpm": 88,
    "bars": 54,
    "beatsPerBar": 4,
    "bytes": 2393839,
    "sha256": "7775688c5eb774c38acb8a3fd5ee91223ee2cbb74548818c973f6b9398a170ce",
    "seconds": 147.796,
    "channels": 2,
    "lufs": -18.0,
    "measure": "I",
    "peak": -2.9,
    "lead": 0.0,
    "below300": 0.339,
    "monoLoss": 1.14,
    "tags": [],
    "joinJump": 1.55,
    "loopResidual": -28.4,
    "clicks": 0,
    "head": {
      "path": "music/home-yuzu-lighthouse-morning-head.m4a",
      "bytes": 487869,
      "sha256": "82a8a2fd46f73dd26fb974e503a465b69046e6d5cbc3908418f8dd6b9e6eb449",
      "seconds": 30.0147,
      "same": -200.0,
      "tags": []
    }
  },
  "music.home.yuzu.lighthouse.night": {
    "path": "music/home-yuzu-lighthouse-night.m4a",
    "family": "music_long",
    "kind": "loop",
    "piece": "yuzu_five@lighthouse.night",
    "version": 1,
    "libraries": [
      "vcsl",
      "sneakybass"
    ],
    "loopStart": 0.125,
    "loopEnd": 145.38816666666668,
    "loopSeconds": 145.26316666666668,
    "bpm": 76,
    "bars": 46,
    "beatsPerBar": 4,
    "bytes": 2361843,
    "sha256": "1e58ba436ef62ae5020eb8dfde17b99ccaf68134a822bbe8d31179be988d4d73",
    "seconds": 145.7907,
    "channels": 2,
    "lufs": -18.0,
    "measure": "I",
    "peak": -3.6,
    "lead": 0.0,
    "below300": 0.306,
    "monoLoss": 1.37,
    "tags": [],
    "joinJump": 1.31,
    "loopResidual": -27.9,
    "clicks": 0,
    "head": {
      "path": "music/home-yuzu-lighthouse-night-head.m4a",
      "bytes": 487588,
      "sha256": "a5efa280be40049363ddd37bc0039a2a7700a195e3cbadc06cd5c172e8527476",
      "seconds": 30.0147,
      "same": -200.0,
      "tags": []
    }
  },
  "music.home.yuzu.moonhill.golden": {
    "path": "music/home-yuzu-moonhill-golden.m4a",
    "family": "music_long",
    "kind": "loop",
    "piece": "yuzu_five@moonhill.golden",
    "version": 1,
    "libraries": [
      "vcsl",
      "sneakybass"
    ],
    "loopStart": 0.125,
    "loopEnd": 162.125,
    "loopSeconds": 162.0,
    "bpm": 80,
    "bars": 54,
    "beatsPerBar": 4,
    "bytes": 2632656,
    "sha256": "560f4026c0c885d2ea6b7ef7c3396531bd60a6b6213fc6383398301dfd901ad4",
    "seconds": 162.5373,
    "channels": 2,
    "lufs": -18.0,
    "measure": "I",
    "peak": -2.1,
    "lead": 0.0,
    "below300": 0.335,
    "monoLoss": 1.14,
    "tags": [],
    "joinJump": 1.75,
    "loopResidual": -26.6,
    "clicks": 0,
    "head": {
      "path": "music/home-yuzu-moonhill-golden-head.m4a",
      "bytes": 488181,
      "sha256": "abdfacc229372177a0051f6ccc3514d0e2b5f6b33828e5232d6f15a5b9e744a7",
      "seconds": 30.0147,
      "same": -200.0,
      "tags": []
    }
  },
  "music.home.yuzu.moonhill.morning": {
    "path": "music/home-yuzu-moonhill-morning.m4a",
    "family": "music_long",
    "kind": "loop",
    "piece": "yuzu_five@moonhill.morning",
    "version": 1,
    "libraries": [
      "vcsl",
      "sneakybass"
    ],
    "loopStart": 0.125,
    "loopEnd": 147.39772916666666,
    "loopSeconds": 147.27272916666666,
    "bpm": 88,
    "bars": 54,
    "beatsPerBar": 4,
    "bytes": 2393839,
    "sha256": "5c38c4eb5282d4f5024d05d19842422889788dcf72f7977e46054d140a510f30",
    "seconds": 147.796,
    "channels": 2,
    "lufs": -18.0,
    "measure": "I",
    "peak": -3.3,
    "lead": 0.0,
    "below300": 0.338,
    "monoLoss": 1.14,
    "tags": [],
    "joinJump": 1.51,
    "loopResidual": -26.9,
    "clicks": 0,
    "head": {
      "path": "music/home-yuzu-moonhill-morning-head.m4a",
      "bytes": 488147,
      "sha256": "5f491973a6dae2ede67639a39748a50c57e2f291f5419748203a72f12ee70aba",
      "seconds": 30.0147,
      "same": -200.0,
      "tags": []
    }
  },
  "music.home.yuzu.moonhill.night": {
    "path": "music/home-yuzu-moonhill-night.m4a",
    "family": "music_long",
    "kind": "loop",
    "piece": "yuzu_five@moonhill.night",
    "version": 1,
    "libraries": [
      "vcsl",
      "sneakybass"
    ],
    "loopStart": 0.125,
    "loopEnd": 145.38816666666668,
    "loopSeconds": 145.26316666666668,
    "bpm": 76,
    "bars": 46,
    "beatsPerBar": 4,
    "bytes": 2361826,
    "sha256": "3abdb3c8720f93d20680ed7b31e78747e9af0081edacc43e7ee0083a553c02c4",
    "seconds": 145.7907,
    "channels": 2,
    "lufs": -18.0,
    "measure": "I",
    "peak": -3.6,
    "lead": 0.0,
    "below300": 0.306,
    "monoLoss": 1.37,
    "tags": [],
    "joinJump": 1.65,
    "loopResidual": -28.4,
    "clicks": 0,
    "head": {
      "path": "music/home-yuzu-moonhill-night-head.m4a",
      "bytes": 487589,
      "sha256": "d78571a2a94c5571aaeb3b6dee5279ee71494b126196cc43d5295c20df1fecba",
      "seconds": 30.0147,
      "same": -200.0,
      "tags": []
    }
  },
  "music.home.yuzu.morning": {
    "path": "music/home-yuzu-morning.m4a",
    "family": "music_long",
    "kind": "loop",
    "piece": "home_yuzu",
    "version": 4,
    "libraries": [
      "vcsl",
      "sneakybass"
    ],
    "loopStart": 0.125,
    "loopEnd": 147.39772916666666,
    "loopSeconds": 147.27272916666666,
    "bpm": 88,
    "bars": 54,
    "beatsPerBar": 4,
    "bytes": 2393839,
    "sha256": "a35d1499cb4a4e6c80ebf1c50cc6458edf30ef666ac3c3ecfc80399b24cd0c30",
    "seconds": 147.796,
    "channels": 2,
    "lufs": -18.0,
    "measure": "I",
    "peak": -2.9,
    "lead": 0.0,
    "below300": 0.341,
    "monoLoss": 1.13,
    "tags": [],
    "joinJump": 1.55,
    "loopResidual": -28.4,
    "clicks": 0,
    "head": {
      "path": "music/home-yuzu-morning-head.m4a",
      "bytes": 488157,
      "sha256": "72f07acf6de41b8b711cd663a4398578a2f988a75941185587211e1f3ff3a5c6",
      "seconds": 30.0147,
      "same": -200.0,
      "tags": []
    }
  },
  "music.home.yuzu.night": {
    "path": "music/home-yuzu-night.m4a",
    "family": "music_long",
    "kind": "loop",
    "piece": "home_yuzu_night",
    "version": 2,
    "libraries": [
      "vcsl",
      "sneakybass"
    ],
    "loopStart": 0.125,
    "loopEnd": 145.38816666666668,
    "loopSeconds": 145.26316666666668,
    "bpm": 76,
    "bars": 46,
    "beatsPerBar": 4,
    "bytes": 2361841,
    "sha256": "909b10596dbfd07b87d7230652a65d79e499a434109f3d0cbaabe70dbbed25f2",
    "seconds": 145.7907,
    "channels": 2,
    "lufs": -18.0,
    "measure": "I",
    "peak": -3.6,
    "lead": 0.0,
    "below300": 0.307,
    "monoLoss": 1.36,
    "tags": [],
    "joinJump": 1.31,
    "loopResidual": -27.9,
    "clicks": 0,
    "head": {
      "path": "music/home-yuzu-night-head.m4a",
      "bytes": 487589,
      "sha256": "82dbef7fe6c19cf77b5c9dc270c1f6acf39b3afb96d3e225384ae040d951f7ce",
      "seconds": 30.0147,
      "same": -200.0,
      "tags": []
    }
  },
  "music.home.yuzu.onsen.golden": {
    "path": "music/home-yuzu-onsen-golden.m4a",
    "family": "music_long",
    "kind": "loop",
    "piece": "yuzu_place@onsen.golden",
    "version": 3,
    "libraries": [
      "vcsl",
      "sneakybass",
      "freesound-829623",
      "freesound-771257"
    ],
    "loopStart": 0.125,
    "loopEnd": 162.125,
    "loopSeconds": 162.0,
    "bpm": 80,
    "bars": 54,
    "beatsPerBar": 4,
    "bed": true,
    "bytes": 2632464,
    "sha256": "70e056cd0296fbc729ecee17f78ff38b0f2958125ca1a977247a34143b44b176",
    "seconds": 162.5373,
    "channels": 2,
    "lufs": -18.0,
    "measure": "I",
    "peak": -2.0,
    "lead": 0.0,
    "below300": 0.334,
    "monoLoss": 1.15,
    "tags": [],
    "joinJump": 2.28,
    "loopResidual": -26.9,
    "clicks": 0,
    "head": {
      "path": "music/home-yuzu-onsen-golden-head.m4a",
      "bytes": 487820,
      "sha256": "0d2fe267a2d0b2cc5dc53d225e430efa837a10f22a66db5d9e0203096267db39",
      "seconds": 30.0147,
      "same": -200.0,
      "tags": []
    }
  },
  "music.home.yuzu.onsen.morning": {
    "path": "music/home-yuzu-onsen-morning.m4a",
    "family": "music_long",
    "kind": "loop",
    "piece": "yuzu_place@onsen.morning",
    "version": 3,
    "libraries": [
      "vcsl",
      "sneakybass",
      "freesound-829623",
      "freesound-771257"
    ],
    "loopStart": 0.125,
    "loopEnd": 147.39772916666666,
    "loopSeconds": 147.27272916666666,
    "bpm": 88,
    "bars": 54,
    "beatsPerBar": 4,
    "bed": true,
    "bytes": 2393839,
    "sha256": "414fd18ae2332021c4fadf1e8235aab0986b3b2e9b40e91320642d0e746b25d2",
    "seconds": 147.796,
    "channels": 2,
    "lufs": -18.0,
    "measure": "I",
    "peak": -2.7,
    "lead": 0.0,
    "below300": 0.338,
    "monoLoss": 1.15,
    "tags": [],
    "joinJump": 0.51,
    "loopResidual": -24.0,
    "clicks": 0,
    "head": {
      "path": "music/home-yuzu-onsen-morning-head.m4a",
      "bytes": 487962,
      "sha256": "6345e5fc2c99fc40f4ad649daee52586e851aeaa0a75dd80d3737e47f654a378",
      "seconds": 30.0147,
      "same": -200.0,
      "tags": []
    }
  },
  "music.home.yuzu.onsen.night": {
    "path": "music/home-yuzu-onsen-night.m4a",
    "family": "music_long",
    "kind": "loop",
    "piece": "yuzu_place@onsen.night",
    "version": 3,
    "libraries": [
      "vcsl",
      "sneakybass",
      "freesound-829623",
      "freesound-771257"
    ],
    "loopStart": 0.125,
    "loopEnd": 145.38816666666668,
    "loopSeconds": 145.26316666666668,
    "bpm": 76,
    "bars": 46,
    "beatsPerBar": 4,
    "bed": true,
    "bytes": 2361797,
    "sha256": "ca82ec740875301f4e55c81ea0bb98baeef7ef6e924195a3a04e60fffb95ba5d",
    "seconds": 145.7907,
    "channels": 2,
    "lufs": -18.0,
    "measure": "I",
    "peak": -3.5,
    "lead": 0.0,
    "below300": 0.305,
    "monoLoss": 1.37,
    "tags": [],
    "joinJump": 0.31,
    "loopResidual": -29.2,
    "clicks": 0,
    "head": {
      "path": "music/home-yuzu-onsen-night-head.m4a",
      "bytes": 487997,
      "sha256": "976bab1ea6bd54f8b65ce1b80d3b99b5d05025f3921ec11426410a3a951761a7",
      "seconds": 30.0147,
      "same": -200.0,
      "tags": []
    }
  },
  "music.home.yuzu.rainyeaves.golden": {
    "path": "music/home-yuzu-rainyeaves-golden.m4a",
    "family": "music_long",
    "kind": "loop",
    "piece": "yuzu_place@rainyeaves.golden",
    "version": 2,
    "libraries": [
      "vcsl",
      "sneakybass",
      "freesound-528811"
    ],
    "loopStart": 0.125,
    "loopEnd": 162.125,
    "loopSeconds": 162.0,
    "bpm": 80,
    "bars": 54,
    "beatsPerBar": 4,
    "bed": true,
    "bytes": 2632464,
    "sha256": "6cefcf94aa96872ddf2c93065b51c733d8dcccaa791553d221e433c51926a792",
    "seconds": 162.5373,
    "channels": 2,
    "lufs": -18.0,
    "measure": "I",
    "peak": -2.2,
    "lead": 0.0,
    "below300": 0.339,
    "monoLoss": 1.14,
    "tags": [],
    "joinJump": 1.49,
    "loopResidual": -22.8,
    "clicks": 0,
    "head": {
      "path": "music/home-yuzu-rainyeaves-golden-head.m4a",
      "bytes": 488176,
      "sha256": "554fcdde599abdffb01a837667bb4bc343fb66c69369e3045c96be7f1b638a49",
      "seconds": 30.0147,
      "same": -200.0,
      "tags": []
    }
  },
  "music.home.yuzu.rainyeaves.morning": {
    "path": "music/home-yuzu-rainyeaves-morning.m4a",
    "family": "music_long",
    "kind": "loop",
    "piece": "yuzu_place@rainyeaves.morning",
    "version": 2,
    "libraries": [
      "vcsl",
      "sneakybass",
      "freesound-528811"
    ],
    "loopStart": 0.125,
    "loopEnd": 147.39772916666666,
    "loopSeconds": 147.27272916666666,
    "bpm": 88,
    "bars": 54,
    "beatsPerBar": 4,
    "bed": true,
    "bytes": 2393839,
    "sha256": "497c60509d7c23a7294faa4dd833b44cd3cabdd05401088481bf00b0932cbeae",
    "seconds": 147.796,
    "channels": 2,
    "lufs": -18.0,
    "measure": "I",
    "peak": -3.3,
    "lead": 0.0,
    "below300": 0.347,
    "monoLoss": 1.13,
    "tags": [],
    "joinJump": 1.56,
    "loopResidual": -22.1,
    "clicks": 0,
    "head": {
      "path": "music/home-yuzu-rainyeaves-morning-head.m4a",
      "bytes": 487372,
      "sha256": "d37c7918aaebd267dc4fdf4ef46480a5250ccb23fa2448ef41d31f2f791b2cf6",
      "seconds": 30.0147,
      "same": -200.0,
      "tags": []
    }
  },
  "music.home.yuzu.rainyeaves.night": {
    "path": "music/home-yuzu-rainyeaves-night.m4a",
    "family": "music_long",
    "kind": "loop",
    "piece": "yuzu_place@rainyeaves.night",
    "version": 2,
    "libraries": [
      "vcsl",
      "sneakybass",
      "freesound-528811"
    ],
    "loopStart": 0.125,
    "loopEnd": 145.38816666666668,
    "loopSeconds": 145.26316666666668,
    "bpm": 76,
    "bars": 46,
    "beatsPerBar": 4,
    "bed": true,
    "bytes": 2361647,
    "sha256": "11f665edb02415cb6e9e8beb9cfa041fc66f05ecea50a9a202ddfe92dd891264",
    "seconds": 145.7907,
    "channels": 2,
    "lufs": -18.0,
    "measure": "I",
    "peak": -3.4,
    "lead": 0.0,
    "below300": 0.301,
    "monoLoss": 1.37,
    "tags": [],
    "joinJump": 1.38,
    "loopResidual": -23.8,
    "clicks": 0,
    "head": {
      "path": "music/home-yuzu-rainyeaves-night-head.m4a",
      "bytes": 488108,
      "sha256": "541c5abb2812ea21f5b2d60234010300d6e748e3d5e220cb04dee5ca7baa7dff",
      "seconds": 30.0147,
      "same": -200.0,
      "tags": []
    }
  },
  "music.home.yuzu.sakurabridge.golden": {
    "path": "music/home-yuzu-sakurabridge-golden.m4a",
    "family": "music_long",
    "kind": "loop",
    "piece": "yuzu_five@sakurabridge.golden",
    "version": 1,
    "libraries": [
      "vcsl",
      "sneakybass"
    ],
    "loopStart": 0.125,
    "loopEnd": 162.125,
    "loopSeconds": 162.0,
    "bpm": 80,
    "bars": 54,
    "beatsPerBar": 4,
    "bytes": 2632675,
    "sha256": "3bcbdc3b9e64ce24d282698310e59ab5de6c285d399aec58bd9999f8c95d1f27",
    "seconds": 162.5373,
    "channels": 2,
    "lufs": -18.0,
    "measure": "I",
    "peak": -1.7,
    "lead": 0.0,
    "below300": 0.334,
    "monoLoss": 1.14,
    "tags": [],
    "joinJump": 1.21,
    "loopResidual": -30.5,
    "clicks": 0,
    "head": {
      "path": "music/home-yuzu-sakurabridge-golden-head.m4a",
      "bytes": 488167,
      "sha256": "aa77567278bdb6cad28e6c28cb18ad2485e627de03b003dc2c748eed668ded77",
      "seconds": 30.0147,
      "same": -200.0,
      "tags": []
    }
  },
  "music.home.yuzu.sakurabridge.morning": {
    "path": "music/home-yuzu-sakurabridge-morning.m4a",
    "family": "music_long",
    "kind": "loop",
    "piece": "yuzu_five@sakurabridge.morning",
    "version": 1,
    "libraries": [
      "vcsl",
      "sneakybass"
    ],
    "loopStart": 0.125,
    "loopEnd": 147.39772916666666,
    "loopSeconds": 147.27272916666666,
    "bpm": 88,
    "bars": 54,
    "beatsPerBar": 4,
    "bytes": 2393839,
    "sha256": "251500a74d233e83a96ec83defa04950da529a007a4b69367e3439f135752fce",
    "seconds": 147.796,
    "channels": 2,
    "lufs": -18.1,
    "measure": "I",
    "peak": -3.0,
    "lead": 0.0,
    "below300": 0.335,
    "monoLoss": 1.13,
    "tags": [],
    "joinJump": 0.33,
    "loopResidual": -27.8,
    "clicks": 0,
    "head": {
      "path": "music/home-yuzu-sakurabridge-morning-head.m4a",
      "bytes": 488111,
      "sha256": "dcee422d0523169a194b4f7b172c5b6b4f42dfc681848f8616120cf116dec13b",
      "seconds": 30.0147,
      "same": -200.0,
      "tags": []
    }
  },
  "music.home.yuzu.sakurabridge.night": {
    "path": "music/home-yuzu-sakurabridge-night.m4a",
    "family": "music_long",
    "kind": "loop",
    "piece": "yuzu_five@sakurabridge.night",
    "version": 1,
    "libraries": [
      "vcsl",
      "sneakybass"
    ],
    "loopStart": 0.125,
    "loopEnd": 145.38816666666668,
    "loopSeconds": 145.26316666666668,
    "bpm": 76,
    "bars": 46,
    "beatsPerBar": 4,
    "bytes": 2361378,
    "sha256": "52217566f27122750da61b8f15849b588ce1c48c224d4fbe089f30280719d88a",
    "seconds": 145.7907,
    "channels": 2,
    "lufs": -18.0,
    "measure": "I",
    "peak": -3.0,
    "lead": 0.0,
    "below300": 0.305,
    "monoLoss": 1.36,
    "tags": [],
    "joinJump": 1.19,
    "loopResidual": -30.3,
    "clicks": 0,
    "head": {
      "path": "music/home-yuzu-sakurabridge-night-head.m4a",
      "bytes": 487771,
      "sha256": "1bc043e68a25d8d40ed3b49cfb8dbbd1f2577e431c15d10b8ebe3ec74f2f1620",
      "seconds": 30.0147,
      "same": -200.0,
      "tags": []
    }
  },
  "music.home.yuzu.shrine.golden": {
    "path": "music/home-yuzu-shrine-golden.m4a",
    "family": "music_long",
    "kind": "loop",
    "piece": "yuzu_place@shrine.golden",
    "version": 1,
    "libraries": [
      "vcsl",
      "sneakybass"
    ],
    "loopStart": 0.125,
    "loopEnd": 162.125,
    "loopSeconds": 162.0,
    "bpm": 80,
    "bars": 54,
    "beatsPerBar": 4,
    "bytes": 2632582,
    "sha256": "cb1378b82f391245118aa6963ef8c9ab98fffc17db43a3ba9e0840665e19d3b7",
    "seconds": 162.5373,
    "channels": 2,
    "lufs": -18.0,
    "measure": "I",
    "peak": -1.7,
    "lead": 0.0,
    "below300": 0.332,
    "monoLoss": 1.17,
    "tags": [],
    "joinJump": 2.33,
    "loopResidual": -29.9,
    "clicks": 0,
    "head": {
      "path": "music/home-yuzu-shrine-golden-head.m4a",
      "bytes": 488157,
      "sha256": "922a60050f5fba2ca639d791dc8aef3df5039b2664a6e419fa77b31e42d296c2",
      "seconds": 30.0147,
      "same": -200.0,
      "tags": []
    }
  },
  "music.home.yuzu.shrine.morning": {
    "path": "music/home-yuzu-shrine-morning.m4a",
    "family": "music_long",
    "kind": "loop",
    "piece": "yuzu_place@shrine.morning",
    "version": 1,
    "libraries": [
      "vcsl",
      "sneakybass"
    ],
    "loopStart": 0.125,
    "loopEnd": 147.39772916666666,
    "loopSeconds": 147.27272916666666,
    "bpm": 88,
    "bars": 54,
    "beatsPerBar": 4,
    "bytes": 2393839,
    "sha256": "dd5bfb2c5a736ca67e0547a714e39016d0ab8493a6daed26759d6b5dffc206c0",
    "seconds": 147.796,
    "channels": 2,
    "lufs": -18.0,
    "measure": "I",
    "peak": -2.9,
    "lead": 0.0,
    "below300": 0.336,
    "monoLoss": 1.17,
    "tags": [],
    "joinJump": 0.52,
    "loopResidual": -28.7,
    "clicks": 0,
    "head": {
      "path": "music/home-yuzu-shrine-morning-head.m4a",
      "bytes": 488153,
      "sha256": "c1b6b37faa65916975719b2128426d0801ab536b03e5eb198eecefb239bc8f98",
      "seconds": 30.0147,
      "same": -200.0,
      "tags": []
    }
  },
  "music.home.yuzu.shrine.night": {
    "path": "music/home-yuzu-shrine-night.m4a",
    "family": "music_long",
    "kind": "loop",
    "piece": "yuzu_place@shrine.night",
    "version": 1,
    "libraries": [
      "vcsl",
      "sneakybass"
    ],
    "loopStart": 0.125,
    "loopEnd": 145.38816666666668,
    "loopSeconds": 145.26316666666668,
    "bpm": 76,
    "bars": 46,
    "beatsPerBar": 4,
    "bytes": 2361861,
    "sha256": "16ebe3759589f8c1f58ad496e4c2a21734785f510b99d57a911743b168543fac",
    "seconds": 145.7907,
    "channels": 2,
    "lufs": -18.0,
    "measure": "I",
    "peak": -3.7,
    "lead": 0.0,
    "below300": 0.304,
    "monoLoss": 1.38,
    "tags": [],
    "joinJump": 1.38,
    "loopResidual": -28.0,
    "clicks": 0,
    "head": {
      "path": "music/home-yuzu-shrine-night-head.m4a",
      "bytes": 487638,
      "sha256": "a239b4fdb46f9003e9a887e2fb8fa93e188587c9c2f44b58579c7bd853692e12",
      "seconds": 30.0147,
      "same": -200.0,
      "tags": []
    }
  },
  "music.home.yuzu.station.golden": {
    "path": "music/home-yuzu-station-golden.m4a",
    "family": "music_long",
    "kind": "loop",
    "piece": "yuzu_place@station.golden",
    "version": 1,
    "libraries": [
      "vcsl",
      "sneakybass"
    ],
    "loopStart": 0.125,
    "loopEnd": 162.125,
    "loopSeconds": 162.0,
    "bpm": 80,
    "bars": 54,
    "beatsPerBar": 4,
    "bytes": 2632792,
    "sha256": "cb151e1573a3856fef2a3c2262f7295ba76308d2c3a24f18f37f3e653be4dfd1",
    "seconds": 162.5373,
    "channels": 2,
    "lufs": -18.0,
    "measure": "I",
    "peak": -2.0,
    "lead": 0.0,
    "below300": 0.335,
    "monoLoss": 1.15,
    "tags": [],
    "joinJump": 1.41,
    "loopResidual": -29.1,
    "clicks": 0,
    "head": {
      "path": "music/home-yuzu-station-golden-head.m4a",
      "bytes": 488149,
      "sha256": "8125c98d84dddfb30026f9e10aa15a0f3f9ad6f4153f820d608f058040ea723e",
      "seconds": 30.0147,
      "same": -200.0,
      "tags": []
    }
  },
  "music.home.yuzu.station.morning": {
    "path": "music/home-yuzu-station-morning.m4a",
    "family": "music_long",
    "kind": "loop",
    "piece": "yuzu_place@station.morning",
    "version": 1,
    "libraries": [
      "vcsl",
      "sneakybass"
    ],
    "loopStart": 0.125,
    "loopEnd": 147.39772916666666,
    "loopSeconds": 147.27272916666666,
    "bpm": 88,
    "bars": 54,
    "beatsPerBar": 4,
    "bytes": 2393921,
    "sha256": "643a436e6c598fa6d306b88752b2c68daf5ea617c13cfd29dad9963891a33909",
    "seconds": 147.796,
    "channels": 2,
    "lufs": -18.0,
    "measure": "I",
    "peak": -3.2,
    "lead": 0.0,
    "below300": 0.338,
    "monoLoss": 1.15,
    "tags": [],
    "joinJump": 0.64,
    "loopResidual": -26.7,
    "clicks": 0,
    "head": {
      "path": "music/home-yuzu-station-morning-head.m4a",
      "bytes": 488160,
      "sha256": "165609af469b806c5f7709e57ad7dc691cbd45834e328f26f07a801444aed5c2",
      "seconds": 30.0147,
      "same": -200.0,
      "tags": []
    }
  },
  "music.home.yuzu.station.night": {
    "path": "music/home-yuzu-station-night.m4a",
    "family": "music_long",
    "kind": "loop",
    "piece": "yuzu_place@station.night",
    "version": 1,
    "libraries": [
      "vcsl",
      "sneakybass"
    ],
    "loopStart": 0.125,
    "loopEnd": 145.38816666666668,
    "loopSeconds": 145.26316666666668,
    "bpm": 76,
    "bars": 46,
    "beatsPerBar": 4,
    "bytes": 2361378,
    "sha256": "4d63800cf42d61b2c12a244301e05317b7552979d7bfd7044cad6b378a416e16",
    "seconds": 145.7907,
    "channels": 2,
    "lufs": -18.0,
    "measure": "I",
    "peak": -2.5,
    "lead": 0.0,
    "below300": 0.306,
    "monoLoss": 1.37,
    "tags": [],
    "joinJump": 1.15,
    "loopResidual": -29.8,
    "clicks": 0,
    "head": {
      "path": "music/home-yuzu-station-night-head.m4a",
      "bytes": 487667,
      "sha256": "df433cbb84c1e75adb4b365e959f7d91580f5c2c5845cfad96daf1ba00403e10",
      "seconds": 30.0147,
      "same": -200.0,
      "tags": []
    }
  },
  "music.home.yuzu.sunflower.golden": {
    "path": "music/home-yuzu-sunflower-golden.m4a",
    "family": "music_long",
    "kind": "loop",
    "piece": "yuzu_place@sunflower.golden",
    "version": 2,
    "libraries": [
      "vcsl",
      "sneakybass",
      "freesound-576367"
    ],
    "loopStart": 0.125,
    "loopEnd": 162.125,
    "loopSeconds": 162.0,
    "bpm": 80,
    "bars": 54,
    "beatsPerBar": 4,
    "bed": true,
    "bytes": 2632967,
    "sha256": "5c1ef512cdd550ee920c583286f6d644eafab50badd5277c6c2bf98ba6aabd6d",
    "seconds": 162.5373,
    "channels": 2,
    "lufs": -18.0,
    "measure": "I",
    "peak": -2.2,
    "lead": 0.0,
    "below300": 0.328,
    "monoLoss": 1.13,
    "tags": [],
    "joinJump": 0.26,
    "loopResidual": -25.3,
    "clicks": 0,
    "head": {
      "path": "music/home-yuzu-sunflower-golden-head.m4a",
      "bytes": 488160,
      "sha256": "355c8e17f190e2acd8e527ff56187a23d8c59a22cff582200ca0b431d8aa385b",
      "seconds": 30.0147,
      "same": -200.0,
      "tags": []
    }
  },
  "music.home.yuzu.sunflower.morning": {
    "path": "music/home-yuzu-sunflower-morning.m4a",
    "family": "music_long",
    "kind": "loop",
    "piece": "yuzu_place@sunflower.morning",
    "version": 2,
    "libraries": [
      "vcsl",
      "sneakybass",
      "freesound-576367"
    ],
    "loopStart": 0.125,
    "loopEnd": 147.39772916666666,
    "loopSeconds": 147.27272916666666,
    "bpm": 88,
    "bars": 54,
    "beatsPerBar": 4,
    "bed": true,
    "bytes": 2393827,
    "sha256": "a1be0d72ba2c6183a5076f2c3b23636dd3a04c38687269325cf8d97f2299f519",
    "seconds": 147.796,
    "channels": 2,
    "lufs": -18.0,
    "measure": "I",
    "peak": -3.1,
    "lead": 0.0,
    "below300": 0.329,
    "monoLoss": 1.09,
    "tags": [],
    "joinJump": 0.66,
    "loopResidual": -25.3,
    "clicks": 0,
    "head": {
      "path": "music/home-yuzu-sunflower-morning-head.m4a",
      "bytes": 487313,
      "sha256": "2b9da3f57dd6b34781e82ee805932835751cd72cb47dadfecd8fb47b576c973a",
      "seconds": 30.0147,
      "same": -200.0,
      "tags": []
    }
  },
  "music.home.yuzu.sunflower.night": {
    "path": "music/home-yuzu-sunflower-night.m4a",
    "family": "music_long",
    "kind": "loop",
    "piece": "yuzu_place@sunflower.night",
    "version": 2,
    "libraries": [
      "vcsl",
      "sneakybass",
      "freesound-576367"
    ],
    "loopStart": 0.125,
    "loopEnd": 145.38816666666668,
    "loopSeconds": 145.26316666666668,
    "bpm": 76,
    "bars": 46,
    "beatsPerBar": 4,
    "bed": true,
    "bytes": 2361378,
    "sha256": "24cf702aad49e5e8428e0b9775e6cdd9fd5092abfb32bdc859713eacfdca6c12",
    "seconds": 145.7907,
    "channels": 2,
    "lufs": -18.0,
    "measure": "I",
    "peak": -3.6,
    "lead": 0.0,
    "below300": 0.305,
    "monoLoss": 1.35,
    "tags": [],
    "joinJump": 0.06,
    "loopResidual": -28.5,
    "clicks": 0,
    "head": {
      "path": "music/home-yuzu-sunflower-night-head.m4a",
      "bytes": 488158,
      "sha256": "ca2f74d52a97bed68a890bcd4374b9a2dc0d7f39b1d7c0fe377e94e332dd3f3c",
      "seconds": 30.0147,
      "same": -200.0,
      "tags": []
    }
  },
  "music.home.yuzu.teaterrace.golden": {
    "path": "music/home-yuzu-teaterrace-golden.m4a",
    "family": "music_long",
    "kind": "loop",
    "piece": "yuzu_place@teaterrace.golden",
    "version": 1,
    "libraries": [
      "vcsl",
      "sneakybass"
    ],
    "loopStart": 0.125,
    "loopEnd": 162.125,
    "loopSeconds": 162.0,
    "bpm": 80,
    "bars": 54,
    "beatsPerBar": 4,
    "bytes": 2632671,
    "sha256": "295a729426fa7a4929adcf7302800b8e4c33890d11062e350782f4ab6e7fe670",
    "seconds": 162.5373,
    "channels": 2,
    "lufs": -18.0,
    "measure": "I",
    "peak": -2.3,
    "lead": 0.0,
    "below300": 0.329,
    "monoLoss": 1.17,
    "tags": [],
    "joinJump": 2.25,
    "loopResidual": -30.1,
    "clicks": 0,
    "head": {
      "path": "music/home-yuzu-teaterrace-golden-head.m4a",
      "bytes": 488174,
      "sha256": "355de142e4fa63abc4be60e49ffe139fdf7506fed394a0257f78cd3d3b9555b2",
      "seconds": 30.0147,
      "same": -200.0,
      "tags": []
    }
  },
  "music.home.yuzu.teaterrace.morning": {
    "path": "music/home-yuzu-teaterrace-morning.m4a",
    "family": "music_long",
    "kind": "loop",
    "piece": "yuzu_place@teaterrace.morning",
    "version": 1,
    "libraries": [
      "vcsl",
      "sneakybass"
    ],
    "loopStart": 0.125,
    "loopEnd": 147.39772916666666,
    "loopSeconds": 147.27272916666666,
    "bpm": 88,
    "bars": 54,
    "beatsPerBar": 4,
    "bytes": 2393839,
    "sha256": "3cfc9374a2341fddcfa84248c2bb4d1212fba28d3795e3c5a94d6283ec1effc4",
    "seconds": 147.796,
    "channels": 2,
    "lufs": -18.0,
    "measure": "I",
    "peak": -3.4,
    "lead": 0.0,
    "below300": 0.332,
    "monoLoss": 1.16,
    "tags": [],
    "joinJump": 0.55,
    "loopResidual": -28.1,
    "clicks": 0,
    "head": {
      "path": "music/home-yuzu-teaterrace-morning-head.m4a",
      "bytes": 488163,
      "sha256": "472535d02a9bdf885a3be60aeaf04c53b628b6c1328beccc47094e6f93fa3726",
      "seconds": 30.0147,
      "same": -200.0,
      "tags": []
    }
  },
  "music.home.yuzu.teaterrace.night": {
    "path": "music/home-yuzu-teaterrace-night.m4a",
    "family": "music_long",
    "kind": "loop",
    "piece": "yuzu_place@teaterrace.night",
    "version": 1,
    "libraries": [
      "vcsl",
      "sneakybass"
    ],
    "loopStart": 0.125,
    "loopEnd": 145.38816666666668,
    "loopSeconds": 145.26316666666668,
    "bpm": 76,
    "bars": 46,
    "beatsPerBar": 4,
    "bytes": 2361899,
    "sha256": "69c29880fa23fde522c443b8a1f6cc3272a3b9044ea8634069cac139dced56a5",
    "seconds": 145.7907,
    "channels": 2,
    "lufs": -18.1,
    "measure": "I",
    "peak": -3.6,
    "lead": 0.0,
    "below300": 0.304,
    "monoLoss": 1.37,
    "tags": [],
    "joinJump": 1.38,
    "loopResidual": -28.5,
    "clicks": 0,
    "head": {
      "path": "music/home-yuzu-teaterrace-night-head.m4a",
      "bytes": 487647,
      "sha256": "a692315881cd231ed921f0e12b82fa951fd125492774db57f2d46073f3ef1e9e",
      "seconds": 30.0147,
      "same": -200.0,
      "tags": []
    }
  },
  "music.home.yuzu.woolhill.golden": {
    "path": "music/home-yuzu-woolhill-golden.m4a",
    "family": "music_long",
    "kind": "loop",
    "piece": "yuzu_five@woolhill.golden",
    "version": 1,
    "libraries": [
      "vcsl",
      "sneakybass"
    ],
    "loopStart": 0.125,
    "loopEnd": 162.125,
    "loopSeconds": 162.0,
    "bpm": 80,
    "bars": 54,
    "beatsPerBar": 4,
    "bytes": 2632664,
    "sha256": "6847903b5090230e11914ce8d158f946f0f580b949f7df073eb2dc7749f415bd",
    "seconds": 162.5373,
    "channels": 2,
    "lufs": -18.0,
    "measure": "I",
    "peak": -2.1,
    "lead": 0.0,
    "below300": 0.336,
    "monoLoss": 1.15,
    "tags": [],
    "joinJump": 1.9,
    "loopResidual": -28.8,
    "clicks": 0,
    "head": {
      "path": "music/home-yuzu-woolhill-golden-head.m4a",
      "bytes": 488177,
      "sha256": "707471f7591038c2ec282cee4a2d69fcf0a68b1b61ac5e431af6b7bf19aeb703",
      "seconds": 30.0147,
      "same": -200.0,
      "tags": []
    }
  },
  "music.home.yuzu.woolhill.morning": {
    "path": "music/home-yuzu-woolhill-morning.m4a",
    "family": "music_long",
    "kind": "loop",
    "piece": "yuzu_five@woolhill.morning",
    "version": 1,
    "libraries": [
      "vcsl",
      "sneakybass"
    ],
    "loopStart": 0.125,
    "loopEnd": 147.39772916666666,
    "loopSeconds": 147.27272916666666,
    "bpm": 88,
    "bars": 54,
    "beatsPerBar": 4,
    "bytes": 2393839,
    "sha256": "f0943e976dbe2e04b36ba7012639224821509e53c386b17e437ebf82c831144e",
    "seconds": 147.796,
    "channels": 2,
    "lufs": -18.0,
    "measure": "I",
    "peak": -3.4,
    "lead": 0.0,
    "below300": 0.339,
    "monoLoss": 1.14,
    "tags": [],
    "joinJump": 1.24,
    "loopResidual": -28.9,
    "clicks": 0,
    "head": {
      "path": "music/home-yuzu-woolhill-morning-head.m4a",
      "bytes": 488146,
      "sha256": "575bf96efaa205a5d5551762b03e1f4732bd840511d823deca6af605f641469d",
      "seconds": 30.0147,
      "same": -200.0,
      "tags": []
    }
  },
  "music.home.yuzu.woolhill.night": {
    "path": "music/home-yuzu-woolhill-night.m4a",
    "family": "music_long",
    "kind": "loop",
    "piece": "yuzu_five@woolhill.night",
    "version": 1,
    "libraries": [
      "vcsl",
      "sneakybass"
    ],
    "loopStart": 0.125,
    "loopEnd": 145.38816666666668,
    "loopSeconds": 145.26316666666668,
    "bpm": 76,
    "bars": 46,
    "beatsPerBar": 4,
    "bytes": 2361841,
    "sha256": "d5221a3dab3c7411034b8c7550735c80c82b07133fa1b951113dc63fda81fb1c",
    "seconds": 145.7907,
    "channels": 2,
    "lufs": -18.0,
    "measure": "I",
    "peak": -3.6,
    "lead": 0.0,
    "below300": 0.306,
    "monoLoss": 1.37,
    "tags": [],
    "joinJump": 1.31,
    "loopResidual": -27.9,
    "clicks": 0,
    "head": {
      "path": "music/home-yuzu-woolhill-night-head.m4a",
      "bytes": 487589,
      "sha256": "d7f4ad595c0b26b935d89ddd2ab4b38df84b8bf5d647e83ed4a767f11538afb6",
      "seconds": 30.0147,
      "same": -200.0,
      "tags": []
    }
  },
  "music.trial.loop": {
    "path": "music/trial-loop.m4a",
    "family": "music",
    "kind": "loop",
    "piece": "trial_loop",
    "version": 1,
    "libraries": [
      "vcsl"
    ],
    "loopStart": 0.125,
    "loopEnd": 13.458333333333334,
    "loopSeconds": 13.333333333333334,
    "bpm": 72,
    "bars": 4,
    "beatsPerBar": 4,
    "bytes": 225804,
    "sha256": "7f465f62d3a5b5c09da8fb95715e8679693538f1db58dd3368780048a86ad5a5",
    "seconds": 13.8653,
    "channels": 2,
    "lufs": -18.0,
    "measure": "I",
    "peak": -3.8,
    "lead": 0.0,
    "below300": 0.317,
    "monoLoss": 0.99,
    "tags": [],
    "joinJump": 0.05,
    "loopResidual": -37.3,
    "clicks": 0
  }
};
