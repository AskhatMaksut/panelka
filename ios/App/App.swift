import UIKit
import WebKit
import UserNotifications

@main
class AppDelegate: UIResponder, UIApplicationDelegate {
    var window: UIWindow?

    func application(_ app: UIApplication, didFinishLaunchingWithOptions o: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        UNUserNotificationCenter.current().delegate = Reminders.shared
        window = UIWindow(frame: UIScreen.main.bounds)
        window?.rootViewController = GameController()
        window?.makeKeyAndVisible()
        return true
    }
}

/// Напоминания о делах из графика.
final class Reminders: NSObject, UNUserNotificationCenterDelegate {
    static let shared = Reminders()
    private let center = UNUserNotificationCenter.current()
    private let store = UserDefaults.standard
    // ключ -> время срабатывания в мс; прошедшие считаются показанными
    private var plan: [String: Double] = UserDefaults.standard.dictionary(forKey: "ntPlan") as? [String: Double] ?? [:]
    private var now: Double { Date().timeIntervalSince1970 * 1000 }

    func userNotificationCenter(_ c: UNUserNotificationCenter, willPresent n: UNNotification, withCompletionHandler done: @escaping (UNNotificationPresentationOptions) -> Void) {
        done([.banner, .list, .sound])
    }

    func allowed(_ done: @escaping (Bool) -> Void) {
        center.getNotificationSettings { s in
            let ok = s.authorizationStatus == .authorized || s.authorizationStatus == .provisional
            DispatchQueue.main.async { done(ok) }
        }
    }

    func ask(_ done: @escaping (Bool) -> Void) {
        center.getNotificationSettings { s in
            if s.authorizationStatus == .denied {
                DispatchQueue.main.async {
                    if let u = URL(string: UIApplication.openSettingsURLString) { UIApplication.shared.open(u) }
                    done(false)
                }
                return
            }
            self.center.requestAuthorization(options: [.alert, .sound]) { ok, _ in DispatchQueue.main.async { done(ok) } }
        }
    }

    private func add(_ key: String, _ id: String, _ title: String, _ body: String, _ wait: Double) {
        let c = UNMutableNotificationContent()
        c.title = title; c.body = body; c.sound = .default; c.userInfo = ["id": id]
        let t = UNTimeIntervalNotificationTrigger(timeInterval: max(1, wait), repeats: false)
        center.add(UNNotificationRequest(identifier: key, content: c, trigger: t))
    }

    func test(_ title: String, _ body: String) { add("test", "", title, body, 1) }

    func set(_ json: String, _ on: Bool) {
        let t = now
        plan = plan.filter { $0.value <= t && t - $0.value < 3 * 864e5 }
        center.removeAllPendingNotificationRequests()
        if on, let d = json.data(using: .utf8), let list = (try? JSONSerialization.jsonObject(with: d)) as? [[String: Any]] {
            var n = 0
            for o in list {
                guard n < 60, let k = o["k"] as? String, let at = (o["at"] as? NSNumber)?.doubleValue else { continue }
                if plan[k] != nil || at < t - 6e5 { continue }
                add(k, o["id"] as? String ?? "", o["t"] as? String ?? "", o["b"] as? String ?? "", (at - t) / 1000)
                plan[k] = at; n += 1
            }
        }
        store.set(plan, forKey: "ntPlan")
    }

    func drop(_ id: String) {
        center.getDeliveredNotifications { l in
            self.center.removeDeliveredNotifications(withIdentifiers: l.filter { $0.request.content.userInfo["id"] as? String == id }.map { $0.request.identifier })
        }
        let keys = plan.keys.filter { $0.hasPrefix(id + ":") }
        center.removePendingNotificationRequests(withIdentifiers: keys)
    }
}

/// Отдаёт странице файлы из приложения. Интернет нужен только для топа.
final class Files: NSObject, WKURLSchemeHandler {
    private let types = ["html": "text/html", "css": "text/css", "js": "text/javascript"]

    func webView(_ v: WKWebView, start task: WKURLSchemeTask) {
        let url = task.request.url!
        let name = url.lastPathComponent
        guard let root = Bundle.main.resourceURL,
              let data = try? Data(contentsOf: root.appendingPathComponent("web").appendingPathComponent(name)) else {
            task.didFailWithError(URLError(.fileDoesNotExist))
            return
        }
        let head = ["Content-Type": (types[url.pathExtension] ?? "application/octet-stream") + "; charset=utf-8"]
        task.didReceive(HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1", headerFields: head)!)
        task.didReceive(data)
        task.didFinish()
    }

    func webView(_ v: WKWebView, stop task: WKURLSchemeTask) {}
}

final class GameController: UIViewController, WKScriptMessageHandler, WKNavigationDelegate {
    private var web: WKWebView!

