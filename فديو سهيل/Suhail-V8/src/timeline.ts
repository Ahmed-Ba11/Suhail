// The single source of timing (seconds). Picture, words and voice all read from here.
export type Line = {at: number; dur: number; text: string; pos: 'low' | 'mid' | 'star' | 'alone' | 'side' | 'top' | 'end' | 'tag'; until: number};
export const LINES: Line[] = [
  {at: 1.6, dur: 2.98, until: 4.7, pos: 'low', text: 'تسأل وين تروح، والكل عنده رأي.'},
  {at: 5.5, dur: 3.57, until: 9.1, pos: 'mid', text: 'ترشيحات كثيرة، ولا واحد يعرف ذوقك.'},
  {at: 9.45, dur: 1.85, until: 11.35, pos: 'star', text: 'بس فيه نجم يدلّك.'},
  {at: 11.75, dur: 0.6, until: 0, pos: 'star', text: ''},
  {at: 13.0, dur: 3.22, until: 16.3, pos: 'alone', text: 'اختر مدينتك، وقل له وش بخاطرك.'},
  {at: 17.6, dur: 3.74, until: 21.45, pos: 'side', text: 'يرشّح لك مكان على ذوقك، ويقول لك ليه.'},
  {at: 21.9, dur: 2.91, until: 24.95, pos: 'top', text: 'الأنسب لك، والأقرب، والأوفر.'},
  {at: 25.4, dur: 3.5, until: 29.05, pos: 'side', text: 'شوف تفاصيل المكان، واسأله عن اللي يهمّك.'},
  {at: 29.4, dur: 3.58, until: 33.1, pos: 'side', text: 'عجبك؟ قل له يضيفه لمشوارك.'},
  {at: 33.5, dur: 3.75, until: 37.4, pos: 'side', text: 'يجمع محطّاتك، ويدلّك عليها وحدة وحدة.'},
  {at: 37.7, dur: 4.22, until: 42.0, pos: 'side', text: 'وصلت؟ أكّد زيارتك، وسجّل كم صرفت.'},
  {at: 42.5, dur: 3.12, until: 45.65, pos: 'side', text: 'وفي خطاك، كل رحلاتك ومصروفها.'},
  {at: 46.0, dur: 3.48, until: 49.55, pos: 'side', text: 'وكل مكان زرته، يصير نجمة في رحلتك.'},
  {at: 49.8, dur: 3.35, until: 53.2, pos: 'side', text: 'سوّ منها دليلك، وشاركه مع غيرك.'},
  {at: 53.7, dur: 2.84, until: 56.6, pos: 'end', text: 'من زمان، وسهيل يدلّ المسافر.'},
  {at: 57.0, dur: 2.5, until: 99, pos: 'tag', text: 'وين ما تبي تروح، سهيل يدلّك.'},
];
// t, centre x, centre y, scale, then tilt in degrees: x, y, z
export const POSES: number[][] = [
  [11.1, 1120, 1980, 1.95, 16, -42, 12],
  [12.1, 985, 765, 1.6, 5, -17, 7], [12.55, 975, 760, 1.58, 5, -14, 6.5],
  [13.5, 560, 540, 1, 2, 15, -1.5],
  [21.3, 560, 540, 1, 2, 13, -1.5], [22.05, 960, 1190, 0.95, 22, 0, 0],
  [24.65, 960, 1190, 0.95, 22, 0, 0], [25.45, 560, 560, 1.1, 2, 17, -1.5],
  [26.6, 560, 545, 1.1, 2, 17, -1.5], [27.2, 560, 540, 1, 2, 14, -1.5],
  [53.0, 560, 540, 1, 2, 14, -1.5], [54.0, 560, 1780, 0.94, 14, 26, -4],
];
// Screen changes. One move only: the next screen pushes in from the left, as in the app.
export const SCREENS: [number, string][] = [
  [0, 'brand'], [12.7, 'choosecity'], [14.45, 'home'], [16.2, 'typing'], [17.5, 'answered'], [21.2, 'results'],
  [24.8, 'detail'], [26.5, 'reply'], [29.2, 'save'], [33.2, 'begin'], [35.35, 'route'],
  [37.55, 'visit'], [41.95, 'past'], [43.45, 'day'], [45.6, 'sky'], [49.55, 'guide'],
];
export const TAPS: [number, number, number][] = [
  [14.35, 330, 614], [16.1, 196, 787], [17.4, 36, 797], [35.25, 196, 806],
  [39.75, 196, 722], [41.85, 196, 731], [43.35, 196, 560], [45.5, 287, 483], [49.45, 312, 780],
];
// A card leaves the exact place it has on the screen (box, in app points), is read, then goes back.
export type Lift = {img: string; box: [number, number, number, number]; t0: number; t1: number; cx: number; cy: number; w: number; r?: number};
export const LIFTS: Lift[] = [
  {img: 'place', box: [19, 251, 354, 329], t0: 18.4, t1: 20.75, cx: 1290, cy: 680, w: 660},
  {img: 'ask', box: [19, 236, 355, 254], t0: 27.1, t1: 28.75, cx: 1290, cy: 660, w: 780},
  {img: 'added', box: [8, 484, 377, 166], t0: 29.95, t1: 32.7, cx: 1290, cy: 630, w: 800, r: 26},
  {img: 'stops', box: [16, 461, 361, 306], t0: 33.75, t1: 34.85, cx: 1290, cy: 670, w: 720, r: 22},
  {img: 'map', box: [0, 231, 393, 184], t0: 35.85, t1: 37.1, cx: 1290, cy: 650, w: 820, r: 22},
  {img: 'confirm', box: [0, 577, 393, 275], t0: 38.1, t1: 39.3, cx: 1290, cy: 660, w: 740},
  {img: 'amount', box: [0, 531, 393, 321], t0: 40.2, t1: 41.45, cx: 1290, cy: 660, w: 740},
  {img: 'trip', box: [16, 133, 361, 318], t0: 43.9, t1: 45.1, cx: 1290, cy: 680, w: 690, r: 22},
];
