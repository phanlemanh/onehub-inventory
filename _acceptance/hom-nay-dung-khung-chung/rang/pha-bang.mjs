// The breaks of pha.mjs, one line each: of (the group of chay.sh), name, edits ([file, was, now]; `was` stands there exactly once, and is
// null for a new file), check ([test file, part of a case's name]), want (words of the message that case must fail with) and all (true:
// every case with that part in its name).
const C = "src/components/candidate";
const L = "src/modules/listings/ui";
const P = `${L}/record-parts`;
const TODAY = "src/modules/workspace/ui/today-screen.tsx";
const ASK_PANEL = "src/modules/messaging/ui/ask/ask-panel.tsx";
const T = "tests/hom-nay-dung-khung-chung";
const EDGE = "tests/support/right-edge.ts";
const GUARD = "tests/behavior-guard.test.ts";
const STATE = "src/modules/workspace/ui/today-state.ts";
const LEFT = "tests/mot-khoi-mot-kieu/today.test.tsx";
const LOST = "tests/don-mot-kieu/call-memory.test.tsx";
const SWITCH = "src/app/(app)/company-switch.tsx";
const ASKS_FIRST = "askOpenRecord(() => void move(companyId).then(resolve));";
/** The finder sees nothing in a sample that opens a panel on the right. */
const MISSED = "expected [] to deeply equal [ Array(1) ]";

