// A saved chat is an automation run when the server says so, or when it is recognisably one (so an old chat, or a server not updated yet, still lands in the right list).
import { automationKind } from "../src/session-kind.ts"

let passed = 0
let failed = 0
const test = (name, fn) => {
  try {
    fn()
    passed++
    console.log("PASS ", name)
  } catch (e) {
    failed++
    console.log("FAIL ", name, "\n   ", e.message)
  }
}
const eq = (a, b) => {
  if (a !== b) throw new Error(`expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`)
}
const visible = ["development", "marketing"]

test("the server's mark wins", () => eq(automationKind({ automation: "meeting", title: "x", envId: "development" }, visible), "meeting"))
test("routine prompts are recognised by their first words", () => eq(automationKind({ title: "AUTOMATION RUN, nobody is watching it: finish the job", envId: "marketing" }, visible), "routine"))
test("the content bots are recognised by their prompt or their hidden environment", () => {
  eq(automationKind({ title: "You are the carousel designer of WAE Bot. Make ONE", envId: "carousel" }, visible), "content")
  eq(automationKind({ title: "anything", envId: "video-editor" }, visible), "content")
})
test("a person's chat stays a chat, also while the environments are not loaded yet", () => {
  eq(automationKind({ title: "Install the claude-seo skill", envId: "development" }, visible), "")
  eq(automationKind({ title: "You are working on the WAE Social project", envId: "development" }, visible), "")
  eq(automationKind({ title: "hello", envId: "whatever" }, []), "")
})

console.log(`\n${passed}/${passed + failed} passed`)
process.exit(failed ? 1 : 0)
