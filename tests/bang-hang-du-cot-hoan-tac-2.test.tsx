// @vitest-environment jsdom
// Row 3i, AC-10 (E14): «Hoàn tác» after two edits that overlapped: it goes back to a value that was saved, never one only typed.
// Half of the cells; the other half runs beside it. Cases and expected values: tests/support/bang-hang-du-cot-chong.tsx.
import { vi } from "vitest";

import { overlapGrid } from "./support/bang-hang-du-cot-chong";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => {}, push: () => {} }) }));
vi.mock("sonner", () => ({ toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }) }));

overlapGrid(["Diện tích", "Phòng ngủ", "Giá chào"], true);
