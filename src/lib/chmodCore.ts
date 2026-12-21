// chmod calculator core: octal <-> symbolic permission conversion.
// Pure functions — no bitwise cleverness that obscures meaning.

export type PermissionClass = 'owner' | 'group' | 'other';
export type PermissionBits = Record<PermissionClass, { r: boolean; w: boolean; x: boolean }>;

export const SPECIAL_BITS = { setuid: 4, setgid: 2, sticky: 1 } as const;

export function parseOctal(input: string): { bits: PermissionBits; special: number } | { error: string } {
  const cleaned = input.trim();
  if (!/^[0-7]{3,4}$/.test(cleaned)) {
    return { error: 'Enter 3 or 4 octal digits (0-7), e.g. 755 or 4755.' };
  }
  const digits = cleaned.split('').map(Number);
  const hasSpecial = digits.length === 4;
  const special = hasSpecial ? digits[0] : 0;
  const perms = hasSpecial ? digits.slice(1) : digits;
  const classes: PermissionClass[] = ['owner', 'group', 'other'];
  const bits = {} as PermissionBits;
  classes.forEach((cls, i) => {
    const v = perms[i];
    bits[cls] = { r: (v & 4) !== 0, w: (v & 2) !== 0, x: (v & 1) !== 0 };
  });
  return { bits, special };
}

export function toOctal(bits: PermissionBits, special = 0): string {
  const classes: PermissionClass[] = ['owner', 'group', 'other'];
  const digit = (c: PermissionClass) =>
    (bits[c].r ? 4 : 0) + (bits[c].w ? 2 : 0) + (bits[c].x ? 1 : 0);
  const base = classes.map(digit).join('');
  return special > 0 ? `${special}${base}` : base;
}

export function toSymbolic(bits: PermissionBits, special = 0): string {
  const classes: PermissionClass[] = ['owner', 'group', 'other'];
  const triplet = (c: PermissionClass) =>
    `${bits[c].r ? 'r' : '-'}${bits[c].w ? 'w' : '-'}${bits[c].x ? 'x' : '-'}`;
  const out = classes.map(triplet).join('');
  // ls-style rendering of special bits over the execute positions.
  const chars = out.split('');
  if (special & SPECIAL_BITS.setuid) chars[2] = bits.owner.x ? 's' : 'S';
  if (special & SPECIAL_BITS.setgid) chars[5] = bits.group.x ? 's' : 'S';
  if (special & SPECIAL_BITS.sticky) chars[8] = bits.other.x ? 't' : 'T';
  return chars.join('');
}

export function parseSymbolic(input: string): { bits: PermissionBits; special: number } | { error: string } {
  const cleaned = input.trim();
  if (!/^[rwxtsS-]{9}$/.test(cleaned)) {
    return { error: 'Enter exactly 9 symbolic characters, e.g. rwxr-xr-x.' };
  }
  // Validate positional meaning rather than silently dropping impossible bits:
  // read/write positions admit only r/w or -; s belongs to owner/group execute,
  // and t belongs to other execute in ls-style output.
  for (const pos of [0, 3, 6]) {
    if (!/^[r-]$/.test(cleaned[pos])) return { error: `Position ${pos + 1} must be r or -.` };
  }
  for (const pos of [1, 4, 7]) {
    if (!/^[w-]$/.test(cleaned[pos])) return { error: `Position ${pos + 1} must be w or -.` };
  }
  if (!/^[xsS-]$/.test(cleaned[2])) return { error: 'Position 3 must be x, s, S, or -.' };
  if (!/^[xsS-]$/.test(cleaned[5])) return { error: 'Position 6 must be x, s, S, or -.' };
  if (!/^[xtT-]$/.test(cleaned[8])) return { error: 'Position 9 must be x, t, T, or -.' };
  const cls = (slice: string) => ({
    r: slice[0] === 'r',
    w: slice[1] === 'w',
    x: slice[2] === 'x' || slice[2] === 's' || slice[2] === 't',
  });
  const bits: PermissionBits = {
    owner: cls(cleaned.slice(0, 3)),
    group: cls(cleaned.slice(3, 6)),
    other: cls(cleaned.slice(6, 9)),
  };
  let special = 0;
  if (cleaned[2] === 's' || cleaned[2] === 'S') special += SPECIAL_BITS.setuid;
  if (cleaned[5] === 's' || cleaned[5] === 'S') special += SPECIAL_BITS.setgid;
  if (cleaned[8] === 't' || cleaned[8] === 'T') special += SPECIAL_BITS.sticky;
  return { bits, special };
}
