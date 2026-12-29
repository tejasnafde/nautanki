#!/bin/zsh
# Signs a store bundle with the Play upload key from Secret Manager. Usage: sign-aab.sh in.aab out.aab
set -euo pipefail
umask 077
J=${JAVA_BIN:-/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home/bin}
D=$(mktemp -d); trap '/bin/rm -rf "$D"' EXIT
# One secret shared by the four new tn07 apps, JSON keyed by app: alias, keystore_b64, password.
field() { /opt/homebrew/share/google-cloud-sdk/bin/gcloud secrets versions access latest --secret=TN07_ANDROID_UPLOAD_KEYSTORES --configuration=personal --project=teejayproject | jq -ej ".nautanki.$1" }
field keystore_b64 | base64 -d > "$D/k.p12"
KP=$(field password); export KP
cp "$1" "$2"
zip -q -d "$2" 'META-INF/*.SF' 'META-INF/*.RSA' 'META-INF/MANIFEST.MF' || true
"$J/jarsigner" -keystore "$D/k.p12" -storepass:env KP -sigalg SHA256withRSA -digestalg SHA-256 "$2" "$(field alias)" | tail -1
"$J/keytool" -printcert -jarfile "$2" | grep 'SHA256:'