    override func viewDidLoad() {
        super.viewDidLoad()
        let yellow = UIColor(red: 1, green: 0.84, blue: 0.5, alpha: 1)
        view.backgroundColor = yellow
        let c = WKWebViewConfiguration()
        c.setURLSchemeHandler(Files(), forURLScheme: "mylife")
        c.userContentController.add(self, name: "copy")
        c.userContentController.add(self, name: "nt")
        c.mediaTypesRequiringUserActionForPlayback = []
        let bridge = """
        (()=>{const h=webkit.messageHandlers,s=o=>h.nt.postMessage(o);window.ntAllowed=\(UserDefaults.standard.bool(forKey: "ntOk"));
        window.Droid={copy:t=>{h.copy.postMessage(t);return true},
        remind:(j,on)=>s({a:'set',j:String(j),on:!!on}),unremind:id=>s({a:'drop',id:String(id)}),
        canNotify:()=>window.ntAllowed,askNotify:()=>s({a:'ask'}),testNotify:(t,b)=>s({a:'test',t:String(t),b:String(b)})}})()
        """
        c.userContentController.addUserScript(WKUserScript(
            source: bridge,
            injectionTime: .atDocumentStart, forMainFrameOnly: true))
        web = WKWebView(frame: .zero, configuration: c)
        web.navigationDelegate = self
        web.isOpaque = false
        web.backgroundColor = yellow
        web.scrollView.backgroundColor = yellow
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(web)
        let s = view.safeAreaLayoutGuide
        NSLayoutConstraint.activate([
            web.topAnchor.constraint(equalTo: s.topAnchor), web.bottomAnchor.constraint(equalTo: s.bottomAnchor),
            web.leadingAnchor.constraint(equalTo: s.leadingAnchor), web.trailingAnchor.constraint(equalTo: s.trailingAnchor)])
        web.load(URLRequest(url: URL(string: "mylife://app/index.html")!))
        let nc = NotificationCenter.default
        nc.addObserver(self, selector: #selector(active), name: UIApplication.didBecomeActiveNotification, object: nil)
        nc.addObserver(self, selector: #selector(away), name: UIApplication.didEnterBackgroundNotification, object: nil)
    }

    private func report(_ ok: Bool, _ asked: Bool) {
        UserDefaults.standard.set(ok, forKey: "ntOk")
        web.evaluateJavaScript("window.ntAllowed=\(ok);window.ntBack&&ntBack(\(asked ? 1 : 0))", completionHandler: nil)
    }

    @objc private func active() {
        web.evaluateJavaScript("window.sndBg&&sndBg(false)", completionHandler: nil)
        Reminders.shared.allowed { self.report($0, false) }
    }

    @objc private func away() { web.evaluateJavaScript("window.sndBg&&sndBg(true)", completionHandler: nil) }

    func userContentController(_ u: WKUserContentController, didReceive m: WKScriptMessage) {
        if m.name == "nt" {
            guard let o = m.body as? [String: Any], let a = o["a"] as? String else { return }
            let str = { (k: String) -> String in o[k] as? String ?? "" }
            switch a {
            case "set": Reminders.shared.set(str("j"), o["on"] as? Bool ?? false)
            case "drop": Reminders.shared.drop(str("id"))
            case "ask": Reminders.shared.ask { self.report($0, true) }
            case "test": Reminders.shared.test(str("t"), str("b"))
            default: break
            }
            return
        }
        if let text = m.body as? String { UIPasteboard.general.string = text }
    }

    // Система могла выгрузить страницу из памяти: открыть заново, записи уже сохранены
    func webViewWebContentProcessDidTerminate(_ v: WKWebView) { v.reload() }

    #if !DEBUG
    func webView(_ v: WKWebView, didFinish n: WKNavigation!) { Reminders.shared.allowed { self.report($0, false) } }
    #endif

    #if DEBUG
    // Проверка в симуляторе: первый запуск создаёт игру и запись, второй должен их найти
    func webView(_ v: WKWebView, didFinish n: WKNavigation!) {
        Reminders.shared.allowed { self.report($0, false) }
        guard CommandLine.arguments.contains("-probe") else { return }
        let js = """
        (()=>{if(P)return 'FOUND '+P.name+' '+log().length+' '+$('app').hidden;
        document.querySelector('[data-sex=f]').click();$('shB').fName.value='Test';$('shB').querySelector('.btn').click();
        document.querySelector('[data-act=read]').click();$('ok').click();
        return 'CREATED '+P.name+' '+log().length})()
        """
        DispatchQueue.main.asyncAfter(deadline: .now() + 2) {
            v.evaluateJavaScript(js) { r, e in NSLog("PROBE %@ %@", "\(r ?? "nil")", "\(e?.localizedDescription ?? "ok")") }
        }
    }
    #endif
}
