import UIKit
import WebKit

@main
class AppDelegate: UIResponder, UIApplicationDelegate {
    var window: UIWindow?

    func application(_ app: UIApplication, didFinishLaunchingWithOptions o: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        window = UIWindow(frame: UIScreen.main.bounds)
        window?.rootViewController = GameController()
        window?.makeKeyAndVisible()
        return true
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
        c.userContentController.addUserScript(WKUserScript(
            source: "window.Droid={copy:t=>{webkit.messageHandlers.copy.postMessage(t);return true}}",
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
    }

    func userContentController(_ u: WKUserContentController, didReceive m: WKScriptMessage) {
        if let text = m.body as? String { UIPasteboard.general.string = text }
    }

    // Система могла выгрузить страницу из памяти: открыть заново, записи уже сохранены
    func webViewWebContentProcessDidTerminate(_ v: WKWebView) { v.reload() }

    #if DEBUG
    // Проверка в симуляторе: первый запуск создаёт игру и запись, второй должен их найти
    func webView(_ v: WKWebView, didFinish n: WKNavigation!) {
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
