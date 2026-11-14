// Automation: the runs nobody started by hand (an approved meeting task, a routine such as SEO or lead finding, a content job).
// They are not in the Chat menu's Recents any more; a tap opens the run's chat in the Chat tab (the same as the web page's Automation tab).
import { Trash2 } from "lucide-react-native"
import { FlatList, Pressable, Text, View } from "react-native"
import { IconBtn, s } from "../components/ui"
import { radius, useTheme } from "../theme"
import type { Bot, SessionRow } from "../use-bot"

const SOURCE: Record<string, string> = { meeting: "Meeting task", routine: "Routine", content: "Content job", automation: "Automation" }

export function AutomationScreen({ bot, onOpen }: { bot: Bot; onOpen: (row: SessionRow) => void }) {
  const t = useTheme()
  const rows = bot.sessions.filter((x) => !!x.automation)
  const running = rows.filter((x) => x.running).length
  const envName = (id: string) => bot.envs.find((e) => e.id === id)?.name || id
  return (
    <FlatList
      data={rows}
      keyExtractor={(x) => x.id}
      refreshing={false}
      onRefresh={bot.loadSessions}
      contentContainerStyle={{ padding: 16, gap: 8 }}
      ListHeaderComponent={
        <View style={{ gap: 4, marginBottom: 8 }}>
          <Text style={{ color: t.fg, fontSize: 24, fontWeight: "600", letterSpacing: -0.4 }}>Automation</Text>
          <Text style={{ color: t.mutedFg, fontSize: 14 }}>
            Runs that start by themselves: approved meeting tasks, daily routines and content jobs. Your own conversations are in the Chat tab.
            {running > 0 ? ` ${running} running now.` : ""}
          </Text>
        </View>
      }
      ListEmptyComponent={<Text style={{ color: t.mutedFg, fontSize: 14 }}>{bot.sessionsLoaded || bot.loadError ? "No automation runs yet." : "Loading…"}</Text>}
      renderItem={({ item }) => (
        <View style={[s.row, { borderWidth: 1, borderColor: t.border, borderRadius: radius.sm }]}>
          <Pressable accessibilityRole="button" accessibilityLabel={`Open ${item.title}`} onPress={() => onOpen(item)} style={{ flex: 1, paddingVertical: 10, paddingLeft: 12, paddingRight: 4 }}>
            <View style={[s.row, { gap: 6 }]}>
              {item.running ? <View accessibilityLabel="Running right now" style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: t.primary }} /> : null}
              <Text numberOfLines={1} style={{ color: t.fg, fontSize: 14, fontWeight: "500", flex: 1 }}>{item.title}</Text>
            </View>
            <Text numberOfLines={1} style={{ color: t.mutedFg, fontSize: 12 }}>
              {SOURCE[item.automation || "automation"] || "Automation"} · {item.projectName || envName(item.envId)} · {new Date(item.updatedAt).toLocaleString("en-IN")}
            </Text>
          </Pressable>
          <IconBtn label="Delete this run" onPress={() => bot.deleteChat(item)}>
            <Trash2 size={14} color={t.mutedFg} />
          </IconBtn>
        </View>
      )}
    />
  )
}
