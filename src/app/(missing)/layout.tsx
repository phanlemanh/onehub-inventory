/**
 * The App Shell for an address no screen answers. The same frame as the internal screens, but in its own group without
 * their loading boundary: the not-found answer is decided before the first byte, so it goes out as a real 404 and
 * sign-in as a real redirect (row VP13; a page under a loading boundary has already sent 200).
 */
export { default } from "../(app)/layout";
