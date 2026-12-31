// What the platform's blog answers say they show: the entries' ids, and when the next scheduled article comes due.
export const ENTRIES_HEADER = "cosmofront-entries";
export const UNTIL_HEADER = "cosmofront-until";
// Said instead of the ids by an answer that shows more entries than a kept page may be labelled with.
export const ENTRIES_TOO_MANY = "*";

// What a kept page tells the platform it shows, so a change to one of those entries empties it.
export const PAGE_ENTRIES_HEADER = "x-cosmofront-entries";

// A page that cannot name every entry it shows is not kept: a change to one of them would not empty it.
export const UNLABELLED_CACHE = "private, no-store";
