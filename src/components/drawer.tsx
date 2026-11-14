// The sessions column of the web page (New chat, Recents, "Always allowed") as a menu that slides in from the left, with the account and Log out at the bottom.
import { LogOut, Plus, Trash2 } from "lucide-react-native"
import { useState } from "react"
import { FlatList, Modal, Pressable, Text, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { automationKind } from "../session-kind"
import { radius, useTheme } from "../theme"
import type { Bot, SessionRow } from "../use-bot"
import { IconBtn, s } from "./ui"

const SOURCE: Record<string, string> = { meeting: "Meeting task", routine: "Routine", content: "Content job", automation: "Automation" }

export function Drawer({ visible, onClose, bot, email, onNewChat, onOpen, onLogout }: { visible: boolean; onClose: () => void; bot: Bot; email: string; onNewChat: () => void; onOpen: (row: SessionRow) => void; onLogout: () => void }) {
  const t = useTheme()
  const insets = useSafeAreaInsets()
  const [rulesOpen, setRulesOpen] = useState(false)
  const [history, setHistory] = useState<"chat" | "automation">("chat") // which list of the chat history is shown
  const envIds = bot.envs.map((e) => e.id)
  const kinded = bot.sessions.map((x) => {
    const kind = automationKind(x, envIds)
    return kind ? { ...x, automation: kind } : x
  })
  const chats = kinded.filter((x) => !x.automation)
  const automation = kinded.filter((x) => !!x.automation) // runs nobody started by hand

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={{ flex: 1, flexDirection: "row" }}>
        <View style={{ width: "84%", maxWidth: 340, backgroundColor: t.sidebar, borderRightWidth: 1, borderColor: t.border, paddingTop: insets.top, paddingBottom: insets.bottom }}>
          <View style={{ padding: 12 }}>
            <Pressable accessibilityRole="button" accessibilityLabel="New chat" onPress={onNewChat} style={[s.row, { gap: 8, paddingHorizontal: 8, paddingVertical: 8, borderRadius: radius.sm }]}>
              <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: t.primary, alignItems: "center", justifyContent: "center" }}>
                <Plus size={14} color={t.onPrimary} />
              </View>
              <Text style={{ color: t.fg, fontSize: 14, fontWeight: "500" }}>New chat</Text>
            </Pressable>
          </View>
          {/* the chat history has two tabs: the person's own chats, and the runs nobody started by hand */}
          <View accessibilityRole="tablist" style={[s.row, { marginHorizontal: 12, marginBottom: 8, padding: 3, gap: 4, borderRadius: radius.sm, backgroundColor: t.muted }]}>
            {(["chat", "automation"] as const).map((k) => {
              const on = history === k
              const count = k === "chat" ? chats.length : automation.length
              return (
                <Pressable
                  key={k}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: on }}
                  onPress={() => setHistory(k)}
                  style={[s.row, { flex: 1, justifyContent: "center", gap: 6, paddingVertical: 6, borderRadius: radius.sm, backgroundColor: on ? t.bg : "transparent" }]}
                >
                  <Text style={{ color: on ? t.fg : t.mutedFg, fontSize: 13, fontWeight: "600" }}>{k === "chat" ? "Chats" : "Automation"}</Text>
                  <Text style={{ color: t.mutedFg, fontSize: 12 }}>{count}</Text>
                  {k === "automation" && automation.some((x) => x.running) ? <View accessibilityLabel="Running now" style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: t.primary }} /> : null}
                </Pressable>
              )
            })}
          </View>
          <FlatList
            style={{ flex: 1 }}
            contentContainerStyle={{ paddingHorizontal: 8, paddingBottom: 12 }}
            data={history === "chat" ? chats : automation}
            keyExtractor={(x) => x.id}
            refreshing={false}
            onRefresh={bot.loadSessions}
            ListEmptyComponent={<Text style={{ color: t.mutedFg, fontSize: 12, paddingHorizontal: 12, paddingVertical: 6 }}>{bot.sessionsLoaded || bot.loadError ? (history === "chat" ? "No sessions yet" : "No automation runs yet") : "Loading…"}</Text>}
            renderItem={({ item }) => (
              <View style={[s.row, { borderRadius: radius.sm, backgroundColor: item.id === bot.sessionId ? t.muted : "transparent" }]}>
                <Pressable onPress={() => onOpen(item)} style={{ flex: 1, paddingVertical: 8, paddingLeft: 12, paddingRight: 4 }}>
                  <View style={[s.row, { gap: 6 }]}>
                    {item.running ? <View accessibilityLabel="Answering right now" style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: t.primary }} /> : null}
                    <Text numberOfLines={1} style={{ color: t.fg, fontSize: 14, flex: 1 }}>{item.title}</Text>
                  </View>
                  {item.projectName || item.automation ? (
                    <Text numberOfLines={1} style={{ color: t.mutedFg, fontSize: 12 }}>
                      {item.automation ? `${SOURCE[item.automation] || "Automation"}${item.projectName ? " · " : ""}` : ""}
                      {item.projectName}
                    </Text>
                  ) : null}
                </Pressable>
                <IconBtn label="Delete chat" onPress={() => bot.deleteChat(item)}>
                  <Trash2 size={14} color={t.mutedFg} />
                </IconBtn>
              </View>
            )}
          />
          {bot.rules.length > 0 ? (
            <View style={{ borderTopWidth: 1, borderColor: t.border, paddingHorizontal: 12, paddingVertical: 8 }}>
              <Pressable onPress={() => setRulesOpen(!rulesOpen)}>
                <Text style={{ color: t.mutedFg, fontSize: 12, fontWeight: "500" }}>{rulesOpen ? "▾" : "▸"} Always allowed ({bot.rules.length})</Text>
              </Pressable>
              {rulesOpen ? (
                <View style={{ marginTop: 8, gap: 4, maxHeight: 160 }}>
                  {bot.rules.map((r) => (
                    <View key={r.id} style={[s.row, { alignItems: "flex-start", gap: 6 }]}>
                      <Text style={{ color: t.mutedFg, fontSize: 12, flex: 1 }}>{r.label.replace(/^Always allow /, "")}</Text>
                      <IconBtn label="Stop always allowing this" onPress={() => bot.removeRule(r)} style={{ padding: 3 }}>
                        <Trash2 size={12} color={t.mutedFg} />
                      </IconBtn>
                    </View>
                  ))}
                </View>
              ) : null}
            </View>
          ) : null}
          <View style={{ borderTopWidth: 1, borderColor: t.border, padding: 12, gap: 8 }}>
            <Text numberOfLines={1} style={{ color: t.mutedFg, fontSize: 12 }}>Signed in as {email}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Log out" onPress={onLogout} style={[s.row, { gap: 8, paddingHorizontal: 8, paddingVertical: 10, borderRadius: radius.sm, borderWidth: 1, borderColor: t.border }]}>
              <LogOut size={16} color={t.fg} />
              <Text style={{ color: t.fg, fontSize: 14, fontWeight: "500" }}>Log out</Text>
            </Pressable>
          </View>
        </View>
        <Pressable accessibilityLabel="Close menu" onPress={onClose} style={{ flex: 1, backgroundColor: "#00000066" }} />
      </View>
    </Modal>
  )
}
