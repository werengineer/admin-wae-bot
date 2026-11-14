// Which kind of automation a saved chat is ("" = a chat of a person). The bot server marks sessions itself (`automation`), but chats saved before that
// was added, or a server that was not updated yet, carry no mark: the same recognition as the server's session-kind.js is done here, so the lists are right either way.
//   routine prompts start with "AUTOMATION RUN"; the content bots run in hidden environments (not in the environment list).
export function automationKind(s: { automation?: string; title: string; envId: string }, visibleEnvIds: string[]): string {
  if (s.automation) return s.automation
  if (/^AUTOMATION RUN\b/i.test(s.title)) return "routine"
  if (/^You are the (carousel designer|video editor) of WAE Bot/i.test(s.title)) return "content"
  if (visibleEnvIds.length > 0 && !visibleEnvIds.includes(s.envId)) return "content"
  return ""
}