export const BREAKS = [
  // AC-1
  {
    of: "khung",
    name: "back and forward are heard after the router",
    edits: [["src/instrumentation-client.ts", "hearPageMoves();\n", "void hearPageMoves;\n"]],
    check: [`${T}/list-record.test.tsx`, "in a browser, where the router came first"],
    want: "Lùi mà hồ sơ không đóng",
  },
  {
    of: "khung",
    name: "the list's own address is not known before the router writes it",
    edits: [
      [
        `${C}/list-address.ts`,
        'onMove(recordIdIn(search), recordIdIn(search, DRAFT_PARAM) === "1");\n        return false;',
        "void search;\n        return false;",
      ],
    ],
    check: [`${T}/list-record.test.tsx`, "in a browser, where the router came first"],
    want: "Tới mà hồ sơ không mở",
  },
  {
    of: "khung",
    name: "a closed record leaves its step in the browser",
    edits: [
      [
        `${C}/list-address.ts`,
        "if (id === null && isOver.current) {\n      isStepping.current = true;",
        "if (id === null && isOver.current && window.closed) {\n      isStepping.current = true;",
      ],
    ],
    check: [
      `${T}/list-record.test.tsx`,
      "leaves the list at once, however many rows were worked through",
    ],
    want: "đóng rồi còn thừa một bước Lùi",
  },
  {
    of: "khung",
    name: "the call opens the record to be read, not its call mode",
    edits: [
      [
        `${L}/listing-list-record.tsx`,
        "{ before: () => enterCallMode(id, start), focus: callResults }",
        "{ before: () => void start }",
      ],
    ],
    check: [`${T}/today-record.test.tsx`, "opens the unit's own record in its call mode"],
    want: "expected false to be true",
  },
  {
    of: "khung",
    name: "the record is of the unit's newest listing, not of the row's own",
    edits: [
      [
        `${L}/listing-record-full.tsx`,
        "const inView = useCallModeOf(view.id) ? view.id : pickedId;",
        "const inView = useCallModeOf(view.id) ? pickedId : pickedId;",
      ],
    ],
    check: [`${T}/today-record.test.tsx`, "is about the row's own listing"],
    want: "nút bấm không mở gì",
  },
  {
    of: "khung",
    name: "the call of a row is recorded on its unit's newest listing",
    edits: [
      [
        `${L}/listing-record-full.tsx`,
        "listing={{\n            id: picked.id,",
        "listing={{\n            id: newestId,",
      ],
    ],
    check: [`${T}/today-record.test.tsx`, "is about the row's own listing"],
    want: '"id": "',
  },
  // AC-2
  {
    of: "goi",
    name: "a lower price is sent as a price change, not as a call",
    edits: [
      [
        `${P}/call-mode-rules.ts`,
        'return input.price === undefined ? null : { field: "call", outcome, listPrice: input.price };',
        'return input.price === undefined ? null : ({ field: "listPrice", listPrice: input.price } as never);',
      ],
    ],
    check: ["tests/hom-nay-ngan.test.tsx", "gia-hieu-la"],
    want: '"field": "listPrice"',
  },
  {
    of: "goi",
    name: "the press that asked about a far price answers it the next time",
    edits: [
      [`${P}/call-mode.tsx`, "      !confirmed &&\n", "      !confirmed &&\n      !asking &&\n"],
    ],
    check: [`${T}/today-record.test.tsx`, "a far price is asked about"],
    want: "một phím vừa hỏi giá đã tự trả lời",
  },
  {
    of: "goi",
    name: "the close price is not asked for",
    edits: [
      [
        `${P}/call-mode-rules.ts`,
        "return input.closePrice === undefined || input.closeDate === undefined\n      ? null\n      : { field",
        "return input.closeDate === undefined\n      ? null\n      : { field",
      ],
    ],
    check: ["tests/hom-nay-ngan.test.tsx", ""],
    want: "expected { field: 'call'",
  },
  {
    of: "goi",
    name: "nobody answered: nothing is sent",
    edits: [
      [
        `${P}/call-mode-rules.ts`,
        '  if (!outcome) return null;\n  if (outcome === "PriceLowered" || outcome === "PriceRaised")\n    return input',
        '  if (!outcome || outcome === "NoAnswer") return null;\n  if (outcome === "PriceLowered" || outcome === "PriceRaised")\n    return input',
      ],
    ],
    check: ["tests/hom-nay-ngan.test.tsx", "khong-nghe-may"],
    want: "expected [] to deeply equal [ [ {",
  },
  {
    of: "goi",
    name: "a phone offers the four answers it had, of a unit on offer",
    edits: [
      [
        `${P}/call-result.tsx`,
        "options={oneRow ? options : options.filter((o) => o.row === 2)}",
        "options={oneRow ? options : []}",
      ],
    ],
    check: [`${T}/today-record.test.tsx`, "offers beside the list: Active"],
    want: "điện thoại thiếu kết quả của hồ sơ",
  },
  ...["Pending", "Hold"].map((status) => ({
    of: "goi",
    name: `a phone offers the answers of a unit on offer whatever the status: ${status}`,
    edits: [
      [
        `${P}/call-result.tsx`,
        "const plain = callOptions(status, tx);",
        'const plain = callOptions("Active", tx);',
      ],
    ],
    check: [`${T}/today-record.test.tsx`, `offers beside the list: ${status}`],
    want: "điện thoại thiếu kết quả của hồ sơ",
  })),
  // AC-3
  {
    of: "luu-xong",
    name: "the sentence is chosen by the row that stays, not by the answer",
    edits: [
      [
        TODAY,
        'const waits = call.outcome === "NoAnswer" && next === id;',
        "const waits = next === id;",
      ],
    ],
    check: [`${T}/today-record.test.tsx`, "the owner talked and the unit stays"],
    want: "báo căn còn chờ gọi lại dù chủ nhà đã trả lời",
  },
  {
    of: "goi",
    name: "a call saved from the sheet is sent twice",
    edits: [
      [
        `${P}/call-result.tsx`,
        "const got = await door.save({\n",
        "void door.save({ id: listing.id, version, change, at: new Date().toISOString() });\n        const got = await door.save({\n",
      ],
    ],
    check: ["tests/hom-nay-ngan.test.tsx", "gia-hieu-la"],
    want: "to have a length of 1 but got 2",
  },
  {
    of: "luu-xong",
    name: "the focus goes back to the row the call was of, which left",
    edits: [[TODAY, "if (still) to.current = next;", "if (still) to.current = null;"]],
    check: [`${T}/today-record.test.tsx`, "a call saved there is a call of the unit"],
    want: "tiêu điểm không ở nút của dòng kế",
  },
  {
    of: "luu-xong",
    name: "a late answer closes the record the person is in by now",
    edits: [
      [
        TODAY,
        "if (still) record.current?.finish();\n    return said;",
        "record.current?.finish();\n    return said;",
      ],
    ],
    check: [
      `${T}/today-record.test.tsx`,
      "an answer that comes once the person is with another unit",
    ],
    want: "khung của căn đang ghi bị đóng",
  },
  {
    of: "luu-xong",
    name: "a save that failed closes the record",
    edits: [
      [
        `${P}/call-mode.tsx`,
        "press.shown();\n        setFailed({ ...out, why, twice });\n",
        'press.shown();\n        void twice;\n        document.querySelector<HTMLElement>("[data-slot=record-close]")?.click();\n        leaveCallMode();\n        window.history.back();\n',
      ],
    ],
    check: [
      `${T}/today-record.test.tsx`,
      "leaves the record open with all that was picked and typed",
    ],
    want: "khung đóng khi lưu hỏng",
    all: true,
  },
  // AC-4
  {
    of: "roi",
    name: "the send panel reads its address while the browser is on its way back",
    edits: [
      [
        `${C}/record-panel.tsx`,
        "const sendOpenNow = heldWhileAway(() => sendOpenIn(window.location.search));",
        "const sendOpenNow = () => sendOpenIn(window.location.search);",
      ],
    ],
    check: [`${T}/leave-page.test.tsx`, "a message typed in the send panel"],
    want: "câu hỏi tự biến mất",
  },
  {
    of: "roi",
    name: "the draft reads its code while the browser is on its way back",
    edits: [
      [
        `${C}/record-panel.tsx`,
        "const draftSeedNow = heldWhileAway((): string =>",
        "const draftSeedNow = ((read: () => string) => read)((): string =>",
      ],
    ],
    check: [`${T}/leave-page.test.tsx`, "another code typed since"],
    want: "chữ đang gõ mất",
  },
  {
    of: "roi",
    name: "signing out asks nothing",
    edits: [
      [
        "src/app/(app)/account-menu.tsx",
        "askOpenRecord(() => void signOutHere())",
        "void [askOpenRecord, signOutHere()]",
      ],
    ],
    check: [`${T}/leave-by-menu.test.tsx`, "«Đăng xuất»: asks"],
    want: "đã gọi máy chủ khi chưa hỏi",
    all: true,
  },
  {
    of: "roi",
    name: "another company of the account menu asks nothing",
    edits: [[SWITCH, ASKS_FIRST, "void [askOpenRecord, move(companyId).then(resolve)];"]],
    check: [`${T}/leave-by-menu.test.tsx`, "«Đổi sàn» của menu tài khoản: asks"],
    want: "đã gọi máy chủ khi chưa hỏi",
    all: true,
  },
  {
    of: "roi",
    name: "another company of the top bar asks nothing",
    edits: [[SWITCH, ASKS_FIRST, "void [askOpenRecord, move(companyId).then(resolve)];"]],
    check: [`${T}/leave-by-menu.test.tsx`, "tên sàn trên thanh đầu: asks"],
    want: "đã gọi máy chủ khi chưa hỏi",
    all: true,
  },
  {
    of: "roi",
    name: "the companies of the top bar stay open under the question",
    edits: [[SWITCH, "value={c.id} closeOnClick>", "value={c.id}>"]],
    check: [`${T}/leave-by-menu.test.tsx`, "tên sàn trên thanh đầu: asks"],
    want: "bảng chọn còn mở dưới câu hỏi",
    all: true,
  },
  {
    of: "roi",
    name: "the company being worked in is asked about as another is",
    edits: [[SWITCH, 'if (companyId === currentId) resolve("done");\n      else ', ""]],
    check: [`${T}/leave-by-menu.test.tsx`, "the company being worked in"],
    want: "hỏi khi không rời gì",
    all: true,
  },
  // Each box of the call, no longer counted as typed on its own.
  ...[
    [
      "price",
      "(draft.price !== null && draft.price !== startPrice && draft.price !== start.price) ||",
      "",
    ],
    [
      "gross",
      "(draft.price !== null && draft.price !== startPrice && draft.price !== start.price) ||",
      "",
    ],
    ["net", "typedNet !== undefined ||", ""],
    ["broker", "draft.closeDate !== startDate ||\n    typedBroker !== null;", "draft.closeDate !== startDate;"],
    ["close-price", 'draft.closePrice.trim() !== "" ||', ""],
    ["close-date", "draft.closeDate !== startDate ||\n", ""],
    ["legalStatus", "Object.keys(draft.answers).length > 0 ||", ""],
    ["financing", "Object.keys(draft.answers).length > 0 ||", ""],
    ["floor", 'draft.floor.trim() !== "" ||', ""],
    ["note", 'draft.note.trim() !== "" ||', ""],
  ].map(([box, was, now]) => ({
    of: "roi",
    name: `the box «${box}» typed in alone is dropped without a question`,
    edits: [[`${P}/call-mode.tsx`, was, now]],
    check: [`${T}/words-left.test.tsx`, `asks before the words of «${box}»`],
    want: `đóng mà không hỏi: ${box}`,
  })),
  {
    of: "roi",
    name: "a rate as the machine filled it is asked about",
    edits: [
      [
        `${P}/call-mode.tsx`,
        "calcNow && calcNow.broker !== calcFirst?.broker ? calcNow.broker : null",
        "calc ? calc.broker : null",
      ],
    ],
    check: [`${T}/words-left.test.tsx`, "does not ask about «broker»"],
    want: "chữ như máy điền mà vẫn hỏi: broker",
  },
  {
    of: "roi",
    name: "links are not heard",
    edits: [
      [
        `${C}/leave-page.ts`,
        "useEffect(() => askBeforeLinks(() => question.current, placeOf), [placeOf]);",
        "void askBeforeLinks;",
      ],
    ],
    check: [`${T}/leave-page.test.tsx`, "asks, keeps the words"],
    want: "chữ đang gõ mất: expected [] to have a length of 1",
  },
  {
    of: "roi",
    name: "the router hears of the move that is asked about",
    edits: [
      [`${C}/page-moves.ts`, "if (isKept) event.stopImmediatePropagation();", "void isKept;"],
    ],
    check: [`${T}/list-record.test.tsx`, "in a browser, where the router came first"],
    want: "bộ dẫn trang nghe một bước không ai bấm",
  },
  {
    of: "roi",
    name: "the address is written while the browser is on its way back",
    edits: [
      [
        `${C}/leave-page.ts`,
        "export const isAwayFromPage = (): boolean => isReturning;",
        "export const isAwayFromPage = (): boolean => false;",
      ],
    ],
    check: [`${T}/list-record.test.tsx`, ""],
    want: "mục của danh sách mang mã căn",
  },
  {
    of: "roi",
    name: "a person who stays loses the focus with the field that is gone",
    edits: [
      [
        `${C}/record-panel.tsx`,
        "(isThere ? back : underQuestion())?.focus();",
        "if (isThere) back.focus();\n      void underQuestion;",
      ],
    ],
    check: [`${T}/today-record.test.tsx`, "though nothing had the focus as it asked"],
    want: "tiêu điểm rơi ra ngoài khung",
  },
  {
    of: "roi",
    name: "another row's question drops what is typed unasked",
    edits: [
      [
        TODAY,
        "frame.ask(() => {\n      frame.close();\n      open();\n    });",
        "frame.close();\n    open();",
      ],
    ],
    check: [`${T}/today-message.test.tsx`, "takes the place of a call being recorded"],
    want: "chữ đang gõ mất: expected [] to have a length of 1",
  },
  {
    of: "roi",
    name: "back is heard after the router, which has gone by the time it is asked about",
    edits: [["src/instrumentation-client.ts", "hearPageMoves();\n", "void hearPageMoves;\n"]],
    check: [`${T}/list-record.test.tsx`, "asks before the router hears of it"],
    want: "chữ đang gõ mất: expected null not to be null",
  },
  {
    of: "roi",
    name: "a call being saved is asked about",
    edits: [
      [`${P}/call-mode.tsx`, 'letGo: () => sending.current || failed?.why === "refused",', 'letGo: () => failed?.why === "refused",'],
    ],
    check: [`${T}/leave-saving.test.tsx`, "leaves at once, and the saved call is told"],
    want: "hỏi bỏ chữ của cuộc gọi đang lưu",
    all: true,
  },
  {
    of: "roi",
    name: "a call this role may not save is asked about",
    edits: [[`${P}/call-mode.tsx`, 'letGo: () => sending.current || failed?.why === "refused",', "letGo: () => sending.current,"]],
    check: [`${T}/leave-saving.test.tsx`, "after the server refused the role: leaves at once"],
    want: "hỏi dù vai này không lưu được",
    all: true,
  },
  {
    of: "roi",
    name: "a call that failed, and may be saved again, is let go",
    edits: [
      [`${P}/call-mode.tsx`, 'letGo: () => sending.current || failed?.why === "refused",', "letGo: () => sending.current || failed !== null,"],
    ],
    check: [`${T}/leave-saving.test.tsx`, "control: after a save that failed"],
    want: "chữ đang gõ mất",
    all: true,
  },
  {
    of: "roi",
    name: "the frame lets every part go with the one being saved",
    edits: [[`${C}/record-panel.tsx`, "part.dirty && !part.letGo?.()", "part.dirty"]],
    check: [`${T}/leave-saving.test.tsx`, "two parts of one record"],
    want: "chữ đang gõ mất",
  },
  {
    of: "roi",
    name: "what is let go is what was last drawn, not what is so at the press",
    edits: [
      [
        `${P}/call-mode.tsx`,
        'letGo: () => sending.current || failed?.why === "refused",',
        'letGo: () => busy || failed?.why === "refused",',
      ],
    ],
    check: [`${T}/leave-saving.test.tsx`, "as the failure comes, before the frame draws it"],
    want: "chữ đang gõ mất",
    all: true,
  },
  {
    of: "roi",
    name: "the call's own ways out do not hear that it is let go",
    edits: [
      [`${C}/record-panel.tsx`, "if (!leave?.dirty || leave.letGo?.()) {", "if (!leave?.dirty) {"],
    ],
    check: [`${T}/leave-saving.test.tsx`, "«Thôi» > while the call is being saved"],
    want: "hỏi bỏ chữ của cuộc gọi đang lưu",
    all: true,
  },
  {
    of: "roi",
    name: "a save that breaks goes on for good",
    edits: [
      [
        `${P}/call-mode.tsx`,
        '}).catch(() => failedOf(navigator.onLine ? "fault" : "offline", null));',
        "});",
      ],
    ],
    check: [`${T}/leave-saving.test.tsx`, "a save that breaks before any answer"],
    want: "lưu vỡ mà không ai nói",
  },
  // AC-5, AC-7
  {
    of: "qua-768",
    name: "a call kept on a phone opens its sheet on a wide window too",
    edits: [[TODAY, "if (item && phone) {", "if (item) {"]],
    check: [`${T}/today-768.test.tsx`, "on a wider window goes on in the unit's record"],
    want: "ngăn đáy trên máy tính",
  },
  {
    of: "qua-768",
    name: "the result picked on the phone is lost on the way",
    edits: [
      [
        TODAY,
        "record.current?.call(toRecord.listingId, { outcome: toRecord.choice });",
        "record.current?.call(toRecord.listingId);",
      ],
    ],
    check: [`${T}/today-768.test.tsx`, "on a wider window goes on in the unit's record"],
    want: "mất kết quả đã chọn",
  },
  {
    of: "qua-768",
    name: "the frame is drawn anew as the window passes 768 px",
    edits: [
      [
        `${C}/record-panel.tsx`,
        'key={closing ? leaving.key : shownKey}\n            data-slot="record-panel-content"',
        'key={`${isPhone} ${closing ? leaving.key : shownKey}`}\n            data-slot="record-panel-content"',
      ],
    ],
    check: [`${T}/today-768.test.tsx`, "keeps the words there and back"],
    want: "chữ đang gõ mất",
  },
  // AC-6
  {
    of: "nhan",
    name: "the box of a closed question stays until the frame has faded",
    edits: [
      [
        `${C}/list-record.tsx`,
        "return useContext(InsteadOpen) ? children : null;",
        "return useContext(InsteadOpen) || children ? children : null;",
      ],
    ],
    check: [`${T}/today-message.test.tsx`, "a message refused then is told, once"],
    want: "expected [] to deeply equal [ 'Tin hỏi về căn 1101 chưa đi.' ]",
  },
  {
    of: "nhan",
    name: "the question stands in a sheet from below beside the list",
    edits: [
      [
        TODAY,
        "const frame = phone === true ? null : record.current;",
        "const frame = record.current && null;",
      ],
    ],
    check: [`${T}/today-message.test.tsx`, ""],
    want: "Hôm nay tự dựng ngăn riêng: expected +0 to be 1",
  },
  // AC-8
  {
    of: "vung-hep",
    name: "a list under 800 px gets a second panel again",
    edits: [
      [
        `${C}/record-pin.ts`,
        "return windowWidth >= RECORD_BESIDE_FROM && room > 0;",
        "return windowWidth >= RECORD_BESIDE_FROM && room >= PIN_MIN_AREA;",
      ],
    ],
    check: [`${T}/narrow-call.test.tsx`],
    want: "một ngăn thứ hai cạnh danh sách",
    all: true,
  },
  {
    of: "vung-hep",
    name: "the price can be typed over while it is sent",
    edits: [
      [
        `${P}/call-mode.tsx`,
        "value={price}\n              readOnly={busy}",
        "value={price}\n              readOnly={false}",
      ],
    ],
    check: [`${T}/narrow-call.test.tsx`, "locked for as long as it takes"],
    want: "takes keys while it saves",
  },
  {
    of: "vung-hep",
    name: "a button or a key changes what was sent while it is on its way",
    edits: [[`${P}/call-mode.tsx`, "if (sending.current) return;\n    setDraft(", "setDraft("]],
    check: [`${T}/narrow-call.test.tsx`, "no button and no key changes what was sent"],
    want: "the call sent and the call shown are two",
  },
  {
    of: "vung-hep",
    name: "a price whose save failed is still the one the next price is compared with",
    edits: [[`${L}/use-listing-cell-edit.tsx`, "if (edit) answered(id, edit);", "void edit;"]],
    check: [`${T}/narrow-call.test.tsx`, "behind a lower price that failed"],
    want: "called unchanged beside a price that was never saved",
  },
  // AC-9
  {
    of: "quyen-that",
    name: "the page carries every unit of the company",
    edits: [
      [
        "src/app/(app)/list-units.ts",
        "const only = opened(listed, named);",
        "const only = new Set([...opened(listed, named), ...data.current.map((l) => l.id)]);",
      ],
    ],
    check: [`${T}/today-data.test.ts`, "carry nothing of another unit"],
    want: "trang mang hồ sơ của căn khác",
  },
  {
    of: "quyen-that",
    name: "a unit whose record was not read does not say so",
    edits: [
      [
        "src/app/(app)/list-units.ts",
        "onInventory.has(id) ? record : { ...record, unread: true as const },",
        "record,",
      ],
    ],
    check: [`${T}/today-data.test.ts`, "says that its record was not read"],
    want: "không nói là chưa đọc được hồ sơ",
  },
  {
    of: "quyen-that",
    name: "the record the address names is read for a person who has no Today",
    edits: [
      [
        "src/app/(app)/page.tsx",
        'source.kind === "ready"\n      ? await listUnits(\n          listedOn(source.data.queue),',
        'source.kind !== "loading"\n      ? await listUnits(\n          source.kind === "ready" ? listedOn(source.data.queue) : [],',
      ],
    ],
    check: [`${T}/today-page.test.tsx`, "reads no record for a person who has no Today"],
    want: "đọc hồ sơ căn cho người không có Hôm nay",
    all: true,
  },
  {
    of: "quyen-that",
    name: "a unit whose record was not read is called in a sheet beside the list",
    edits: [
      [
        TODAY,
        "onClick={() => record.current?.call(l.id)}",
        "onClick={() =>\n        units?.fullRecord?.records[l.id]?.unread ? setActive(l) : record.current?.call(l.id)\n      }",
      ],
    ],
    check: [
      `${T}/record-unread.test.tsx`,
      "a call is recorded in the same frame, on what the list knows",
    ],
    want: "còn mở ngăn đáy trên máy tính",
    all: true,
  },
  // AC-10: the finder itself made weaker, one way at a time; its own samples must notice.
  {
    of: "rao",
    name: "the kit's sheet is taken to open from below",
    edits: [[EDGE, '["SheetContent", "right"]', '["SheetContent", "bottom"]']],
    check: [GUARD, "one frame on the right of a screen"],
    want: MISSED,
  },
  {
    of: "rao",
    name: "the inbox's sheet is taken to open from below",
    edits: [[EDGE, '["PaneSheet", "right"]', '["PaneSheet", "bottom"]']],
    check: [GUARD, "one frame on the right of a screen"],
    want: MISSED,
  },
  {
    of: "rao",
    name: "a side that cannot be read is let go",
    edits: [
      [
        EDGE,
        'if (sides.includes("right") || sides.includes(UNREAD))',
        'if (sides.includes("right"))',
      ],
    ],
    check: [GUARD, "one frame on the right of a screen"],
    want: MISSED,
  },
  {
    of: "rao",
    name: "a component around a sheet is not followed",
    edits: [[EDGE, "if (name) around.add(name);", "void name;"]],
    check: [GUARD, "one frame on the right of a screen"],
    want: "expected [ …(2) ] to deeply equal [ …(4) ]",
  },
  {
    of: "rao",
    name: "only one half of a condition is read",
    edits: [
      [
        EDGE,
        "return [...sidesOf(node.whenTrue), ...sidesOf(node.whenFalse)];",
        "return sidesOf(node.whenTrue);",
      ],
    ],
    check: [GUARD, "one frame on the right of a screen"],
    want: MISSED,
  },
  {
    of: "rao",
    name: "a spread is let go",
    edits: [[EDGE, "if (mayBringSide(a.expression)) sides = [UNREAD];", "void mayBringSide;"]],
    check: [GUARD, "one frame on the right of a screen"],
    want: MISSED,
  },
  {
    of: "rao",
    name: "a spread written out is not looked into",
    edits: [
      [
        EDGE,
        "if (!ts.isObjectLiteralExpression(node)) return true;\n  return node",
        'if (!ts.isObjectLiteralExpression(node) || node.getText() !== "") return true;\n  return node',
      ],
    ],
    check: [GUARD, "one frame on the right of a screen"],
    want: "a sheet from below that says so: expected [ Array(1) ] to deeply equal []",
  },
  {
    of: "rao",
    name: "a sheet under another name is not known",
    edits: [
      [
        EDGE,
        "names.set(e.name.text, (e.propertyName ?? e.name).text)",
        "names.set(e.name.text, e.name.text)",
      ],
    ],
    check: [GUARD, "one frame on the right of a screen"],
    want: MISSED,
  },
  {
    of: "rao",
    name: "a sheet through its module is not known",
    edits: [
      [
        EDGE,
        'node.tagName.getText().split(".").at(-1)!',
        'node.tagName.getText().split(".").at(0)!',
      ],
    ],
    check: [GUARD, "one frame on the right of a screen"],
    want: MISSED,
  },
  {
    of: "rao",
    name: "a sheet passed on is let go",
    edits: [
      [
        EDGE,
        "if (SHEETS.has(name) && !followed(node))",
        'if (SHEETS.has(name) && !followed(node) && node.text === "")',
      ],
    ],
    check: [GUARD, "one frame on the right of a screen"],
    want: MISSED,
  },
  {
    of: "rao",
    name: "a sheet taken apart under another name is let go",
    edits: [[EDGE, "return !p.propertyName;", "return true;"]],
    check: [GUARD, "one frame on the right of a screen"],
    want: MISSED,
  },
  {
    of: "rao",
    name: "classes that pin a box are let go",
    edits: [[EDGE, "say(`<${tag}> is pinned`);", "void say;"]],
    check: [GUARD, "one frame on the right of a screen"],
    want: MISSED,
  },
  {
    of: "rao",
    name: "classes kept in a constant are let go",
    edits: [[EDGE, 'say("classes pin a panel");', "void say;"]],
    check: [GUARD, "one frame on the right of a screen"],
    want: MISSED,
  },
  {
    of: "rao",
    name: "a style that pins a box is let go",
    edits: [[EDGE, 'say("a style pins a panel");', "void say;"]],
    check: [GUARD, "one frame on the right of a screen"],
    want: MISSED,
  },
  {
    of: "rao",
    name: "a cover that pushes its box to the end is let go",
    edits: [
      [
        EDGE,
        'if (ground !== "cover" && has(/^inset-0$/) && has(/^justify-end$/)) return true;',
        "",
      ],
    ],
    check: [GUARD, "one frame on the right of a screen"],
    want: MISSED,
  },
  {
    of: "rao",
    name: "variants before a class hide it",
    edits: [
      [
        EDGE,
        '.replace(/^(?:[^\\s:[\\]()]*(?:\\[[^\\]]*\\]|\\([^)]*\\))?[^\\s:[\\]()]*:)+/, "")',
        "",
      ],
    ],
    check: [GUARD, "one frame on the right of a screen"],
    want: MISSED,
  },
  {
    of: "rao",
    name: "a stretched sheet of the kit is let go",
    edits: [
      [
        EDGE,
        'if (ground === "kit") return right || freeLeft;',
        'if (ground === "kit") return false;',
      ],
    ],
    check: [GUARD, "one frame on the right of a screen"],
    want: MISSED,
  },
  {
    of: "rao",
    name: "a freed left edge is let go",
    edits: [
      [
        EDGE,
        "return pushed || (right && (freeLeft || !left));",
        "return pushed || (right && !left);",
      ],
    ],
    check: [GUARD, "one frame on the right of a screen"],
    want: MISSED,
  },
  {
    of: "rao",
    name: "a box inside a cover is let go",
    edits: [[EDGE, "if (classes && covers(stringsIn(classes))) return true;", "void classes;"]],
    check: [GUARD, "one frame on the right of a screen"],
    want: MISSED,
  },
  {
    of: "rao",
    name: "a place allowed in one file is allowed in all",
    edits: [
      [
        EDGE,
        "|| RIGHT_ALLOWED[file] === tag) return;",
        "|| Object.values(RIGHT_ALLOWED).includes(tag)) return;",
      ],
    ],
    check: [GUARD, "one frame on the right of a screen"],
    want: MISSED,
  },
  {
    of: "rao",
    name: "the throw-away prototypes are read as the app",
    edits: [[EDGE, '"src/app/(app)/proto/"]', '"src/app/(app)/elsewhere/"]']],
    check: [GUARD, "one frame on the right of a screen"],
    want: "src/app/(app)/proto/a.tsx: <SheetContent> can open on the right",
  },
  {
    of: "rao",
    name: "a box that is not fixed counts as pinned",
    edits: [[EDGE, 'if (ground === "page" && !has(/^fixed$/)) return false;', ""]],
    check: [GUARD, "one frame on the right of a screen"],
    want: "a mark on the edge of a cell: expected [ Array(1) ] to deeply equal []",
  },
  {
    of: "rao",
    name: "a box with no height counts as a panel",
    edits: [[EDGE, "if (!tall) return false;", "void tall;"]],
    check: [GUARD, "one frame on the right of a screen"],
    want: "a button in a corner: expected [ Array(1) ] to deeply equal []",
  },
  {
    of: "rao",
    name: "a stylesheet is not read",
    edits: [
      [
        EDGE,
        ".filter(({ text }) => pinnedByRule(text))",
        '.filter(({ text }) => pinnedByRule(text) && text === "")',
      ],
    ],
    check: [GUARD, "one frame on the right of a screen"],
    want: MISSED,
  },
  // AC-10: the six old places put back, and a panel on another screen in three ways.
  {
    of: "rao",
    name: "the shared sheet opens on the right again",
    edits: [[`${C}/bottom-sheet.tsx`, '<SheetContent side="bottom"', '<SheetContent side="right"']],
    check: [GUARD, "finds no panel opened on the right without the record frame"],
    want: "src/components/candidate/bottom-sheet.tsx: <SheetContent> can open on the right",
  },
  {
    of: "rao",
    name: "the sheet of a call opens on the right again",
    edits: [
      [
        `${P}/call-result.tsx`,
        "<BottomSheet open={open} onClose={close} title={title} returnFocus={props.returnFocus}>",
        '<BottomSheet open={open} onClose={close} title={title} returnFocus={props.returnFocus} side="right">',
      ],
    ],
    check: [GUARD, "finds no panel opened on the right without the record frame"],
    want: "src/modules/listings/ui/record-parts/call-result.tsx: <BottomSheet> can open on the right",
  },
  {
    of: "rao",
    name: "the foot of the record opens it on the right again",
    edits: [
      [
        `${P}/call-result.tsx`,
        "<BottomSheet open={open} onClose={close} title={title} returnFocus={props.returnFocus}>",
        "<BottomSheet open={open} onClose={close} title={title} returnFocus={props.returnFocus} side={side}>",
      ],
      [`${P}/call-footer.tsx`, "<CallResultPanel\n", "<CallResultPanel\n          side={side}\n"],
    ],
    check: [GUARD, "finds no panel opened on the right without the record frame"],
    want: "src/modules/listings/ui/record-parts/call-footer.tsx: <CallResultPanel> can open on the right",
  },
  {
    of: "rao",
    name: "the message box opens on the right again",
    edits: [
      [
        ASK_PANEL,
        "<BottomSheet open onClose={close} title={title} returnFocus={returnFocus}>",
        '<BottomSheet open onClose={close} title={title} returnFocus={returnFocus} side="right">',
      ],
    ],
    check: [GUARD, "finds no panel opened on the right without the record frame"],
    want: "src/modules/messaging/ui/ask/ask-panel.tsx: <BottomSheet> can open on the right",
  },
  {
    of: "rao",
    name: "Today opens the message box on the right again",
    edits: [
      [
        ASK_PANEL,
        "<BottomSheet open onClose={close} title={title} returnFocus={returnFocus}>",
        "<BottomSheet open onClose={close} title={title} returnFocus={returnFocus} side={side}>",
      ],
      [TODAY, "<AskPanel\n", '<AskPanel\n      side={phone === true ? "bottom" : "right"}\n'],
    ],
    check: [GUARD, "finds no panel opened on the right without the record frame"],
    want: "src/modules/workspace/ui/today-screen.tsx: <AskPanel> can open on the right",
  },
  {
    of: "rao",
    name: "Today opens the sheet of a call on the right again",
    edits: [
      [
        `${P}/call-result.tsx`,
        "<BottomSheet open={open} onClose={close} title={title} returnFocus={props.returnFocus}>",
        "<BottomSheet open={open} onClose={close} title={title} returnFocus={props.returnFocus} side={side}>",
      ],
      [
        TODAY,
        "<CallResultPanel\n",
        '<CallResultPanel\n              side={phone === true ? "bottom" : "right"}\n',
      ],
    ],
    check: [GUARD, "finds no panel opened on the right without the record frame"],
    want: "src/modules/workspace/ui/today-screen.tsx: <CallResultPanel> can open on the right",
  },
  {
    of: "rao",
    name: "another screen opens the kit's own sheet",
    edits: [
      [
        "src/app/(app)/sent/side.tsx",
        null,
        'import { SheetContent } from "@/components/ui/sheet";\nexport const Side = () => <SheetContent className="w-96" />;\n',
      ],
    ],
    check: [GUARD, "finds no panel opened on the right without the record frame"],
    want: "src/app/(app)/sent/side.tsx: <SheetContent> can open on the right",
  },
  {
    of: "rao",
    name: "another screen pins a box inside its own cover",
    edits: [
      [
        "src/app/(app)/sent/side.tsx",
        null,
        'export const Side = () => (\n  <div className="fixed inset-0">\n    <aside className="absolute inset-y-0 right-0 w-96" />\n  </div>\n);\n',
      ],
    ],
    check: [GUARD, "finds no panel opened on the right without the record frame"],
    want: "src/app/(app)/sent/side.tsx: <aside> is pinned to the right by hand",
  },
  {
    of: "rao",
    name: "a stylesheet pins a panel",
    edits: [
      [
        "src/app/(app)/sent/side.css",
        null,
        ".side {\n  position: fixed;\n  top: 0;\n  right: 0;\n  bottom: 0;\n}\n",
      ],
    ],
    check: [GUARD, "finds no panel opened on the right without the record frame"],
    want: "src/app/(app)/sent/side.css: a rule pins a panel to the right by hand",
  },
  // AC-13
  {
    of: "doc-lai-that",
    name: "the record closes as its unit leaves the list",
    edits: [
      [
        `${L}/listing-list-record.tsx`,
        "return { ...now, read: withOpen(given, held.read, open) };",
        "return now;",
      ],
    ],
    check: [`${T}/record-stays.test.tsx`, "a call being recorded keeps its words"],
    want: "hồ sơ đang dùng tự đóng",
  },
  {
    of: "doc-lai-that",
    name: "a unit that can no longer be read is still drawn",
    edits: [
      [
        `${L}/listing-list-record.tsx`,
        "if (given.gone === open) {",
        "if (given.gone === open && window.closed) {",
      ],
    ],
    check: [`${T}/record-stays.test.tsx`, "says why, draws nothing of the unit"],
    want: "không nói vì sao căn không còn",
  },
  // Each box of the call, left out of the words to copy on its own.
  ...[
    ["price", "[CALL_COPY.newPrice, typed.price],", ""],
    ["gross", "[CALL_COPY.newPrice, typed.price],", ""],
    ["net", '[w("NetToSeller"), typed.net],', ""],
    ["broker", '[`${w("BrokerageFee")} %`, typed.broker],', ""],
    ["close-price", '[w("ClosePrice"), typed.closePrice],', ""],
    ["close-date", '[w("CloseDate"), typed.closeDate],', ""],
    ...["legalStatus", "financing"].map((detail) => [
      detail,
      "const said = typed.answers[detail];",
      `const said = detail === "${detail}" ? undefined : typed.answers[detail];`,
    ]),
    ["floor", "[COMPARE_COPY.field.label, typed.floor],", ""],
    ["note", "return [...lines, typed.note.trim()]", "return [...lines]"],
  ].map(([box, was, now]) => ({
    of: "doc-lai-that",
    name: `the words of the box «${box}» are not there to be copied`,
    edits: [[`${P}/call-words.ts`, was, now]],
    check: [`${T}/words-left.test.tsx`, `keeps what stood in the box «${box}»`],
    want: `chữ đang gõ mất: ${box}`,
  })),
  {
    of: "doc-lai-that",
    name: "a box of the call comes that no case knows",
    edits: [[`${P}/call-calc.tsx`, 'data-call-field="broker"', 'data-call-field="rate"']],
    check: [`${T}/words-left.test.tsx`, "has no box beside these"],
    want: "một ô của cuộc gọi chưa có ca",
  },
  {
    of: "doc-lai-that",
    // Two guards hold it since PR 464: the words leave the price out, and the calculator puts the price of before back. With the
    // first alone gone, one case of the three turns red and the second guard covers the other two; the tests are no weaker. The
    // second has a break of its own: «E1 · the price of the earlier keys stays», _acceptance/gia-chua-ro-don-vi/rang/pha-thu.sh.
    name: "the price before the net is copied beside it",
    edits: [
      [`${P}/call-mode.tsx`, "netAlone === null ? draft.price : null", "draft.price"],
      [
        `${P}/call-calc.tsx`,
        "return { calc, typed: before === undefined ? typed : before };",
        "return { calc, typed };",
      ],
    ],
    check: [`${T}/words-left.test.tsx`, "leaves out the price"],
    want: "chép cả giá người dùng đã thay",
    all: true,
  },
  {
    of: "doc-lai-that",
    name: "the net is copied beside the price it gave",
    edits: [
      [`${P}/call-mode.tsx`, "netAlone === null ? draft.price : null", "draft.price"],
      [`${P}/call-mode.tsx`, " && !grossAfter(calcNow, ready ?? [])", ""],
    ],
    check: [`${T}/words-left.test.tsx`, "says the price a net gives"],
    want: "một giá mà chép hai dòng",
  },
  {
    of: "doc-lai-that",
    name: "what is typed stays for another person",
    edits: [[`${L}/listing-list-record.tsx`, "              key={hands}\n", ""]],
    check: [`${T}/today-record.test.tsx`, "keeps nothing typed for another person"],
    want: "chữ của người trước còn trên màn",
  },
  {
    of: "doc-lai-that",
    name: "the page is read without the open record in its address",
    edits: [
      [
        `${C}/list-address.ts`,
        'window.history.replaceState(isOver.current ? { [OVER_LIST]: true } : null, "", hrefOf(id));',
        "void OVER_LIST;",
      ],
    ],
    check: [
      `${T}/record-stays.test.tsx`,
      "is made with the record in the address the router knows",
    ],
    want: "đọc lại trang mà không hỏi căn đang mở",
  },
  // AC-1, AC-6: the place of the list as the frame closes
  {
    of: "khung",
    name: "the row's button takes the focus as the browser would give it",
    edits: [
      [`${C}/focus-in-place.ts`, "target?.focus({ preventScroll: true });", "target?.focus();"],
    ],
    check: [`${T}/today-record.test.tsx`, "closing it leaves the list where it was scrolled"],
    want: "danh sách nhảy khi khung đóng",
  },
  {
    of: "khung",
    name: "the frame dims the list and lies over it",
    edits: [
      [
        `${C}/record-panel.tsx`,
        "{/* A non-modal dialog: it has its own name and «Đóng», and the grid beside it stays usable. */}",
        '<div data-slot="record-panel-overlay" className="fixed inset-0 bg-black/10" />',
      ],
    ],
    check: [`${T}/list-record.test.tsx`, "in the page address, with the list still in use"],
    want: "một lớp mờ phủ lên danh sách",
  },
  {
    of: "nhan",
    name: "the row's button takes the focus as the browser would give it",
    edits: [
      [`${C}/focus-in-place.ts`, "target?.focus({ preventScroll: true });", "target?.focus();"],
    ],
    check: [`${T}/today-message.test.tsx`, "closing it leaves the list where it was scrolled"],
    want: "danh sách nhảy khi khung đóng",
  },
  {
    of: "nhan",
    name: "the focus goes to a button of the frame that fades away",
    edits: [
      [TODAY, '(press) => press.closest("[inert]") === null,', "(press) => press.isConnected,"],
    ],
    check: [
      `${T}/today-message.test.tsx`,
      "with no unit left on Today the focus is on the first thing",
    ],
    want: "con trỏ rơi mất",
  },
  // The cases of signed rows that were changed (bai-cu-phai-doi.md): each of them is broken once, in every place it runs in.
  ...["3600000000", "2400000000"].map((price) => ({
    of: "bai-cu",
    name: `cham-hai-lan-khong-doi-gia: ${price} in the sheet is sent as a price change, not as a call`,
    edits: [
      [
        `${P}/call-mode-rules.ts`,
        'return input.price === undefined ? null : { field: "call", outcome, listPrice: input.price };',
        'return input.price === undefined ? null : ({ field: "listPrice", listPrice: input.price } as never);',
      ],
    ],
    check: ["tests/cham-hai-lan-khong-doi-gia.test.tsx", `the call panel saves ${price} at once`],
    want: "to match object { field: 'call'",
  })),
  {
    of: "bai-cu",
    name: "call: a note on its way is asked about",
    edits: [
      [`${P}/call-mode.tsx`, 'letGo: () => sending.current || failed?.why === "refused",', 'letGo: () => failed?.why === "refused",'],
    ],
    check: ["tests/don-mot-kieu/call.test.tsx", "a note on its way"],
    want: "asked to drop a note that is being saved",
    all: true,
  },
  {
    of: "bai-cu",
    name: "hom-nay-man: a saved call leaves the list as it was",
    edits: [[TODAY, "setQueue((q) => q && after(q));", "void after;"]],
    check: ["tests/hom-nay-man.test.tsx", "luu-giu-gia-roi-danh-sach"],
    want: "expected 'Hàng tươi 3/5 căn",
    all: true,
  },
  {
    of: "bai-cu",
    name: "nhan-chu-nha-hom-nay: the questions are not asked for again",
    edits: [[TODAY, "    void asks.again();\n", ""]],
    check: ["tests/nhan-chu-nha-hom-nay.test.tsx", "a call that was saved starts another round"],
    want: "expected +0 to be 1",
    all: true,
  },
  {
    of: "bai-cu",
    name: "call-today: a refusal after a lost answer is told as any refusal",
    edits: [
      [
        `${P}/call-lost.ts`,
        'if (first === undefined || why !== "conflict") return { why, before: false };',
        "if (first || !first) return { why, before: false };",
      ],
    ],
    check: ["tests/don-mot-kieu/call-today.test.tsx", "the same unit opened again after a lost"],
    want: "Today asked to save again a call that may be saved",
    all: true,
  },
  {
    of: "bai-cu",
    name: "call-today: one mark of a lost answer for every unit",
    edits: [
      [
        `${P}/call-lost.ts`,
        "const first = lost.get(id);\n      if (mayBeSaved(why)) {",
        "const first = [...lost.values()][0];\n      if (mayBeSaved(why)) {",
      ],
    ],
    check: ["tests/don-mot-kieu/call-today.test.tsx", "control: another unit refused"],
    want: "another unit told as a lost answer",
    all: true,
  },
  {
    of: "bai-cu",
    name: "nhac-coc-tam-ngung-man: a call nobody answered takes the unit out",
    edits: [[STATE, 'outcome !== "NoAnswer"', "outcome.length > 0"]],
    check: ["tests/nhac-coc-tam-ngung-man.test.tsx", "khong-nghe"],
    want: "Unable to find an element with the text: [Toà] · A-05",
    all: true,
  },
  {
    of: "bai-cu",
    name: "nhac-coc-tam-ngung-man: a call someone answered leaves the measure as it was",
    edits: [[TODAY, "setQueue((q) => q && after(q));", "void after;"]],
    check: ["tests/nhac-coc-tam-ngung-man.test.tsx", "co-nghe"],
    want: "expected 'Hàng chờ đã hỏi 1/3 căn'",
    all: true,
  },
  {
    of: "bai-cu",
    name: "nhac-coc-tam-ngung-man: a paused unit is offered the answers of one on offer",
    edits: [
      [
        `${P}/call-mode-rules.ts`,
        "const outcomes = OUTCOMES_BY_STATUS[status];",
        "const outcomes = OUTCOMES_BY_STATUS.Active;",
      ],
    ],
    check: ["tests/nhac-coc-tam-ngung-man.test.tsx", "bang-hold"],
    want: "Hold reminder offers PriceLowered",
    all: true,
  },
  {
    of: "bai-cu",
    name: "nhac-coc-tam-ngung-man: a deposited unit is offered the answers of one on offer",
    edits: [
      [
        `${P}/call-mode-rules.ts`,
        "const outcomes = OUTCOMES_BY_STATUS[status];",
        "const outcomes = OUTCOMES_BY_STATUS.Active;",
      ],
    ],
    check: ["tests/nhac-coc-tam-ngung-man.test.tsx", "bang-pending"],
    want: "expected [ 'PriceLowered'",
    all: true,
  },
  {
    of: "bai-cu",
    name: "nhac-coc-tam-ngung-man: the answer picked before the reload is forgotten",
    edits: [[TODAY, "setFirstChoice(kept?.choice ?? null);", "setFirstChoice(null);"]],
    check: ["tests/nhac-coc-tam-ngung-man.test.tsx", "phien-goi"],
    want: "expected 'false' to be 'true'",
    all: true,
  },
  {
    of: "bai-cu",
    name: "today: a call does not wait for the one of its unit that is being saved",
    edits: [
      [
        `${P}/call-result.tsx`,
        "        if (ahead) await ahead.catch(() => null);\n        if (going.ahead) await going.ahead;\n",
        "",
      ],
      [
        `${L}/use-listing-cell-edit.tsx`,
        '          if (ahead) await ahead.catch(() => "fault" as const);\n          if (also) await also;\n',
        "",
      ],
    ],
    check: [LEFT, "sent again while the first one saves"],
    want: "two saves of one listing at once",
    all: true,
  },
  {
    of: "bai-cu",
    name: "today: an answer puts back the list as it was when its call was sent",
    edits: [[TODAY, "setQueue((q) => q && after(q));", "setQueue(queue && after(queue));"]],
    check: [LEFT, "another one saved first"],
    want: "the unit saved first is on the list again",
    all: true,
  },
  {
    of: "bai-cu",
    name: "today: an answer drops what the page read since",
    edits: [[TODAY, "setQueue((q) => q && after(q));", "setQueue(queue && after(queue));"]],
    check: [LEFT, "the page read again since"],
    want: "expected [ 1, 2 ] to deeply equal [ 1, 2, 3 ]",
    all: true,
  },
  {
    of: "bai-cu",
    name: "today: a late answer names the row for the call open by then",
    edits: [[TODAY, "if (still) to.current = next;", "to.current = next;"]],
    check: [LEFT, "another call open since"],
    want: "[Toà] · A-01",
    all: true,
  },
  {
    of: "bai-cu",
    name: "today: a late answer moves the cursor of a person who went on",
    edits: [
      [
        TODAY,
        "if (still) to.current = next;",
        "to.current = next;\n    if (next) focusRow(buttons.current, next);",
      ],
    ],
    check: [LEFT, "nothing open since"],
    want: "[Toà] · A-01",
    all: true,
  },
  {
    of: "bai-cu",
    name: "today: a saved call names no row to go on with",
    edits: [[TODAY, "if (still) to.current = next;", "void to;"]],
    check: [LEFT, "still open: the cursor goes on"],
    want: "expected <body",
    all: true,
  },
  {
    of: "bai-cu",
    name: "call-memory: a lost answer is forgotten when the screen is drawn again",
    edits: [
      [
        `${P}/call-lost.ts`,
        "return useContext(LostCallContext) ?? own;",
        "void useContext(LostCallContext);\n  return own;",
      ],
    ],
    check: [LOST, "look first, nothing sent"],
    want: "the call was kept twice and nothing said so",
    all: true,
  },
  {
    of: "bai-cu",
    name: "call-memory: an answer lost on the way is not told to the next call",
    edits: [
      [
        `${P}/call-lost.ts`,
        "return useContext(LostCallContext) ?? own;",
        "void useContext(LostCallContext);\n  return own;",
      ],
    ],
    check: [LOST, "then its answer is lost: look first"],
    want: "sent beside a call nobody knows of",
    all: true,
  },
  {
    of: "bai-cu",
    name: "call-memory: a call does not wait for one sent from a page that is gone",
    edits: [
      [
        `${P}/call-lost.ts`,
        "return { ahead, over: () => done() };",
        "return { ahead: undefined, over: () => done() };",
      ],
    ],
    check: [LOST, "control: "],
    want: "it did not wait for the one before",
    all: true,
  },
];
