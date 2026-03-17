// Learn more: https://docs.expo.dev/guides/monorepos/
const { getDefaultConfig } = require('expo/metro-config')
const path = require('path')
const fs = require('fs')

// Find the monorepo root — gsv-expo-app lives as a sibling of the monorepo folder
const repoRoot = path.resolve(__dirname, '../gsv-monorepo-frontend-expo')

const config = getDefaultConfig(__dirname)

// ── Monorepo: watch the whole repo so Metro finds workspace packages ────────
config.watchFolders = [repoRoot]

config.resolver.nodeModulesPaths = [
  path.resolve(__dirname, 'node_modules'),
  path.resolve(repoRoot, 'node_modules'),
]

// ── Build a map of @gsv/* package exports at startup ────────────────────────
// Metro's unstable_enablePackageExports has no effect when a custom
// resolveRequest is provided (it wraps around the default resolver, not
// within context.resolveRequest). So we read each workspace package's
// exports field ourselves and resolve subpath imports manually.
// We use fs.realpathSync so the returned filePath is the real file path and
// Metro never needs to follow a symlink to read the source.
const GSV_PACKAGES = ['@gsv/ui', '@gsv/constants', '@gsv/utils']

const gsvExportsMap = {} // { '@gsv/ui': { './tokens': './src/tokens.ts', ... } }
const gsvRootsMap = {}   // { '@gsv/ui': '/real/path/to/packages/ui' }

for (const pkgName of GSV_PACKAGES) {
  const symlinkPath = path.resolve(__dirname, 'node_modules', pkgName)
  try {
    const realRoot = fs.realpathSync(symlinkPath)
    const pkg = JSON.parse(fs.readFileSync(path.join(realRoot, 'package.json'), 'utf8'))
    gsvRootsMap[pkgName] = realRoot
    gsvExportsMap[pkgName] = pkg.exports ?? {}
  } catch {
    // package not present — skip silently
  }
}

function resolveGsvSubpath(pkgName, moduleName, platform) {
  const exports = gsvExportsMap[pkgName]
  const root = gsvRootsMap[pkgName]
  if (!exports || !root) return null

  // e.g. '@gsv/ui/tokens' → './tokens', '@gsv/ui' → '.'
  const subpath = moduleName === pkgName ? '.' : './' + moduleName.slice(pkgName.length + 1)
  const entry = exports[subpath]
  if (!entry) return null

  // Pick the best condition: react-native > require > default, or plain string
  const relativePath =
    typeof entry === 'string'
      ? entry
      : entry['react-native'] ?? entry['require'] ?? entry['default']

  if (!relativePath) return null
  return { filePath: path.resolve(root, relativePath), type: 'sourceFile' }
}

// ── Deduplicate singleton packages ───────────────────────────────────────────
const SINGLETONS = ['react', 'react-dom', 'react-native', 'react-native-svg']

config.resolver.resolveRequest = (context, moduleName, platform) => {
  // 1. Force singletons to the app's own node_modules to avoid duplicate React
  const base = SINGLETONS.find(
    (s) => moduleName === s || moduleName.startsWith(s + '/'),
  )
  if (base) {
    const resolved = require.resolve(moduleName, {
      paths: [path.resolve(__dirname, 'node_modules')],
    })
    return { filePath: resolved, type: 'sourceFile' }
  }

  // 2. Resolve @gsv/* subpath exports via the package's exports field
  const gsvPkg = GSV_PACKAGES.find(
    (p) => moduleName === p || moduleName.startsWith(p + '/'),
  )
  if (gsvPkg) {
    const result = resolveGsvSubpath(gsvPkg, moduleName, platform)
    if (result) return result
  }

  return context.resolveRequest(context, moduleName, platform)
}

// ── SVG support via react-native-svg-transformer ────────────────────────────
const { assetExts, sourceExts } = config.resolver
config.transformer = {
  ...config.transformer,
  babelTransformerPath: require.resolve('react-native-svg-transformer'),
}
config.resolver.assetExts = assetExts.filter((ext) => ext !== 'svg')
config.resolver.sourceExts = [...sourceExts, 'svg']

module.exports = config
