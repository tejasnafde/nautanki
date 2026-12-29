# Runs on dock (Windows) under the shared lock. Sent and started by scripts/dock.sh.
# __MODE__ is "check" (install, typecheck, tests), "apk" (the same, then an Android release APK for a
# test phone) or "aab" (the APK and a store bundle, both for 32 and 64 bit ARM phones).
# Everything lives on D: (D:\a\pp and the shared D:\a caches); C: has little room.
$ErrorActionPreference = 'Continue'
[System.Diagnostics.Process]::GetCurrentProcess().PriorityClass = 'BelowNormal'
$mode = '__MODE__'
$root = 'D:\a\pp'
$log = 'D:\a\pp-gate.log'
function L($m) { "$m" | Out-File $log -Append -Encoding utf8 }
"start $(Get-Date) mode $mode" | Out-File $log -Encoding utf8
New-Item -ItemType Directory -Force D:\a\tmp, D:\a\.npm, D:\a\.gradle | Out-Null
if (-not (Test-Path D:\a\.gradle\gradle.properties) -and (Test-Path C:\Users\tejas\.gradle\gradle.properties)) { Copy-Item C:\Users\tejas\.gradle\gradle.properties D:\a\.gradle\ }
$env:Path = 'C:\Users\tejas\tools\node-v24.22.1-win-x64;' + $env:Path
$env:JAVA_HOME = 'C:\Program Files\Eclipse Adoptium\jdk-17.0.21.10002-hotspot'
$env:ANDROID_HOME = 'C:\Android\Sdk'
$env:JAVA_TOOL_OPTIONS = '-Djava.net.preferIPv4Stack=true'
$env:GRADLE_USER_HOME = 'D:\a\.gradle'
$env:npm_config_cache = 'D:\a\.npm'
$env:TEMP = 'D:\a\tmp'; $env:TMP = 'D:\a\tmp'
$env:CI = '1'
function Fail($m) { L "gate exit $m"; Get-Content $log -Tail 40; exit 1 }

if (-not (Test-Path "$root\.git")) {
  cmd /c "git -c core.autocrlf=false clone -q D:\a\pp.bundle $root 2>&1" | ForEach-Object { L $_ }
  cmd /c "git -C $root config core.autocrlf false 2>&1" | ForEach-Object { L $_ }
}
Set-Location $root
cmd /c "git fetch -q D:\a\pp.bundle HEAD 2>&1" | ForEach-Object { L $_ }
cmd /c "git checkout -q -f --detach FETCH_HEAD 2>&1" | ForEach-Object { L $_ }
$head = (git rev-parse --short HEAD); L "HEAD $head"
if ($head -ne '__COMMIT__') { Fail 'wrong-commit' }

# install, not ci: ci deletes node_modules, and with it the finished C++ builds of every module.
cmd /c "npm install --no-audit --no-fund 2>&1" | ForEach-Object { L $_ }
L "npm exit $LASTEXITCODE"; if ($LASTEXITCODE -ne 0) { Fail 'npm-install' }
cmd /c "npx expo install --check 2>&1" | ForEach-Object { L $_ }
L "expo check exit $LASTEXITCODE"
cmd /c "npx tsc --noEmit 2>&1" | ForEach-Object { L $_ }
$tsc = $LASTEXITCODE; L "tsc exit $tsc"
cmd /c "npx vitest run --maxWorkers=2 2>&1" | ForEach-Object { L $_ }
$vit = $LASTEXITCODE; L "vitest exit $vit"
if ($tsc -ne 0 -or $vit -ne 0) { Fail 'check-failed' }
if ($mode -eq 'check') { L 'gate exit ok'; Get-Content $log -Tail 25; exit 0 }

