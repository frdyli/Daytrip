import WidgetKit
import SwiftUI

struct DaytripEntry: TimelineEntry {
    let date: Date
}

struct DaytripTimeline: TimelineProvider {
    func placeholder(in context: Context) -> DaytripEntry { DaytripEntry(date: Date()) }
    func getSnapshot(in context: Context, completion: @escaping (DaytripEntry) -> Void) {
        completion(DaytripEntry(date: Date()))
    }
    func getTimeline(in context: Context, completion: @escaping (Timeline<DaytripEntry>) -> Void) {
        let now = Date()
        let tomorrow = Calendar.current.date(byAdding: .day, value: 1, to: Calendar.current.startOfDay(for: now)) ?? now.addingTimeInterval(86400)
        completion(Timeline(entries: [DaytripEntry(date: now)], policy: .after(tomorrow)))
    }
}

@main struct DaytripWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "Daytrip.Today", provider: DaytripTimeline()) { entry in
            VStack(alignment: .leading, spacing: 8) {
                Label("Daytrip", systemImage: "sparkle").font(.headline)
                Text(entry.date, format: .dateTime.weekday(.wide)).font(.title2.italic())
                Text("Open my day").font(.caption)
            }
            .foregroundStyle(Color(red: 0.2, green: 0.24, blue: 0.33))
            .containerBackground(for: .widget) { Color(red: 0.92, green: 0.93, blue: 0.98) }
        }
        .configurationDisplayName("A little space")
        .description("A quiet shortcut with today's date.")
        .supportedFamilies([.systemSmall])
    }
}
