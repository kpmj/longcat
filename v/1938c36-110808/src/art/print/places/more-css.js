/* What moves at the five stops of 2026-12-07 (places/more.js), each motion one that no other stop has (the designer: 「不要使用
   重複的動畫特效和音源」; docs/place-playbook.md, "Nothing repeated"). The calm stays: at rest a thing is still or
   moves a very little; pressed, it does once what that thing does, in time with its sound (tools/audio/pieces/
   five_taps.py: the hay bale's run down and back, the blind's climb and fall, the fish's splash as it lands). All of it inside the reduced-motion block. What is drawn in
   code turns about its own 0 0 (the buoy's waterline, the vane's rod, a plume's foot, the blind's top, the boat's
   waterline), as the windmill's sails do. */
export const MORE_CSS = `
@media (prefers-reduced-motion: no-preference) {
  /* the lighthouse: its beam turns, seen from the side as a wedge that narrows, crosses and widens again; slowly all
     night, once when the lamp is pressed. The bell buoy rocks on the swell, hard when pressed. The telescope tilts
     up and sweeps the horizon */
  .lc-beam-night { animation: lc-beam 9s linear infinite; }
  .lc-tapped .lc-beam { animation: lc-beam-go 1.4s linear 1 !important; }
  .lc-buoy { animation: lc-buoy 3.4s ease-in-out infinite; }
  .lc-tapped .lc-buoy { animation: lc-buoy-go 1.4s ease-out 0s 1 !important; }
  .lc-tapped .lc-scope { animation: lc-scope-go 1.4s ease-in-out 1; }
  /* the dyer's river: the pot rocks and settles; bubbles come up in the big vats, one now and then, a run of them
     when pressed; the fish's fin shows now and then, and pressed it leaps in an arc */
  .lc-tapped .lc-wobble { animation: lc-wobble-go 1.2s ease-out 1; }
  .lc-bub { transform-box: fill-box; transform-origin: 50% 50%; opacity: 0; animation: lc-bub 6s ease-in infinite; animation-delay: calc(var(--i) * -1.9s); }
  .lc-tapped .lc-bub { animation: lc-bub-go .65s ease-out 2; animation-delay: calc(var(--i) * .11s); }
  .lc-fin { opacity: 0; animation: lc-fin 6.5s ease-in-out infinite; }
  .lc-tapped .lc-fin { animation: none; opacity: 0; }
  .lc-tapped .lc-ayu { animation: lc-ayu-go .68s cubic-bezier(.3, .1, .6, 1) 1; }
  /* the wool hill: the weathercock trembles in the wind and swings right round when pressed; the far sheep cross
     their fence one after another (the page keeps which side they are on: lc-flock-over), each with a hop; one
     grazes; the hay bale rolls a quarter turn and back */
  .lc-vane { animation: lc-vane 6s ease-in-out infinite; }
  .lc-tapped .lc-vane { animation: lc-vane-go 1.3s cubic-bezier(.2, .6, .3, 1) 0s 1 !important; }
  .lc-sheep { transition: transform .4s ease-in-out; transition-delay: calc(var(--i) * .28s); }
  .lc-tapped .lc-sheep-hop { animation: lc-sheep-hop .4s ease-out 1 both; animation-delay: calc(var(--i) * .28s); }
  .lc-graze { transform-box: fill-box; transform-origin: 20% 30%; animation: lc-graze 7s ease-in-out infinite; }
  .lc-tapped .lc-roll { animation: lc-roll-go 1.3s ease-in-out 1; }
  /* the moon-viewing hill: the pampas plumes lean in the air, and a wave runs through them when pressed; the blind
     rolls up and comes down; the mortar takes a thump */
  .lc-plume { animation: lc-plume 6.5s ease-in-out infinite; animation-delay: calc(var(--i) * -.9s); }
  .lc-tapped .lc-plume { animation: lc-plume-go .9s ease-out 1 both !important; animation-delay: calc(var(--i) * .12s) !important; }
  .lc-tapped .lc-blind { animation: lc-blind-go 1.4s ease-in-out 1; }
  .lc-tapped .lc-thud { animation: lc-thud-go .7s ease-out 1; }
  /* the blossom bridge: the boat tugs at its mooring and drifts out when pressed; the shamisen's strings shiver */
  .lc-boat { animation: lc-boat 5.5s ease-in-out infinite; }
  .lc-tapped .lc-boat { animation: lc-boat-go 1.4s ease-in-out 0s 1 !important; }
  .lc-tapped .lc-twang { animation: lc-twang-go .9s linear 1; }
}
.lc-beam-day, .lc-ayu { opacity: 0; }
.lc-flock-over .lc-sheep { transform: translate(var(--lc-x), var(--lc-y)); }
@keyframes lc-beam { 0%, 100% { transform: scaleX(1); opacity: .3; } 22% { transform: scaleX(.12); opacity: .12; } 25% { transform: scaleX(-.12); opacity: .12; } 50% { transform: scaleX(-1); opacity: .3; } 72% { transform: scaleX(-.12); opacity: .12; } 75% { transform: scaleX(.12); opacity: .12; } }
@keyframes lc-beam-go { 0% { transform: scaleX(1); opacity: 0; } 8% { opacity: .5; } 23% { transform: scaleX(.12); opacity: .2; } 27% { transform: scaleX(-.12); opacity: .2; } 50% { transform: scaleX(-1); opacity: .5; } 73% { transform: scaleX(-.12); opacity: .2; } 77% { transform: scaleX(.12); opacity: .2; } 92% { opacity: .5; } 100% { transform: scaleX(1); opacity: 0; } }
@keyframes lc-buoy { 0%, 100% { transform: rotate(-5deg); } 50% { transform: rotate(5deg); } }
@keyframes lc-buoy-go { 0% { transform: rotate(0deg); } 14% { transform: rotate(-17deg); } 34% { transform: rotate(14deg); } 54% { transform: rotate(-10deg); } 74% { transform: rotate(6deg); } 100% { transform: rotate(0deg); } }
@keyframes lc-scope-go { 0%, 100% { transform: rotate(0deg); } 22% { transform: rotate(-15deg); } 40% { transform: rotate(-15deg); } 68% { transform: rotate(6deg); } 84% { transform: rotate(-2deg); } }
@keyframes lc-wobble-go { 0%, 100% { transform: rotate(0deg); } 14% { transform: rotate(-7deg); } 34% { transform: rotate(5deg); } 54% { transform: rotate(-3.5deg); } 72% { transform: rotate(2deg); } 88% { transform: rotate(-1deg); } }
@keyframes lc-bub { 0%, 78% { transform: translateY(0) scale(.5); opacity: 0; } 82% { opacity: .9; } 95% { transform: translateY(-13px) scale(1.05); opacity: .9; } 100% { transform: translateY(-15px) scale(1.5); opacity: 0; } }
@keyframes lc-bub-go { 0% { transform: translateY(0) scale(.5); opacity: 0; } 15% { opacity: .95; } 80% { transform: translateY(-14px) scale(1.05); opacity: .95; } 100% { transform: translateY(-16px) scale(1.55); opacity: 0; } }
@keyframes lc-fin { 0%, 100% { transform: translateX(0); opacity: 0; } 4% { opacity: .85; } 12% { transform: translateX(7px); opacity: .85; } 16% { transform: translateX(9px); opacity: 0; } }
@keyframes lc-ayu-go { 0% { transform: translate(0, 2px) rotate(-58deg); opacity: 0; } 8% { opacity: 1; } 25% { transform: translate(7px, -17px) rotate(-30deg); } 50% { transform: translate(14px, -23px) rotate(0deg); } 75% { transform: translate(21px, -17px) rotate(30deg); } 92% { opacity: 1; } 100% { transform: translate(28px, 2px) rotate(58deg); opacity: 0; } }
@keyframes lc-vane { 0%, 100% { transform: scaleX(1); } 50% { transform: scaleX(.84); } }
@keyframes lc-vane-go { 0% { transform: scaleX(1); } 25% { transform: scaleX(-1); } 50% { transform: scaleX(1); } 75% { transform: scaleX(-1); } 100% { transform: scaleX(1); } }
@keyframes lc-sheep-hop { 0%, 100% { transform: translateY(0); } 45% { transform: translateY(-8px); } }
@keyframes lc-graze { 0%, 30%, 100% { transform: rotate(0deg); } 8%, 22% { transform: rotate(-24deg); } }
@keyframes lc-roll-go { 0%, 72%, 100% { transform: translateX(0) rotate(0deg); } 28%, 46% { transform: translateX(15px) rotate(90deg); } }
@keyframes lc-plume { 0%, 100% { transform: rotate(-1.5deg); } 50% { transform: rotate(2.5deg); } }
@keyframes lc-plume-go { 0%, 100% { transform: rotate(0deg); } 30% { transform: rotate(17deg); } 62% { transform: rotate(-4deg); } 82% { transform: rotate(1.5deg); } }
@keyframes lc-blind-go { 0%, 76%, 100% { transform: scaleY(1); } 25%, 50% { transform: scaleY(.24); } }
@keyframes lc-thud-go { 0%, 100% { transform: scale(1, 1); } 9% { transform: scale(1.06, .9); } 32% { transform: scale(.98, 1.04); } 58% { transform: scale(1.01, .99); } }
@keyframes lc-boat { 0%, 100% { transform: translateX(0) rotate(-.8deg); } 50% { transform: translateX(2.5px) rotate(.8deg); } }
@keyframes lc-boat-go { 0%, 100% { transform: translateX(0) rotate(0deg); } 45% { transform: translateX(-20px) rotate(-2.2deg); } 60% { transform: translateX(-20px) rotate(1deg); } }
@keyframes lc-twang-go { 0%, 100% { transform: rotate(0deg); } 8% { transform: rotate(1.7deg); } 20% { transform: rotate(-1.5deg); } 33% { transform: rotate(1.2deg); } 46% { transform: rotate(-.9deg); } 60% { transform: rotate(.6deg); } 75% { transform: rotate(-.35deg); } 90% { transform: rotate(.15deg); } }
`;
