import XCTest
/* Mando a distancia: pide órdenes a un servidor del ordenador (http://127.0.0.1:8123/__robot), las ejecuta con dedos de verdad y responde */
final class Robot: XCTestCase {
  let casa = XCUIApplication(bundleIdentifier: "com.apple.springboard")
  func pide(_ cuerpo: Data?) -> [String: Any]? {
    var q = URLRequest(url: URL(string: "http://127.0.0.1:8123/__robot")!); q.timeoutInterval = 20
    if let c = cuerpo { q.httpMethod = "POST"; q.httpBody = c }
    let s = DispatchSemaphore(value: 0); var o: [String: Any]? = nil
    URLSession.shared.dataTask(with: q) { d, _, _ in if let d = d { o = (try? JSONSerialization.jsonObject(with: d)) as? [String: Any] }; s.signal() }.resume()
    _ = s.wait(timeout: .now() + 25); return o
  }
  func caja(_ e: XCUIElement) -> [Double] { let f = e.frame; return [f.minX, f.minY, f.width, f.height].map { $0.isFinite ? Double($0) : -1 } }
  func busca(_ app: XCUIApplication, _ l: [String], _ t: Double, _ exacto: Bool) -> XCUIElement? {
    let fin = Date().addingTimeInterval(t)
    let p = NSCompoundPredicate(orPredicateWithSubpredicates: l.map { NSPredicate(format: exacto ? "label ==[cd] %@ OR identifier ==[cd] %@" : "label CONTAINS[cd] %@ OR identifier CONTAINS[cd] %@", $0, $0) })
    repeat {
      for q in [app.buttons, app.cells, app.menuItems, app.links, app.icons, app.switches, app.textFields, app.staticTexts, app.otherElements] {
        let m = q.matching(p), n = min(m.count, 5)
        for i in 0..<n { let e = m.element(boundBy: i); if e.exists && e.isHittable { return e } }
      }
      usleep(300_000)
    } while Date() < fin
    return nil
  }
  func testRobot() {
    continueAfterFailure = true
    let fin = Date().addingTimeInterval(2400)
    while Date() < fin {
      guard let o = pide(nil), let c = o["c"] as? String else { usleep(150_000); continue }
      if c == "fin" { _ = pide(try? JSONSerialization.data(withJSONObject: ["id": o["id"] ?? 0, "ok": true])); break }
      var r: [String: Any] = ["id": o["id"] ?? 0, "ok": true]
      let b = o["app"] as? String ?? "com.apple.springboard", app = XCUIApplication(bundleIdentifier: b)
      let l = o["l"] as? [String] ?? [], t = o["t"] as? Double ?? 6, x = o["x"] as? Double ?? 0, y = o["y"] as? Double ?? 0
      func punto(_ a: Double, _ b: Double) -> XCUICoordinate { app.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: a, dy: b)) }
      switch c {
      case "activa": app.activate()
      case "lanza": app.launch()
      case "mata": app.terminate()
      case "estado": r["v"] = app.state.rawValue
      case "toca", "hay":
        if let e = busca(app, l, t, o["exacto"] as? Bool ?? false) {
          r["v"] = ["label": e.label, "id": e.identifier, "tipo": e.elementType.rawValue, "caja": caja(e)] as [String: Any]
          if c == "toca" { e.tap() }
        } else { r["ok"] = false }
      case "xy": punto(x, y).tap()
      case "pulsa": punto(x, y).press(forDuration: t)
      case "arrastra": punto(x, y).press(forDuration: 0.05, thenDragTo: punto(o["x2"] as? Double ?? 0, o["y2"] as? Double ?? 0))
      case "sube": app.swipeUp()
      case "escribe": app.typeText(o["texto"] as? String ?? "")
      case "arbol": r["v"] = app.debugDescription
      case "foto": r["v"] = XCUIScreen.main.screenshot().pngRepresentation.base64EncodedString()
      case "gira": XCUIDevice.shared.orientation = UIDeviceOrientation(rawValue: Int(x)) ?? .portrait
      case "casa": XCUIDevice.shared.press(.home)
      case "bloquea":
        let s = NSSelectorFromString("pressLockButton"); if XCUIDevice.shared.responds(to: s) { XCUIDevice.shared.perform(s) } else { r["ok"] = false }
      case "marco": r["v"] = caja(app)
      default: r["ok"] = false
      }
      _ = pide(try? JSONSerialization.data(withJSONObject: r))
    }
  }
}
