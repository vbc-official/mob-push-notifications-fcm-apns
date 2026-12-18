#!/usr/bin/env python3
"""Python runner and input validator for mob-push-notifications-fcm-apns."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
  "id": "081",
  "slug": "mob-push-notifications-fcm-apns",
  "title": "Reliable Push Notifications via FCM and APNs with Deep-Link Routing",
  "description": "Implements end-to-end push notifications across APNs and FCM with token lifecycle management, rich payloads, silent background updates, and deep-link routing.",
  "category": "Mobile, Desktop & Extensions",
  "language": "en",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Platform Credentials",
      "detail": "APNs Auth Key (.p8, Key ID, Team ID) and Firebase Service Account JSON."
    },
    {
      "field": "Notification Categories",
      "detail": "Transactional alerts, marketing, silent data sync, and actionable buttons."
    },
    {
      "field": "Android Channel Matrix",
      "detail": "Required Android NotificationChannels with importance levels and sound rules."
    },
    {
      "field": "Deep-Link Targets",
      "detail": "Mapping of notification payload type/id fields to app routes."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Configure APNs and FCM Project Credentials",
      "actions": [
        "Enable Push Notifications and Background Modes (Remote notifications) in Xcode capabilities.",
        "Upload the .p8 APNs key to Firebase Console and configure google-services.json / GoogleService-Info.plist."
      ]
    },
    {
      "stepTitle": "Implement Token Lifecycle and Permission Flow",
      "actions": [
        "Request POST_NOTIFICATIONS on Android 13+ and UNUserNotificationCenter authorization on iOS.",
        "Upsert device token + platform + app_version to backend on refresh and delete binding on user sign-out."
      ]
    },
    {
      "stepTitle": "Configure Android Channels and iOS Extensions",
      "actions": [
        "Create NotificationChannels at app startup on Android 8+ with explicit importance and grouping.",
        "Add a NotificationServiceExtension on iOS if rich media attachments or payload decryption are required."
      ]
    },
    {
      "stepTitle": "Handle Foreground, Background, and Cold-Start Taps",
      "actions": [
        "Implement foreground presentation handlers (in-app banner or system alert).",
        "Queue cold-start notification intents until auth hydration and navigation graph mount complete."
      ]
    },
    {
      "stepTitle": "Validate Delivery and Deep-Link Routing",
      "actions": [
        "Test killed-state, background, and foreground delivery on physical iOS and Android devices.",
        "Verify invalid/unregistered token cleanup (UNREGISTERED / BadDeviceToken) on the backend."
      ]
    }
  ],
  "rules": [
    "APNs and FCM payload limit is 4,096 bytes; keep payloads compact and fetch full details in-app.",
    "Always include mutable-content: 1 on iOS when using NotificationServiceExtension.",
    "Android 12+ requires PendingIntent.FLAG_IMMUTABLE and trampoline-free direct Activity launches."
  ],
  "pitfalls": [
    "Dropping deep-link navigation on cold start because the router is not yet mounted when the tap event fires.",
    "Leaving device tokens bound to a previous user account after logout, causing cross-account notification leaks.",
    "Using high-priority silent pushes excessively, causing iOS/Android OS throttling."
  ],
  "checklist": [
    "Configured APNs .p8 key, FCM credentials, and Android NotificationChannels.",
    "Token registration/revocation lifecycle tied to user authentication.",
    "Unified deep-link dispatcher handling foreground, background, and killed-app taps.",
    "Verified physical-device test matrix across iOS and Android."
  ]
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def export_markdown_report(payload: Dict[str, Any], out_path: Path) -> None:
    """Write a complete Markdown audit and checklist report to disk."""
    validation = validate_payload(payload)
    sections = [
        render_runbook(payload),
        "",
        "## Readiness Assessment",
        f"- Ready: {validation['ready']}",
        f"- Readiness Score: {validation['readinessPercent']}%",
        f"- Missing Fields: {', '.join(validation['missingFields']) or 'None'}",
        "",
        "## Key Rules & Guardrails",
    ]
    for rule in SKILL_SPEC["rules"]:
        sections.append(f"- {rule}")
    sections.append("")
    sections.append("## Common Pitfalls")
    for pitfall in SKILL_SPEC["pitfalls"]:
        sections.append(f"- {pitfall}")
    out_path.write_text("\n".join(sections) + "\n", encoding="utf-8")


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
