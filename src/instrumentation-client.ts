// Next.js runs this before the page is interactive, so before its router listens. The browser's back and forward are heard
// here first: that is how the record frame can ask before typed words are left (src/components/candidate/leave-page.ts).
import { hearPageMoves } from "@/components/candidate/page-moves";

hearPageMoves();
