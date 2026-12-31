// The look a site gives the emails the platform writes for it: values only, the words stay the platform's. A value
// the platform does not know is left out, and a colour that cannot be read on its ground gives way to one that can.
export const MAIL_TEMPLATES = ["plain", "card", "banner", "centred"] as const;
export const MAIL_COLORS = ["surface", "raised", "ink", "muted", "line", "accent", "accentInk"] as const;
export const MAIL_FONTS = ["sans", "serif", "mono"] as const;
export const MAIL_BUTTONS = ["filled", "outlined"] as const;
export const MAIL_RADIUS_MAX = 24;

// Six hexadecimal digits, such as "#1a2b3c": an email reads no CSS variable and no other notation.
export type MailHex = `#${string}`;

// Named like the site's colour tokens. `surface`: the ground of the email. `raised`: the panel a layout sets on it.
// `ink`: titles and text. `muted`: small print. `line`: rules and borders. `accent`: the button and the links.
// `accentInk`: the button's label.
export type MailColors = Partial<Record<(typeof MAIL_COLORS)[number], MailHex>>;

export interface MailStyle {
  // `plain`: a column of text. `card`: the message in a panel. `banner`: a band of the accent above the message.
  // `centred`: a narrow centred column.
  template?: (typeof MAIL_TEMPLATES)[number];
  colors?: MailColors;
  // The corner of the button, in pixels, from 0 to 24; a panel takes twice as much.
  radius?: number;
  font?: (typeof MAIL_FONTS)[number];
  button?: (typeof MAIL_BUTTONS)[number];
}
