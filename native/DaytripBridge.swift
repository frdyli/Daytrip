import Capacitor
import HealthKit
import UserNotifications

@objc(DaytripController)
class DaytripController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(DaytripHealth())
    }
}

@objc(DaytripHealth)
public final class DaytripHealth: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "DaytripHealth"
    public let jsName = "DaytripHealth"
    public let pluginMethods = ["preview", "saveSleep", "reminder", "cancelReminder"].map {
        CAPPluginMethod(name: $0, returnType: CAPPluginReturnPromise)
    }
    private let health = HKHealthStore()
    private let notificationID = "daytrip.daily"
    private var sleep: HKCategoryType? { HKObjectType.categoryType(forIdentifier: .sleepAnalysis) }

    // Request one type at the point of use. Never treat an empty result as a denied permission.
    @objc func preview(_ call: CAPPluginCall) {
        guard HKHealthStore.isHealthDataAvailable(),
              let t = call.getDouble("day"), t.isFinite,
              let kind = call.getString("kind"), ["sleep", "workouts"].contains(kind),
              let sleepType = sleep else { return call.reject("Apple Health is unavailable.") }
        let type: HKSampleType = kind == "sleep" ? sleepType : HKObjectType.workoutType()
        let start = Calendar.current.startOfDay(for: Date(timeIntervalSince1970: t / 1000))
        guard let end = Calendar.current.date(byAdding: .day, value: 1, to: start) else {
            return call.reject("Choose a day again.")
        }
        health.requestAuthorization(toShare: [], read: [type]) { [weak self] ok, _ in
            guard ok, let self else { return call.reject("Could not request Health access.") }
            let pred = HKQuery.predicateForSamples(withStart: start, end: end, options: [.strictEndDate])
            let order = NSSortDescriptor(key: HKSampleSortIdentifierEndDate, ascending: false)
            let query = HKSampleQuery(sampleType: type, predicate: pred, limit: 100, sortDescriptors: [order]) { _, samples, error in
                guard error == nil else { return call.reject("Could not read Health.") }
                let rows: [[String: Any]] = (samples ?? []).compactMap { s in
                    guard s.endDate >= start && s.endDate < end else { return nil }
                    if let block = s as? HKCategorySample, block.value == HKCategoryValueSleepAnalysis.awake.rawValue ||
                        block.value == HKCategoryValueSleepAnalysis.inBed.rawValue { return nil }
                    return ["id": s.uuid.uuidString, "start": s.startDate.timeIntervalSince1970 * 1000,
                            "end": s.endDate.timeIntervalSince1970 * 1000]
                }
                call.resolve(["rows": rows])
            }
            self.health.execute(query)
        }
    }

    @objc func saveSleep(_ call: CAPPluginCall) {
        guard call.getBool("confirmed") == true, HKHealthStore.isHealthDataAvailable(), let type = sleep,
              let a = call.getDouble("start"), let b = call.getDouble("end"), a.isFinite, b.isFinite,
              b > a, b - a <= 86400000, b <= Date().timeIntervalSince1970 * 1000 else {
            return call.reject("Review your sleep times.")
        }
        health.requestAuthorization(toShare: [type], read: []) { [weak self] ok, _ in
            guard ok, let self, self.health.authorizationStatus(for: type) == .sharingAuthorized else {
                return call.reject("No permission to write sleep.")
            }
            let record = HKCategorySample(type: type, value: HKCategoryValueSleepAnalysis.asleepUnspecified.rawValue,
                start: Date(timeIntervalSince1970: a / 1000), end: Date(timeIntervalSince1970: b / 1000),
                metadata: [HKMetadataKeyWasUserEntered: true])
            self.health.save(record) { saved, _ in
                if saved { call.resolve(["id": record.uuid.uuidString]) }
                else { call.reject("Could not save this interval.") }
            }
        }
    }

    @objc func reminder(_ call: CAPPluginCall) {
        guard let h = call.getInt("hour"), (0..<24).contains(h), let m = call.getInt("minute"),
              (0..<60).contains(m) else { return call.reject("Choose a time.") }
        let center = UNUserNotificationCenter.current()
        let identifier = notificationID
        center.requestAuthorization(options: [.alert]) { allowed, _ in
            guard allowed else { return call.reject("Notifications are off.") }
            let content = UNMutableNotificationContent()
            content.title = "Daytrip"
            content.body = "A moment for yourself."
            let when = UNCalendarNotificationTrigger(dateMatching: DateComponents(hour: h, minute: m), repeats: true)
            center.add(UNNotificationRequest(identifier: identifier, content: content, trigger: when)) { error in
                if error == nil { call.resolve() } else { call.reject("Reminder could not be set.") }
            }
        }
    }

    @objc func cancelReminder(_ call: CAPPluginCall) {
        let center = UNUserNotificationCenter.current()
        center.removePendingNotificationRequests(withIdentifiers: [notificationID])
        center.removeDeliveredNotifications(withIdentifiers: [notificationID])
        call.resolve()
    }
}
