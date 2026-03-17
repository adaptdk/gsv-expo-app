import UIKit

@available(iOS 13.0, *)
public class GsvLiquidGlassView: UIView {

  private var effectView: UIVisualEffectView!

  public override init(frame: CGRect) {
    super.init(frame: frame)
    setupEffect()
  }

  required init?(coder: NSCoder) {
    super.init(coder: coder)
    setupEffect()
  }

  private func setupEffect() {
    let effect: UIVisualEffect

    if #available(iOS 26.0, *), let glassEffect = GsvLiquidGlassView.makeLiquidGlassEffect() {
      effect = glassEffect
    } else {
      effect = UIBlurEffect(style: .systemThinMaterial)
    }

    effectView = UIVisualEffectView(effect: effect)
    effectView.autoresizingMask = [.flexibleWidth, .flexibleHeight]
    effectView.frame = bounds
    insertSubview(effectView, at: 0)
    backgroundColor = .clear
  }

  private static func makeLiquidGlassEffect() -> UIVisualEffect? {
    guard let cls = NSClassFromString("UIGlassEffect") as? NSObject.Type else {
      return nil
    }
    return cls.init() as? UIVisualEffect
  }

  public override func layoutSubviews() {
    super.layoutSubviews()
    effectView.frame = bounds
  }
}
