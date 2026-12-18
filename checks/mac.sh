set -eu
pkg="$PWD/downloads/humanorigin-vscode-0.1.5.vsix"
echo "46efb6d453b4f1b2252e5729380bbcd33d000884fc64ae448bc16b8f732b0645  $pkg" | shasum -a 256 -c -
tmp=$(mktemp -d)
app="/Applications/Visual Studio Code.app"
if [ ! -d "$app" ]; then
  curl -fsSL --retry 2 --max-time 100 'https://update.code.visualstudio.com/1.107.1/darwin-arm64/stable' -o "$tmp/editor.zip"
  ditto -x -k "$tmp/editor.zip" "$tmp"
  app="$tmp/Visual Studio Code.app"
fi
codesign --verify --strict -R='anchor apple generic and certificate leaf[subject.OU] = "UBF8T346G9" and identifier "com.microsoft.VSCode"' "$app"
cli="$app/Contents/Resources/app/bin/code"
elec="$app/Contents/MacOS/Electron"
exts="$tmp/ho-exts-test"
profile="$tmp/ho-user"
export HO_EXAMPLE="$tmp/workspace"
mkdir -p "$exts" "$profile/User" "$HO_EXAMPLE"
echo '{"telemetry.telemetryLevel":"off","extensions.autoUpdate":false,"extensions.autoCheckUpdates":false,"update.mode":"none"}' > "$profile/User/settings.json"
"$cli" --extensions-dir "$exts" --user-data-dir "$profile" --install-extension "$pkg"
"$cli" --extensions-dir "$exts" --user-data-dir "$profile" --list-extensions --show-versions | grep -Fx 'humanorigin.humanorigin-vscode@0.1.5'
"$elec" --extensions-dir="$exts" --user-data-dir="$profile" --skip-welcome --skip-release-notes --extensionDevelopmentPath="$PWD/checks/harness" --extensionTestsPath="$PWD/checks/host.cjs" "$HO_EXAMPLE"
node examples/verify-vscode/check.mjs "$HO_EXAMPLE/fictional-folder/invitation.txt" "$HO_EXAMPLE/record.json" en
echo '01:00' > "$HO_EXAMPLE/fictional-folder/invitation.txt"
if node examples/verify-vscode/check.mjs "$HO_EXAMPLE/fictional-folder/invitation.txt" "$HO_EXAMPLE/record.json" fr; then exit 1; else test "$?" -eq 1; fi
echo 'VSIX_AND_PAIR_PASS'
