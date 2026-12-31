// What a browser bundle gets in place of the server entry, which holds the site's keys: it exports nothing, so the
// build stops on the import.
throw new Error("@cosmofront/platform/server reads the site's keys: import it from server code only.");

export {};
