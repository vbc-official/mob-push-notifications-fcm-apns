#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="081"
SKILL_SLUG="mob-push-notifications-fcm-apns"
REPO_URL="https://github.com/vbc-official/mob-push-notifications-fcm-apns.git"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

show_help() {
  cat <<EOF
Usage: bash scripts/quickstart.sh [--info | --inputs | --checklist | --template FILE | --validate FILE | --install DIR]
Skill: [${SKILL_ID}] ${SKILL_SLUG}
EOF
}

show_info() {
  printf 'Skill ID: %s\n' "${SKILL_ID}"
  printf 'Slug:     %s\n' "${SKILL_SLUG}"
  printf 'Repo:     %s\n' "${REPO_URL}"
}

show_inputs() {
  printf 'Required inputs for %s:\n' "${SKILL_SLUG}"
  printf '  - %s: %s\n' "Platform Credentials" "APNs Auth Key (.p8, Key ID, Team ID) and Firebase Service Account JSON."
  printf '  - %s: %s\n' "Notification Categories" "Transactional alerts, marketing, silent data sync, and actionable buttons."
  printf '  - %s: %s\n' "Android Channel Matrix" "Required Android NotificationChannels with importance levels and sound rules."
  printf '  - %s: %s\n' "Deep-Link Targets" "Mapping of notification payload type/id fields to app routes."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] Configured APNs .p8 key, FCM credentials, and Android NotificationChannels."
  printf '%s\n' "2. [ ] Token registration/revocation lifecycle tied to user authentication."
  printf '%s\n' "3. [ ] Unified deep-link dispatcher handling foreground, background, and killed-app taps."
  printf '%s\n' "4. [ ] Verified physical-device test matrix across iOS and Android."
}

MODE="${1:---info}"
case "${MODE}" in
  --help|-h) show_help ;;
  --info) show_info ;;
  --inputs) show_inputs ;;
  --checklist) show_checklist ;;
  --template)
    OUT_FILE="${2:-input-template.json}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --template "${OUT_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --template "${OUT_FILE}"; fi
    ;;
  --validate)
    IN_FILE="${2:?Missing input JSON file path}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --validate "${IN_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --validate "${IN_FILE}"; fi
    ;;
  --install)
    TARGET_DIR="${2:-.agents/skills/${SKILL_SLUG}}"
    git clone "${REPO_URL}" "${TARGET_DIR}"
    ;;
  *)
    show_help
    exit 1
    ;;
esac
