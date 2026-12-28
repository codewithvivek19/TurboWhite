/** The one lens the opening is seen through, in px, and how far in front of its mark the camera starts. The phone and every object use both. */
export const LENS = 1400
export const dolly = (rise: number) => (1 - rise) * 470
/** How large a thing at the phone's own distance looks. */
export const seen = (rise: number, push = 0) => LENS / (LENS - dolly(rise) - push)
