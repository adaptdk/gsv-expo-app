import ExpoModulesCore
import UIKit

public class GsvLiquidGlassModule: Module {
  public func definition() -> ModuleDefinition {
    Name("GsvLiquidGlass")

    View(GsvLiquidGlassView.self) {}

    Function("applyToTabBar") {
      DispatchQueue.main.asyncAfter(deadline: .now() + 0.15) {
        Self.applyGlassToAllTabBars()
      }
    }

    Function("applyToNavigationBar") {
      DispatchQueue.main.asyncAfter(deadline: .now() + 0.15) {
        Self.applyGlassToAllNavigationBars()
      }
    }
  }

  private static func applyGlassToAllTabBars() {
    let glass = makeGlassEffect()

    let appearance = UITabBarAppearance()
    appearance.configureWithTransparentBackground()
    appearance.backgroundEffect = glass

    for scene in UIApplication.shared.connectedScenes {
      guard let ws = scene as? UIWindowScene else { continue }
      for window in ws.windows {
        findTabBars(in: window, appearance: appearance)
      }
    }
  }

  private static func findTabBars(in view: UIView, appearance: UITabBarAppearance) {
    if let bar = view as? UITabBar {
      bar.standardAppearance = appearance
      if #available(iOS 15.0, *) {
        bar.scrollEdgeAppearance = appearance
      }
    }
    for sub in view.subviews {
      findTabBars(in: sub, appearance: appearance)
    }
  }

  private static func applyGlassToAllNavigationBars() {
    let glass = makeGlassEffect()

    let appearance = UINavigationBarAppearance()
    appearance.configureWithTransparentBackground()
    appearance.backgroundEffect = glass
    appearance.backgroundColor = .clear

    // Apply globally for any bars created after this.
    let proxy = UINavigationBar.appearance()
    proxy.standardAppearance = appearance
    proxy.compactAppearance = appearance
    if #available(iOS 15.0, *) {
      proxy.scrollEdgeAppearance = appearance
      proxy.compactScrollEdgeAppearance = appearance
    }

    // Also apply to already-mounted navigation bars.
    for scene in UIApplication.shared.connectedScenes {
      guard let ws = scene as? UIWindowScene else { continue }
      for window in ws.windows {
        findNavigationBars(in: window, appearance: appearance)
      }
    }
  }

  private static func findNavigationBars(in view: UIView, appearance: UINavigationBarAppearance) {
    if let bar = view as? UINavigationBar {
      bar.standardAppearance = appearance
      bar.compactAppearance = appearance
      if #available(iOS 15.0, *) {
        bar.scrollEdgeAppearance = appearance
        bar.compactScrollEdgeAppearance = appearance
      }
    }
    for sub in view.subviews {
      findNavigationBars(in: sub, appearance: appearance)
    }
  }

  private static func makeGlassEffect() -> UIVisualEffect {
    if #available(iOS 26.0, *), let cls = NSClassFromString("UIGlassEffect") as? NSObject.Type {
      if let effect = cls.init() as? UIVisualEffect {
        return effect
      }
    }
    return UIBlurEffect(style: .systemThinMaterial)
  }
}