$env:NODE_ENV = 'production'
cmd /c "npx expo prebuild -p android --clean --no-install 2>&1" | ForEach-Object { L $_ }
L "prebuild exit $LASTEXITCODE"; if ($LASTEXITCODE -ne 0) { Fail 'prebuild' }
Set-Content android\local.properties 'sdk.dir=C\:\\Android\\Sdk'
$w = 'android\gradle\wrapper\gradle-wrapper.properties'
$want = (Select-String -Path $w -Pattern 'gradle-([0-9.]+)-bin').Matches[0].Groups[1].Value
L "gradle wanted $want"
$zip = "C:\Users\tejas\tools\gradle-$want-bin.zip"
if (-not (Test-Path $zip)) { cmd /c "curl.exe -4 -sSL -o $zip https://services.gradle.org/distributions/gradle-$want-bin.zip 2>&1" | ForEach-Object { L $_ } }
(Get-Content $w) -replace '^distributionUrl=.*', ('distributionUrl=file\:///C\:/Users/tejas/tools/gradle-' + $want + '-bin.zip') | Set-Content $w
Set-Location android
# A CMake job pool in every module keeps clang to 2 jobs per module (see INFRA.md, 2026-12-25).
$init = 'D:\a\pp-init.gradle'
Set-Content $init @'
allprojects {
  ['com.android.application', 'com.android.library'].each { id ->
    plugins.withId(id) {
      android.defaultConfig.externalNativeBuild.cmake.arguments(
        '-DCMAKE_JOB_POOLS=heavy=2',
        '-DCMAKE_JOB_POOL_COMPILE=heavy',
        '-DCMAKE_JOB_POOL_LINK=heavy')
    }
  }
}
'@
# Three runs, each with a fresh JVM, so one step's memory is gone before the next starts.
$abis = if ($mode -eq 'aab') { 'armeabi-v7a,arm64-v8a' } else { 'arm64-v8a' }
$common = '-I D:\a\pp-init.gradle --no-daemon --priority low "-Pkotlin.compiler.execution.strategy=in-process" "-PreactNativeArchitectures=' + $abis + '" "-Pandroid.enableMinifyInReleaseBuilds=false"'
cmd /c "gradlew.bat $common --max-workers=1 :app:createBundleReleaseJsAndAssets 2>&1" | ForEach-Object { L $_ }
L "bundle exit $LASTEXITCODE $(Get-Date)"; if ($LASTEXITCODE -ne 0) { Fail 'js-bundle' }
cmd /c "gradlew.bat $common --max-workers=2 :app:mergeReleaseNativeLibs 2>&1" | ForEach-Object { L $_ }
L "native exit $LASTEXITCODE $(Get-Date)"; if ($LASTEXITCODE -ne 0) { Fail 'native' }
cmd /c "gradlew.bat $common --max-workers=1 :app:assembleRelease 2>&1" | ForEach-Object { L $_ }
L "gradle exit $LASTEXITCODE $(Get-Date)"; if ($LASTEXITCODE -ne 0) { Fail 'assemble' }
# The APK carries the debug signature: fine for a test phone, not for a store.
$apk = Get-ChildItem app\build\outputs\apk\release\*.apk | Select-Object -First 1
Copy-Item $apk.FullName "D:\a\nautanki-$head.apk" -Force
L "apk D:\a\nautanki-$head.apk $($apk.Length)"
if ($mode -eq 'aab') {
  cmd /c "gradlew.bat $common --max-workers=1 :app:bundleRelease 2>&1" | ForEach-Object { L $_ }
  L "bundle-aab exit $LASTEXITCODE $(Get-Date)"; if ($LASTEXITCODE -ne 0) { Fail 'aab' }
  # Unsigned for the store: scripts/sign-aab.sh signs it on the Mac with the upload key.
  $aab = Get-ChildItem app\build\outputs\bundle\release\*.aab | Select-Object -First 1
  Copy-Item $aab.FullName "D:\a\nautanki-$head.aab" -Force
  L "aab D:\a\nautanki-$head.aab $($aab.Length)"
}
L 'gate exit ok'
Get-Content $log -Tail 12
