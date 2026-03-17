require 'json'

package = JSON.parse(File.read(File.join(__dir__, '..', 'package.json')))

Pod::Spec.new do |s|
  s.name           = 'gsv-nfc'
  s.version        = package['version']
  s.summary        = package['description']
  s.license        = package['license'] || 'MIT'
  s.homepage       = 'https://github.com/gsv'
  s.authors        = 'GSV'
  s.platform       = :ios, '13.4'
  s.source         = { git: '' }

  s.static_framework = true

  # The Swift source file for this module (relative to ios/ where this podspec lives)
  s.source_files   = '**/*.{swift,m,mm,h}'

  # Depend on ExpoModulesCore (provided by expo-modules-core pod)
  s.dependency 'ExpoModulesCore'
end
