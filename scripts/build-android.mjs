import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const rootDir = process.cwd()
const isDebug = process.argv.includes('--debug')

function pickExisting(candidates) {
  return candidates.find((candidate) => candidate && fs.existsSync(candidate))
}

const androidHome =
  process.env.ANDROID_HOME ||
  process.env.ANDROID_SDK_ROOT ||
  pickExisting([path.join(process.env.HOME || '', 'Library/Android/sdk')])

if (!androidHome) {
  throw new Error(
    'ANDROID_HOME is not set and default Android SDK path was not found',
  )
}

const ndkRoot = path.join(androidHome, 'ndk')
const ndkVersions = fs.existsSync(ndkRoot)
  ? fs
      .readdirSync(ndkRoot)
      .filter((name) => !name.startsWith('.'))
      .sort()
      .reverse()
  : []
const ndkHome =
  process.env.NDK_HOME ||
  process.env.ANDROID_NDK_HOME ||
  (ndkVersions[0] ? path.join(ndkRoot, ndkVersions[0]) : '')

if (!ndkHome || !fs.existsSync(ndkHome)) {
  throw new Error(`Android NDK not found under ${ndkRoot}`)
}

const javaHome =
  process.env.JAVA_HOME ||
  pickExisting([
    '/Applications/Android Studio.app/Contents/jbr/Contents/Home',
    '/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home',
    '/opt/homebrew/opt/openjdk@21',
    '/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home',
    '/opt/homebrew/opt/openjdk@17',
  ])

if (!javaHome) {
  throw new Error('JAVA_HOME is not set and no JDK (17/21) was found')
}

const prebuiltDir = path.join(ndkHome, 'toolchains/llvm/prebuilt')
const hostTag = fs
  .readdirSync(prebuiltDir)
  .find((name) => !name.startsWith('.'))
if (!hostTag) {
  throw new Error(`No NDK LLVM prebuilt toolchain found under ${prebuiltDir}`)
}
const ndkBin = path.join(prebuiltDir, hostTag, 'bin')
const clangArm64 = path.join(ndkBin, 'aarch64-linux-android24-clang')
const clangxxArm64 = path.join(ndkBin, 'aarch64-linux-android24-clang++')
const llvmAr = path.join(ndkBin, 'llvm-ar')

const env = {
  ...process.env,
  ANDROID_HOME: androidHome,
  ANDROID_SDK_ROOT: androidHome,
  NDK_HOME: ndkHome,
  ANDROID_NDK_HOME: ndkHome,
  JAVA_HOME: javaHome,
  NODE_OPTIONS: process.env.NODE_OPTIONS || '--max-old-space-size=4096',
  CC_aarch64_linux_android: clangArm64,
  CXX_aarch64_linux_android: clangxxArm64,
  AR_aarch64_linux_android: llvmAr,
  CARGO_TARGET_AARCH64_LINUX_ANDROID_LINKER: clangArm64,
  PATH: `${path.join(javaHome, 'bin')}:${path.join(androidHome, 'platform-tools')}:${process.env.PATH || ''}`,
  ...(!isDebug
    ? {
        CARGO_PROFILE_RELEASE_DEBUG: '0',
        CARGO_PROFILE_RELEASE_STRIP: 'symbols',
        CARGO_PROFILE_RELEASE_SPLIT_DEBUGINFO: 'off',
      }
    : {}),
}

console.log(`[android-build] JAVA_HOME=${javaHome}`)
console.log(`[android-build] ANDROID_HOME=${androidHome}`)
console.log(`[android-build] NDK_HOME=${ndkHome}`)

// 1. Build Go mihomo JNI library for arm64-v8a
const androidCoreDir = path.join(rootDir, 'android-core')
const soOutPath = path.join(androidCoreDir, 'libmihomo_android.so')
console.log('[android-build] Building libmihomo_android.so (arm64-v8a)...')
execFileSync(
  'go',
  [
    'build',
    '-tags',
    'with_gvisor,cmfa',
    '-buildmode=c-shared',
    '-trimpath',
    '-ldflags=-s -w',
    '-o',
    soOutPath,
    '.',
  ],
  {
    cwd: androidCoreDir,
    stdio: 'inherit',
    env: {
      ...env,
      CGO_ENABLED: '1',
      GOOS: 'android',
      GOARCH: 'arm64',
      CC: clangArm64,
    },
  },
)

// 2. Stage native library and Geo databases into Android project
const jniLibsDir = path.join(
  rootDir,
  'src-tauri/gen/android/app/src/main/jniLibs/arm64-v8a',
)
fs.mkdirSync(jniLibsDir, { recursive: true })
fs.copyFileSync(soOutPath, path.join(jniLibsDir, 'libmihomo_android.so'))

const geoDestDir = path.join(
  rootDir,
  'src-tauri/gen/android/app/src/main/assets/geo',
)
fs.mkdirSync(geoDestDir, { recursive: true })
for (const file of ['Country.mmdb', 'ASN.mmdb', 'geoip.dat', 'geosite.dat']) {
  const src = path.join(rootDir, 'src-tauri/resources', file)
  if (!fs.existsSync(src)) {
    throw new Error(`Missing required Geo asset: ${src}`)
  }
  fs.copyFileSync(src, path.join(geoDestDir, file))
}
console.log('[android-build] Staged libmihomo_android.so and Geo assets.')

// 3. Build APK via Tauri Android CLI
const args = ['tauri', 'android', 'build', '--apk', '--target', 'aarch64']
if (isDebug) {
  args.push('--debug')
}
console.log(`[android-build] Running: pnpm ${args.join(' ')}`)
execFileSync('pnpm', args, {
  cwd: rootDir,
  stdio: 'inherit',
  env,
})
